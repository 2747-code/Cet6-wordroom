import io
import json
import sys
import wave
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import lameenc
from piper_tts import PiperVoice, SynthesisConfig

from build_reader import DIALECTS, missing_recordings, read_vocabulary


VOICES = {"en-GB": "en_GB-vctk-medium", "en-US": "en_US-ljspeech-medium"}


def render_voice(dialect, voices_dir, site, words):
    model = voices_dir / (VOICES[dialect] + ".onnx")
    config = json.loads(model.with_suffix(".onnx.json").read_text(encoding="utf-8"))
    speaker = config.get("speaker_id_map", {}).get("p225")
    voice = PiperVoice.load(model)
    settings = SynthesisConfig(speaker_id=speaker, length_scale=1.04, volume=0.87)
    directory = site / "synth" / dialect
    directory.mkdir(parents=True, exist_ok=True)
    for count, (index, word) in enumerate(words, 1):
        clip = directory / f"{index}.mp3"
        wav = io.BytesIO()
        with wave.open(wav, "wb") as writer:
            voice.synthesize_wav(word, writer, syn_config=settings)
        wav.seek(0)
        with wave.open(wav, "rb") as reader:
            if reader.getsampwidth() != 2 or reader.getnframes() == 0:
                raise ValueError(f"Invalid PCM for {dialect} {word}")
            encoder = lameenc.Encoder()
            encoder.set_bit_rate(40)
            encoder.set_in_sample_rate(reader.getframerate())
            encoder.set_channels(reader.getnchannels())
            encoder.set_quality(4)
            mp3 = encoder.encode(reader.readframes(reader.getnframes())) + encoder.flush()
        if len(mp3) < 100:
            raise ValueError(f"Empty MP3 for {dialect} {word}")
        clip.write_bytes(mp3)
        if count % 500 == 0 or count == len(words):
            print(f"{dialect}: {count}/{len(words)} MP3 files", flush=True)


if __name__ == "__main__":
    site = Path(sys.argv[1])
    voices_dir = Path(sys.argv[2])
    words = missing_recordings(read_vocabulary(site / "index.html"))
    with ProcessPoolExecutor(max_workers=len(DIALECTS)) as pool:
        tasks = [pool.submit(render_voice, dialect, voices_dir, site, words) for dialect in DIALECTS]
        for task in tasks:
            task.result()
