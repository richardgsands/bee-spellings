import { Pad } from './pad.js';
import { readHandwriting } from './recognize.js';
import { deviceId, track } from './analytics.js';
import { evaluateRead, hint, letterErrors, marks, RULE_HINTS } from './feedback.js';
import * as speech from './speech.js';
import * as store from './words.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
// Like pick, but never the same one twice in a row.
const lastPicked = new Map();
function pickFresh(arr) {
  let i = Math.floor(Math.random() * arr.length);
  if (arr.length > 1 && i === lastPicked.get(arr)) i = (i + 1 + Math.floor(Math.random() * (arr.length - 1))) % arr.length;
  lastPicked.set(arr, i);
  return arr[i];
}

let cfg = store.load();
let session = null;
let pad = null;

// ---------- bee ----------
const beeTpl = $('bee-tpl');
document.querySelectorAll('[data-bee]').forEach((el) => el.append(beeTpl.content.cloneNode(true)));

function beeMood(mood, motion = '') {
  const bee = $('coach-bee');
  bee.className = `bee bee-coach mood-${mood}`;
  if (motion) {
    void bee.offsetWidth; // restart animation
    bee.classList.add(motion);
  }
}

// ---------- sounds ----------
let audio = null;
function tone(freqs, dur = 0.12, type = 'sine') {
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audio.currentTime;
    freqs.forEach((f, i) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + i * dur);
      g.gain.exponentialRampToValueAtTime(0.18, t0 + i * dur + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (i + 1) * dur + 0.15);
      o.connect(g).connect(audio.destination);
      o.start(t0 + i * dur);
      o.stop(t0 + (i + 1) * dur + 0.2);
    });
  } catch { /* audio is optional */ }
}
const chime = () => tone([523, 659, 784, 1047], 0.1, 'triangle');
const boop = () => tone([392, 330], 0.14, 'sine');

function confetti(bits = ['🐝', '🍯', '⭐', '🌼', '✨']) {
  const box = $('confetti');
  for (let i = 0; i < 26; i++) {
    const el = document.createElement('i');
    el.textContent = pick(bits);
    el.style.left = Math.random() * 100 + 'vw';
    el.style.setProperty('--x', (Math.random() * 200 - 100) + 'px');
    el.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    el.style.setProperty('--d', (1.4 + Math.random() * 1.2) + 's');
    el.style.animationDelay = Math.random() * 0.3 + 's';
    box.append(el);
    setTimeout(() => el.remove(), 3200);
  }
}

// ---------- screens ----------
function show(id) {
  closeConfirm();
  endParty();
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
  if (id === 'home') { if (updateReady) return location.reload(); renderHome(); }
  if (id === 'learn') renderLearn();
  if (id === 'settings') renderSettings();
}
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { speech.stop(); show(b.dataset.go); }));

function list() { return store.activeList(cfg); } // the list open in Grown-ups
function inScope() { return store.practiceWords(cfg); }
function persist() { store.save(cfg); speech.configure(cfg); pad?.setFingerMode(cfg.fingerMode); }

function renderHome() {
  const count = (l) => l.words.filter((w) => w.w.trim()).length;
  // Newest first: built-in weeks are in order and new lists are added at the end.
  $('home-list').innerHTML = [...cfg.lists].reverse()
    .map((l) => `<option value="${esc(l.id)}">${esc(l.name)} · ${count(l)} word${count(l) === 1 ? '' : 's'}</option>`)
    .join('');
  $('home-list').value = cfg.selectedListIds[0];
  $('btn-start').disabled = !inScope().length;
  const tricky = store.trickyWords(cfg);
  $('btn-tricky').classList.toggle('hidden', !tricky.length);
  $('btn-tricky').textContent = `🔁 Tricky words (${tricky.length})`;
}

function renderLearn() {
  const box = $('learn-words');
  box.innerHTML = '';
  const words = inScope();
  for (const l of store.selectedLists(cfg)) {
    const section = document.createElement('section');
    section.className = 'learn-list';
    section.innerHTML = `<h3>${esc(l.name)}</h3>${l.note ? `<p class="rule-note">${esc(l.note)}</p>` : ''}<div class="honeycomb"></div>`;
    const comb = section.querySelector('.honeycomb');
    for (const w of words.filter((x) => x.listId === l.id)) {
      const b = document.createElement('button');
      b.textContent = w.w;
      b.addEventListener('click', async () => {
        b.classList.add('speaking');
        const word = speech.spoken(w.w, w.say);
        await speech.say(word, cfg.readSentence && w.sentence);
        b.classList.remove('speaking');
      });
      comb.append(b);
    }
    box.append(section);
  }
}

// ---------- practise ----------
// `full`: a whole-list test (not tricky words), so all-right-first-time earns the big celebration.
function startSession(words, { full = false } = {}) {
  if (!words.length) return;
  // Least recently shown words first (random among equals), so every word gets a turn.
  const shownAt = (w) => cfg.stats[w.listId]?.[w.w]?.shownAt || 0;
  let pool = store.shuffle(words).sort((a, b) => shownAt(a) - shownAt(b));
  if (cfg.perGo > 0) pool = store.shuffle(pool.slice(0, cfg.perGo));
  // `words` is the queue of goes; a word missed or peeked at goes back in a little later,
  // until it's spelled right first time. `byWord` tracks each word's goes.
  const byWord = new Map(pool.map((w) => [w.w, { w: w.w, first: null, goes: 0, done: false }]));
  session = { words: pool, i: 0, byWord, flowers: 0, jars: 0, greet: true, full: full && pool.length === words.length };
  track('start', { lists: cfg.selectedListIds, words: pool.length });
  show('practise');
  if (!pad) pad = new Pad($('pad'), { fingerMode: cfg.fingerMode, onChange: updateButtons });
  showScore();
  presentWord();
}

function current() { return session.words[session.i]; }

// Said once at the start of each test.
function greetingText() {
  const name = (cfg.childName || '').trim();
  const hello = isChristmas() ? 'Merry Christmas' : 'Hello';
  return `${hello}${name ? ' ' + name : ''}, are you ready to do some spellings?`;
}

function sayWord() {
  const w = current();
  const word = speech.spoken(w.w, w.say);
  const greeting = session.greet ? greetingText() : '';
  session.greet = false;
  return speech.say(greeting, `Can you write… ${word}?`, cfg.readSentence && w.sentence);
}

function setBubble(html, { good = false } = {}) {
  $('bubble-text').innerHTML = html;
  $('bubble').classList.toggle('good', good);
}

function presentWord() {
  Object.assign(session, { attempt: 1, unclear: 0, peeked: false, revealed: false, finished: false });
  store.markShown(cfg, current().listId, current().w);
  pad.clear();
  $('reveal').classList.add('hidden');
  $('bubble-read').classList.add('hidden');
  $('btn-misread').classList.add('hidden');
  $('btn-next').classList.add('hidden');
  $('btn-check').classList.remove('hidden');
  renderProgress();
  beeMood('smile');
  const rec = session.byWord.get(current().w);
  const n = [...session.byWord.values()].filter((r) => r.goes).length + 1;
  setBubble(rec.goes
    ? `Here's a tricky one again! Listen carefully, then write the word you hear! 👂✏️`
    : `Word ${n} of ${session.byWord.size}. Listen carefully, then write the word you hear! 👂✏️`);
  updateButtons();
  sayWord();
}

function renderProgress() {
  const p = $('progress');
  p.innerHTML = '';
  const now = current().w;
  for (const r of session.byWord.values()) {
    const el = document.createElement('i');
    if (r.done) el.className = r.first === 2 ? 'r2' : 'r1';
    else if (r.w === now) el.className = 'now';
    else if (r.goes) el.className = 'r0';
    p.append(el);
  }
}

function updateButtons(busy = false) {
  if (!session) return;
  const empty = !pad || pad.isEmpty;
  $('btn-check').disabled = busy === true || empty;
  $('btn-undo').disabled = busy === true || empty || session.finished;
  $('btn-clear').disabled = busy === true || empty || session.finished;
  $('btn-peek').disabled = busy === true || session.finished || session.revealed;
  $('btn-hear').disabled = busy === true;
}

// Scoring: a jar of honey for each word right first time in this go, without peeking;
// a flower for any other correct spelling (after a mistake, a peek, or when the word comes back).
function showScore(bump = {}) {
  $('flowers').textContent = session.flowers;
  $('score').textContent = session.jars;
  for (const [id, on] of [['flower-box', bump.flower], ['jar-box', bump.jar]]) {
    if (!on) continue;
    const el = $(id);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
}

// Does a correct answer now also win a jar? Only on the word's first go in this test, first try, no peek.
function winsJar() {
  return session.attempt === 1 && !session.peeked && session.byWord.get(current().w).goes === 0;
}

const praise = [
  ['Bee-utiful!', 'Beautiful!'],
  ['Buzz-tastic!', 'Buzztastic!'],
  ['Hive five! 🖐️', 'Hive five!'],
  ['Un-bee-lievable!', 'Unbelievable!'],
  ['Sweet as honey!', 'Sweet as honey!'],
  ["You're the bee's knees!", "You're the bee's knees!"],
  ['Brilliant!', 'Brilliant!'],
  ['Fantastic!', 'Fantastic!'],
  ['Spot on!', 'Spot on!'],
];

// What Bumble says after a right answer. Each takes the word as HTML and as said aloud,
// and gives [bubble HTML, spoken]. Jar lines are for right first time; flower lines for the rest.
const jarLines = [
  (h, s) => [`You got <b>${h}</b> right first time! Here's a jar of honey 🍯`, `You got ${s} right first time! Here's a jar of honey.`],
  (h, s) => [`You spelled <b>${h}</b> perfectly. Have a jar of honey! 🍯`, `You spelled ${s} perfectly. Have a jar of honey!`],
  (h, s) => [`That's exactly how to spell <b>${h}</b>. Another jar of honey for the hive! 🍯`, `That's exactly how to spell ${s}. Another jar of honey for the hive!`],
  (h) => [`Right first time with <b>${h}</b>! A jar of honey for you 🍯`, `Right first time! A jar of honey for you.`],
  (h, s) => [`Every letter of <b>${h}</b> is right! That's a jar of honey 🍯`, `Every letter of ${s} is right! That's a jar of honey.`],
  (h) => [`Nailed it! <b>${h}</b> earns you a jar of honey 🍯`, `Nailed it! That earns you a jar of honey.`],
];
const flowerLines = [
  (h, s) => [`You've got <b>${h}</b> now. Here's a flower 🌸`, `You've got ${s} now. Here's a flower.`],
  (h, s) => [`Well done for sticking with it! <b>${h}</b> is right. Have a flower 🌸`, `Well done for sticking with it! ${s} is right. Have a flower.`],
  (h, s) => [`That's it, <b>${h}</b>! A flower for you 🌸`, `That's it, ${s}! A flower for you.`],
  (h) => [`Yes! <b>${h}</b> is spelled correctly. A flower for the hive 🌸`, `Yes! That's spelled correctly. A flower for the hive.`],
  (h, s) => [`You spelled <b>${h}</b> correctly this time. Here's a flower 🌸`, `You spelled ${s} correctly this time. Here's a flower.`],
];
const STREAK_SAYS = new Set([3, 5, 10, 15, 20, 25, 30]);

function finishWord(score) {
  const w = current();
  const rec = session.byWord.get(w.w);
  const stats = (cfg.stats[w.listId] ||= {});
  // Remember how things were, in case a grown-up says Bumble misread it.
  const jar = score === 2 && rec.goes === 0, flower = score > 0 && !jar;
  session.undo = { flower, jar, rec: { ...rec }, stat: stats[w.w] && { ...stats[w.w] }, inserted: -1 };
  session.finished = true;
  session.flowers += flower;
  session.jars += jar;
  store.record(cfg, w.listId, w.w, score, rec.goes === 0);
  if (rec.goes === 0) rec.first = score;
  rec.goes++;
  if (score === 2) rec.done = true;
  else {
    // Try it again after one other word (straight away if it's the only one left).
    const at = Math.min(session.i + 2, session.words.length);
    session.words.splice(at, 0, w);
    session.undo.inserted = at;
  }
  store.save(cfg);
  showScore({ flower, jar });
  renderProgress();
  $('btn-check').classList.add('hidden');
  $('btn-next').classList.remove('hidden');
  updateButtons();
}

function correct() {
  const w = current();
  const score = session.attempt === 1 && !session.peeked ? 2 : 1;
  const [praiseHTML, praiseSpoken] = pickFresh(praise);
  beeMood('happy', 'dance');
  const jar = winsJar();
  session.streak = jar ? (session.streak || 0) + 1 : 0;
  const [lineHTML, lineSpoken] = pickFresh(jar ? jarLines : flowerLines)(esc(w.w), speech.spoken(w.w, w.say));
  const streak = STREAK_SAYS.has(session.streak) ? `That's ${session.streak} in a row!` : '';
  setBubble(`${praiseHTML} ${lineHTML}${streak ? ` <b>${streak}</b> 🔥` : ''}`, { good: true });
  $('reveal').classList.add('hidden');
  $('bubble-read').classList.add('hidden');
  $('btn-misread').classList.add('hidden');
  chime();
  confetti();
  speech.say(praiseSpoken, lineSpoken, streak);
  finishWord(score);
}

function revealHTML(target, read) {
  const mk = marks(target, read);
  const tiles = (arr, cls) => `<div class="tiles ${cls}">${arr.map((x) =>
    `<span class="${x.ok ? '' : 'bad'} ${x.missing ? 'missing' : ''}">${esc(x.ch)}</span>`).join('')}</div>`;
  return `<span>Bumble read:</span>${tiles(mk.read, 'read')}<span>The word is:</span>${tiles(mk.target, 'target')}`;
}

function wrong(read) {
  const w = current();
  boop();
  pad.dim();
  // First mistake: show the side-by-side comparison straight away (with the rule hint
  // when a spelling rule applies). Only a completely different word gets a hint first.
  const h = session.attempt === 1 ? hint(w.w, read) : null;
  const ruleHint = h && RULE_HINTS.has(h.rule);
  const differentWord = h && ['different', 'empty'].includes(h.rule);
  if (session.attempt === 1 && differentWord) {
    const lead = 'Good try!';
    beeMood('oops', 'wiggle');
    setBubble(`${lead} ${h.html} Have another go! 💪`);
    speech.say(lead, h.speak, 'Have another go!');
    session.attempt = 2;
  } else if (session.attempt <= 2) {
    const close = h && letterErrors(w.w, read) <= 2;
    const lead = ruleHint ? `${h.html} ` : close ? 'So close! ' : h ? 'Good try! ' : '';
    const leadSpoken = ruleHint ? `${h.speak} ` : lead;
    beeMood('think', 'wiggle');
    setBubble(`${lead}Let's look at it together. The <span style="color:var(--leaf)">green</span> letters are the ones to fix. Copy it carefully, then press Check!`);
    const r = $('reveal');
    r.innerHTML = revealHTML(w.w, read);
    r.classList.remove('hidden');
    session.revealed = true;
    session.attempt = 3;
    speech.say(`${leadSpoken}Let's look at it together. Copy it carefully, then press check.`);
  } else {
    beeMood('smile');
    setBubble(`Good try! This one is tricky. We'll come back to <b>${esc(w.w)}</b> in a moment. 🌼`);
    speech.say(`Good try! We'll come back to this one in a moment.`);
    finishWord(0);
  }
  updateButtons();
}

// Read the writing with Claude (exact letters).
async function readPad(target) {
  const r = await readHandwriting(pad.toPNGBase64(), {
    target,
    device: deviceId(),
    save: cfg.shareSamples !== false,
    ink: pad.toInk(),
    area: { w: pad.width, h: pad.height },
  });
  return evaluateRead(target, r.read, r.unclear);
}

function showRead(read) {
  $('bubble-read').innerHTML = `Bumble read: <b>${esc(read)}</b>`;
  $('bubble-read').classList.toggle('hidden', !read);
}

async function check() {
  if (!session || session.finished) return;
  if (pad.isEmpty) {
    beeMood('think', 'wiggle');
    setBubble('Write the word in the box first! ✏️');
    return;
  }
  const w = current();
  updateButtons(true);
  $('bubble-read').classList.add('hidden'); // the last reading is out of date now
  $('checking').classList.remove('hidden');
  beeMood('think');
  let res;
  try {
    res = await readPad(w.w);
  } catch (err) {
    console.warn('Reader unavailable', err);
    beeMood('think', 'wiggle');
    if (err.code === 'rate_limited' || err.code === 'busy') {
      setBubble(`Phew, lots of checking! Bumble needs a quick breather. Wait a minute, then press <b>Check</b> again. 🐝`);
      speech.say(`Phew, lots of checking! Bumble needs a quick breather. Wait a minute, then press check again.`);
    } else {
      setBubble(`Bumble is taking a little break right now 💤 Your writing is safe – press <b>Check</b> again in a few minutes. (If it keeps happening, check the Wi-Fi.)`);
      speech.say(`Bumble is taking a little break right now. Press check again in a few minutes.`);
    }
    updateButtons();
    return;
  } finally {
    $('checking').classList.add('hidden');
  }
  session.checkedAttempt = session.attempt;
  if (res.status === 'correct') return correct();
  $('btn-misread').classList.remove('hidden');
  // Claude couldn't make out a letter: ask once for a neater go, then treat the reading
  // as a normal answer (an unclear reading says nothing about whether the spelling is right).
  if (res.status === 'unclear' && ++session.unclear < 2) {
    beeMood('think', 'wiggle');
    pad.dim();
    setBubble(`I couldn't quite read one of your letters. Can you write it again a bit neater? 🔍`);
    showRead(res.read);
    speech.say(`I couldn't quite read one of your letters. Can you write it again a bit neater?`);
    return updateButtons();
  }
  if (res.status === 'empty') {
    beeMood('think', 'wiggle');
    pad.dim();
    setBubble(`Hmm, I couldn't read any letters. Try writing a bit bigger, sitting on the bold line. 🔍`);
    speech.say(`Hmm, I couldn't read that. Try writing a bit bigger.`);
    return updateButtons();
  }
  wrong(res.read);
  showRead(res.read);
}

// A grown-up says the writing was right and Bumble misread it.
function misread() {
  if (!session) return;
  const u = session.finished && session.undo;
  if (u) { // the word had already been scored as "not yet": undo that
    const w = current();
    session.flowers -= u.flower;
    session.jars -= u.jar;
    if (u.inserted >= 0) session.words.splice(u.inserted, 1);
    Object.assign(session.byWord.get(w.w), u.rec);
    if (u.stat) cfg.stats[w.listId][w.w] = u.stat; else delete cfg.stats[w.listId][w.w];
  }
  session.finished = false;
  session.attempt = session.checkedAttempt || session.attempt;
  track('misread', { target: current().w, read: $('bubble-read').textContent.replace('Bumble read: ', '') });
  correct();
}

function next() {
  session.i++;
  if (session.i >= session.words.length) return showResults();
  presentWord();
}

const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
// "7 jars of honey 🍯 and 5 flowers 🌸", leaving out anything there are none of.
function prizesText({ jars, flowers }, emoji = true) {
  const bits = [];
  if (jars) bits.push(plural(jars, 'jar of honey', 'jars of honey') + (emoji ? ' 🍯' : ''));
  if (flowers) bits.push(plural(flowers, 'flower') + (emoji ? ' 🌸' : ''));
  return bits.join(' and ');
}

function showResults() {
  speech.stop();
  const results = [...session.byWord.values()];
  const total = results.length;
  const firstTime = results.filter((r) => r.first === 2).length;
  const pct = firstTime / total;
  const name = (cfg.childName || '').trim();
  const comma = name ? `, ${name}` : '';
  $('results-title').textContent = pct === 1 ? 'Perfect! Buzz-tastic!' : pct >= 0.7 ? 'Bee-utiful work!' : 'Well done for trying!';
  const prizes = prizesText(session);
  $('results-sub').textContent = prizes ? `You collected ${prizes}` : '';
  $('results-list').innerHTML = results.filter((r) => r.goes).map((r) => r.first === 2
    ? `<li class="r2">⭐ ${esc(r.w)}</li>`
    : `<li class="r${r.done ? 1 : 0}">🔁 ${esc(r.w)} <small>(${r.goes} goes)</small></li>`).join('');
  const tricky = results.filter((r) => r.goes && r.first < 2);
  $('btn-results-tricky').classList.toggle('hidden', !tricky.length);
  show('results');
  track('finish', { words: total, goes: session.words.length, firstTime, flowers: session.flowers, jars: session.jars, full: session.full });
  if (pct === 1 && session.full && total > 1) return celebrate(total, name);
  if (pct >= 0.7) { confetti(); chime(); }
  // Said aloud: no emoji (voices read them out), no "0 flowers", and the name if we know it.
  const opener = pct === 1 ? `Buzz-tastic${comma}!` : pct >= 0.7 ? `Beautiful work${comma}!` : `Well done for trying${comma}!`;
  const howMany = pct === 1
    ? `You got every word right first time.`
    : `You got ${firstTime} out of ${total} right first time, and you kept going until you'd spelled ${total - firstTime === 1 ? 'the tricky one' : 'the tricky ones'} too.`;
  const spokenPrizes = prizesText(session, false);
  speech.say(opener, howMany, spokenPrizes && `That's ${spokenPrizes} for Bumble's hive!`);
}

// ---------- full marks: Bumble flies round the hive ----------
function celebrate(total, name) {
  const lists = [...new Set(session.words.map((w) => w.listId))].map((id) => cfg.lists.find((l) => l.id === id)?.name).filter(Boolean);
  $('party-sub').textContent = `All ${total} words${lists.length === 1 ? ` from ${lists[0]}` : ''}, and every one right first time. You earned ${prizesText(session)}!`;
  $('party').classList.remove('hidden');
  chime();
  [0, 900, 1800].forEach((ms) => setTimeout(() => confetti(isChristmas() ? ['❄️', '⭐', '🍯', '🎄', '✨'] : undefined), ms));
  const comma = name ? `, ${name}` : '';
  speech.say(`Hooray${comma}! You spelled all ${total} words right first time!`,
    isChristmas() ? `That's the best Christmas present Bumble could wish for!` : `Bumble is doing a happy dance around the hive!`);
}
function endParty() { $('party').classList.add('hidden'); }

// ---------- peek ----------
let peekTimer = null;
function peek() {
  if (!session || session.finished) return;
  session.peeked = true;
  const ms = 3000;
  $('peek-word').textContent = current().w;
  const bar = $('peek-bar');
  bar.classList.remove('run'); void bar.offsetWidth;
  bar.style.setProperty('--peek-ms', ms + 'ms');
  bar.classList.add('run');
  $('peek').classList.remove('hidden');
  clearTimeout(peekTimer);
  peekTimer = setTimeout(closePeek, ms);
}
function closePeek() {
  clearTimeout(peekTimer);
  $('peek').classList.add('hidden');
}

// ---------- grown-ups (press and hold) ----------
// ---------- in-page confirm and notices (no browser pop-ups) ----------
let openPop = null;
function closeConfirm() {
  openPop?.remove();
  openPop = null;
  document.removeEventListener('pointerdown', outsidePop, true);
  document.removeEventListener('keydown', escPop, true);
}
function outsidePop(e) { if (openPop && !openPop.contains(e.target)) closeConfirm(); }
function escPop(e) { if (e.key === 'Escape') closeConfirm(); }

// A small box under the button asking to confirm; `onYes` runs only if they press the yes button.
function confirmInline(anchor, message, yesLabel, onYes, { danger = false } = {}) {
  closeConfirm();
  const pop = document.createElement('div');
  pop.className = 'confirm-pop';
  pop.setAttribute('role', 'dialog');
  pop.innerHTML = `<p>${esc(message)}</p><div class="row">
    <button class="btn btn-small" data-no>Cancel</button>
    <button class="btn btn-small ${danger ? 'btn-danger' : 'btn-honey'}" data-yes>${esc(yesLabel)}</button></div>`;
  pop.querySelector('[data-no]').addEventListener('click', closeConfirm);
  pop.querySelector('[data-yes]').addEventListener('click', () => { closeConfirm(); onYes(); });
  document.body.append(pop);
  const r = anchor.getBoundingClientRect();
  const left = Math.min(Math.max(16, r.left + window.scrollX), window.scrollX + document.documentElement.clientWidth - pop.offsetWidth - 16);
  pop.style.left = left + 'px';
  pop.style.top = (r.bottom + window.scrollY + 8) + 'px';
  openPop = pop;
  setTimeout(() => {
    document.addEventListener('pointerdown', outsidePop, true);
    document.addEventListener('keydown', escPop, true);
  });
  pop.querySelector('[data-yes]').focus();
}

// A short message under the Save & share buttons.
let noticeTimer = null;
function notice(text, { bad = false } = {}) {
  const el = $('share-notice');
  el.textContent = text;
  el.classList.toggle('bad', bad);
  el.classList.remove('hidden');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.classList.add('hidden'), 6000);
}

function holdButton(btn, ms, done) {
  let raf = 0, start = 0;
  const step = (t) => {
    const p = Math.min(1, (t - start) / ms);
    btn.style.setProperty('--p', p);
    if (p >= 1) { cancel(); done(); } else raf = requestAnimationFrame(step);
  };
  const cancel = () => { cancelAnimationFrame(raf); btn.style.setProperty('--p', 0); };
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); start = performance.now(); raf = requestAnimationFrame(step); });
  for (const t of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(t, cancel);
}

function renderSettings() {
  showVersion();
  const sel = $('list-select');
  sel.innerHTML = cfg.lists.map((l) => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join('');
  sel.value = list().id;
  $('list-name').value = list().name;
  $('list-note').value = list().note || '';
  $('per-go').value = String(cfg.perGo);
  $('child-name').value = cfg.childName || '';
  $('read-sentence').checked = cfg.readSentence;
  $('share-samples').checked = cfg.shareSamples !== false;
  $('finger-mode').value = cfg.fingerMode;
  $('rate').value = cfg.rate;
  $('reader-status').textContent = '';
  $('btn-del-list').disabled = cfg.lists.length < 2;
  renderVoices();
  renderWordRows();
}

// "claude-haiku-5-5" -> "Claude Haiku 5.5"
function modelName(id) {
  const m = /^claude-([a-z]+)-(\d+)(?:-(\d+))?/.exec(id || '');
  if (!m) return id || 'Claude';
  return `Claude ${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]}${m[3] ? '.' + m[3] : ''}`;
}

// Send a small typed sample to the Claude reader to check the code works.
async function testReader() {
  const status = (text) => { $('reader-status').textContent = text; };
  const c = document.createElement('canvas');
  c.width = 360; c.height = 140;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#000'; ctx.font = '80px Andika, sans-serif';
  ctx.fillText('bees', 40, 100);
  status('Testing…');
  try {
    const r = await readHandwriting(c.toDataURL('image/png').split(',')[1], { target: 'bees', device: deviceId(), save: false });
    status(`Working ✓ – ${modelName(r.model)} read “${r.read}”.`);
  } catch (err) {
    const why = { rate_limited: 'too many checks – wait a minute' }[err.code];
    status(`Not working: ${why || err.message}. Bumble can't check writing until it's working again.`);
  }
}

function renderVoices() {
  const voices = speech.englishVoices();
  const label = (v) => {
    const q = speech.quality(v);
    return `${v.name}${q && !v.name.includes(q) ? ` (${q})` : ''} – ${v.lang}`;
  };
  const natural = voices.find((v) => speech.quality(v) && /en[-_]GB/i.test(v.lang));
  const auto = natural ? label(natural) : 'the iPad’s own English (UK) voice';
  $('voice').innerHTML =
    `<option value="">Automatic (${esc(auto)})</option>` +
    `<option value="${speech.SYSTEM}">The iPad’s own English (UK) voice (from Settings)</option>` +
    voices.map((v) => `<option value="${esc(v.voiceURI)}">${esc(label(v))}</option>`).join('');
  $('voice').value = cfg.voiceURI || '';
  $('voice-tip').classList.toggle('hidden', !!natural);
  $('voice-list').innerHTML = voices.length
    ? voices.map((v) => `<li>${esc(label(v))}${v.localService ? '' : ' · online'}<br><code>${esc(v.voiceURI)}</code></li>`).join('')
    : '<li>None reported yet – try again in a moment.</li>';
}

// "3 of 5": goes spelled right first time (no peeking), out of all goes.
function tally(word) {
  const s = cfg.stats[list().id]?.[word];
  return s?.goes ? `${s.firstRight || 0} of ${s.goes}` : '–';
}

function renderWordRows() {
  const body = $('words-body');
  body.innerHTML = '';
  list().words.forEach((w, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="text" class="word-input" value="${esc(w.w)}" autocapitalize="off" autocorrect="off" spellcheck="false"></td>
      <td><input type="text" value="${esc(w.sentence || '')}" placeholder="—"></td>
      <td><input type="text" class="say-input" value="${esc(w.say || '')}" placeholder="—" autocapitalize="off" autocorrect="off" spellcheck="false"></td>
      <td class="tally">${tally(w.w)}</td>
      <td><button class="del" aria-label="Remove word">🗑️</button></td>`;
    const [word, sentence, sayAs] = tr.querySelectorAll('input');
    sayAs.addEventListener('change', () => { w.say = sayAs.value.trim(); persist(); speech.say(speech.spoken(w.w, w.say)); });
    word.addEventListener('change', () => { w.w = word.value.trim(); persist(); });
    sentence.addEventListener('change', () => { w.sentence = sentence.value.trim(); persist(); });
    tr.querySelector('.del').addEventListener('click', () => { list().words.splice(i, 1); persist(); renderWordRows(); });
    body.append(tr);
  });
  countWords();
}

function countWords() {
  const n = list().words.length;
  $('word-count').textContent = `${n} word${n === 1 ? '' : 's'} in this list`;
}

function bindSettings() {
  $('list-select').addEventListener('change', (e) => { cfg.activeListId = e.target.value; persist(); renderSettings(); });
  $('list-name').addEventListener('change', (e) => { list().name = e.target.value.trim() || 'My words'; persist(); renderSettings(); });
  $('list-note').addEventListener('change', (e) => { list().note = e.target.value.trim(); persist(); });
  const newListRow = (open) => {
    $('new-list-row').classList.toggle('hidden', !open);
    if (open) { $('new-list-name').value = ''; $('new-list-name').focus(); }
  };
  const createList = () => {
    const l = { id: store.newId(), name: $('new-list-name').value.trim() || 'New spellings', note: '', words: [] };
    cfg.lists.push(l);
    cfg.activeListId = l.id;
    persist();
    newListRow(false);
    renderSettings();
    $('add-words').focus();
  };
  $('btn-new-list').addEventListener('click', () => newListRow(true));
  $('btn-new-list-create').addEventListener('click', createList);
  $('btn-new-list-cancel').addEventListener('click', () => newListRow(false));
  $('new-list-name').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') createList();
    if (e.key === 'Escape') newListRow(false);
  });
  $('btn-del-list').addEventListener('click', (e) => {
    if (cfg.lists.length < 2) return;
    confirmInline(e.currentTarget, `Delete the list “${list().name}”?`, 'Delete', () => {
      if (store.isBuiltIn(list().id)) cfg.removedBuiltIns.push(list().id);
      cfg.lists = cfg.lists.filter((l) => l.id !== list().id);
      cfg.activeListId = cfg.lists[0].id;
      store.tidySelection(cfg);
      persist();
      renderSettings();
    }, { danger: true });
  });
  $('btn-add-words').addEventListener('click', () => {
    const have = new Set(list().words.map((w) => w.w.toLowerCase()));
    for (const w of store.parseWords($('add-words').value)) {
      if (have.has(w.toLowerCase())) continue;
      have.add(w.toLowerCase());
      list().words.push({ w, sentence: '' });
    }
    $('add-words').value = '';
    persist();
    renderWordRows();
  });
  $('btn-test-reader').addEventListener('click', testReader);
  $('per-go').addEventListener('change', (e) => { cfg.perGo = Number(e.target.value); persist(); });
  $('child-name').addEventListener('change', (e) => { cfg.childName = e.target.value.trim(); persist(); });
  $('read-sentence').addEventListener('change', (e) => { cfg.readSentence = e.target.checked; persist(); });
  $('share-samples').addEventListener('change', (e) => { cfg.shareSamples = e.target.checked; persist(); });
  $('finger-mode').addEventListener('change', (e) => { cfg.fingerMode = e.target.value; persist(); });
  $('voice').addEventListener('change', (e) => { cfg.voiceURI = e.target.value; persist(); });
  $('rate').addEventListener('change', (e) => { cfg.rate = Number(e.target.value); persist(); });
  $('btn-test-voice').addEventListener('click', () => speech.say('Hello! I am Bumble the bee. Can you write… happier?'));
  $('btn-export').addEventListener('click', () => {
    const data = JSON.stringify({ app: 'spelling-bee', lists: cfg.lists }, null, 2);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = 'spelling-bee-lists.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  $('import-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const lists = (data.lists || []).filter((l) => l && l.id && l.name && Array.isArray(l.words));
      if (!lists.length) throw new Error('no lists');
      for (const l of lists) {
        l.words = l.words.filter((w) => w && w.w).map((w) => ({ w: String(w.w), sentence: String(w.sentence || ''), say: String(w.say || '') }));
        const i = cfg.lists.findIndex((x) => x.id === l.id);
        if (i >= 0) cfg.lists[i] = l; else cfg.lists.push(l);
      }
      persist();
      renderSettings();
      notice(`Imported ${lists.length} list${lists.length === 1 ? '' : 's'}.`);
    } catch {
      notice('Sorry, that file doesn’t look like a Spelling Bee export.', { bad: true });
    }
  });
  $('btn-clear-stats').addEventListener('click', (e) => {
    confirmInline(e.currentTarget, 'Forget which words were tricky, and the right-first-time tally?', 'Reset progress', () => {
      cfg.stats = {};
      persist();
      renderSettings();
      notice('Progress reset.');
    }, { danger: true });
  });
  $('btn-reset').addEventListener('click', (e) => {
    confirmInline(e.currentTarget, 'Reset all lists and settings back to the start? Your own lists will be deleted.', 'Reset everything', () => {
      cfg = store.defaultConfig();
      persist();
      renderSettings();
      notice('Everything is back to the start.');
    }, { danger: true });
  });
  $('btn-settings-done').addEventListener('click', () => show('home'));
}

// ---------- wiring ----------
$('btn-start').addEventListener('click', () => startSession(inScope(), { full: true }));
$('btn-learn').addEventListener('click', () => show('learn'));
$('home-list').addEventListener('change', (e) => { cfg.selectedListIds = [e.target.value]; persist(); renderHome(); });
$('btn-tricky').addEventListener('click', () => startSession(store.trickyWords(cfg)));
$('btn-again').addEventListener('click', () => startSession(inScope(), { full: true }));
$('btn-results-tricky').addEventListener('click', () => {
  const tricky = new Set([...session.byWord.values()].filter((r) => r.goes && r.first < 2).map((r) => r.w));
  startSession(inScope().filter((w) => tricky.has(w.w)));
});
$('btn-party').addEventListener('click', () => { speech.stop(); endParty(); });
$('btn-hear').addEventListener('click', sayWord);
$('btn-peek').addEventListener('click', peek);
$('peek').addEventListener('click', closePeek);
$('btn-undo').addEventListener('click', () => pad.undo());
$('btn-clear').addEventListener('click', () => pad.clear());
$('btn-check').addEventListener('click', check);
$('btn-next').addEventListener('click', next);
$('btn-quit').addEventListener('click', (e) => {
  const goHome = () => { speech.stop(); closePeek(); show('home'); };
  if (session && [...session.byWord.values()].some((r) => r.goes)) {
    confirmInline(e.currentTarget, 'Stop practising and go home?', 'Go home', goHome);
  } else goHome();
});
holdButton($('btn-grownups'), 1500, () => show('settings'));
window.speechSynthesis?.addEventListener?.('voiceschanged', () => {
  if ($('settings').classList.contains('active')) renderVoices();
});
holdButton($('btn-misread'), 1500, misread);
// Pick up new versions without closing Safari: when the app comes back into view
// (and every few minutes) check version.json, and if it has been bumped,
// reload next time the home screen is showing (never in the middle of a word).
let loadedVersion = null, updateReady = false, liveVersion = null;
function showVersion() {
  $('app-version').textContent = loadedVersion === null ? '' : `Version ${loadedVersion}`
    + (updateReady ? ` (version ${liveVersion} is ready and will load when you go home)` : '');
}
async function latestVersion() {
  const res = await fetch('version.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error('version.json');
  return (await res.json()).version;
}
async function checkForUpdate() {
  if (!navigator.onLine) return;
  try {
    const v = await latestVersion();
    if (loadedVersion === null) loadedVersion = v;
    else if (v !== loadedVersion) { updateReady = true; liveVersion = v; }
  } catch { /* offline or mid-deploy: try again later */ }
  showVersion();
  if (updateReady && $('home').classList.contains('active') && !document.hidden) location.reload();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
window.addEventListener('pageshow', (e) => { if (e.persisted) checkForUpdate(); });
setInterval(checkForUpdate, 3 * 60 * 1000);
checkForUpdate();

// Christmas touches (hat and greeting) appear automatically in December.
function isChristmas() { return new Date().getMonth() === 11; }
document.body.classList.toggle('christmas', isChristmas());

bindSettings();
speech.configure(cfg);
show('home');
track('open');
