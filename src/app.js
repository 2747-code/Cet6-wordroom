"use strict";

const $ = id => document.getElementById(id);
const readerView = document.documentElement.getAttribute("data-edition") === "reader";
const STORAGE_KEY = "cet6-wordroom";
const FORMAT = "cet6-wordroom-backup";
const SCHEMA = 1;
const MODES = { spell: "中译英拼写", card: "翻卡识记" };
const PAGES = { home: "学习书桌", study: "练习", words: "词表", stats: "学习统计", settings: "设置与备份" };
const SCOPE = { all: "大纲全部", cet6: "六级新增词", top: "重点 800", custom: "自定义词书" };
const POOL = { today: "今日计划", due: "到期复习", new: "继续学新词", weak: "薄弱词", starred: "收藏词", all: "自由刷词" };
const ORDER = { smart: "智能排序", random: "随机出词", frequency: "词频优先", alphabet: "A–Z 顺序" };
const INTERVALS = [0, 1, 3, 7, 15, 30, 60];
const WEEK = 7;
const LEVELS = { fresh: "未练习", weak: "待巩固", learning: "学习中", solid: "已熟练" };
const THEMES = { dark:"柔和夜间", light:"日间", system:"跟随系统" };
const DOCK_SIDES = { bottom:"底部", left:"左侧", right:"右侧" };
const STUDY_FONTS = { small:"小", standard:"标准", large:"大", xlarge:"特大" };
const PALETTES = {
  mint:["松石绿","#237354","#a1e4c4"],
  lake:["湖水蓝","#225d9a","#aacffb"],
  lilac:["丁香紫","#674ba5","#d7c5fd"],
  apricot:["暖杏橙","#8a481d","#f1bd95"],
  custom:["自选颜色"]
};
const SPEECH_RATE = { ".82":"慢速", ".94":"自然", "1.08":"稍快" };
const ICONS = {
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  study: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6m-6 4h3"/>',
  words: '<path d="M4 19V5h5v14m1 0V5h5v14m1-13 3-1 4 13-4 1M2 20h20"/>',
  stats: '<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19 12 2-2-2-3-2 .5-2-1-.5-2.5h-5L9 6.5l-2 1L5 7l-2 3 2 2v1l-2 2 2 3 2-.5 2 1 .5 2.5h5l.5-2.5 2-1 2 .5 2-3-2-2z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
  moon: '<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/>',
  bolt: '<path d="m13 2-8 12h6l-1 8 9-12h-6z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  spell: '<path d="m3 17 4-10 4 10m-6-3h4m5 3h7m-3-9h3m-4 4h4"/>',
  card: '<rect x="5" y="6" width="16" height="13" rx="2"/><path d="M3 15V6a3 3 0 0 1 3-3h11M9 12h8m-8 3h4"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.2-.9z"/>',
  audio: '<path d="M3 9v6h4l5 4V5L7 9zM16 8a5 5 0 0 1 0 8m2-10a8 8 0 0 1 0 12"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  upload: '<path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/>',
  shuffle: '<path d="M3 6h3l11 12h4m-4-12h4m-18 12h3l4-4m4-4 3-4m1-3 3 3-3 3m0 6 3 3-3 3"/>',
  bookmark: '<path d="M6 4h12v16l-6-4-6 4z"/>'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
const number = value => Number(value || 0).toLocaleString("zh-CN");
const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const object = value => value && typeof value === "object" && !Array.isArray(value);
const strings = (value, max = 8, length = 500) => Array.isArray(value) ? value.filter(x => typeof x === "string").slice(0,max).map(x => x.slice(0,length)) : [];
const bounded = (value, min = 0, max = 1e9) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Math.floor(Number(value)))) : min;
const safeText = (value, max = 500) => typeof value === "string" ? value.slice(0,max) : "";
const normalize = s => String(s).normalize("NFKC").toLowerCase().replace(/[‐‑‒–—−-]/g," ").replace(/[‘’]/g,"'").trim().replace(/\s+/g," ");
const validId = s => typeof s === "string" && /^[\p{L}0-9][\p{L}0-9 '.-]{0,89}$/u.test(s);
const daysFrom = (key, count) => new Date(Date.parse(key + "T00:00:00Z") + count * 86400000).toISOString().slice(0,10);
const speechSystem = window.speechSynthesis;
const prefersDark = matchMedia("(prefers-color-scheme: dark)");
const isApple = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
const hexColor = (value,fallback="#67b39c") => /^#[\da-f]{6}$/i.test(value ?? "") ? value : fallback;
const shanghai = new Intl.DateTimeFormat("en-CA",{ timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit" });
function dayKey() {
  const parts = Object.fromEntries(shanghai.formatToParts(Date.now() - (state?.settings.cutoff || 0) * 3600000).map(p => [p.type,p.value]));
  return parts.year + "-" + parts.month + "-" + parts.day;
}
const validDay = day => typeof day === "string" && /^20\d\d-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(day) && Number.isFinite(Date.parse(day));
const vocabData = JSON.parse($("vocabulary").textContent);
const synthIndices = new Set(vocabData.synthesized || []);
const BUILTIN = vocabData.words.map(([en, ipa, senses, variants, flag, frequency, rank, level, family, similar, example, phrases, note, explicitId], index) => ({
  id: explicitId || en.toLowerCase(), en, ipa, senses, variants, flag, frequency, rank, level, family, similar, example, phrases, note,
  synthIndex:synthIndices.has(index)?index:null
}));
const builtInById = new Map(BUILTIN.map(word => [word.id,word]));
let words = [], byId = new Map();
let storeOk = true, storageIssue = "", lastSaved = null, state, toastTimer, stagedBackup, stagedWords;
const defaults = () => ({
  schema:SCHEMA, route:"home", mode:"spell", theme:"dark",
  settings:{ scope:"top", pool:"today", order:"smart", batch:15, newGoal:35, reviewGoal:105, cutoff:0, autoSpeak:false,
    palette:"mint", accent:"#67b39c", dockSide:"bottom", studyFont:"standard", voice:"", dialect:"en-GB", speechRate:".94", audioMode:"recorded" },
  stats:{}, log:{}, stars:{}, notes:{}, custom:[], reviewLog:{}, detail:"",
  sessions:{ spell:null, card:null },
  view:{ wordQuery:"", wordScope:"all", wordStatus:"all", wordOrder:"smart", wordPage:1, statsTab:"mastery", statsDays:WEEK, weakMode:"both" }
});
const emptyRecord = () => ({ attempts:0, right:0, aided:0, fuzzy:0, misses:0, streak:0, level:0, due:"", last:"", lastResult:"" });
const emptyDaily = () => ({ new:0, review:0, spell:0, card:0, spellRight:0, cardRight:0, fuzzy:0 });
const pick = (value,set,fallback) => typeof value === "string" && has(set,value) ? value : fallback;
function readRecord(raw) {
  const r = emptyRecord();
  if (!object(raw)) return r;
  for (const key of ["attempts","right","aided","fuzzy","misses","streak","level"]) r[key] = bounded(raw[key],0,key==="level"?6:1e7);
  r.right = Math.min(r.right,r.attempts);
  for (const key of ["last","due"]) r[key] = validDay(raw[key]) ? raw[key] : "";
  r.lastResult = ["right","assisted","wrong","reveal","forgot","fuzzy","known"].includes(raw.lastResult) ? raw.lastResult : "";
  return r;
}
function readCustom(raw) {
  if (!Array.isArray(raw) || raw.length > 25000) throw Error("词书应包含 1–25,000 行单词。");
  const found = new Map();
  for (const w of raw) {
    if (!object(w)) continue;
    const en = safeText(w.en ?? w.word,100).trim();
    const id = en.normalize("NFKC").toLowerCase().replace(/[‘’]/g,"'").trim().replace(/\s+/g," ");
    const senses = Array.isArray(w.senses)
      ? w.senses.slice(0,14).filter(p => Array.isArray(p) && typeof p[1] === "string" && p[1].trim()).map(p => [safeText(p[0],16),safeText(p[1],250)])
      : safeText(w.zh ?? w.meaning,600).split(/[；;\n]/).map(x => x.trim()).filter(Boolean).slice(0,14).map(x => ["",x]);
    if (!validId(id) || !senses.length) continue;
    found.set(id,{ id,en,ipa:safeText(w.ipa,100),senses,variants:strings(w.variants,8,100) });
  }
  return [...found.values()];
}
function indexWords(custom) {
  byId = new Map(builtInById);
  for (const row of custom) {
    const original = byId.get(row.id);
    byId.set(row.id, original
      ? { ...original, custom:true, customSenses:row.senses, variants:[...new Set([...original.variants,...row.variants])] }
      : { ...row,flag:false,frequency:0,rank:100000,level:"",family:[],similar:[],example:[],phrases:[],custom:true });
  }
  words = [...byId.values()];
}
function readRound(raw, known, mode) {
  if (!object(raw) || !Array.isArray(raw.queue) || !Array.isArray(raw.ids)) return null;
  const ids = [...new Set(raw.ids.filter(id => known.has(id)))].slice(0,120);
  const allowed = new Set(ids);
  const queue = [...new Set(raw.queue.filter(id => allowed.has(id)))];
  const phase = queue.length ? (raw.phase === "feedback" ? "feedback" : "question") : "done";
  if (!ids.length) return null;
  const r = { ids, queue, phase, draft:safeText(raw.draft,160), hint:raw.hint===true, result:safeText(raw.result,20),
    pool:pick(raw.pool,POOL,"all"), scope:pick(raw.scope,SCOPE,"all"), order:pick(raw.order,ORDER,"smart"),
    attempts:bounded(raw.attempts,0,360), right:bounded(raw.right,0,360), assisted:bounded(raw.assisted,0,360),
    wrong:bounded(raw.wrong,0,360), skipped:bounded(raw.skipped,0,360), tries:{} };
  if (object(raw.tries)) for (const id of ids) if (has(raw.tries,id)) r.tries[id] = bounded(raw.tries[id],0,3);
  const past = Array.isArray(raw.history) ? raw.history : ids.filter(id=>!queue.includes(id))
    .map(id=>({ id, result:r.tries[id] ? (mode==="card"?"rated":"reviewed") : "skipped" }));
  r.history = past.filter(item=>object(item)&&allowed.has(item.id)).slice(-360)
    .map(item=>({ id:item.id, result:safeText(item.result,15), draft:safeText(item.draft,160) }));
  r.historyIndex = bounded(raw.historyIndex ?? -1,-1,r.history.length-1);
  return r;
}
function sanitize(raw) {
  if (!object(raw) || raw.schema !== SCHEMA || !object(raw.stats) || !object(raw.settings)) throw Error("无法识别这个备份版本。");
  const next = defaults();
  const s = raw.settings, v = object(raw.view) ? raw.view : {};
  next.route = pick(raw.route,PAGES,"home");
  next.mode = pick(raw.mode,MODES,"spell");
  next.theme = pick(raw.theme,THEMES,"dark");
  next.settings = {
    scope:pick(s.scope,SCOPE,"top"),pool:pick(s.pool,POOL,"today"),order:pick(s.order,ORDER,"smart"),
    batch:bounded(s.batch ?? 15,1,100),newGoal:bounded(s.newGoal ?? 35,1,300),
    reviewGoal:bounded(s.reviewGoal ?? 105,0,1000),cutoff:s.cutoff===1?1:0,autoSpeak:s.autoSpeak===true,
    palette:pick(s.palette,PALETTES,"mint"),accent:hexColor(s.accent),dockSide:pick(s.dockSide,DOCK_SIDES,"bottom"),
    studyFont:pick(s.studyFont,STUDY_FONTS,"standard"),voice:safeText(s.voice,250),
    dialect:s.dialect==="en-US"?"en-US":"en-GB",speechRate:pick(s.speechRate,SPEECH_RATE,".94"),
    audioMode:s.audioMode==="system"?"system":"recorded"
  };
  next.view = {
    wordQuery:safeText(v.wordQuery,140),wordScope:pick(v.wordScope,SCOPE,"all"),
    wordOrder:pick(v.wordOrder,ORDER,"smart"),wordStatus:["all","weak","due","starred","solid","fresh"].includes(v.wordStatus)?v.wordStatus:"all",
    wordPage:bounded(v.wordPage ?? 1,1,1500),statsTab:["mastery","history","weak"].includes(v.statsTab)?v.statsTab:"mastery",
    statsDays:v.statsDays===30?30:WEEK,weakMode:pick(v.weakMode,{...MODES,both:"全部"},"both")
  };
  next.custom = readCustom(raw.custom ?? []);
  const known = new Set([...builtInById.keys(),...next.custom.map(w => w.id)]);
  for (const [id, r] of Object.entries(raw.stats)) {
    if (!validId(id) || !object(r)) continue;
    next.stats[id] = { spell:readRecord(r.spell),card:readRecord(r.card) };
  }
  if (object(raw.log)) for (const [day,data] of Object.entries(raw.log)) {
    if (!validDay(day) || !object(data)) continue;
    next.log[day] = Object.fromEntries(Object.keys(emptyDaily()).map(key => [key,bounded(data[key])]));
  }
  if (object(raw.reviewLog)) for (const [mode, review] of Object.entries(raw.reviewLog)) {
    if (!has(MODES,mode) || !object(review)) continue;
    next.reviewLog[mode] = Object.fromEntries(Object.entries(review).filter(([id,day]) => validId(id) && validDay(day)));
  }
  for (const [key,length] of [["stars",0],["notes",2000]]) {
    if (!object(raw[key])) continue;
    for (const [id,value] of Object.entries(raw[key])) {
      if (!validId(id)) continue;
      if (!length && value === true) next.stars[id] = true;
      if (length && typeof value === "string" && value.trim()) next.notes[id] = value.slice(0,length);
    }
  }
  next.detail = known.has(raw.detail) ? raw.detail : "";
  next.sessions = { spell:readRound(raw.sessions?.spell,known,"spell"),card:readRound(raw.sessions?.card,known,"card") };
  return next;
}
function openState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      lastSaved = raw;
      return sanitize(JSON.parse(raw));
    }
  } catch {
    storeOk = false;
    storageIssue = "读取本地进度失败";
  }
  return defaults();
}
function persist(allowReplace = false) {
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (!allowReplace && storageIssue === "读取本地进度失败" && existing) {
      updateStorage();
      return;
    }
    const serialized = JSON.stringify(state);
    localStorage.setItem(STORAGE_KEY,serialized);
    lastSaved = serialized;
    storeOk = true;
    storageIssue = "";
  } catch {
    storeOk = false;
    storageIssue = "保存失败，请导出备份";
  }
  updateStorage();
}
function updateStorage() {
  $("storageStatus").textContent = storeOk ? "自动保存到此浏览器" : storageIssue;
  $("storageStatus").classList.toggle("failed",!storeOk);
}
const record = (id, mode) => (has(state.stats,id) ? state.stats[id][mode] : null) || emptyRecord();
const seen = id => record(id,"spell").attempts + record(id,"card").attempts > 0;
const daily = () => state.log[dayKey()] || emptyDaily();
const isDue = (id, mode) => {
  const r = record(id,mode);
  return r.attempts > 0 && r.due && r.due <= dayKey();
};
function category(id, mode) {
  const r = record(id,mode);
  if (!r.attempts) return "fresh";
  if (r.level >= 3) return "solid";
  if (r.lastResult === "wrong" || r.lastResult === "reveal" || r.lastResult === "forgot" || r.lastResult === "assisted" || r.lastResult === "fuzzy") return "weak";
  return "learning";
}
const isWeak = (id,mode) => category(id,mode) === "weak";
const isStarred = id => has(state.stars,id);
const pending = mode => state.sessions[mode]?.queue.length > 0;
const pickedRound = () => state.sessions[state.mode];
const currentWord = () => byId.get(pickedRound()?.queue[0]);
const scopeWords = scope => words.filter(w => scope === "all" ? builtInById.has(w.id) : scope === "cet6" ? w.flag === 1 : scope === "derived" ? w.flag === 2 : scope === "top" ? w.rank <= 800 : w.custom);
const nTodayDue = mode => scopeWords(state.settings.scope).filter(w => isDue(w.id,mode)).length;
function shuffle(items) {
  for (let i = items.length-1; i>0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [items[i],items[j]] = [items[j],items[i]];
  }
  return items;
}
const byRank = (a,b) => a.rank - b.rank || a.en.localeCompare(b.en,"en");
const byFrequency = (a,b) => b.frequency - a.frequency || byRank(a,b);
const byAlphabet = (a,b) => a.en.localeCompare(b.en,"en");
function chooseWords(options,mode) {
  let all = scopeWords(options.scope);
  if (options.only) all = options.only.map(id => byId.get(id)).filter(Boolean);
  const due = w => isDue(w.id,mode);
  const unseen = w => !seen(w.id);
  const smart = (a,b) =>
    Number(due(b)) - Number(due(a)) ||
    Number(isWeak(b.id,mode)) - Number(isWeak(a.id,mode)) ||
    record(a.id,mode).due.localeCompare(record(b.id,mode).due) || byRank(a,b);
  const sort = list => options.order === "random" ? shuffle(list) : list.sort(
    options.order === "alphabet" ? byAlphabet : options.order === "frequency" ? byFrequency : smart);
  if (options.only) return sort(all).slice(0,options.batch);
  if (options.pool === "today") {
    const reviewed = state.reviewLog[mode] || {};
    const held = state.settings.reviewGoal - daily().review;
    const reviews = sort(all.filter(w => due(w) && reviewed[w.id] !== dayKey())).slice(0,Math.max(0,held));
    const news = sort(all.filter(unseen)).slice(0,Math.max(0,state.settings.newGoal - daily().new));
    const selected = [];
    while (selected.length < options.batch && (news.length || reviews.length)) {
      if (reviews.length) selected.push(reviews.shift());
      for (let n = 0; n < 2 && news.length && selected.length < options.batch; n++) selected.push(news.shift());
    }
    return selected;
  }
  const filter = { due, new:unseen, weak:w => isWeak(w.id,mode), starred:w => isStarred(w.id), all:() => true }[options.pool];
  return sort(all.filter(filter)).slice(0,options.batch);
}
function startRound(options, mode) {
  const selected = chooseWords(options,mode);
  if (!selected.length) {
    notify(options.pool === "today" ? "当前范围的今日计划已完成。可试试自由刷词或切换词书范围。" : "当前范围没有符合条件的词。");
    return false;
  }
  const ids = selected.map(w => w.id);
  state.sessions[mode] = { ids,queue:[...ids],phase:"question",draft:"",hint:false,history:[],historyIndex:-1,
    result:"",pool:options.pool,scope:options.scope,order:options.order,attempts:0,right:0,assisted:0,wrong:0,skipped:0,tries:{} };
  state.mode = mode;
  state.route = "study";
  persist();
  render();
  focusQuestion();
  if (mode === "card" && state.settings.autoSpeak) speak(selected[0].id,true);
  return true;
}
function focusQuestion() {
  const input = $("spellAnswer");
  if (input && matchMedia("(pointer:fine)").matches) input.focus({ preventScroll:true });
  else $("flipWord")?.focus({ preventScroll:true });
}
function remember(id,mode,result) {
  const day = dayKey();
  const first = !seen(id);
  const byMode = has(state.stats,id) ? state.stats[id] : (state.stats[id] = { spell:emptyRecord(),card:emptyRecord() });
  const r = byMode[mode];
  const stats = state.log[day] || (state.log[day] = emptyDaily());
  const reviewed = state.reviewLog[mode] || (state.reviewLog[mode] = {});
  if (first) stats.new++;
  else if (reviewed[id] !== day && byMode.spell.last !== day && byMode.card.last !== day) stats.review++;
  reviewed[id] = day;
  stats[mode]++;
  r.attempts++;
  r.last = day;
  r.lastResult = result;
  if (result === "right" || result === "known") {
    stats[mode + "Right"]++;
    r.right++;
    r.streak++;
    r.level = Math.min(6,r.level+1);
    r.due = daysFrom(day,INTERVALS[r.level]);
  } else if (result === "assisted" || result === "fuzzy") {
    if (result === "fuzzy") { r.fuzzy++; stats.fuzzy++; } else r.aided++;
    r.streak = 0;
    r.level = Math.min(2,r.level);
    r.due = daysFrom(day,1);
  } else {
    r.misses++;
    r.streak = 0;
    r.level = 0;
    r.due = day;
  }
}
function gradeSpelling(result) {
  const round = pickedRound(), word = currentWord();
  if (state.mode !== "spell" || !round || round.historyIndex>=0 || round.phase !== "question" || !word) return;
  if (result === "answer") {
    if (!round.draft.trim()) { $("spellAnswer")?.focus(); return; }
    const answer = normalize(round.draft);
    const correct = [word.en,...word.variants].some(form => normalize(form) === answer);
    result = correct ? (round.hint ? "assisted" : "right") : "wrong";
  }
  round.result = result;
  round.phase = "feedback";
  updateScore(round,word.id,result);
  persist();
  renderStudyBody();
  $("nextWord")?.focus({ preventScroll:true });
}
function updateScore(round,id,result) {
  remember(id,state.mode,result);
  round.tries[id] = (round.tries[id] || 0) + 1;
  round.attempts++;
  if (result === "right" || result === "known") round.right++;
  else if (result === "assisted" || result === "fuzzy") round.assisted++;
  else round.wrong++;
}
function showStudyPosition() {
  persist();
  renderStudyBody();
  window.scrollTo(0,0);
}
function advance(repeat = false, outcome = "skipped") {
  const round = pickedRound();
  const id = round.queue.shift();
  round.history.push({id,result:outcome,draft:round.draft});
  if (repeat && round.tries[id] < 3) round.queue.splice(Math.min(3,round.queue.length),0,id);
  round.phase = round.queue.length ? "question" : "done";
  round.draft = "";
  round.hint = false;
  round.result = "";
  showStudyPosition();
  focusQuestion();
  if (state.mode === "card" && state.settings.autoSpeak && currentWord()) speak(currentWord().id,true);
}
function goPrevious() {
  const round = pickedRound();
  if (!round?.history.length || round.historyIndex===0) return;
  round.historyIndex = round.historyIndex < 0 ? round.history.length-1 : round.historyIndex-1;
  showStudyPosition();
  const previous = $("previousWord");
  (previous?.disabled ? $("nextWord") : previous)?.focus({ preventScroll:true });
}
function goNext() {
  const round = pickedRound();
  if (!round) return;
  if (round.historyIndex >= 0) {
    round.historyIndex = round.historyIndex+1 < round.history.length ? round.historyIndex+1 : -1;
    showStudyPosition();
    if (round.historyIndex >= 0) $("nextWord")?.focus({ preventScroll:true });
    else focusQuestion();
  } else if (round.phase!=="done") {
    if (state.mode==="spell" && round.phase==="feedback") advance(round.result!=="right",round.result);
    else skipWord();
  }
}
function flip() {
  const round = pickedRound();
  if (state.mode !== "card" || round?.phase !== "question" || round.historyIndex>=0) return;
  round.phase = "feedback";
  persist();
  renderStudyBody();
  $("rateKnown")?.focus({ preventScroll:true });
}
function rate(result) {
  const round = pickedRound(), word = currentWord();
  if (state.mode !== "card" || round?.phase !== "feedback" || round.historyIndex>=0 || !word) return;
  updateScore(round,word.id,result);
  advance(result === "forgot",result);
}
const NAV_LABELS = { home:"书桌", study:"练习", words:"词表", stats:"统计", settings:"设置" };
const SOURCES = {
  outline:"https://cet.neea.edu.cn/html1/folder/16113/1588-1.htm",
  vocab:"https://github.com/exam-data/CETVocabulary",
  freq:"https://github.com/wangjiuyi543-ui/cet6-vocabulary",
  ecdict:"https://github.com/skywind3000/ECDICT",
  wordnet:"https://wordnet.princeton.edu/license-and-commercial-use",
  tatoeba:"https://tatoeba.org/en/downloads"
};
SCOPE.derived = "大纲派生词";
function button(label,action,{type="",i="",attrs="",iconOnly=false}={}) {
  return `<button type="button" class="button ${type} ${iconOnly?"icon-only":""}" data-action="${action}" ${attrs}${iconOnly?' aria-label="'+escape(label)+'" title="'+escape(label)+'"':""}>${i?icon(i):""}${iconOnly?"":escape(label)}</button>`;
}
const idAttr = id => 'data-id="' + escape(id) + '"';
const modeAttr = mode => 'data-mode="' + mode + '"';
const link = (url,label) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
const editionLink = (type="") => `<a class="button ${type}" href="?view=${readerView?"standard":"reader"}">${icon("words")}${readerView?"标准版":"墨水屏版"}</a>`;
function options(dict,value) {
  return Object.entries(dict).map(([key,label]) => `<option value="${escape(key)}"${String(value)===key?" selected":""}>${escape(label)}</option>`).join("");
}
const select = (id,label,dict,value) => `<label class="field">${escape(label)}<select id="${id}" class="control">${options(dict,value)}</select></label>`;
const progress = (value,total) => `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${total?Math.floor(value/total*100):0}" aria-label="完成比例"><b style="width:${total?Math.min(100,value/total*100):0}%"></b></div>`;
const heading = (title,description="",extra="") =>
  `<div class="page-title"><div><h1>${title}</h1>${description?`<p>${description}</p>`:""}</div>${extra}</div>`;
const metric = (label,value,suffix,art,tone="") => `<article class="panel metric"><span class="chip-icon ${tone}">${icon(art)}</span><div><div class="secondary">${label}</div><div class="big-number">${number(value)}${suffix?`<small>${suffix}</small>`:""}</div></div></article>`;
const empty = (message,extra="") => `<div class="empty"><p>${message}</p>${extra}</div>`;
function activeScopes() {
  return { all:SCOPE.all, cet6:SCOPE.cet6, derived:SCOPE.derived, top:SCOPE.top, custom:SCOPE.custom };
}
function notify(message) {
  clearTimeout(toastTimer);
  $("toast").hidden = false;
  $("toast").textContent = message;
  toastTimer = setTimeout(() => { $("toast").hidden = true; },4200);
}
function applyAppearance() {
  const root = document.documentElement;
  if (readerView) return false;
  const dark = state.theme === "dark" || (state.theme === "system" && prefersDark.matches);
  const [,,darkAccent] = PALETTES[state.settings.palette];
  const lightAccent = PALETTES[state.settings.palette][1];
  root.dataset.theme = dark?"dark":"light";
  if (state.settings.palette==="custom") {
    const color = hexColor(state.settings.accent);
    root.style.setProperty("--accent-raw",color);
    root.style.setProperty("--mint",dark
      ? "color-mix(in srgb, var(--accent-raw) 28%, white)"
      : "color-mix(in srgb, var(--accent-raw) 37%, #101b22)");
  } else {
    root.style.setProperty("--accent-raw",darkAccent);
    root.style.setProperty("--mint",dark?darkAccent:lightAccent);
  }
  return dark;
}
function renderChrome() {
  const dark = applyAppearance();
  document.body.dataset.page = state.route;
  document.body.dataset.dockSide = state.settings.dockSide;
  document.body.dataset.studyFont = state.settings.studyFont;
  $("navigation").innerHTML = Object.keys(PAGES).map(page =>
    `<button type="button" class="nav-button" data-action="nav" data-page="${page}"${state.route===page?' aria-current="page"':""}>${icon(page)}<span>${NAV_LABELS[page]}</span></button>`).join("");
  $("breadcrumb").innerHTML = `${icon(state.route)}<span>${PAGES[state.route]}</span>`;
  $("todayDate").textContent = new Intl.DateTimeFormat("zh-CN",{timeZone:"Asia/Shanghai",month:"long",day:"numeric",weekday:"long"}).format(new Date());
  const toggle = document.querySelector(".side-button");
  if (readerView) {
    toggle.hidden = true;
  } else {
    toggle.innerHTML = icon(dark?"sun":"moon") + `<span>${dark?"浅色主题":"深色主题"}</span>`;
    toggle.setAttribute("aria-label",dark?"切换浅色主题":"切换深色主题");
  }
  updateStorage();
}
function render() {
  renderChrome();
  const renderers = {home:homePage,study:studyPage,words:wordsPage,stats:statsPage,settings:settingsPage};
  $("content").innerHTML = renderers[state.route]();
  if (state.route === "study") renderStudyBody();
  if (state.route === "words") renderWordList();
  if (state.route === "settings") refreshVoiceSettings();
}
function navigate(page) {
  if (!has(PAGES,page)) return;
  state.route = page;
  persist();
  render();
  window.scrollTo(0,0);
  $("content").focus({ preventScroll:true });
}
function homePage() {
  const learned = BUILTIN.filter(w => seen(w.id)).length;
  const todo = daily();
  const hasSession = pending(state.mode) || pending(state.mode==="spell"?"card":"spell");
  const currentMode = pending(state.mode) ? state.mode : pending("spell") ? "spell" : pending("card") ? "card" : state.mode;
  const newNumber = state.settings.newGoal, reviewNumber = state.settings.reviewGoal;
  return `${heading("学习书桌")}
    <section class="hero" aria-label="六级考纲词汇">
      <div class="hero-content"><div class="hero-kicker">CET-6 · 大纲词书</div>
        <h2>六级考纲词汇</h2>
        <small>2016 年修订版 · ${number(BUILTIN.length)} 词，含大纲派生词</small>
        <div class="hero-actions">
          ${button(hasSession?"继续上次练习":"开始今日练习","quick",{type:"primary",i:"study",attrs:modeAttr(currentMode)})}
          ${button("浏览词表","nav",{type:"ghost",attrs:'data-page="words"'})}
          ${readerView?"":editionLink("ghost")}
        </div>
      </div>
      <div class="hero-art" aria-hidden="true"><div class="orbit"></div><div class="orbit"></div><div class="book back"></div><div class="book front"></div></div>
    </section>
    <section class="section"><div class="section-head"><h2>今日进度</h2>${button("调整计划","nav",{type:"small-button ghost",attrs:'data-page="settings"'})}</div>
      <div class="grid three">
        ${metric("新学词",todo.new,"/ " + newNumber,"bolt")}
        ${metric("已复习",todo.review,"/ " + reviewNumber,"clock","amber")}
        ${metric("当前模式待复习",nTodayDue(state.mode),"词","bookmark","blue")}
      </div>
    </section>
    <section class="section"><div class="section-head"><h2>练习模式</h2></div>
      <div class="grid two">
      ${Object.entries(MODES).map(([mode,name]) => `
        <article class="panel mode-card"><div class="mode-title"><span class="chip-icon ${mode==="card"?"blue":""}">${icon(mode)}</span><div><h3>${name}</h3>
        <small>${mode==="spell"?"看中文，输入英文":"看英文，回想中文，翻卡自评"}</small></div></div>
        ${pending(mode)?`<p>本轮已过 ${state.sessions[mode].ids.length-state.sessions[mode].queue.length} / ${state.sessions[mode].ids.length} 词</p>`:""}
        ${button(pending(mode)?"继续练习":"选择范围","open-mode",{attrs:modeAttr(mode)})}</article>`).join("")}
      </div>
    </section>
    <section class="section panel"><div class="section-head"><h2>大纲覆盖</h2><span class="secondary">已练 ${number(learned)} / ${number(BUILTIN.length)}</span></div>${progress(learned,BUILTIN.length)}</section>`;
}
function studyPage() {
  const round = pickedRound();
  return `<div class="study-shell">
    <h1 class="visually-hidden">练习</h1>
    <div class="practice-toolbar">
      <details id="studyMenu" class="practice-menu">
        <summary class="button">${icon("menu")}<span>菜单</span></summary>
        <div class="practice-menu-panel">
          <div class="practice-menu-group" aria-label="练习模式">
            ${Object.entries(MODES).map(([mode,label])=>button(label,"switch-mode",{
              type:state.mode===mode?"selected":"plain",i:mode,
              attrs:modeAttr(mode)+' aria-pressed="'+(state.mode===mode)+'"'
            })).join("")}
            ${button("练习设置","round-options",{type:"plain",i:"settings"})}
            ${select("quickStudyFont","正文大小",STUDY_FONTS,state.settings.studyFont)}
            ${round?`<p class="secondary">${POOL[round.pool]} · ${ORDER[round.order]}</p>`:""}
          </div>
          <nav class="practice-menu-group" aria-label="主导航">
            ${Object.keys(PAGES).filter(page=>page!=="study").map(page=>button(PAGES[page],"nav",{
              type:"plain",i:page,attrs:'data-page="'+page+'"'
            })).join("")}
            ${readerView?"":button("切换明暗","theme",{type:"plain",i:"sun"})}
            ${editionLink("plain")}
          </nav>
        </div>
      </details>
      <div id="studyProgress" class="practice-progress"></div>
    </div>
    <div id="studyBody"></div>
  </div>`;
}
const statChip = (id,mode) => `<span class="pill ${category(id,mode)==="weak"?"amber":category(id,mode)==="solid"?"mint":""}">${LEVELS[category(id,mode)]}</span>`;
function starButton(id) {
  const marked = isStarred(id);
  return button(marked?"取消收藏":"收藏","star",{i:"star",type:marked?"is-starred":"",attrs:idAttr(id)+' aria-pressed="'+marked+'"',iconOnly:true});
}
const audioButton = (id,type="") => button("播放英文读音","speak",{i:"audio",type,attrs:idAttr(id),iconOnly:true});
const getSenses = word => word.customSenses || vocabData.curated?.[word.id]?.senses || word.senses;
const firstSense = (word, chars=75) => getSenses(word)[0]?.[1]?.slice(0,chars) || "";
const briefMeaning = word => getSenses(word).slice(0,2).map(([pos,m]) => (pos?pos+" ":"")+m.split(/[；;]/).slice(0,2).join("；")).join("　");
function senseList(word) {
  const importance = ["补充义","次重点","优先记"];
  const senses = getSenses(word).flatMap(([pos,meaning]) =>
    meaning.split(/；|;(?=\s|[^a-zA-Z])/).map(part=>[pos,part.trim()]).filter(([,part])=>part));
  return `<ul class="entry-meaning">${senses.map(([pos,desc],index)=>{
    const rank=index===0?3:index<3?2:1;
    const stars="★".repeat(rank);
    return `<li><span class="sense-stars rank-${rank}" aria-label="${rank} 星，${importance[rank-1]}" title="${importance[rank-1]}"><span aria-hidden="true">${stars}</span></span>${pos?`<span class="pill">${escape(pos)}</span>`:""}<span>${escape(desc)}</span></li>`;
  }).join("")}</ul>`;
}
function sourceLine(example) {
  const [,,engId,zhId,engAuthor,zhAuthor] = example;
  if (engId===-1) return "编写例句";
  if (!engId) return "例句来源 · Princeton WordNet";
  return "例句来源 · " + link("https://tatoeba.org/en/sentences/show/"+engId,"Tatoeba 英文" + (engAuthor && engAuthor !== "\\N" ? " / "+engAuthor : "")) +
    (zhId?" · "+link("https://tatoeba.org/en/sentences/show/"+zhId,"中文"+(zhAuthor&&zhAuthor!=="\\N"?" / "+zhAuthor:"")):"") + " · " + link("https://creativecommons.org/licenses/by/2.0/fr/","CC BY 2.0 FR");
}
function compareWords(labels) {
  return labels.map(label => {
    const other = byId.get(label);
    return `<div class="related">${other?button(other.en,"word-detail",{type:"small-button",attrs:idAttr(other.id)}):escape(label)}${other?` <span class="secondary">${escape(firstSense(other,64))}</span>`:""}</div>`;
  }).join("");
}
function entryParts(w, inDialog) {
  const e = w.example || [];
  const [near = [], shape = []] = w.similar || [];
  const f = w.family?.map(id => byId.get(id)).filter(Boolean) || [];
  const c = vocabData.curated?.[w.id];
  const primary = getSenses(w)[0];
  const note = has(state.notes,w.id) ? state.notes[w.id] : "";
  const memo = c?.memo ? escape(c.memo) : f.length
    ? "按词族一起记。把 " + escape(w.en) + " 和 " + f.slice(0,3).map(x => `<strong>${escape(x.en)}</strong>${firstSense(x,28)?"（"+escape(firstSense(x,28))+"）":""}`).join("、") + " 连起来，对照拼写和词性。"
    : w.variants?.length
      ? "把两种常见拼法配对记。还可拼作 " + w.variants.map(escape).join("、") + "。"
      : e.length
        ? "用下方例句做回忆练习。遮住英文，把「" + escape(firstSense(w,30)) + "」写出来，再放回原句读一遍。"
        : "听一遍读音，再把「" + escape(firstSense(w,30)) + "」和英文拼写做一次双向回忆。";
  const ex = c?.en ? `<p lang="en">${escape(c.en)}</p><p>${escape(c.zh)}</p><p class="secondary">${escape(c.explain)}</p>`
    : e.length ? `<p lang="en">${escape(e[0])}</p>${e[1]?`<p>${escape(e[1])}</p>`:""}<small>${sourceLine(e)}</small>`
    : w.note ? `<p class="secondary">该词附有英文释义。</p><p lang="en">${escape(w.note)}</p>`
    : '<p class="muted">可在个人笔记中添加例句。</p>';
  const phrases = c?.phrases?.length ? c.phrases : w.phrases || [];
  return `<div class="entry">
    <section><div class="meaning-heading"><h3>优先释义</h3><small>★★★ 优先记 · ★★ 次重点 · ★ 补充义</small></div>${senseList(w)}</section>
    <section class="entry-section"><h3>记忆法</h3><p>${memo}</p></section>
    <section class="entry-section"><h3>例句与用法</h3>${ex}</section>
    <section class="entry-section"><h3>常见搭配</h3>${phrases.length?`<div class="actions">${phrases.map(p => `<span class="pill">${escape(p)}</span>`).join("")}</div>`:f.length?`<p class="secondary">词族延伸</p>${compareWords(f.slice(0,4).map(x => x.id))}`:'<p class="muted">可在个人笔记中补充搭配。</p>'}</section>
    <section class="entry-section"><h3>近义与形近辨析</h3>
      ${c?.contrast?`<p>${escape(c.contrast)}</p>`:""}
      ${near.length?'<p class="secondary">近义参考 · 按义项区分</p>'+compareWords(near):""}
      ${shape.length?'<p class="secondary">形近参考 · 对照拼写和词义</p>'+compareWords(shape):""}
      ${!c?.contrast&&!near.length&&!shape.length?f.length?compareWords(f.slice(0,2).map(x=>x.id)):'<p class="muted">复习时留意自己的易混词。</p>':""}
    </section>
    <section class="entry-section"><h3>一句话总结</h3><p>${escape(c?.summary || (w.en+" · "+(primary?.[0]?primary[0]+" ":"")+firstSense(w,100)))}</p></section>
    ${inDialog?`<label class="field">个人笔记<textarea id="wordNote" class="control" maxlength="2000" data-id="${escape(w.id)}" placeholder="写下自己的记忆法、例句或易混词">${escape(note)}</textarea></label>`:note?`<section class="entry-section"><h3>个人笔记</h3><p style="white-space:pre-wrap">${escape(note)}</p></section>`:""}
  </div>`;
}
function studyDock(round, {center="", hasNext=true, rating=false, audioId=""}={}) {
  const canGoBack = round.history.length > 0 && round.historyIndex!==0;
  return `<nav class="study-dock" aria-label="单词切换"><div class="study-dock-inner ${rating?"with-rating":center?"":"no-main"}">
    ${button("上一词","previous",{attrs:'id="previousWord"'+(canGoBack?"":" disabled")})}
    ${center}
    ${button("下一词","next",{attrs:'id="nextWord"'+(hasNext?"":" disabled")})}
    ${audioId?audioButton(audioId,"dock-audio"):""}
  </div></nav>`;
}
function renderStudyBody() {
  const root = $("studyBody");
  if (!root) return;
  const round = pickedRound();
  root.classList.toggle("has-study-dock",Boolean(round));
  root.parentElement.classList.toggle("has-dock",Boolean(round));
  const meter = $("studyProgress");
  if (meter) {
    const counts = round ? round.ids.length-round.queue.length : 0;
    meter.innerHTML = round ? `<span>${round.historyIndex>=0?"回看 "+(round.historyIndex+1)+" / "+round.history.length:counts+" / "+round.ids.length}</span>${progress(counts,round.ids.length)}` : "";
  }
  if (!round) {
    root.innerHTML = `<div class="panel">${empty("选好范围，就可以开始练习。",button("开始练习","round-options",{type:"primary",i:"study"}))}</div>`;
    return;
  }
  const history = round.history[round.historyIndex];
  const w = history ? byId.get(history.id) : currentWord();
  const spell = state.mode==="spell";
  if (!w) {
    root.innerHTML = `<div class="panel study-card"><div class="mode-title"><span class="chip-icon">${icon("check")}</span><div><h2>本轮完成</h2><p class="secondary">本轮 ${round.ids.length} 词 · 作答 ${round.attempts} 次${round.skipped?" · 跳过 "+round.skipped+" 次":""}</p></div></div>
    <div class="grid ${spell||round.assisted?"three":"two"} section">${metric(spell?"独立拼对":"认识",round.right,"次","check")}${spell||round.assisted?metric(spell?"看提示后拼对":"历史模糊",round.assisted,"次","bolt","amber"):""}${metric(spell?"答错或揭晓":"不认识",round.wrong,"次","clock","blue")}</div>
    <div class="actions section">${button("再练一轮","round-options",{type:"primary"})}${button("查看学习统计","nav",{attrs:'data-page="stats"'})}</div></div>
    ${studyDock(round,{hasNext:false})}`;
    return;
  }
  const feedback = !!history || round.phase==="feedback";
  const showRating = !spell && feedback && !history;
  let resolved, center;
  if (spell && !feedback) {
    const letters = w.en.replace(/[^A-Za-z\p{L}]/gu,"").length;
    resolved = `<div class="card-prompt chinese"><p class="secondary">看中文，拼出英文词条</p><h2>${escape(briefMeaning(w))}</h2>
      ${round.hint?`<p class="result warn">首字母 <strong>${escape(w.en.slice(0,1))}</strong> · ${letters} 个字母</p>`:""}</div>
      <form id="spellForm" class="study-answer"><label for="spellAnswer" class="secondary">你的答案</label>
        <input id="spellAnswer" class="spell-input" value="${escape(round.draft)}" maxlength="160" placeholder="输入英文" type="text" inputmode="text" autocomplete="off" autocapitalize="none" spellcheck="false">
        <div class="actions">${button("首字母提示","hint")}${button("看答案","reveal")}</div>
      </form><div class="shortcut-line"><span><kbd>Enter</kbd> 提交</span><span>同一个意思可能有多种表达，以当前词条的拼写为准。</span></div>`;
    center = '<button type="submit" form="spellForm" class="button primary dock-main">提交答案</button>';
  } else if (!feedback) {
    resolved = `<div class="card-prompt english"><h2 lang="en">${escape(w.en)}</h2>${pronunciationLine(w)}</div>`;
    center = button("显示释义","flip",{type:"primary dock-main",i:"card",attrs:'id="flipWord"'});
  } else {
    const results = {
      right:["拼写正确",""],assisted:["看提示后拼对","warn"],wrong:["拼写有误","bad"],reveal:["已查看答案","warn"],
      known:["自评认识",""],fuzzy:["自评有点模糊","warn"],forgot:["自评不认识","bad"],skipped:["该词已跳过","warn"]
    };
    const [label,tone] = results[history?.result || round.result] || [history?"已练过":"标准答案",""];
    const draft = history ? history.draft : round.draft;
    resolved = `<div class="card-prompt english"><h2 lang="en">${escape(w.en)}</h2>${pronunciationLine(w)}</div>
    ${spell||history?`<p class="result ${tone}">${label}${draft?` <code>${escape(draft)}</code>`:""}</p>`:""}
    <div class="explanation" id="studyExplanation">${entryParts(w,false)}</div>`;
    if (showRating) center =
      button("不认识","rate",{type:"dock-rating forgot",attrs:'data-value="forgot"'})+
      button("认识","rate",{type:"primary dock-rating",attrs:'data-value="known" id="rateKnown"'});
  }
  const audioId = !spell || feedback ? w.id : "";
  root.innerHTML = `<article class="panel study-card"><div class="card-tools">${statChip(w.id,state.mode)}${starButton(w.id)}</div>${resolved}</article>
    ${studyDock(round,{center,rating:showRating,audioId})}`;
}
function setupDialog(title,body,detail="") {
  if ($("studyMenu")) $("studyMenu").open=false;
  state.detail = detail;
  persist();
  const node = $("dialog");
  node.innerHTML = `<div class="modal-head"><h2 id="dialogTitle">${escape(title)}</h2>${button("关闭","close-dialog",{i:"close",iconOnly:true})}</div><div class="modal-body">${body}</div>`;
  if (!node.open) node.showModal();
  node.scrollTop = 0;
}
function chooseRound(mode, forcedPool, forcedScope, inPage = false) {
  const s = state.settings;
  const close = inPage ? "close-round-options" : "close-dialog";
  const form = `<form id="roundForm" data-mode="${mode}" class="setting">
     <div class="form-grid">${select("scope","词书范围",activeScopes(),forcedScope||s.scope)}${select("pool","出词范围",POOL,forcedPool||s.pool)}
      ${select("order","顺序",ORDER,s.order)}${select("batch","每轮词数",{5:"5 词",10:"10 词",15:"15 词",20:"20 词",35:"35 词",50:"50 词",80:"80 词",100:"100 词"},s.batch)}</div>
     <p>今日计划优先结合到期词和新词。随机顺序会随本轮进度一起保存。</p>
     ${pending(mode)?'<p>此模式还有一轮未完成。开始新一轮会替换本轮队列，已记下的答题记录会保留。</p>':""}
     <div class="actions"><button class="button primary" type="submit">开始本轮</button>${pending(mode)?button("继续未完成轮次",close):""}</div>
   </form>`;
  if (!inPage) {
    setupDialog(MODES[mode],form);
    return;
  }
  // Keep the reader's menu action out of the browser's native modal path.
  $("dialog").textContent = "";
  const study = $("studyBody");
  study.insertAdjacentHTML("beforebegin",`<section id="readerRoundOptions" class="panel" aria-labelledby="readerRoundTitle">
    <div class="section-head"><h2 id="readerRoundTitle">${MODES[mode]}</h2>${button("关闭",close,{i:"close",iconOnly:true})}</div>
    ${form}
  </section>`);
  study.hidden = true;
  $("studyMenu").parentElement.hidden = true;
}
function closeReaderRoundOptions() {
  $("readerRoundOptions").remove();
  $("studyBody").hidden = false;
  $("studyMenu").parentElement.hidden = false;
}
function wordDialog(id) {
  const word = byId.get(id);
  if (!word) return;
  const due = ["spell","card"].map(mode => {
    const r = record(id,mode);
    return `<span class="pill">${MODES[mode]} · ${LEVELS[category(id,mode)]}${r.due?" · "+r.due:""}</span>`;
  }).join("");
  setupDialog("单词详情", `<div class="entry-heading"><h3 class="entry-word" lang="en">${escape(word.en)}</h3>${audioButton(id)}${starButton(id)}</div>
    ${pronunciationLine(word)}${word.variants.length?`<p class="secondary">也可拼作 ${escape(word.variants.join("、"))}</p>`:""}
    <div class="actions">${due}</div>
    ${entryParts(word,true)}`,id);
}
const WORD_LIMIT = 24;
const WORD_STATUS = {all:"全部状态",fresh:"未练习",weak:"待巩固",due:"待复习",solid:"已熟练",starred:"已收藏"};
function wordsPage() {
  const v = state.view;
  return `${heading("词表","可按中文释义和英文拼写搜索")}
    <div class="filterbar">
      <label class="field search-box">搜索<input class="control" id="wordSearch" type="search" placeholder="例如 cognitive 或 认知" value="${escape(v.wordQuery)}" maxlength="140"></label>
      ${select("wordScope","范围",activeScopes(),v.wordScope)}
      ${select("wordStatus","状态",WORD_STATUS,v.wordStatus)}
      ${select("wordOrder","排序",{smart:"重点优先",frequency:"词频优先",alphabet:"A–Z 顺序"},v.wordOrder)}
    </div>
    <div id="wordListWrap"></div>`;
}
function renderWordList() {
  const root = $("wordListWrap");
  if (!root) return;
  const v = state.view;
  const q = normalize(v.wordQuery);
  const match = {
    all:()=>true,fresh:id=>!seen(id),weak:id=>isWeak(id,"spell")||isWeak(id,"card"),
    due:id=>isDue(id,"spell")||isDue(id,"card"),solid:id=>category(id,"spell")==="solid"||category(id,"card")==="solid",starred:isStarred
  }[v.wordStatus];
  const results = scopeWords(v.wordScope).filter(w => match(w.id) && (!q ||
    normalize(w.en).includes(q) || w.variants.some(x => normalize(x).includes(q)) || getSenses(w).some(x => x[1].includes(q))));
  results.sort(q ? (a,b) => Number(normalize(b.en)===q)-Number(normalize(a.en)===q) ||
    (v.wordOrder==="alphabet"?byAlphabet:v.wordOrder==="frequency"?byFrequency:byRank)(a,b)
    : v.wordOrder==="alphabet"?byAlphabet:v.wordOrder==="frequency"?byFrequency:byRank);
  const pages = Math.max(1,Math.ceil(results.length/WORD_LIMIT));
  v.wordPage = Math.min(pages,v.wordPage);
  const sample = results.slice((v.wordPage-1)*WORD_LIMIT,v.wordPage*WORD_LIMIT);
  root.innerHTML = `<div class="section-head secondary"><span>${number(results.length)} 词</span>
  ${v.wordStatus==="starred"&&results.length?button("练习收藏词","word-training",{type:"small-button",attrs:'data-value="starred"'}):""}</div>
    <div class="panel list">${sample.length?sample.map(w=>`<div class="list-row">
      <button class="word-link" type="button" data-action="word-detail" ${idAttr(w.id)}><span lang="en">${escape(w.en)}</span>${w.flag===1?'<small class="pill mint">六级新增</small>':w.flag===2?'<small class="pill">派生词</small>':""}</button>
      <p>${escape(firstSense(w,90))}</p><div class="actions">${audioButton(w.id)}${starButton(w.id)}</div></div>`).join(""):empty("没有匹配的词。")}</div>
    ${results.length?`<div class="pagination">
    ${button("上一页","word-page",{attrs:'data-step="-1"'+(v.wordPage<=1?" disabled":"")})}
    <span class="secondary">${v.wordPage} / ${pages} 页</span>
    ${button("下一页","word-page",{attrs:'data-step="1"'+(v.wordPage>=pages?" disabled":"")})}</div>`:""}`;
}
function distribution(mode) {
  const total = words.length;
  const groups = { fresh:0,weak:0,learning:0,solid:0 };
  for (const w of words) groups[category(w.id,mode)]++;
  const parts = [["solid",""],["learning","blue"],["weak","amber"],["fresh","neutral"]];
  return `<div class="panel chart-block"><h2>${MODES[mode]}</h2>
      <div class="stack-chart" aria-hidden="true">${parts.slice(0,3).map(([key,color])=>`<span class="${color}" style="width:${100*groups[key]/total}%"></span>`).join("")}</div>
      <div class="legend">${parts.map(([key,color])=>`<span><i class="${color}"></i>${LEVELS[key]} ${number(groups[key])}</span>`).join("")}</div>
      <div class="split"><div><span>练习覆盖</span>${progress(total-groups.fresh,total)}<span>${(100*(total-groups.fresh)/total).toFixed(1)}%</span></div></div>
    </div>`;
}
function statsPage() {
  const v = state.view;
  return `${heading("学习统计","拼写与翻卡分开记录")}
  <div class="tabs" aria-label="统计页面">${Object.entries({mastery:"掌握分布",history:"学习趋势",weak:"薄弱词"}).map(([key,label])=>`<button type="button" data-action="stats-tab" data-value="${key}" aria-pressed="${key===v.statsTab}">${label}</button>`).join("")}</div>
  ${v.statsTab==="mastery"?masteryStats():v.statsTab==="history"?historyStats():weakStats()}`;
}
function masteryStats() {
  let total = 0, due = 0, fluentBoth = 0;
  const buckets = Array.from({length:7},()=>0);
  for (const word of words) {
    const id = word.id;
    if (seen(id)) total++;
    if (category(id,"spell")==="solid"&&category(id,"card")==="solid") fluentBoth++;
    if (isDue(id,"spell")||isDue(id,"card")) due++;
    const dates = Object.keys(MODES).map(mode=>record(id,mode).due).filter(Boolean).sort();
    const index = dates[0] ? Math.max(0,Math.floor((Date.parse(dates[0])-Date.parse(dayKey()))/86400000)) : -1;
    if (index>=0 && index<buckets.length) buckets[index]++;
  }
  const max = Math.max(1,...buckets);
  return `<div class="grid three">
    ${metric("已练习",total,"词","study")}
    ${metric("两种模式均熟练",fluentBoth,"词","check","blue")}
    ${metric("已到期待复习",due,"词","clock","amber")}
    </div><div class="grid two stats-split section">${distribution("spell")}${distribution("card")}</div>
    <p class="section secondary">熟练度随连续独立拼对或自评认识上升，达到第 3 级记为熟练。拼错或选不认识会安排当天再练。</p>
    <div class="panel chart-block section"><div class="section-head"><h2>未来七天复习量</h2><span class="secondary">同一个词按最早到期日计入</span></div>
      <div class="chart-bars" aria-label="未来七天复习量">${buckets.map((count,i)=>`<div class="chart-bar" title="${i===0?"今天及已逾期":daysFrom(dayKey(),i)}：${count} 词"><div class="${count?"":"faded"}" style="height:${Math.max(1,count/max*100)}%"></div></div>`).join("")}</div>
      <div class="chart-labels"><span>今日 · ${buckets[0]} 词</span><span>${number(buckets.reduce((a,b)=>a+b,0))} 词 / 7 天</span><span>${daysFrom(dayKey(),6).slice(5)}</span></div>
    </div>`;
}
function ratio(right,total) { return total ? (right/total*100).toFixed(1)+"%" : "—"; }
function historyStats() {
  const days = state.view.statsDays;
  const chart = Array.from({length:days},(_,i)=>daysFrom(dayKey(),i-days+1)).map(day=>({ day,...(state.log[day]||emptyDaily()) }));
  const sum = field => chart.reduce((a,b)=>a+b[field],0);
  const max = Math.max(1,...chart.map(d=>d.new+d.review));
  const recent = chart.slice().reverse().filter(d=>d.spell||d.card).slice(0,7);
  return `<div class="panel chart-block"><div class="section-head"><h2>每天学了多少</h2><div class="actions">${[7,30].map(n=>button(n+" 天","history-days",{type:"small-button "+(n===days?"primary":""),attrs:'data-value="'+n+'" aria-pressed="'+(n===days)+'"'})).join("")}</div></div>
    <div class="chart-bars" aria-label="每日新学与复习">${chart.map(d=>`<div class="chart-bar" title="${d.day}：新学 ${d.new}，复习 ${d.review}">
      ${d.review?`<div class="review" style="height:${d.review/max*100}%"></div>`:""}${d.new?`<div style="height:${d.new/max*100}%"></div>`:d.review?"":'<div class="faded"></div>'}</div>`).join("")}</div>
      <div class="chart-labels"><span>${chart[0].day.slice(5)}</span><span>${chart[chart.length-1].day.slice(5)}</span></div>
      <div class="legend"><span><i></i>新学 ${sum("new")} 词</span><span><i class="blue"></i>复习 ${sum("review")} 词</span></div>
    </div>
    <div class="grid two stats-split section">
      <div class="panel"><h2>独立拼写正确率</h2><div class="big-number section">${ratio(sum("spellRight"),sum("spell"))}</div><p class="secondary">${sum("spellRight")} / ${sum("spell")} 次，提示后拼对计入作答次数</p></div>
      <div class="panel"><h2>翻卡自评认识率</h2><div class="big-number section">${ratio(sum("cardRight"),sum("card"))}</div><p class="secondary">${sum("cardRight")} / ${sum("card")} 次，其中模糊 ${sum("fuzzy")} 次</p></div>
    </div>
    <div class="panel section"><div class="section-head"><h2>近期学习记录</h2></div>
    ${recent.length?recent.map(d=>`<div class="list-row"><strong>${d.day}</strong><p>新学 ${d.new} · 复习 ${d.review}</p><p>作答 ${d.spell+d.card} 次</p></div>`).join(""):empty("完成练习后，这里会显示每天的记录。")}</div>`;
}
function weakStats() {
  const choice = state.view.weakMode;
  const selected = choice==="both"?Object.keys(MODES):[choice];
  const items = words.filter(w=>selected.some(mode=>isWeak(w.id,mode))).map(w=>({ w, errors:selected.reduce((n,mode)=>n+record(w.id,mode).misses,0) }));
  items.sort((a,b)=>b.errors-a.errors||byRank(a.w,b.w));
  return `<div class="panel">
    <div class="section-head"><div><h2>待巩固的词</h2><span class="secondary">${number(items.length)} 词 · 按累计错误排序</span></div>
      ${select("weakMode","练习模式",{both:"全部",...MODES},choice)}</div>
    ${items.length?`<div class="actions" style="margin-bottom:10px">${selected.map(mode=>button("练习"+MODES[mode],"weak-training",{attrs:modeAttr(mode)})).join("")}</div>
    ${items.slice(0,30).map(({w,errors})=>`<div class="list-row"><button type="button" class="word-link" data-action="word-detail" ${idAttr(w.id)}>${escape(w.en)}</button><p>${escape(firstSense(w,80))}</p><span class="pill amber">错 ${errors} 次</span></div>`).join("")}
    ${items.length>30?button("查看全部薄弱词","weak-list",{type:"small-button ghost"}):""}`:empty("答错、看答案或自评模糊的词会出现在这里。")}
  </div>`;
}
function settingsPage() {
  const s = state.settings;
  return `${heading("设置与备份")}
    <section class="panel setting">
      <h2>外观</h2>
      <div class="actions">${editionLink()}</div>
      ${readerView?"<p>当前使用白底黑字。下方的主题和配色会在标准版中生效。</p>":""}
      <div class="form-grid">
        ${select("settingTheme","显示模式",THEMES,state.theme)}
        ${select("settingPalette","配色",Object.fromEntries(Object.entries(PALETTES).map(([id,value])=>[id,value[0]])),s.palette)}
        ${select("settingDockSide","练习按钮位置",DOCK_SIDES,s.dockSide)}
        ${select("settingStudyFont","练习正文字号",STUDY_FONTS,s.studyFont)}
      </div>
      <label class="field color-field">自选强调色<input type="color" id="settingAccent" class="control color-picker" value="${escape(s.accent)}"></label>
    </section>
    <section class="panel setting">
      <h2>发音</h2>
      <div class="form-grid">
        ${select("settingAudio","发音来源",{recorded:"真人录音优先",system:"仅使用系统语音"},s.audioMode)}
        ${select("settingDialect","合成与系统语音口音",{ "en-GB":"英式优先","en-US":"美式优先" },s.dialect)}
        ${select("settingVoice","朗读语音",{ "":"系统优选" },s.voice)}
        ${select("settingRate","朗读速度",SPEECH_RATE,s.speechRate)}
        ${select("settingSpeak","翻卡自动朗读",{off:"关闭",on:"开启"},s.autoSpeak?"on":"off")}
      </div>
      <div class="actions">${button("试听发音","test-voice",{i:"audio"})}<span class="secondary" id="voiceStatus" aria-live="polite"></span></div>
      <p>本版有 ${number(Object.keys(vocabData.offline?vocabData.embeddedRecordings||{}:vocabData.recordings||{}).length)} 个词提供真人录音。${synthIndices.size?`其余 ${number(synthIndices.size)} 个内置词有英式和美式合成 MP3，使用「真人录音优先」即可直接播放。`:'其余词可使用浏览器提供的系统语音。'}</p>
      <details><summary>录音来源与许可</summary>
        ${Object.values(RECORDING_SOURCES).map(s=>`<p>${link(s.link,s.label)} · ${link(s.license,s.licenseName)}</p>`).join("")}
        <p>原录音保留说话人的读法，已调整裁剪和音量，并转为 MP3。</p>
        ${synthIndices.size?`<p>合成发音由 ${link("https://github.com/OHF-Voice/piper1-gpl","Piper")} 生成。英式采用 ${link("https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_GB/vctk/medium/MODEL_CARD","VCTK")}（训练数据 CC BY 4.0），美式采用 ${link("https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/ljspeech/medium/MODEL_CARD","LJ Speech")}（公有领域训练数据）。</p>`:""}
      </details>
    </section>
    <form id="settingsForm" class="panel setting">
      <h2>每日计划</h2>
      <div class="form-grid"><label class="field">每日新词<input class="control" type="number" id="newGoal" min="1" max="300" value="${s.newGoal}" required></label>
        <label class="field">每日复习上限<input class="control" type="number" id="reviewGoal" min="0" max="1000" value="${s.reviewGoal}" required></label>
        ${select("settingScope","默认词书范围",activeScopes(),s.scope)}${select("settingOrder","默认出词顺序",ORDER,s.order)}
        ${select("settingCutoff","每日结算（北京时间）",{0:"00:00",1:"次日 01:00"},s.cutoff)}</div>
      <div class="actions"><button type="submit" class="button primary">保存设置</button></div>
    </form>
    <section class="panel setting">
      <h2>进度备份</h2><p>同一浏览器里的标准版和墨水屏版共用进度。更换设备、浏览器或网站域名时，可导入 JSON 恢复。</p>
      <p>备份包含两种模式的题目顺序、答题位置、学习记录、收藏、笔记、统计、偏好和自定义词书。</p>
      <div class="actions">${button("导出全部数据","export",{type:"primary",i:"download"})}${button("导入备份","import",{i:"upload"})}${canTransferBackup()?button("下载离线网页","offline",{type:"ghost",i:"download"}):""}</div>
      <div class="actions">${canTransferBackup()?button("手机扫码备份","backup-qr",{type:"ghost"}):""}${button("查看备份文本","backup-text")}${button("粘贴备份文本","paste-backup")}</div>
    </section>
    <section class="panel setting">
      <h2>自定义词书</h2><p>可导入 CSV、TSV 或 JSON。CSV/TSV 前两列依次是英文和中文，JSON 格式为 <code>[{"en":"word","zh":"释义"}]</code>。已加入 ${number(state.custom.length)} 词。</p>
      <div class="actions">${button("导入词书","import-words",{i:"upload"})}</div>
    </section>
    <section class="panel setting">
      <h2>词库与排序依据</h2>
      <p>英语四六级大纲版本以中国教育考试网为准。收录 ${number(vocabData.meta.main)} 个大纲主词条和 ${number(vocabData.meta.derived)} 个附表派生词。其中 ${number(vocabData.meta.cet6)} 个大纲主词条带六级新增标记。</p>
      <p>释义优先级综合常用词性、词库常用义和重点词人工整理。词频排序使用多种英语考试的试卷语料，重点排序另参考 2020–2025 年六级语料和词汇难度。</p>
      <details><summary>查看来源与许可</summary><p>${link(SOURCES.outline,"中国教育考试网 · 考试大纲")} · ${link(SOURCES.vocab,"CETVocabulary")} · ${link("https://creativecommons.org/licenses/by-nc-sa/4.0/","CC BY-NC-SA 4.0")}</p>
      <p>${link(SOURCES.freq,"六级真题词频统计")} · ${link(SOURCES.ecdict,"ECDICT")} · ${link(SOURCES.wordnet,"Princeton WordNet")} · ${link(SOURCES.tatoeba,"Tatoeba")}</p>
      <p>词族、近义和形近参考由词典数据整理，语料搭配仅供回顾用法。例句出处和作者标在单词详情中。</p>
      <p>${button("查看版权声明","licenses",{type:"small-button ghost"})}</p></details>
    </section>`;
}
let activeAudio;
const failedRecordings = new Set();
const RECORDING_SOURCES = Object.fromEntries([
  ["mary", {
    label:"Mary Maury / WimsEdu",
    link:"https://fsi-languages.yojik.eu/audiocollections/detailled/eng-wims-mary/readme.txt",
    license:"https://creativecommons.org/licenses/by/3.0/us/",
    licenseName:"CC BY 3.0 US"
  }],
  ["commons", {
    label:"Betsy Megas / Dvortygirl",
    link:"https://fsi-languages.yojik.eu/audiocollections/detailled/eng-wcp-us/readme.txt",
    license:"https://creativecommons.org/licenses/by/2.0/fr/",
    licenseName:"CC BY 2.0 FR"
  }],
  ["assert", {
    label:"Neskaya",
    link:"https://commons.wikimedia.org/wiki/File:En-us-assert.ogg",
    license:"https://creativecommons.org/licenses/by-sa/3.0/",
    licenseName:"CC BY-SA 3.0"
  }]
]);
function recordingFor(word) {
  if (state.settings.audioMode==="system") return null;
  const key = word.en.toLowerCase();
  const clips = vocabData.recordings;
  if (!clips || !has(clips,key)) return null;
  const [filename, source, original, dialect="en-US", detailedCredit] = clips[key];
  const embedded = vocabData.embeddedRecordings?.[key];
  const src = embedded ? "data:audio/mpeg;base64,"+embedded
    : location.protocol==="file:" || vocabData.offline ? "" : "recordings/"+filename;
  if (!src || failedRecordings.has("recordings/"+filename)) return null;
  const [label,link,licenseName,license,ipa] = detailedCredit || [];
  const credit = detailedCredit ? {label,link,licenseName,license} : RECORDING_SOURCES[source];
  return { key:"recordings/"+filename, src, credit, original, dialect, ipa:ipa || (source==="assert"?"/əˈsɝt/":"") };
}
function pronunciationClip(word) {
  const recording = recordingFor(word);
  if (recording) return recording;
  if (state.settings.audioMode==="system" || !Number.isInteger(word.synthIndex) || location.protocol==="file:" || vocabData.offline) return null;
  const dialect = state.settings.dialect;
  const src = `synth/${dialect}/${word.synthIndex}.mp3`;
  return failedRecordings.has(src)?null:{key:src,src,dialect,synthetic:true};
}
function pronunciationLine(word) {
  const recording=pronunciationClip(word);
  const ipa = recording?.ipa || word.ipa;
  const region = recording?.dialect==="en-GB"?"英式":"美式";
  const label = recording?.ipa ? region+"音标" : ipa ? "词库音标" : "";
  const credit = recording?.credit;
  const sourceUrl = recording?.original
    ? "https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(recording.original) : credit?.link;
  const recordingLabel = credit
    ? `<span class="audio-credit" title="${escape(credit.label)} · ${escape(credit.licenseName)} · 已调整音量">${link(sourceUrl,region+"真人")}</span>`
    : recording?.synthetic?`<span class="audio-credit">${region}合成</span>`:"";
  return `<p class="pronunciation card-ipa">${ipa?`<span title="${label}">${escape(ipa)}</span>`:""}${recordingLabel}</p>`;
}
function stopRecording() {
  const old = activeAudio;
  activeAudio = null;
  old?.pause();
}
function playWord(word,quiet=false) {
  const recording = pronunciationClip(word);
  if (!recording) { pronounce(word.en,quiet); return; }
  stopRecording();
  if (speechSystem?.speaking || speechSystem?.pending) speechSystem.cancel();
  const audio = new Audio(recording.src);
  activeAudio = audio;
  if (state.settings.speechRate!==".94") audio.playbackRate=Number(state.settings.speechRate);
  audio.onended=()=>{
    if (audio===activeAudio) activeAudio=null;
  };
  function fallback(policy=false) {
    if (audio!==activeAudio) return;
    stopRecording();
    if (policy) {
      if (!quiet) notify("浏览器阻止了自动播放，请再点一次发音按钮。");
      return;
    }
    failedRecordings.add(recording.key);
    pronounce(word.en,quiet);
  }
  audio.onerror=()=>fallback();
  audio.play()?.catch(error=>fallback(error.name==="NotAllowedError"));
}
let activeUtterance;
function englishVoices() {
  return (speechSystem?.getVoices() || []).filter(v=>/^en(?:[-_]|$)/i.test(v.lang));
}
function voiceKey(v) {
  return v.voiceURI || v.name;
}
function voicePreference(v) {
  const nativeApple = isApple && (/com\.apple/i.test(v.voiceURI) || /^(Samantha|Alex|Ava|Allison|Evan|Daniel|Serena|Kate|Oliver|Tom|Zoe|Susan|Moira|Karen|Tessa|Lee|Jamie|Arthur|Martha)\b/i.test(v.name));
  const quality = /premium|enhanced|natural|neural/i.test(v.name+" "+v.voiceURI);
  const exact = v.lang.replace("_","-").toLowerCase()===state.settings.dialect.toLowerCase();
  const naturalOnline = quality&&!v.localService&&location.protocol!=="file:"&&navigator.onLine;
  return Number(exact)*24 + Number(nativeApple)*36 + Number(quality)*8 + Number(naturalOnline)*13 +
    Number(!!v.localService)*6 + Number(!!v.default)*2 - Number(/espeak|festival/i.test(v.name))*16;
}
function autoVoice(voices) {
  const available = (location.protocol==="file:"||!navigator.onLine) && voices.some(v=>v.localService)
    ? voices.filter(v=>v.localService) : voices;
  return available.slice().sort((a,b)=>voicePreference(b)-voicePreference(a))[0];
}
function currentVoice(voices) {
  return voices.find(v=>voiceKey(v)===state.settings.voice && (v.localService||navigator.onLine)) || autoVoice(voices);
}
function refreshVoiceSettings() {
  const menu = $("settingVoice");
  if (!menu) return;
  const voices = englishVoices();
  const known = new Set();
  const list = voices.slice().sort((a,b)=>voicePreference(b)-voicePreference(a));
  const choices = list.filter(v=>{
    const key=voiceKey(v);
    if (known.has(key)) return false;
    known.add(key);
    return true;
  }).map(v=>`<option value="${escape(voiceKey(v))}">${escape(v.name)} · ${escape(v.lang)}${v.localService?" · 本机":""}</option>`);
  menu.innerHTML = '<option value="">系统优选</option>'+choices.join("");
  menu.value = known.has(state.settings.voice)?state.settings.voice:"";
  const voice=currentVoice(voices);
  if (state.settings.audioMode==="recorded" && synthIndices.size) {
    $("voiceStatus").textContent = "真人录音优先 · 合成 MP3 补齐内置词";
  } else {
    const sourceLabel = state.settings.audioMode==="recorded"?"录音优先 · 备用":"系统语音";
    $("voiceStatus").textContent = voice ? sourceLabel+" · "+voice.name+" · "+voice.lang :
      speechSystem?sourceLabel+" · 浏览器英语默认音色":sourceLabel+" · 当前浏览器音色不可用";
  }
}
function pronounce(text, quiet=false) {
  stopRecording();
  if (!speechSystem || !("SpeechSynthesisUtterance" in window)) {
    if (!quiet) notify("这个浏览器环境暂时无法朗读。");
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = currentVoice(englishVoices());
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang || state.settings.dialect;
  utterance.rate = Number(state.settings.speechRate);
  utterance.onend = () => {
    if (activeUtterance===utterance) activeUtterance=null;
  };
  utterance.onerror = event => {
    if (activeUtterance===utterance) activeUtterance=null;
    if (!quiet && !["canceled","interrupted"].includes(event.error)) notify("这一语音暂不可用，可到设置里试听另一种英语语音。");
  };
  if (speechSystem.speaking || speechSystem.pending) speechSystem.cancel();
  activeUtterance=utterance;
  speechSystem.speak(utterance);
}
function speak(id, quiet=false) {
  const word = byId.get(id);
  if (word) playWord(word,quiet);
}
function download(text,name,mime="application/json") {
  const url = URL.createObjectURL(new Blob([text],{type:mime+";charset=utf-8"}));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  // Some readers wait for a native confirmation before reading the object URL.
  setTimeout(()=>URL.revokeObjectURL(url),10*60*1000);
}
function exportData(contents=serializeBackup()) {
  try {
    download(contents,"六级词房-完整备份-"+dayKey()+".json");
    notify("已发起备份下载，请在浏览器的下载列表确认。");
  } catch {
    notify("当前浏览器无法发起下载，可使用扫码备份或复制备份文本。");
  }
}
function serializeBackup(spaces=2) {
  return JSON.stringify({ format:FORMAT,version:SCHEMA,exportedAt:new Date().toISOString(),wordbook:vocabData.meta,state },null,spaces);
}
function showBackupText(paste) {
  if (paste) {
    setupDialog("粘贴备份文本",`<form id="pasteBackupForm" class="setting">
      <label class="field">备份 JSON<textarea id="backupText" class="control" rows="6" required></textarea></label>
      <div class="actions"><button type="submit" class="button primary">读取备份</button></div></form>`);
    return;
  }
  setupDialog("备份文本",`<p>可以长按文本，全选并复制。</p>
    <label class="field">备份 JSON<textarea id="backupText" class="control" rows="6" readonly>${escape(serializeBackup())}</textarea></label>
    <div class="actions">${button("复制备份文本","copy-backup",{type:"primary"})}</div>`);
}
async function copyBackup() {
  const field = $("backupText");
  if (!field) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(field.value);
      notify("已复制备份文本。");
      return;
    }
  } catch { /* Fall back to selection in readers without clipboard permissions. */ }
  field.focus();
  field.select();
  let copied = false;
  try { copied = document.execCommand("copy"); } catch { /* Leave the text selected. */ }
  notify(copied?"已复制备份文本。":"已选中备份文本，可长按复制。");
}

const TRANSFER_CHUNK = 840;
const TRANSFER_MAX_PARTS = 120;
const TRANSFER_STORAGE = STORAGE_KEY+"-qr-parts";
const TRANSFER_HASH = /^#backup=([a-z0-9]{8,32})\.(\d{1,3})\.(\d{1,3})\.([A-Za-z0-9+$-]{1,840})$/;
let outgoingBackup, receivedBackup, backupToolsPromise;
const canTransferBackup = () => !vocabData.offline && /^https?:$/.test(location.protocol);

function loadBackupTools() {
  if (!backupToolsPromise) {
    backupToolsPromise = Promise.all([["qrcode.min.js","qrcode"],["lz-string.min.js","LZString"]].map(([filename,name])=>new Promise((resolve,reject)=>{
      if (window[name]) { resolve(); return; }
      const script = document.createElement("script");
      script.src = new URL("assets/backup/"+filename,location.href).href;
      script.onload = () => window[name]?resolve():reject(Error(filename));
      script.onerror = () => { script.remove(); reject(Error(filename)); };
      document.head.append(script);
    }))).catch(error=>{backupToolsPromise=undefined;throw error;});
  }
  return backupToolsPromise;
}

function renderBackupCode() {
  const {id,parts,index} = outgoingBackup;
  const url = new URL("./",location.href);
  url.hash = `backup=${id}.${index+1}.${parts.length}.${parts[index]}`;
  const code = window.qrcode(0,"M");
  code.addData(url.href,"Byte");
  code.make();
  $("backupQrSymbol").innerHTML = code.createSvgTag({cellSize:4,margin:16,scalable:true});
  $("backupQrCount").textContent = `${index+1} / ${parts.length}`;
  $("backupQrPrevious").disabled = index===0;
  $("backupQrNext").disabled = index===parts.length-1;
}

async function showBackupCode() {
  const snapshot = serializeBackup(0);
  setupDialog("手机扫码备份",'<p>正在准备二维码…</p>');
  const preparing = $("dialogTitle");
  try {
    await loadBackupTools();
    if (!$('dialog').open || $("dialogTitle")!==preparing) return;
    const compressed = window.LZString.compressToEncodedURIComponent(snapshot);
    const parts = compressed.match(new RegExp(`.{1,${TRANSFER_CHUNK}}`,"g"));
    if (!parts?.length || parts.length>TRANSFER_MAX_PARTS) {
      setupDialog("手机扫码备份",`<p>这份备份太大，适合用 JSON 文件或复制文本转移。</p><div class="actions">${button("查看备份文本","backup-text",{type:"primary"})}</div>`);
      return;
    }
    outgoingBackup = {id:Date.now().toString(36)+Math.random().toString(36).slice(2,9),parts,index:0};
    const instruction = parts.length===1?"用手机相机扫描。打开链接后，可在手机上保存 JSON。":"用手机相机依次扫描每一张，收齐后可在手机上保存 JSON。";
    setupDialog("手机扫码备份",`<p>${instruction}</p>
      <div id="backupQrSymbol" class="backup-qr-symbol" role="img" aria-label="扫码保存学习备份"></div>
      <div class="actions backup-qr-actions">${button("上一张","backup-qr-page",{attrs:'id="backupQrPrevious" data-step="-1"'})}<span id="backupQrCount" aria-live="polite"></span>${button("下一张","backup-qr-page",{attrs:'id="backupQrNext" data-step="1"'})}</div>`);
    renderBackupCode();
  } catch {
    if ($("dialog").open) setupDialog("手机扫码备份",`<p>二维码暂时无法生成，可复制备份文本。</p><div class="actions">${button("查看备份文本","backup-text",{type:"primary"})}</div>`);
  }
}

async function receiveBackupCode() {
  const match = TRANSFER_HASH.exec(location.hash);
  if (!match || !canTransferBackup()) return;
  history.replaceState(null,"",location.pathname+location.search);
  const [,id,indexText,totalText,chunk] = match;
  const index = Number(indexText)-1, total = Number(totalText);
  if (total<1 || total>TRANSFER_MAX_PARTS || index<0 || index>=total) return;

  let saved;
  try { saved=JSON.parse(localStorage.getItem(TRANSFER_STORAGE)); } catch { /* Start a fresh transfer. */ }
  const validSaved = saved?.id===id && Array.isArray(saved.parts) && saved.parts.length===total && Date.now()-saved.updated<86400000;
  const parts = validSaved?saved.parts:Array(total).fill(null);
  parts[index]=chunk;
  let persisted = true;
  try { localStorage.setItem(TRANSFER_STORAGE,JSON.stringify({id,parts,updated:Date.now()})); }
  catch { persisted=false; }
  const count=parts.filter(Boolean).length;
  if (count<total) {
    setupDialog("接收扫码备份",`<p>${persisted?`已接收 ${count} / ${total} 张。请扫描电子书上的下一张二维码。`:"这台设备暂时无法保存多张二维码，请使用备份文本。"}</p>`);
    return;
  }

  try {
    await loadBackupTools();
    const contents=window.LZString.decompressFromEncodedURIComponent(parts.join(""));
    if (!contents || contents.length>35*1024*1024) throw Error("Invalid backup size");
    parseBackup(contents);
    receivedBackup=contents;
    setupDialog("收到学习备份",`<p>可保存为 JSON，或选择恢复到这台设备。</p><div class="actions">
      ${button("保存 JSON","save-received-backup",{type:"primary",i:"download"})}${button("恢复到此设备","open-received-backup")}</div>`);
  } catch {
    setupDialog("接收失败",'<p>请重新扫描电子书上的备份二维码。</p>');
  }
}

async function offlineCopy() {
  try {
    const response = await fetch(new URL("offline.html",location.href),{cache:"no-store"});
    if (!response.ok) throw Error();
    const html = await response.text();
    if (!html.includes('id="vocabulary"') || !html.includes(FORMAT)) throw Error();
    const output = readerView ? html.replace('<html lang="zh-CN"', '<html lang="zh-CN" data-edition="reader"') : html;
    download(output,readerView?"CET6-Wordroom-Reader.html":"CET6-Wordroom.html","text/html");
    notify("已发起离线网页下载，请在浏览器的下载列表确认。");
  } catch {
    notify("暂时无法下载离线网页。");
  }
}
function parseBackup(text) {
  const file = JSON.parse(text);
  if (!object(file) || file.format!==FORMAT || file.version!==SCHEMA) throw Error("请选择六级词房导出的备份 JSON。");
  return sanitize(file.state);
}
function previewBackup(contents) {
  stagedBackup = parseBackup(contents);
  const reviewed = Object.values(stagedBackup.stats).filter(r=>r.spell.attempts+r.card.attempts>0).length;
  const data = number(reviewed)+" 个已练词 · "+number(Object.keys(stagedBackup.log).length)+" 天学习记录";
  setupDialog("恢复进度",`<p>${data}</p><p>导入会把当前浏览器的数据替换成这份备份。可以先保存当前进度。</p>
    <div class="actions">${button("确认恢复","confirm-backup",{type:"primary"})}${button("先导出当前备份","export")}${button("取消","close-dialog",{type:"ghost"})}</div>`);
}
function delimited(text,sep) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i=0; i<text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i+1]==='"') { field += '"'; i++; }
      else if (quoted || !field) quoted = !quoted;
      else field += c;
    } else if (!quoted && (c===sep || c==="\n")) {
      row.push(field.trim());
      field = "";
      if (c==="\n") { rows.push(row); row=[]; }
    } else if (c!=="\r") field += c;
  }
  if (quoted) throw Error("词表中有未闭合的双引号。");
  if (row.length || field) rows.push([...row,field.trim()]);
  return rows;
}
function parseWordFile(text,fileName) {
  const trimmed = text.trim().replace(/^\uFEFF/,"");
  if (fileName.toLowerCase().endsWith(".json") || /^[\[{]/.test(trimmed)) {
    const data = JSON.parse(trimmed);
    return readCustom(Array.isArray(data)?data:data.words);
  }
  const sep = fileName.toLowerCase().endsWith(".tsv") || trimmed.split("\n")[0].includes("\t") ? "\t" : ",";
  const rows = delimited(trimmed,sep);
  return readCustom(rows.filter((row,i)=>i!==0||!["英文","en","word","english"].includes(row[0].toLowerCase())).map(([en,zh])=>({en,zh})));
}
async function receiveFile(event, type) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  if (file.size > 35*1024*1024) { notify("文件超过 35 MB。"); return; }
  try {
    const contents = await file.text();
    if (type==="backup") {
      previewBackup(contents);
    } else {
      stagedWords = parseWordFile(contents,file.name);
      if (!stagedWords.length) throw Error("没有找到含中英文的有效词条。");
      setupDialog("导入词书",`<p>读取到 ${number(stagedWords.length)} 个词。相同英文按此次导入的中文释义更新，学习记录沿用原词条。</p>
        <div class="actions">${button("加入自定义词书","confirm-words",{type:"primary"})}${button("取消","close-dialog",{type:"ghost"})}</div>`);
    }
  } catch (error) { notify(error instanceof SyntaxError?"文件格式有误，请检查后重试。":error.message); }
}
function applyBackup() {
  if (!stagedBackup) return;
  const incoming = stagedBackup;
  stagedBackup = null;
  $("dialog").close();
  state = incoming;
  indexWords(state.custom);
  persist(true);
  render();
  window.scrollTo(0,0);
  notify(storeOk?"已恢复全部学习记录。":"备份已载入当前页面，请保留原备份文件。");
}
function applyWords() {
  if (!stagedWords?.length) return;
  const all = new Map(state.custom.map(w=>[w.id,w]));
  for (const w of stagedWords) all.set(w.id,w);
  if (all.size>25000) { notify("自定义词书最多 25,000 词。"); return; }
  state.custom = [...all.values()];
  stagedWords = null;
  $("dialog").close();
  indexWords(state.custom);
  state.view.wordScope = "custom";
  state.view.wordPage = 1;
  state.view.wordStatus = "all";
  state.view.wordQuery = "";
  navigate("words");
  notify("自定义词书已更新。");
}
function startQuick(mode) {
  if (pending(mode)) {
    state.mode = mode;
    navigate("study");
  } else if (!startRound({...state.settings,pool:"today"},mode)) {
    state.mode = mode;
    navigate("study");
    chooseRound(mode);
  }
}
function toggleStar(id) {
  if (!byId.has(id)) return;
  if (isStarred(id)) delete state.stars[id];
  else state.stars[id] = true;
  persist();
  for (const el of document.querySelectorAll('[data-action="star"]')) {
    if (el.dataset.id!==id) continue;
    const label = isStarred(id)?"取消收藏":"收藏";
    el.setAttribute("aria-label",label);
    el.setAttribute("aria-pressed",String(isStarred(id)));
    el.title = label;
    el.classList.toggle("is-starred",isStarred(id));
  }
  if (state.route==="words" && state.view.wordStatus==="starred") renderWordList();
  notify(isStarred(id)?"已收藏。":"已取消收藏。");
}
function setHint() {
  const round = pickedRound();
  if (state.mode!=="spell"||round?.phase!=="question"||round.historyIndex>=0) return;
  round.hint = true;
  persist();
  renderStudyBody();
  $("spellAnswer")?.focus();
}
function skipWord() {
  const round = pickedRound();
  if (!round?.queue.length || round.historyIndex>=0) return;
  round.skipped++;
  advance();
}
function triggerMode(mode, preset, scope) {
  state.mode = mode;
  navigate("study");
  if (preset || !pending(mode)) chooseRound(mode,preset,scope);
  else focusQuestion();
}
function setView(key,value) {
  state.view[key] = value;
  persist();
  render();
}
function showLicenses() {
  setupDialog("版权与数据许可", `<div class="setting"><p>词汇范围与排序据 CETVocabulary 数据整理并扩展，适用 ${link("https://creativecommons.org/licenses/by-nc-sa/4.0/","CC BY-NC-SA 4.0")}。扩展内容包括大纲派生词、词典释义、语料例句和用法。</p>
    <details open><summary>Princeton WordNet 3.0</summary><pre style="white-space:pre-wrap">${escape(vocabData.licenses.wordnet)}</pre></details>
    <details><summary>ECDICT</summary><pre style="white-space:pre-wrap">${escape(vocabData.licenses.ecdict)}</pre></details>
    <p>${link(SOURCES.freq,"六级真题词频统计 · wangjiuyi543-ui")} · MIT</p>
    <p>Tatoeba 例句及翻译保留贡献者名字与句子链接，适用 ${link("https://creativecommons.org/licenses/by/2.0/fr/","CC BY 2.0 FR")}。</p></div>`);
}
document.addEventListener("click",event=>{
  const menu = $("studyMenu");
  if (menu?.open && !menu.contains(event.target)) menu.open=false;
  const b = event.target.closest("button[data-action]");
  if (!b || b.disabled) return;
  if (menu?.contains(b)) menu.open=false;
  const { action,id,mode,page,value,step } = b.dataset;
  switch(action) {
    case "nav": navigate(page); break;
    case "theme":
      state.theme=document.documentElement.dataset.theme==="dark"?"light":"dark";
      if ($("settingTheme")) $("settingTheme").value=state.theme;
      persist(); renderChrome(); break;
    case "quick": startQuick(mode); break;
    case "open-mode": triggerMode(mode); break;
    case "switch-mode": state.mode=mode; persist(); render(); break;
    case "round-options": chooseRound(state.mode,undefined,undefined,readerView && menu?.contains(b)); break;
    case "close-round-options": closeReaderRoundOptions(); break;
    case "close-dialog": $("dialog").close(); break;
    case "hint": setHint(); break;
    case "reveal": gradeSpelling("reveal"); break;
    case "previous": goPrevious(); break;
    case "next": goNext(); break;
    case "skip": skipWord(); break;
    case "flip": flip(); break;
    case "rate": rate(value); break;
    case "speak": speak(id); break;
    case "test-voice":
      if (state.settings.audioMode==="recorded") speak(synthIndices.size?"cognitive":"assert");
      else pronounce("Assert. A subtle difference.");
      break;
    case "star": toggleStar(id); break;
    case "word-detail": wordDialog(id); break;
    case "word-page": state.view.wordPage+=Number(step); renderWordList(); persist(); window.scrollTo(0,0); break;
    case "word-training": triggerMode(state.mode,value,state.view.wordScope); break;
    case "stats-tab": setView("statsTab",value); break;
    case "history-days": setView("statsDays",Number(value)); break;
    case "weak-training": triggerMode(mode,"weak","all"); break;
    case "weak-list": state.view.wordStatus="weak"; state.view.wordScope="all"; state.view.wordPage=1; state.view.wordQuery=""; navigate("words"); break;
    case "export": exportData(); break;
    case "backup-text": showBackupText(false); break;
    case "paste-backup": showBackupText(true); break;
    case "copy-backup": void copyBackup(); break;
    case "backup-qr": void showBackupCode(); break;
    case "backup-qr-page":
      outgoingBackup.index=bounded(outgoingBackup.index+Number(step),0,outgoingBackup.parts.length-1);
      renderBackupCode();
      break;
    case "save-received-backup": if (receivedBackup) exportData(receivedBackup); break;
    case "open-received-backup": if (receivedBackup) previewBackup(receivedBackup); break;
    case "offline": void offlineCopy(); break;
    case "import": $("loadBackup").click(); break;
    case "import-words": $("loadWords").click(); break;
    case "confirm-backup": applyBackup(); break;
    case "confirm-words": applyWords(); break;
    case "licenses": showLicenses(); break;
  }
});
document.addEventListener("submit",event=>{
  const form = event.target;
  if (form.id==="pasteBackupForm") {
    event.preventDefault();
    try { previewBackup($("backupText").value); }
    catch { notify("备份文本格式有误，请完整粘贴后重试。"); }
    return;
  }
  if (form.id==="spellForm") {
    event.preventDefault();
    gradeSpelling("answer");
  } else if (form.id==="roundForm") {
    event.preventDefault();
    const options={ scope:$("scope").value,pool:$("pool").value,order:$("order").value,batch:Number($("batch").value) };
    const mode=form.dataset.mode;
    if (!chooseWords({...options,order:options.order==="random"?"alphabet":options.order},mode).length) { notify("这个范围暂时没有可练习的词，请调整范围。"); return; }
    if (!$("readerRoundOptions")) $("dialog").close();
    Object.assign(state.settings,options);
    startRound(options,mode);
  } else if (form.id==="settingsForm") {
    event.preventDefault();
    Object.assign(state.settings,{newGoal:Number($("newGoal").value),reviewGoal:Number($("reviewGoal").value),
      scope:$("settingScope").value,order:$("settingOrder").value,cutoff:Number($("settingCutoff").value) });
    persist();
    notify("设置已保存。");
  }
});
document.addEventListener("input",event=>{
  const { id, value, dataset } = event.target;
  if (id==="settingAccent") {
    state.settings.accent=hexColor(value);
    state.settings.palette="custom";
    $("settingPalette").value="custom";
    applyAppearance();
    persist();
  } else if (id==="spellAnswer") {
    pickedRound().draft=value;
    persist();
  } else if (id==="wordSearch") {
    state.view.wordQuery=value;
    state.view.wordPage=1;
    renderWordList();
    persist();
  } else if (id==="wordNote" && byId.has(dataset.id)) {
    if (value.trim()) state.notes[dataset.id]=value;
    else delete state.notes[dataset.id];
    persist();
  }
});
document.addEventListener("change",event=>{
  const { id, value } = event.target;
  if (["wordScope","wordStatus","wordOrder"].includes(id)) {
    state.view[id]=value;
    state.view.wordPage=1;
    renderWordList();
    persist();
  } else if (id==="weakMode") setView("weakMode",value);
  else if (id==="settingTheme") {
    state.theme=pick(value,THEMES,"dark");
    renderChrome();
    persist();
  } else if (id==="settingPalette") {
    state.settings.palette=pick(value,PALETTES,"mint");
    applyAppearance();
    persist();
  } else if (id==="settingDockSide") {
    state.settings.dockSide=pick(value,DOCK_SIDES,"bottom");
    document.body.dataset.dockSide=state.settings.dockSide;
    persist();
  } else if (id==="quickStudyFont" || id==="settingStudyFont") {
    state.settings.studyFont=pick(value,STUDY_FONTS,"standard");
    document.body.dataset.studyFont=state.settings.studyFont;
    persist();
  } else if (id==="settingAudio" || id==="settingVoice" || id==="settingRate" || id==="settingDialect" || id==="settingSpeak") {
    if (id==="settingAudio") state.settings.audioMode=value==="system"?"system":"recorded";
    if (id==="settingVoice") state.settings.voice=safeText(value,250);
    if (id==="settingRate") state.settings.speechRate=pick(value,SPEECH_RATE,".94");
    if (id==="settingSpeak") state.settings.autoSpeak=value==="on";
    if (id==="settingDialect") {
      state.settings.dialect=value==="en-US"?"en-US":"en-GB";
      state.settings.voice="";
    }
    refreshVoiceSettings();
    persist();
  }
});
document.addEventListener("keydown",event=>{
  if (state.route!=="study" || $("dialog").open || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if ($("readerRoundOptions")) {
    if (event.key==="Escape") {
      event.preventDefault();
      closeReaderRoundOptions();
    }
    return;
  }
  const menu=$("studyMenu");
  if (menu?.open) {
    if (event.key==="Escape") {
      menu.open=false;
      menu.querySelector("summary").focus();
    }
    return;
  }
  if (event.target.closest("input,textarea,select")) return;
  const round=pickedRound();
  if (!round||round.phase==="done"||round.historyIndex>=0) return;
  if (state.mode==="card") {
    if (round.phase==="question" && (event.key===" " || event.key==="Enter") && !event.target.closest("button,a,summary")) {
      event.preventDefault();
      flip();
    }
  }
});
window.addEventListener("storage",event=>{
  if (event.key!==STORAGE_KEY || !event.newValue || event.newValue===lastSaved) return;
  try {
    const next = sanitize(JSON.parse(event.newValue));
    const field = document.activeElement;
    const fieldId = ["spellAnswer","wordSearch","wordNote"].includes(field?.id) ? field.id : "";
    const selection = fieldId ? [field.selectionStart,field.selectionEnd] : [];
    state=next;
    lastSaved=event.newValue;
    indexWords(state.custom);
    render();
    if (fieldId && $(fieldId)) {
      $(fieldId).focus({preventScroll:true});
      if (selection[0]!==null) $(fieldId).setSelectionRange(...selection);
    }
  } catch { /* Keep the open page usable if another tab writes invalid data. */ }
});
$("loadBackup").addEventListener("change",event=>void receiveFile(event,"backup"));
$("loadWords").addEventListener("change",event=>void receiveFile(event,"words"));
$("dialog").addEventListener("close",()=>{
  stagedBackup = null;
  stagedWords = null;
  if (state.detail) { state.detail=""; persist(); }
});
state = openState();
indexWords(state.custom);
persist();
render();

if (state.detail) wordDialog(state.detail);
window.addEventListener("hashchange",()=>void receiveBackupCode());
void receiveBackupCode();

speechSystem?.addEventListener?.("voiceschanged",refreshVoiceSettings);
prefersDark.addEventListener?.("change",()=>{
  if (state.theme==="system") renderChrome();
});
