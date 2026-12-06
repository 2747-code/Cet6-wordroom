import json
import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
VOCABULARY = re.compile(r'<script id="vocabulary" type="application/json">(.*?)</script>', re.S)
DIALECTS = ("en-GB", "en-US")


def read_vocabulary(path):
    html = path.read_text(encoding="utf-8")
    match = VOCABULARY.search(html)
    if not match:
        raise ValueError(f"Vocabulary not found in {path}")
    return json.loads(match[1])


def missing_recordings(data):
    return [(index, row[0]) for index, row in enumerate(data["words"])
            if row[0].lower() not in data["recordings"]]


def render(site, filename, data):
    sources = ROOT / "src"
    html = (sources / "shell.html").read_text(encoding="utf-8")
    if filename == "index.html":
        html = html.replace('<html lang="zh-CN"', '<html lang="zh-CN" data-edition="reader"', 1)
    for placeholder, source in (("STYLE", "style.css"), ("READER_STYLE", "reader.css"), ("JS", "app.js")):
        html = html.replace(f"/*__{placeholder}__*/", (sources / source).read_text(encoding="utf-8"))
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    (site / filename).write_text(html.replace("/*__WORDS__*/", payload), encoding="utf-8")


def build(site):
    online = read_vocabulary(site / "index.html")
    offline = read_vocabulary(site / "offline.html")
    synth_indices = [index for index, _ in missing_recordings(online)]
    for dialect in DIALECTS:
        for index in synth_indices:
            clip = site / "synth" / dialect / f"{index}.mp3"
            if not clip.is_file() or clip.stat().st_size < 100:
                raise FileNotFoundError(f"Missing or empty synthesized pronunciation: {clip}")
    online["synthesized"] = synth_indices
    render(site, "index.html", online)
    render(site, "offline.html", offline)
    print(f"Prepared {len(online['recordings'])} recordings and {len(synth_indices)} synthesized words in {len(DIALECTS)} dialects.")


if __name__ == "__main__":
    build(Path(sys.argv[1]))
