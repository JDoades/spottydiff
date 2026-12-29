import { LEVELS, TYPES, KINDS, W, H, levelById, typeById, levelsFor, makePuzzle, dailySpec, goalOf, hit, covers, changed, boxOf, dice, latestEdition, sceneNames, dogScenes, sceneFor, makePicture, side, sideSVG, findChanges } from './engine.js';
import { THINGS, SCENES, MEASURED } from '../art/index.js';
import { render as draw } from './draw.js';
import { inks } from './palette.js';
import { load, save, exportAll, importAll, wipe, DEFAULTS } from './store.js';
import { asked, found as foundAlone, weakest, stuckMoments, marksOf, looksOf } from './coach.js';
import { makeBoard } from './board.js';
import * as fx from './effects.js';
import * as rewards from './rewards.js';
import { bossDay, bossOf } from './boss.js';
import { merge, finished, packScores, unpackScores, cleanSettings } from './merge.js';
import { yearsPlayed, yearIn, spoken, picture as poster, play as playPoster, WIDTH, HEIGHT } from './review.js';
import { ICONS, TIPS, BADGES, LESSONS } from './content.js';
import { RELEASE } from './version.js';

const NAME = 'Spotty Diff';
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app'), tabs = $('#tabs'), sheetWrap = $('#sheet-wrap'), sheet = $('#sheet'), toastEl = $('#toast');
const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const plural = (n, w, p = `${w}s`) => `${n} ${n === 1 ? w : p}`;
const kindOf = (id) => KINDS.find((k) => k.id === id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// ------------------------------------------------------------------- state

let S = { ...DEFAULTS, ...load('settings', {}) };
let games = load('games', []);
let records = load('records', []);
let daily = load('daily', {});       // { date: { 'classic:hard': result } }
let badges = load('badges', {});
let prefs = { type: 'classic', ...load('prefs', {}) };
let replays = load('replays', []);   // the last few finished games, tap by tap
let coach = load('coach', {});
let bosses = load('bosses', {});     // { Sunday's date: result }
let ghosts = load('ghosts', {});     // the pace of each best game
prefs.key ||= Math.random().toString(36).slice(2, 10); // sets the order this device meets the scenes in

let view = 'home';
let g = null;                 // game on screen
let puzzle = null;            // its pictures
let board = null;
let hint = null;
let paused = false, busy = false;
let month = null, day = null; // on the Daily page
let lesson = null;            // worked example on show
let film = null;              // replay being watched
let won = null;               // the last result shown, so it can be opened again
let make = null;              // picture being made for a friend
let statType = 'all';
let installEvent = null;

const saveSettings = () => save('settings', S);
const savePrefs = () => save('prefs', prefs);
savePrefs();
function saveGame() {
  if (!g || g.done) return;
  g.updated = Date.now();
  games = [g, ...games.filter((x) => x.id !== g.id)].slice(0, 30);
  if (!save('games', games.filter((x) => x.kind !== 'photo')) && !saveGame.warned) { saveGame.warned = true; toast('Your browser is blocking storage, so this game won’t be saved.'); }
}
const dropGame = (id) => { games = games.filter((x) => x.id !== id); save('games', games.filter((x) => x.kind !== 'photo')); };

const fmt = (s) => {
  s = Math.floor(s);
  const h = (s / 3600) | 0, m = ((s % 3600) / 60) | 0, x = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
};
const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const niceDay = (k) => fromKey(k).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
const shortDay = (k) => fromKey(k).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const slot = (type, level) => `${type}:${level}`;
const resultsOn = (k) => Object.values(daily[k] || {});
const solvedOn = (k, type, level) => daily[k]?.[slot(type, level)];
const openDaily = (k, type, level) => games.find((x) => x.kind === 'daily' && x.date === k && x.type === type && x.level === level);
/** Today's daily, if they haven't touched it yet. */
const dailyWaiting = (type, level) => !solvedOn(dayKey(), type, level) && !openDaily(dayKey(), type, level);
const streaks = () => rewards.streaks(daily, dayKey());
/** Rewards are worked out from results, so look again whenever there's a new one. */
const standingNow = () => rewards.standing(daily, bosses, dayKey());
let standing = standingNow();
const owned = (kind, v) => !rewards.UNLOCKS.some((u) => u.id === `${kind}:${v}`) || standing.open.includes(`${kind}:${v}`);
const bestTime = (level, type) => records.reduce((b, r) => (r.d === level && (!type || r.v === type) && r.t < b ? r.t : b), Infinity);

// ---------------------------------------------------------------- feedback

const stillMotion = matchMedia('(prefers-reduced-motion: reduce)');
const animated = () => S.motion && !stillMotion.matches;
const buzz = (p) => { if (S.haptics) try { navigator.vibrate?.(p); } catch {} };
let audio = null;
function tone(freqs, len = 0.09, gap = 0.07) {
  if (!S.sounds) return;
  try {
    // On iPhones: obey the silent switch, and play over music instead of stopping it.
    if (!audio && navigator.audioSession) navigator.audioSession.type = 'ambient';
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    freqs.forEach((f, k) => {
      const o = audio.createOscillator(), a = audio.createGain(), t = audio.currentTime + k * gap;
      o.type = 'triangle'; o.frequency.value = f;
      a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(0.14, t + 0.01); a.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(a).connect(audio.destination); o.start(t); o.stop(t + len + 0.02);
    });
  } catch {}
}
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];

let toastTimer;
function toast(msg, action, ms = action ? 9000 : 3200) {
  clearTimeout(toastTimer);
  toastEl.innerHTML = `<span></span>${action ? `<button>${action.label}</button>` : ''}`;
  toastEl.firstChild.textContent = msg;
  if (action) toastEl.lastChild.onclick = () => { hideToast(); action.run(); };
  toastEl.classList.add('on');
  toastTimer = setTimeout(hideToast, ms);
}
const hideToast = () => { toastEl.classList.remove('on'); clearTimeout(toastTimer); };

let sheetClosed = null, returnFocus = null;
function openSheet(html, onClose = null) {
  if (sheetWrap.hidden) returnFocus = document.activeElement;
  sheet.innerHTML = html;
  sheet.scrollTop = 0;
  sheetWrap.hidden = false;
  sheetClosed = onClose;
  sheet.focus({ preventScroll: true });
  guard();
}
function closeSheet() {
  if (sheetWrap.hidden) return;
  sheetWrap.hidden = true;
  sheet.innerHTML = '';
  const cb = sheetClosed; sheetClosed = null;
  returnFocus?.isConnected && returnFocus.focus({ preventScroll: true });
  cb?.();
}
const sheetOpen = () => !sheetWrap.hidden;
const sheetHead = (t) => `<div class="sheet-head"><h2>${t}</h2><button class="icon-btn" data-act="closeSheet" aria-label="Close">${icon('close')}</button></div>`;
function confirmSheet(title, body, yes, fn, danger = true) {
  openSheet(`<h2>${title}</h2><p>${body}</p><div class="stack"><button class="btn ${danger ? 'danger' : 'primary'}" id="yes">${yes}</button><button class="btn" data-act="closeSheet">Cancel</button></div>`);
  $('#yes').onclick = () => { closeSheet(); fn(); };
}
// One spare history entry makes the phone's back gesture step back inside the
// app rather than closing it.
function guard() { try { if (!history.state?.in) history.pushState({ in: 1 }, ''); } catch {} }
addEventListener('popstate', () => {
  if (sheetOpen()) closeSheet();
  else if (hint) closeHint();
  else if (view !== 'home') actions.leave();
  if (view !== 'home') guard();
});

// ----------------------------------------------------------------- theming

const darkQuery = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = S.theme === 'auto' ? (darkQuery.matches ? 'night' : 'day') : S.theme;
  root.dataset.accent = S.accent;
  root.classList.toggle('still', !S.motion);
  fx.confetti(S.confetti);
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}
darkQuery.addEventListener('change', applyTheme);

// ------------------------------------------------------------------- views

const onBoard = () => ['game', 'replay', 'make', 'watch'].includes(view);
function go(v) {
  if (view === 'game' && v !== 'game') { saveGame(); releaseWake(); hideToast(); }
  if (film) { clearTimeout(film.timer); if (v !== 'replay') film = null; }
  if (v !== 'make') make = null;
  if (v !== 'watch' && lesson) { clearTimeout(lesson.timer); lesson = null; }
  fx.stop();
  view = v; hint = null; board = null;
  if (v !== 'home') guard();
  render();
  scrollTo(0, 0);
}
function render() {
  document.body.dataset.view = view;
  tabs.hidden = onBoard();
  if (!tabs.hidden) tabs.innerHTML = [['home', 'Play', 'tabPlay'], ['daily', 'Daily', 'tabDaily'], ['stats', 'Stats', 'tabStats'], ['tips', 'Tips', 'tabTips']]
    .map(([v, n, i]) => `<button data-act="go" data-v="${v}" ${(['choose', 'level'].includes(view) ? 'home' : view) === v ? 'aria-current="page"' : ''}>${icon(i)}<span>${n}</span></button>`).join('');
  ({ home: viewHome, choose: viewChoose, level: viewLevel, daily: viewDaily, stats: viewStats, tips: viewTips, game: viewGame, replay: viewReplay, make: viewMake, watch: viewWatch })[view]();
}
const pageHead = (t) => `<header class="page-head"><h1>${t}</h1><button class="icon-btn" data-act="settings" aria-label="Settings">${icon('gear')}</button></header>`;

/** A blot with one spot for the first level, up to seven for the last. */
const SPOTS = [[12, 12], [7.5, 7.5], [16.5, 16.5], [16.5, 7.5], [7.5, 16.5], [12, 5], [12, 19]];
const spots = (n, on = true) => `<svg class="spots ${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><circle class="blot" cx="12" cy="12" r="11.5"/>${SPOTS.slice(0, n).map(([x, y]) => `<circle class="dot" cx="${x}" cy="${y}" r="2.3"/>`).join('')}</svg>`;

/** A picture of a scene, small, for buttons and lists. */
const thumbs = new Map();
function thumb(spec, cls = '') {
  const key = JSON.stringify([spec.seed, spec.scene, spec.type, spec.level]);
  if (!thumbs.has(key)) { if (thumbs.size > 40) thumbs.clear(); thumbs.set(key, sideSVG(makePuzzle(spec).pic)); }
  return `<svg class="thumb ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${thumbs.get(key)}</svg>`;
}
/** One drawing on its own, in its first colours unless told otherwise. */
const looks = (name, ink = {}) => ({ ink: { ...Object.fromEntries(Object.entries(THINGS[name].ink || {}).map(([k, l]) => [k, inks(l)[0]])), ...ink } });
const solo = (name, state = looks(name)) => { const [w, h] = THINGS[name].size; return { svg: draw(THINGS[name].art, state), w, h }; };
const put = ({ svg, w, h }, x, y, size, flip) => { const k = size / Math.max(w, h); return `<g transform="translate(${x + (flip ? 1 : -1) * (w * k) / 2} ${y - (h * k) / 2}) scale(${flip ? -k : k} ${k})">${svg}</g>`; };
const firstDog = () => { const dogs = Object.keys(THINGS).filter((n) => /\bdog\b/.test(THINGS[n].of) && /anywhere/.test(THINGS[n].of)).sort(); return dogs[Math.floor(Date.now() / 864e5) % (dogs.length || 1)] || 'hedgehog'; };
/** What each type of game looks like, drawn with things from the library. */
const TYPE_ART = {
  classic: () => put(solo('teapot'), 27, 24, 38) + put(solo('teapot', looks('teapot', { a: 'teal', b: 'yellow' })), 73, 24, 38),
  dog: () => put(solo(firstDog()), 58, 22, 42) + put(solo('bench', looks('bench', { a: 'red' })), 42, 32, 54),
  mirror: () => put(solo('hedgehog'), 26, 25, 36) + put(solo('hedgehog'), 74, 25, 36, true) + '<path class="rule" d="M50 4v42"/>',
  memory: () => put(solo('mug'), 34, 26, 32) + '<rect class="back" x="56" y="8" width="34" height="34" rx="7"/><path class="q" d="M68 21a5 5 0 1 1 7.5 4.300c-1.8 1-2.5 2-2.5 4M73 34.500v.1"/>',
  torch: () => `<rect class="night" x="4" y="2" width="92" height="46" rx="8"/><circle class="glow" cx="50" cy="25" r="20"/>${put(solo('kite'), 50, 25, 32)}`,
  odd: () => [0, 1, 2, 3].map((k) => put(solo('tulip', looks('tulip', { a: k === 2 ? 'yellow' : 'red' })), 17 + k * 22, 25, 38)).join(''),
};
const typeArt = (id) => `<svg class="type-art" data-of="${id}" viewBox="0 0 100 50" aria-hidden="true">${TYPE_ART[id]()}</svg>`;

const sceneName = (id) => SCENES[id]?.name || '';
const titleOf = (x) => (x.kind === 'boss' ? bossOf(x.date).name : x.kind === 'photo' ? 'Your photo' : x.kind === 'made' ? 'From a friend' : x.kind === 'practice' ? 'Practice' : x.kind === 'tour' ? (x.type === 'classic' ? 'First picture' : `How ${typeById(x.type).name} works`) : levelById(x.level).name);
const thumbOf = (x) => (x.kind === 'photo' ? `<img class="thumb" src="${x.images[0]}" alt="">` : x.type === 'odd' ? `<span class="thumb plain">${typeArt('odd')}</span>` : thumb(x.spec));
const kinds = (act, now, opts = TYPES) => `<div class="seg grid" role="group" aria-label="Type of game">${opts.map((v) => `<button data-act="${act}" data-v="${v.id}" aria-pressed="${now === v.id}">${v.name}</button>`).join('')}</div>`;
const progress = (x) => `${x.found.length} of ${x.goal}`;

/** A box for each level, showing how that day's picture went. */
function levelBoxes(type, k) {
  const levels = levelsFor(type);
  return `<div class="boxes ${levels.length === 5 ? 'by5' : ''}" role="group" aria-label="Level">${levels.map((l) => {
    const r = solvedOn(k, type, l.id), open = openDaily(k, type, l.id);
    return `<button data-act="playDaily" data-k="${k}" data-v="${type}" data-d="${l.id}" class="${r ? (r.on ? 'done' : 'late') : open ? 'open' : ''}" aria-label="${l.name}, ${r ? `finished in ${fmt(r.t)}` : open ? `${progress(open)} found` : 'not played yet'}">${r ? icon('tick') : spots(LEVELS.indexOf(l) + 1)}<strong>${l.name}</strong><span class="num">${r ? fmt(r.t) : open ? progress(open) : 'Play'}</span></button>`;
  }).join('')}</div>`;
}
/** Shares everything finished that day, once there's something to share. */
function shareDayButton(k) {
  const n = resultsOn(k).length;
  return n ? `<button class="btn wide" data-act="shareDay" data-k="${k}">${icon('share')}Share ${k === dayKey() ? 'today’s' : 'that day’s'} ${n > 1 ? 'results' : 'result'}</button>` : '';
}
/** The day's Easy, Medium and Hard in one type, on the day itself. */
function hatLine(k, type) {
  const got = rewards.hatOn(daily, k, type);
  if (got.length === 3) return `<button class="btn wide" data-act="shareHat" data-k="${k}" data-v="${type}">🎩 Share your hat-trick</button>`;
  return k === dayKey() ? `<p class="hintline">🎩 Finish Easy, Medium and Hard today for a hat-trick.${got.length ? ` ${got.length} of 3 so far.` : ''}</p>` : '';
}
/** The way into a type's own easy first picture. It stands out until they've finished one. */
function lessonLink(type) {
  const { name } = typeById(type);
  return type !== 'classic' && !records.some((r) => r.v === type) ? `<button class="row card learn" data-act="tour" data-v="${type}">${icon('tabTips')}<span class="grow"><strong>New to ${name}?</strong><span>Learn it on a very easy one.</span></span><span class="end">Show me</span></button>`
    : type !== 'classic' ? `<button class="text-btn" data-act="tour" data-v="${type}">How ${name} works</button>` : '';
}

/** Which of today's to play next: the type and level they last played, or the next one up that isn't done. */
function todaysPick() {
  const k = dayKey(), type = prefs.type, ids = levelsFor(type).map((l) => l.id), at = Math.max(0, ids.indexOf(prefs.level || 'breezy'));
  const level = [...ids.slice(at), ...ids.slice(0, at).reverse()].find((d) => !solvedOn(k, type, d)) || ids[at];
  return { k, type, level, spec: dailySpec(k, type, level) };
}

const isNew = () => !records.length && !prefs.taught;
/** Kept to what anyone needs: carry on, or play. This week's boss waits here until it's beaten, but not for someone brand new. */
function viewHome() {
  const cur = games[0], st = streaks().now, today = dayKey();
  const kind = cur && (cur.kind === 'daily' ? `${cur.date === today ? 'Today’s' : 'Daily'} ${typeById(cur.type).name}` : cur.kind === 'normal' ? typeById(cur.type).name : titleOf(cur));
  app.innerHTML = `<div class="home">${pageHead(`<button data-act="about" aria-label="${NAME}. Version and what’s new">${NAME}</button>`)}
  <div class="middle">${cur ? `<button class="continue" data-act="resume" data-id="${cur.id}">${thumbOf(cur)}<span class="grow"><strong>Carry on</strong><span>${kind}</span><span class="num">${progress(cur)} found</span></span></button>` : thumb(dailySpec(today, 'classic', 'breezy'), 'cover')}
  <button class="btn primary play" data-act="play">${icon('play')}Play now</button>
  ${isNew() ? '<button class="btn wide learn-how" data-act="tour">Never played? Learn how</button>' : ''}
  ${st ? `<p class="streak">${icon('flame')}${plural(st, 'day')} in a row</p>` : ''}${isNew() || bosses[bossDay()] || (cur && cur === openBoss(bossDay())) ? '' : bossCard()}${reviewCard()}</div>
  ${standalone() ? `${records.length ? '' : '<button class="text-btn" data-act="bring">Bring my scores from the browser</button>'}<button class="text-btn" data-act="openCopied">Open a copied link</button>` : `<button class="text-btn" data-act="install">Install ${NAME} on this device</button>`}</div>`;
}
const stepHead = (t, back) => `<header class="page-head step"><button class="icon-btn" data-act="go" data-v="${back}" aria-label="Back">${icon('back')}</button><h1>${t}</h1></header>`;
const SIMPLE = ['classic', 'dog', 'odd']; // nothing to learn first
/** First, which game. */
function viewChoose() {
  const last = records.length > 1 && records.at(-1).v;
  const list = (ts) => `<div class="types">${ts.map((t) => `<button class="card" data-act="type" data-v="${t.id}">${typeArt(t.id)}<span class="grow"><strong>${t.name}${t.id === last ? ' <small class="tag">Last played</small>' : ''}</strong><span>${t.blurb}</span></span></button>`).join('')}</div>`;
  app.innerHTML = stepHead('Choose a game', 'home') + `
  ${games.length > 1 ? `<button class="text-btn" data-act="saved">${plural(games.length, 'unfinished picture')}</button>` : ''}
  ${list(SIMPLE.map(typeById))}
  <h2 class="section">With a twist</h2>${list(TYPES.filter((t) => !SIMPLE.includes(t.id)))}
  <h2 class="section">Make your own</h2>
  <div class="duo"><button class="btn" data-act="photo">${icon('camera')}Use a photo</button><button class="btn" data-act="make">${icon('brush')}For a friend</button></div>`;
}
/** Then how hard. */
function viewLevel() {
  const t = typeById(prefs.type);
  app.innerHTML = stepHead('How hard?', 'choose') + `
  <div class="chosen">${typeArt(t.id)}<span class="grow"><strong>${t.name}</strong><span>${t.blurb}</span></span></div>${lessonLink(t.id)}
  <div class="list levels">${levelsFor(t.id).map((l, k) => { const best = bestTime(l.id, t.id); return `<button class="row" data-act="newGame" data-v="${t.id}" data-d="${l.id}">${spots(LEVELS.indexOf(l) + 1)}<span class="grow"><strong>${l.name}</strong><span>${t.blurbs?.[k] || l.blurb}</span></span><span class="end num">${best < Infinity ? `<small>Best</small> ${fmt(best)}` : ''}</span></button>`; }).join('')}</div>`;
}

// ---- the weekly boss

const openBoss = (k) => games.find((x) => x.kind === 'boss' && x.date === k);
const health = (x) => Math.round(100 - (x.found.length / x.goal) * 100);
function bossCard() {
  const b = bossOf(bossDay()), r = bosses[b.k], open = openBoss(b.k);
  return `<button class="row card boss" data-act="boss"><span class="face" aria-hidden="true">${b.face}</span><span class="grow"><strong>${b.name}</strong><span>${r ? `Beaten in ${fmt(r.t)}. A new boss comes on Sunday.` : open ? `${health(open)}% health left` : `This week’s boss. ${levelById(b.level).name} ${typeById(b.type).name}.`}</span></span>${icon(r ? 'tick' : 'next')}</button>`;
}
function playBoss(k = bossDay(), again) {
  const b = bossOf(k), open = openBoss(b.k);
  if (view !== 'game') cameFrom = view === 'daily' ? 'daily' : 'home';
  if (!again && bosses[b.k]) return bossResult(b.k);
  if (open) { g = open; return enterGame(); }
  openGame(b.spec, { kind: 'boss', date: b.k, replay: !!bosses[b.k] });
}
function bossResult(k) {
  const b = bossOf(k), r = bosses[k];
  openSheet(`<div class="result"><p class="face big" aria-hidden="true">${b.face}</p><h2>${b.name}, beaten</h2><p class="time num">${fmt(r.t)}</p><p>${howItWent(r.m, r.h, r.p)}</p>${marksHTML(r.marks, b.type)}
    <div class="stack"><button class="btn primary" data-act="shareBoss" data-k="${k}">${icon('share')}Share result</button><div class="duo"><button class="btn" data-act="bossAgain" data-k="${k}">Play again</button><button class="btn" data-act="closeSheet">Done</button></div></div></div>`);
  rainOn(makePuzzle(b.spec), k);
}
function shareBoss(k) {
  const b = bossOf(k), r = bosses[k];
  if (r) share([`${NAME} weekly boss, ${shortDay(k)}`, `${b.face} ${b.name}, beaten in ${fmt(r.t)}`, scoreLine({ ...r, type: b.type }), '', emojiRows(r.marks, b.type), '', bossLink(k)].join('\n'));
}

// ---- trophies

const CUP = { bronze: 'Bronze', silver: 'Silver', gold: 'Gold' };
const monthName = (m, how = { month: 'long' }) => fromKey(`${m}-01`).toLocaleDateString(undefined, how);
const cup = (c) => `<span class="cup ${c || 'none'}">${icon('cup')}</span>`;
function shelf() {
  const now = dayKey().slice(0, 7), cur = standing.trophies.find((t) => t.month === now) || { month: now, days: 0, next: 10, nextCup: 'bronze', cup: '' }, got = standing.trophies.filter((t) => t.cup && t.month !== now).reverse();
  return `<h2 class="section">Trophies <small>${standing.cups}</small></h2>
  <div class="row card">${cup(cur.cup)}<span class="grow"><strong>${monthName(cur.month)}</strong><span>${plural(cur.days, 'day')} played. ${cur.next ? `${cur.next} more for ${CUP[cur.nextCup].toLowerCase()}.` : 'That’s every single day.'}</span></span></div>
  ${got.length ? `<ul class="shelf">${got.map((t) => `<li>${cup(t.cup)}<strong>${monthName(t.month, { month: 'short', year: '2-digit' })}</strong><span>${t.days} days</span></li>`).join('')}</ul>` : ''}
  <p class="hintline">Finish a daily on 10 days of a month for bronze, 20 for silver, and every day for gold.</p>
  <h2 class="section">Unlocked <small>${standing.open.length} of ${rewards.UNLOCKS.length}</small></h2>
  <ul class="badges unlocks">${rewards.UNLOCKS.map((u) => `<li class="${standing.open.includes(u.id) ? 'got' : ''}">${icon(standing.open.includes(u.id) ? 'tick' : 'lock')}<span><strong>${u.name}</strong><span>${u.how}</span></span></li>`).join('')}</ul>`;
}
/** Everything a win has just earned, for the result page. */
function earned(before, after) {
  const out = [], mon = dayKey().slice(0, 7), was = before.trophies.find((t) => t.month === mon)?.cup, now = after.trophies.find((t) => t.month === mon);
  if (now?.cup && now.cup !== was) out.push({ art: cup(now.cup), name: `${CUP[now.cup]} trophy`, how: `${plural(now.days, 'day')} played in ${monthName(mon)}` });
  if (after.streak.savers > before.streak.savers) out.push({ art: icon('shield'), name: 'Streak saver', how: 'If you miss a day, this keeps your streak going' });
  for (const u of rewards.UNLOCKS) if (after.open.includes(u.id) && !before.open.includes(u.id)) out.push({ art: icon('tick'), name: `${u.name} unlocked`, how: 'Pick it in Settings, under Look and feel' });
  return out;
}

// ---- year in review

/** From Boxing Day until 7 January, the home page offers the year that's ending. */
function reviewCard() {
  const now = new Date(), m = now.getMonth(), d = now.getDate(), year = m === 0 && d <= 7 ? now.getFullYear() - 1 : m === 11 && d >= 26 ? now.getFullYear() : 0;
  return year && yearsPlayed(records).includes(year) ? `<button class="row card review" data-act="review" data-y="${year}">${icon('tabStats')}<span class="grow"><strong>Your ${year} in pictures</strong><span>See your year, and share it.</span></span>${icon('next')}</button>` : '';
}
let shown = null; // the picture of their year that's on show, ready to share the moment it's tapped
async function reviewSheet(year) {
  const all = yearsPlayed(records), y = yearIn(year, records, daily), now = new Date();
  openSheet(sheetHead(`Your ${year}`) + `${all.length > 1 ? `<div class="seg" role="group" aria-label="Year">${all.slice(0, 4).map((v) => `<button data-act="review" data-y="${v}" aria-pressed="${v === year}">${v}</button>`).join('')}</div>` : ''}
    <div class="poster" id="poster"><canvas width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="${esc(spoken(y, fmt))}"></canvas></div>
    <div class="stack"><button class="btn primary" data-act="sharePoster" disabled>${icon('share')}Share picture</button>${animated() ? '<button class="btn" data-act="replayPoster">Play it again</button>' : ''}</div>
    <p class="hintline">Counts what’s saved on this device.</p>`, () => { if (shown?.url) URL.revokeObjectURL(shown.url); shown = null; });
  const box = $('#poster'), mine = (shown = {}), names = [firstDog(), 'teapot', 'hedgehog', 'mug', 'kite', 'tulip'];
  const opts = { hue: +getComputedStyle(document.documentElement).getPropertyValue('--hue') || 84, fmt, site: location.host, soFar: year === now.getFullYear() && (now.getMonth() < 11 || now.getDate() < 26), pictures: await fx.stamps(names.map((n) => solo(n)), 400) };
  if (!box.isConnected) return;
  mine.play = () => { const old = $('canvas', box), fresh = old.cloneNode(); old.replaceWith(fresh); playPoster(fresh, y, opts, animated()); };
  mine.play();
  const blob = await poster(y, opts);
  if (!box.isConnected || !blob) return;
  Object.assign(mine, { file: new File([blob], `spottydiff-${year}.png`, { type: 'image/png' }), url: URL.createObjectURL(blob) });
  $('[data-act=sharePoster]').disabled = false;
}
async function sharePoster() {
  const { file, url } = shown;
  if (navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = url; a.download = file.name; a.click();
  toast('Picture saved.');
}

function viewDaily() {
  const now = new Date(), today = dayKey(), type = prefs.type;
  day = day && day <= today ? day : today;
  month ||= new Date(now.getFullYear(), now.getMonth(), 1);
  const y = month.getFullYear(), m = month.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), s = streaks(), saved = new Set(s.saved);
  let cells = '<i></i>'.repeat(lead);
  for (let d = 1; d <= days; d++) {
    const k = dayKey(new Date(y, m, d)), rs = resultsOn(k), open = games.some((x) => x.kind === 'daily' && x.date === k);
    cells += `<button data-act="pickDay" data-k="${k}" class="${rs.some((r) => r.on) ? 'done' : rs.length ? 'late' : open ? 'open' : ''} ${saved.has(k) ? 'saver' : ''} ${k === today ? 'today' : ''}" aria-pressed="${k === day}" ${k > today ? 'disabled' : ''} aria-label="${niceDay(k)}${rs.length ? `, ${rs.length} finished` : open ? ', in progress' : ''}${saved.has(k) ? ', streak saved' : ''}">${d}</button>`;
  }
  const nextOff = y === now.getFullYear() && m === now.getMonth();
  app.innerHTML = pageHead('Daily') + `
  <div class="day-head"><p>${day === today ? 'Today' : 'Looking back at'}</p><h2>${niceDay(day)}</h2></div>
  ${kinds('typePick', type)}<p class="hintline">${typeById(type).blurb}</p>${levelBoxes(type, day)}
  ${shareDayButton(day)}${hatLine(day, type)}${lessonLink(type)}
  <h2 class="section">Weekly boss</h2>${bossCard()}
  <dl class="figures"><div><dt>Current streak</dt><dd>${s.now}</dd></div><div><dt>Longest streak</dt><dd>${s.best}</dd></div><div><dt>Dailies finished</dt><dd>${Object.keys(daily).reduce((a, k) => a + resultsOn(k).length, 0)}</dd></div></dl>
  <div class="row card savers">${icon('shield')}<span class="grow"><strong>${plural(s.savers, 'streak saver')}</strong><span>${s.savers ? 'Used by itself if you miss a day.' : 'Keeps your streak going if you miss a day.'} ${s.toSaver ? `${plural(s.toSaver, 'more day')} in a row earns ${s.savers ? 'another' : 'one'}.` : 'That’s the most you can hold.'}</span></span></div>
  <div class="cal-head"><button class="icon-btn" data-act="month" data-n="-1" aria-label="Previous month">${icon('back')}</button><h2>${month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2><button class="icon-btn" data-act="month" data-n="1" aria-label="Next month" ${nextOff ? 'disabled' : ''}>${icon('next')}</button></div>
  <div class="cal"><b>M</b><b>T</b><b>W</b><b>T</b><b>F</b><b>S</b><b>S</b>${cells}</div>
  <p class="hintline">Everyone gets the same pictures each day. Finish any one of them on the day to keep your streak going. Tap a date to play one you missed.</p>`;
}

function viewStats() {
  const rs = records.filter((r) => statType === 'all' || r.v === statType), total = rs.reduce((a, r) => a + r.t, 0), clean = rs.filter((r) => !r.m && !r.h).length;
  app.innerHTML = pageHead('Stats') + `
  ${kinds('statType', statType, [{ id: 'all', name: 'Everything' }, ...TYPES])}
  ${rs.length ? `<dl class="figures"><div><dt>Finished</dt><dd>${rs.length}</dd></div><div><dt>No wrong taps or hints</dt><dd>${clean}</dd></div><div><dt>Time played</dt><dd>${total >= 3600 ? `${(total / 3600).toFixed(1)}h` : `${Math.max(1, Math.round(total / 60))}m`}</dd></div></dl>
  <table><thead><tr><th>Level</th><th>Finished</th><th>Best</th><th>Average</th></tr></thead><tbody>${(statType === 'all' ? LEVELS : levelsFor(statType)).map((l) => {
    const a = rs.filter((r) => r.d === l.id);
    return `<tr class="${a.length ? '' : 'none'}"><td>${l.name}</td><td>${a.length}</td><td>${a.length ? fmt(Math.min(...a.map((r) => r.t))) : '–'}</td><td>${a.length ? fmt(a.reduce((x, r) => x + r.t, 0) / a.length) : '–'}</td></tr>`;
  }).join('')}</tbody></table>
  <h2 class="section">Recent</h2><ul class="recent">${rs.slice(-8).reverse().map((r) => `<li><span class="grow"><strong>${typeById(r.v).name}, ${levelById(r.d).name}</strong><span>${new Date(r.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}${r.k ? ', daily' : ''}${r.s ? `, ${sceneName(r.s)}` : ''}${r.m ? `, ${plural(r.m, 'wrong tap')}` : ''}${r.h ? `, ${plural(r.h, 'hint')}` : ''}</span></span><span class="num">${fmt(r.t)}</span>${replays.some((x) => x.id === r.id) ? `<button class="icon-btn" data-act="replay" data-id="${r.id}" data-from="stats" aria-label="Watch this ${levelById(r.d).name} back">${icon('play')}</button>` : ''}<button class="icon-btn" data-act="shareRecord" data-n="${records.indexOf(r)}" aria-label="Share this ${levelById(r.d).name}">${icon('share')}</button></li>`).join('')}</ul>`
    : '<p class="empty">Nothing here yet. Finish a picture and it’ll show up.</p>'}
  ${records.length ? `<button class="btn wide" data-act="review">Your ${yearsPlayed(records)[0]} in pictures</button>` : ''}
  ${shelf()}
  <h2 class="section">Badges <small>${Object.keys(badges).length} of ${BADGES.length}</small></h2>
  <ul class="badges">${BADGES.map((b) => `<li class="${badges[b.id] ? 'got' : ''}">${spots(badges[b.id] ? 7 : 0, !!badges[b.id])}<span><strong>${b.name}</strong><span>${b.how}</span></span></li>`).join('')}</ul>`;
}

/** Before and after, for each kind of change on the Tips page. */
const DEMOS = {
  gone: () => [put(solo('jar'), 30, 25, 34) + put(solo('mug'), 66, 32, 28), put(solo('jar'), 30, 25, 34)],
  colour: () => [put(solo('teapot'), 50, 25, 46), put(solo('teapot', looks('teapot', { a: 'purple' })), 50, 25, 46)],
  swap: () => [put(solo('toaster'), 50, 25, 44), put(solo('teapot', looks('teapot', { a: 'teal' })), 50, 25, 44)],
  size: () => [put(solo('potplant'), 50, 25, 44), put(solo('potplant'), 50, 32, 29)],
  flip: () => [put(solo('hedgehog'), 50, 25, 44), put(solo('hedgehog'), 50, 25, 44, true)],
  moved: () => [put(solo('mug'), 30, 25, 32), put(solo('mug'), 62, 25, 32)],
  part: () => [put(solo('mug'), 50, 25, 38), put(solo('mug', { ...looks('mug'), off: ['handle'] }), 50, 25, 38)],
  any: () => [put(solo('mug'), 50, 25, 38), put(solo('mug', { ...looks('mug'), any: { motif: 1 } }), 50, 25, 38)],
  turn: () => [put(solo('clock'), 50, 25, 44), put(solo('clock', { ...looks('clock'), turn: { minute: 1, hour: 1 } }), 50, 25, 44)],
};
const demo = (kind) => { const [a, b] = DEMOS[kind](); return `<svg class="demo" viewBox="0 0 100 50" aria-hidden="true"><g class="was">${a}</g><g class="now">${b}</g></svg>`; };
function viewTips() {
  const row = (k, sub) => `<button class="tip" data-act="watch" data-k="${k.id}" aria-label="${k.name}. Watch an example">${demo(k.id)}<span class="grow"><strong>${k.name}</strong><span>${sub}</span></span>${icon('play')}</button>`;
  const weak = weakest(coach);
  app.innerHTML = pageHead('Tips') + `
  ${weak.length ? `<h2 class="section first">The ones that catch you out</h2><div class="tiplist">${weak.map((w) => row(kindOf(w.kind), `${plural(w.n, 'hint')} so far`)).join('')}</div>` : ''}
  <h2 class="section ${weak.length ? '' : 'first'}">What can change</h2><p class="hintline top">Tap one to see it found in a real picture, then try it yourself.</p>
  <div class="tiplist">${KINDS.map((k) => row(k, TIPS[k.id])).join('')}</div>
  <h2 class="section">How each game works</h2><p class="hintline top">A very easy picture that shows you what to do.</p>
  <div class="tiplist">${TYPES.map((t) => `<button class="tip" data-act="tour" data-v="${t.id}" aria-label="Learn ${t.name}"><span class="demo">${typeArt(t.id)}</span><span class="grow"><strong>${t.name}</strong><span>${t.blurb}</span></span>${icon('play')}</button>`).join('')}</div>
  <h2 class="section">Good to know</h2><ul class="tips">
    <li>Tap a difference in either picture. It doesn’t have to be exact.</li>
    <li>Pinch to zoom in, and both pictures move together.</li>
    <li>Cross your eyes slightly so the two pictures slide into one. Whatever’s different seems to shimmer.</li>
    <li>The first <strong>Hint</strong> only shows you where to look. It’s free, but it turns that one blue in your result.</li>
    <li>In <strong>Hidden hounds</strong>, look for ears and noses sticking out from behind things. Cats and foxes don’t count.</li>
    <li>With a keyboard: arrows to move, Enter to tap, + and − to zoom, H for a hint, S to swap pictures.</li></ul>`;
}

/** One change of a kind, found a step at a time in a real picture. */
function openExample(k) {
  closeSheet();
  const p = makePuzzle({ type: 'classic', level: 'medium', seed: `show-${k}`, ed: 1, only: k }), c = p.changes.filter((x) => x.k === k).sort((a, b) => (b.size || 0) - (a.size || 0))[0];
  puzzle = { ...p, changes: [c] };
  lesson = { k, at: 0, auto: animated() };
  go('watch');
}
function viewWatch() {
  app.innerHTML = `<div class="game" data-type="classic" data-two data-watch><header class="bar"><button class="icon-btn" data-act="leave" aria-label="Back">${icon('back')}</button><div class="title"><strong>${kindOf(lesson.k).name}</strong><span>Watch how it’s found</span></div></header>
  <div class="board-wrap"><div class="board" id="board"></div></div>
  <div class="tray"><div class="hintbox"><p class="say" id="example-say" aria-live="polite"></p><div class="duo"><button class="btn" id="example-go"></button><button class="btn primary" data-act="practise" data-k="${lesson.k}">Try it</button></div></div></div></div>`;
  board = makeBoard($('#board'), puzzle);
  example(0);
}
function example(at) {
  const mine = lesson, on = board, c = puzzle.changes[0], [x0, y0, x1, y1] = c.box, next = $('#example-go');
  clearTimeout(mine.timer);
  mine.at = at;
  $('#example-say').textContent = [TIPS[mine.k], 'Look closely at this part, first in one picture and then in the other.', kindOf(mine.k).says, 'That’s the one! Now you try.'][at];
  on.spot(at === 1 ? [Math.max(2, x0 - 45), Math.max(2, y0 - 35), Math.min(W - 2, x1 + 45), Math.min(H - 2, y1 + 35)] : null);
  on.rings(at === 3 ? [{ box: c.box }] : [], 0); on.flick(null);
  if (at === 2) { on.zoomTo(c.box); if (animated()) [500, 1000, 1500, 2000, 2500, 3000].forEach((ms, k) => setTimeout(() => { if (lesson === mine && board === on && mine.at === 2) on.flick(k % 2 ? null : 1); }, ms)); } else on.whole();
  if (at === 3 && animated() && c.i >= 0) fx.wiggle(on.panes, c.i);
  next.textContent = at === 3 ? 'Watch again' : 'Next'; next.dataset.act = at === 3 ? 'exampleAgain' : 'exampleNext';
  const roll = () => { mine.timer = setTimeout(() => { if (lesson !== mine) return; if (document.hidden) roll(); else example(at + 1); }, [5000, 3500, 4200][at]); };
  if (mine.auto && at < 3) roll();
}

// -------------------------------------------------------------------- game

const TOUR = LESSONS.classic.spec;
const seedNow = () => Math.random().toString(36).slice(2, 9);
/** The next scene for a new game. Every scene comes round once before any comes back. */
function nextScene(type) {
  if (type === 'odd') return undefined;
  const dog = type === 'dog', n = (prefs[dog ? 'nDog' : 'nPic'] = (prefs[dog ? 'nDog' : 'nPic'] ?? -1) + 1), ed = latestEdition();
  savePrefs();
  return sceneFor(`${prefs.key}${dog ? '-dog' : ''}`, n, ed, dog ? dogScenes(ed) : sceneNames(ed));
}
const zero = () => ({ found: [], t: 0, misses: 0, hints: 0, log: [], told: null, looked: [], noLimit: false });
/** The pictures for a game. Photos carry their own, and made ones say what's changed. */
function picturesFor(x) {
  if (x.kind === 'photo') return { type: 'classic', images: x.images, changes: x.changes };
  if (x.kind === 'made') return madePuzzle(x.spec);
  return makePuzzle(x.spec);
}
function openGame(spec, extra = {}) {
  puzzle = extra.kind === 'photo' ? null : extra.kind === 'made' ? madePuzzle(spec) : makePuzzle(spec);
  g = { id: `${Date.now()}${Math.floor(Math.random() * 1e4)}`, kind: 'normal', type: spec.type || 'classic', level: spec.level, spec, ...zero(), ...extra };
  puzzle ||= picturesFor(g);
  g.goal = goalOf(puzzle);
  g.ghost = g.beat ? { t: g.beat.t, pace: g.beat.pace || null, friend: true } : g.kind === 'normal' || (g.kind === 'daily' && !g.replay) ? myGhost(g.type, g.level) : null;
  enterGame(true);
}
/** The best game so far of this kind, to race against. */
function myGhost(type, level) {
  const t = bestTime(level, type), kept = ghosts[slot(type, level)];
  if (t === Infinity || t < 1) return null;
  if (kept?.t === t) return kept;
  const best = records.find((r) => r.v === type && r.d === level && r.t === t), film = best?.id && replays.find((x) => x.id === best.id);
  return { t, pace: film ? rewards.paceOf(film.log, t) : null };
}
/** Dailies and bosses get the big animations. */
const big = () => g.kind === 'daily' || g.kind === 'boss';
let clockFrom = 0; // the clock waits for the picture to be set out
function enterGame(fresh) {
  hint = null; paused = false; busy = false; won = null;
  if (!fresh) puzzle = picturesFor(g);
  // If an update has changed a picture since, start it again rather than show the wrong rings.
  if (g.goal !== goalOf(puzzle)) Object.assign(g, zero(), { goal: goalOf(puzzle) });
  if (g.kind === 'normal' || g.kind === 'daily') { prefs.level = g.level; prefs.type = g.type; savePrefs(); }
  go('game');
  saveGame();
  keepAwake();
  if (fresh && animated() && board) clockFrom = performance.now() + fx.deal(board.panes, big());
}
/** The first picture of a kind each day is its daily. After that they're ordinary ones. */
const newGame = (type, level) => (dailyWaiting(type, level) ? playDaily(dayKey(), type, level) : openGame({ type, level, seed: seedNow(), ed: latestEdition(), scene: nextScene(type) }));
let cameFrom = 'home';
/** A daily that's already finished shows how it went. From there it can be played `again`. */
function playDaily(k, type, level, again) {
  if (!again && solvedOn(k, type, level)) return dailyResult(k, type, level);
  if (view !== 'game') cameFrom = view === 'daily' ? 'daily' : 'home';
  const open = openDaily(k, type, level);
  if (open) { g = open; return enterGame(); }
  openGame(dailySpec(k, type, level), { kind: 'daily', date: k, replay: !!solvedOn(k, type, level) });
}

const isFound = (n) => g.found.some((f) => f.n === n);
const left = () => g.goal - g.found.length;
function viewGame() {
  const odd = g.type === 'odd', two = !odd && ['classic', 'mirror', 'torch'].includes(g.type);
  app.innerHTML = `<div class="game" data-type="${g.type}" ${two ? 'data-two' : ''} ${g.kind === 'tour' ? 'data-tour' : ''}>
  <header class="bar"><button class="icon-btn" data-act="leave" aria-label="Back">${icon('back')}</button>
    <div class="title"><strong>${titleOf(g)}</strong><span id="sub"></span></div>
    <button class="clock num" id="clock" data-act="pause" ${S.timer || g.beat ? '' : 'hidden'}></button>
    <button class="icon-btn" data-act="menu" aria-label="Game menu">${icon('more')}</button><div class="race ${g.kind === 'boss' ? 'health' : ''}" id="race" role="img" hidden><i></i><b aria-hidden="true">${g.kind === 'boss' ? bossOf(g.date).face : '👻'}</b></div></header>
  <div class="board-wrap"><div class="board" id="board"></div><button id="cover" data-act="pause" hidden>${icon('play')}<strong>Paused</strong><span>Tap to carry on</span></button></div>
  <div class="tray"><div class="pips" id="pips" role="img"></div>
    <div class="tools" id="tools">${odd ? '' : `<button class="tool" data-act="zoomOut" aria-label="Zoom out">${icon('minus')}</button><button class="tool" data-act="zoomIn" aria-label="Zoom in">${icon('plus')}</button>`}
      ${g.type === 'memory' ? `<button class="btn primary swap" data-act="swap" aria-label="See the other picture">${icon('swap')}<span id="which">See the other one</span></button>` : ''}
      <button class="btn hint-btn" data-act="hint">${icon('hint')}Hint</button></div>
    <button class="btn primary wide" id="to-result" data-act="result" hidden>See your result</button>
    <div class="hintbox" id="hintbox" hidden></div></div></div>`;
  if (odd) drawRound(); else board = makeBoard($('#board'), puzzle, { tap: tapped, zoom: (z) => $('[data-act=zoomOut]')?.toggleAttribute('disabled', z <= 1), swapped: (n) => { const w = $('#which'); if (w) w.textContent = n ? 'Back to the first' : 'See the other one'; } });
  if (board && $('[data-act=zoomOut]')) $('[data-act=zoomOut]').disabled = true;
  paint();
}
const ringList = () => g.found.map((f) => ({ box: puzzle.changes[f.n].box, cls: f.how ? 'helped' : '' }));
/** The dogs to look for, as little portraits. On the harder levels they're only shapes. */
function wanted() {
  return puzzle.changes.map((c, n) => {
    const item = puzzle.pic.items[c.i], { svg, w, h } = solo(item.t, item), got = isFound(n);
    return `<span class="dog ${got ? 'got' : LEVELS.findIndex((l) => l.id === g.level) >= 4 && !g.done ? 'shape' : ''}"><svg viewBox="0 0 ${w} ${h}">${svg}</svg></span>`;
  }).join('');
}
function paint(fresh = -1) {
  if (view !== 'game') return;
  if (board) { board.rings(ringList(), fresh); board.spot(hint?.area && !g.done ? hint.area : null); if (g.done) board.lights(); }
  const bits = [], pips = $('#pips'), how = g.found.map((f) => (f.how ? 'helped' : 'got'));
  if (g.kind === 'daily') bits.push(shortDay(g.date));
  if (g.kind === 'boss') bits.push(levelById(g.level).name);
  if (g.kind === 'practice') bits.push(kindOf(g.spec.only).name); else if (puzzle.scene) bits.push(sceneName(puzzle.scene)); else if (g.type === 'odd') bits.push('Odd one out');
  if (g.beat) bits.push(`Beat ${fmt(g.beat.t)}`);
  if (S.limit && !g.noLimit && !g.done) bits.push(`${g.misses} of ${S.limit} wrong taps`);
  $('#sub').textContent = bits.join(', ');
  pips.setAttribute('aria-label', `${g.found.length} of ${g.goal} found`);
  pips.innerHTML = g.type === 'dog' ? wanted() : S.left ? `${Array.from({ length: g.goal }, (_, k) => `<i class="${how[k] || ''} ${k === how.length - 1 && fresh >= 0 ? 'fresh' : ''}"></i>`).join('')}` : `<span>${plural(g.found.length, 'found', 'found')}</span>`;
  $('#cover').hidden = !paused;
  $('.board').classList.toggle('hide', paused);
  $('#tools').hidden = !!hint || g.done;
  $('#to-result').hidden = !g.done || won?.game !== g;
  const box = $('#hintbox'), stop = !hint && !g.done && tourSays();
  box.hidden = !hint && !stop;
  $('.game').toggleAttribute('data-hint', !!hint || !!stop);
  if (hint) paintHint(); else if (stop) box.innerHTML = `<p class="say" aria-live="polite">${stop}</p>`;
  tickLabel(); race();
}
/** The first picture of each game has a few words to go with it. */
const tourSays = () => (g.kind === 'tour' && LESSONS[g.type].says[g.found.length] || '').replace('{n}', g.goal).replace('{left}', left());
/** The line under the title: how far you are, and how far the ghost was by now. For a boss, its health. */
function race() {
  const el = $('#race'), boss = g.kind === 'boss';
  if (!el) return;
  el.hidden = g.done || !(boss || (g.ghost && (g.ghost.friend || S.ghost)));
  if (el.hidden) return;
  const me = Math.round((g.found.length / g.goal) * 100), them = boss ? health(g) : Math.round(rewards.ghostAt(g.ghost, g.t) * 1000) / 10, key = `${me} ${them}`;
  if (el._s === key) return;
  el._s = key;
  el.style.setProperty('--me', `${boss ? them : me}%`); el.style.setProperty('--them', `${them}%`);
  el.setAttribute('aria-label', boss ? `${them}% health left` : `You’ve found ${me}%. ${g.ghost.friend ? 'Your friend' : 'Your best game'} was at ${Math.round(them)}% by now.`);
}

function tapped({ x, y, near, px, py }) {
  if (view === 'make') return pickThing(x, y, near);
  if (view !== 'game' || paused || busy || g.done) return;
  const open = puzzle.changes.map((c, n) => ({ ...c, n })).filter((c) => !isFound(c.n)), k = hit(open, x, y, near);
  if (k >= 0) return find(open[k].n, 0, [px, py]);
  if (hit(puzzle.changes, x, y, near * 0.5) >= 0) return; // already found
  board.slip(x, y);
  const decoy = g.type === 'dog' && [...puzzle.pic.items].reverse().find((i) => covers(i, x, y));
  wrong([x, y], decoy?.dog === 'decoy' ? 'Nice try, but that’s not a dog.' : '');
}
function wrong(at, says) {
  g.misses++;
  g.log.push([Math.round(g.t * 10) / 10, 'm', ...at.map((v) => Math.round(v))]);
  buzz([20, 40, 20]); tone([196, 165]);
  if (says) toast(says);
  saveGame(); paint();
  if (S.limit && !g.noLimit && g.misses >= S.limit && g.kind !== 'tour') limitReached();
}
/** Something's been found: by eye (0), or with a hint (1). */
function find(n, how, at) {
  hint = null;
  g.found.push({ n, how });
  g.log.push([Math.round(g.t * 10) / 10, 'f', n, how, ...(!how && g.looked?.includes(n) ? [1] : [])]);
  buzz(14);
  const last = !left();
  if (!last) { const k = Math.round((g.found.length / g.goal) * (SCALE.length - 3)); tone([SCALE[k], SCALE[k + 2]], 0.13, 0.07); }
  if (!how && g.kind === 'practice') { foundAlone(coach, g.spec.only); save('coach', coach); }
  saveGame(); paint(n < 0 ? -1 : g.found.length - 1);
  if (board && animated()) { const c = puzzle.changes[n]; if (c.i >= 0) fx.wiggle(board.panes, c.i); if (at) fx.puff(...at, g.found.length); }
  if (last) win();
}
function limitReached() {
  g.noLimit = true; saveGame();
  openSheet(`<h2>That’s ${S.limit} wrong taps</h2><p>You’ve used them all up on this picture.</p><div class="stack"><button class="btn primary" data-act="doRestart">Start it again</button><button class="btn" data-act="closeSheet">Keep going anyway</button><button class="btn" data-act="quit">Leave</button></div>`);
}
function restart() {
  g.replay ||= g.done;
  if (g.done) g.id = `${g.id}r`; // the finished game keeps its own replay
  Object.assign(g, zero(), { done: false, revealed: false });
  enterGame(true);
}

// ---- odd one out: a few rounds of cards

function drawRound() {
  board = null;
  const el = $('#board'), n = Math.min(g.found.length, puzzle.rounds.length - 1), r = puzzle.rounds[n], size = r.flips.length, [w, h] = THINGS[r.item.t].size;
  const cols = { 6: 2, 9: 3, 12: 3, 16: 4, 20: 4 }[size], show = [r.item, changed(r.item, r.change)].map((i) => draw(THINGS[i.t].art, i)), done = g.done || g.found.length > n;
  const turned = r.change.k === 'flip' ? r.at : -1;
  el.className = 'board cards';
  el.style.cssText = `--cols:${cols};--rows:${size / cols}`;
  el.innerHTML = r.flips.map((f, k) => { const flip = !!f !== (k === turned); return `<button class="odd ${done && k === r.at ? 'right' : ''}" data-act="card" data-n="${k}" aria-label="Card ${k + 1}"><svg viewBox="-3 -3 ${w + 6} ${h + 6}"><g ${flip ? `transform="translate(${w} 0) scale(-1 1)"` : ''}>${show[k === r.at ? 1 : 0]}</g></svg></button>`; }).join('');
}
async function tapCard(k) {
  if (paused || busy || g.done) return;
  const n = g.found.length, r = puzzle.rounds[n], el = $(`.odd[data-n="${k}"]`);
  if (k !== r.at) { if (animated()) el.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 200); el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 500); return wrong([n, k]); }
  await nextRound(0);
}
async function nextRound(how) {
  const n = g.found.length, r = puzzle.rounds[n], el = $(`.odd[data-n="${r.at}"]`), mine = g;
  busy = true;
  document.querySelectorAll('.odd').forEach((c) => c.classList.toggle('out', c !== el));
  el.classList.add('right');
  if (animated()) { const b = el.getBoundingClientRect(); fx.puff(b.x + b.width / 2, b.y + b.height / 2, n + 1); el.animate([{ transform: 'none' }, { transform: 'scale(1.14) rotate(-4deg)' }, { transform: 'scale(1.06)' }], { duration: 300, fill: 'forwards' }); }
  find(n, how);
  if (g.done) { busy = false; return; }
  await new Promise((res) => setTimeout(res, animated() ? 750 : 350));
  if (g !== mine || view !== 'game') return;
  busy = false;
  drawRound(); paint();
  if (animated()) document.querySelectorAll('.odd').forEach((c, k) => c.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, delay: k * 14, easing: 'ease-out', fill: 'backwards' }));
}

// ---- hints. The first look is free. After that it counts, once for each thing.

function openHint() {
  if (paused || busy || g.done) return;
  hideToast();
  if (g.type === 'odd') {
    const n = g.found.length, r = puzzle.rounds[n], rng = dice(`${g.spec.seed}${n}`), all = r.flips.map((_, k) => k).filter((k) => k !== r.at);
    hint = { n, stage: 0, keep: [r.at, ...rng.shuffle(all).slice(0, Math.floor(r.flips.length / 2) - 1)], text: 'It’s one of these.' };
    document.querySelectorAll('.odd').forEach((c, k) => c.classList.toggle('out', !hint.keep.includes(k)));
  } else {
    // The same one again if they've already been told about it, otherwise the most noticeable that's left.
    const n = g.told != null && !isFound(g.told.n) ? g.told.n : puzzle.changes.map((c, k) => ({ k, size: c.size || 0 })).filter((c) => !isFound(c.k)).sort((a, b) => b.size - a.size)[0].k;
    const [x0, y0, x1, y1] = puzzle.changes[n].box, r = dice(`${g.id}${n}`), w = Math.max(150, x1 - x0 + 50), h = Math.max(120, y1 - y0 + 44);
    const x = Math.min(W - w - 2, Math.max(2, x0 - r.between(0.15, 0.85) * (w - (x1 - x0)))), y = Math.min(H - h - 2, Math.max(2, y0 - r.between(0.15, 0.85) * (h - (y1 - y0))));
    hint = { n, stage: g.told?.n === n ? g.told.stage : 0, area: [x, y, x + w, y + h], text: g.type === 'dog' ? 'There’s a dog somewhere in here.' : 'Something’s different somewhere in here.' };
    if (hint.stage) hint.text = kindOf(puzzle.changes[n].k)?.says || hint.text;
    board.whole();
  }
  if (!(g.looked ||= []).includes(hint.n)) { g.looked.push(hint.n); saveGame(); }
  guard(); paint();
}
function closeHint() { hint = null; document.querySelectorAll('.odd.out').forEach((c) => c.classList.remove('out')); paint(); }
/** Counts a hint, and remembers what sort of thing needed it. */
function spend(stage) {
  const { n } = hint, kind = g.type === 'odd' ? puzzle.rounds[n].change.k : puzzle.changes[n].k;
  if (g.told?.n !== n) { g.hints++; if (kindOf(kind) && g.kind !== 'tour') { asked(coach, kind); save('coach', coach); } }
  g.told = { n, stage };
  hint.stage = stage;
  saveGame();
}
function paintHint() {
  const say = g.type !== 'dog' && g.kind !== 'photo' && g.type !== 'odd' && hint.stage === 0;
  $('#hintbox').innerHTML = `<div class="hint-head"><p aria-live="polite">${hint.text}</p><button class="icon-btn" data-act="hintClose" aria-label="Close">${icon('close')}</button></div>
    <div class="duo">${say ? '<button class="btn" data-act="hintSay">What is it?</button>' : ''}<button class="btn primary" data-act="hintShow">Show me</button></div>`;
}
function sayHint() { spend(1); hint.text = kindOf(puzzle.changes[hint.n].k).says; paint(); }
function showHint() {
  spend(2);
  const { n } = hint;
  if (g.type === 'odd') { hint = null; return nextRound(1); }
  const [at] = board.onScreen(puzzle.changes[n].box);
  find(n, 1, at);
  if (g.type !== 'dog' && !g.done) flick(n);
}
/** Flicks the changed bit back and forth, so that it's obvious what's different. */
function flick(n) {
  const mine = board, box = puzzle.changes[n].box;
  if (!animated()) return;
  mine.zoomTo(box);
  [500, 850, 1200, 1550].forEach((ms, k) => setTimeout(() => { if (board === mine) mine.flick(k % 2 ? null : g.type === 'memory' ? 1 - mine.showing : 1); }, ms));
  setTimeout(() => { if (board === mine) { mine.flick(null); mine.whole(); } }, 2100);
}

// ---- finishing

// Practice, photos, revealed and repeated pictures stay out of the stats.
const ranked = () => !g.revealed && !g.replay && (g.kind === 'normal' || big());
function win() {
  g.done = true; hint = null; won = null;
  dropGame(g.id); hideToast();
  board?.whole(); paint(g.found.length - 1);
  const grand = big() && !g.revealed && animated(), cheer = () => { buzz([20, 60, 20, 60, 60]); tone([523, 659, 784, 1047], 0.22, 0.11); };
  if (!grand) cheer();
  const t = Math.floor(g.t), marks = marksOf(g.log);
  let note = '', fresh = [], hat = false;
  const before = standing;
  if (!g.revealed && ['normal', 'daily', 'challenge', 'boss'].includes(g.kind) && g.type !== 'odd') {
    const { id, type, level, spec, log, goal } = g;
    replays = [{ id, type, level, spec, log, goal, t }, ...replays.filter((x) => x.id !== id)].slice(0, 15);
    save('replays', replays);
  }
  if (g.beat) note = t < g.beat.t ? `You beat ${fmt(g.beat.t)} by ${fmt(g.beat.t - t)}.` : t === g.beat.t ? `A dead heat with ${fmt(g.beat.t)}.` : `${fmt(g.beat.t)} still stands. You were ${fmt(t - g.beat.t)} behind.`;
  if (g.type === 'dog' && !g.revealed) { prefs.dogs = (prefs.dogs || 0) + g.goal; savePrefs(); }
  if (ranked()) {
    const prev = bestTime(g.level, g.type), rec = { id: g.id, d: g.level, v: g.type, t, m: g.misses, h: g.hints, p: looksOf(g.log), b: marks.join(''), at: Date.now(), ...(puzzle.scene ? { s: puzzle.scene } : {}), ...(g.kind === 'daily' ? { k: g.date } : g.kind === 'boss' ? { boss: g.date } : { q: g.spec }) };
    records.push(rec);
    records.slice(0, -20).forEach((x) => delete x.q); // only recent ones can be shared
    records = records.slice(-2000); save('records', records);
    if (g.kind === 'daily' && !solvedOn(g.date, g.type, g.level)) { (daily[g.date] ||= {})[slot(g.type, g.level)] = { t, on: g.date === dayKey(), m: rec.m, h: rec.h, p: rec.p, marks }; save('daily', daily);
      hat = g.date === dayKey() && rewards.HAT.includes(g.level) && rewards.hatOn(daily, g.date, g.type).length === 3; }
    if (g.kind === 'boss' && !bosses[g.date]) { bosses[g.date] = { t, m: rec.m, h: rec.h, p: rec.p, marks }; save('bosses', bosses); }
    if (t > 0 && t <= bestTime(g.level, g.type)) { const pace = rewards.paceOf(g.log, t); if (pace) { ghosts[slot(g.type, g.level)] = { t, pace }; save('ghosts', ghosts); } }
    standing = standingNow();
    note = prev === Infinity ? `Your first ${levelById(g.level).name} ${typeById(g.type).name}.` : t < prev ? `A new best, ${fmt(prev - t)} quicker than before.` : `Your best is ${fmt(prev)}.`;
    const sum = { n: records.length, last: { ...rec, clean: !rec.m && !rec.h }, rank: LEVELS.findIndex((l) => l.id === g.level), streak: streaks().now, hat, bosses: standing.bosses, dogs: prefs.dogs || 0, types: new Set(records.map((x) => x.v)).size, places: new Set(records.map((x) => x.s).filter(Boolean)).size,
      sweep: g.kind === 'daily' && levelsFor(g.type).every((l) => solvedOn(g.date, g.type, l.id)) };
    fresh = BADGES.filter((b) => !badges[b.id] && b.ok(sum));
    fresh.forEach((b) => (badges[b.id] = Date.now()));
    if (fresh.length) save('badges', badges);
    fresh = [...(hat ? [{ art: '<span class="face">🎩</span>', name: 'Hat-trick!', how: 'Easy, Medium and Hard, all in one day' }] : []), ...earned(before, standing), ...fresh];
  }
  const mine = g, items = puzzle.pic ? puzzle.pic.items : (puzzle.rounds || []).map((r) => r.item), cast = dice(g.id).shuffle(items).slice(0, 10);
  const pictures = grand ? fx.stamps(cast.map((i) => solo(i.t, i))) : Promise.resolve([]);
  const result = async () => { if (g !== mine || view !== 'game') return; won = { game: g, note, fresh, hat, stuck: ['tour', 'practice'].includes(g.kind) || g.revealed ? null : stuckMoments(g.log, 1)[0], pictures: await pictures }; paint(); resultSheet(grand); };
  if (!grand) { if (animated() && board) fx.wave(board.panes); setTimeout(result, animated() ? 1000 : 150); return; }
  setTimeout(async () => {
    const p = await pictures;
    if (g !== mine || view !== 'game') return;
    const panes = board ? board.panes : [$('#board')], places = board ? g.found.map((f) => board.onScreen(puzzle.changes[f.n].box)) : [...document.querySelectorAll('.odd')].slice(0, 9).map((c) => { const r = c.getBoundingClientRect(); return [[r.x + r.width / 2, r.y + r.height / 2]]; });
    const show = { hats: hat, ready: result, burst: cheer, step: (k) => { buzz(12); tone([SCALE[Math.min(k, SCALE.length - 1)]], 0.16); } };
    if (g.kind === 'boss') fx.slay(panes, places, p, bossOf(g.date).face, show); else fx.celebrate(panes, places, p, show);
  }, 380);
}

const FACES = { dog: ['🐶', '💡', '🙈', '👀'], spots: ['🟢', '🟡', '🔴', '🔵'], hearts: ['💚', '💛', '❤️', '💙'], fruit: ['🍏', '🍋', '🍎', '🫐'] };
const faces = (type) => FACES[type === 'dog' ? 'dog' : S.marks] || FACES.spots;
/** Spoiler-free: one emoji for each thing, in the order they were found. */
function emojiRows(marks, type) {
  const f = faces(type), all = marks.map((m) => f[m]), wide = all.length > 8 ? 6 : all.length > 5 ? 4 : 5;
  return Array.from({ length: Math.ceil(all.length / wide) }, (_, r) => all.slice(r * wide, (r + 1) * wide).join('')).join('\n');
}
const legend = (type, marks) => { const f = faces(type), says = ['spotted', 'with a hint', 'after a wrong tap', 'after a free look']; return [0, 3, 1, 2].filter((k) => !k || marks.includes(k)).map((k) => `${f[k]} ${says[k]}`).join(', '); };

const howItWent = (m, h, p) => `${m ? plural(m, 'wrong tap') : 'No wrong taps'}, ${h ? plural(h, 'hint') : 'no hints'}${p ? `, ${plural(p, 'free look')}` : ''}.`;
const marksHTML = (marks, type) => `<pre class="emoji" aria-label="How each one went">${emojiRows(marks, type)}</pre><p class="hintline">${legend(type, marks)}</p>`;
/** The result page for a daily finished earlier, from what was saved at the time. */
function dailyResult(k, type, level) {
  const r = solvedOn(k, type, level), id = records.find((x) => x.k === k && x.v === type && x.d === level)?.id, film = id && replays.some((x) => x.id === id);
  const btn = (act, text, main = '', more = '') => `<button class="btn ${main}" data-act="${act}" data-k="${k}" data-v="${type}" data-d="${level}" ${more}>${text}</button>`;
  const again = btn('againDaily', openDaily(k, type, level) ? 'Carry on' : 'Play again'), done = btn('closeSheet', 'Done');
  openSheet(`<div class="result"><h2>${typeById(type).name}, ${levelById(level).name}</h2><p>${niceDay(k)}</p>
    <p class="time num">${fmt(r.t)}</p><p>${howItWent(r.m, r.h, r.p)}</p>${r.marks?.length ? marksHTML(r.marks, type) : ''}
    <div class="stack">${btn('shareDaily', `${icon('share')}Share result`, 'primary')}${film ? `<div class="duo">${btn('replayDaily', 'Watch it back', '', `data-id="${id}"`)}${again}</div>${done}` : `<div class="duo">${again}${done}</div>`}</div></div>`);
  rainOn(makePuzzle(dailySpec(k, type, level)), `${k}${level}`);
}
/** Confetti behind an old result, with things from its picture. */
async function rainOn(p, seed) {
  if (!animated()) return;
  const mine = $('.result', sheet), items = p.pic ? p.pic.items : p.rounds.map((x) => x.item);
  const pictures = await fx.stamps(dice(seed).shuffle(items).slice(0, 10).map((i) => solo(i.t, i)));
  if (mine.isConnected) fx.rain(sheet, pictures);
}

/** Whatever took them longest, a look at the moment, and a way to practise it. */
function stuckCard({ at, wait, change, hinted }) {
  const k = g.type === 'odd' ? puzzle.rounds[change].change.k : puzzle.changes[change].k, kind = kindOf(k), film = replays.some((x) => x.id === g.id);
  if (!kind && !film) return '';
  return `<div class="won stuck"><span class="grow"><strong>Your longest look</strong><span>One of them took you ${fmt(wait)}${hinted ? ' and a hint' : ''}. ${kind?.says || (g.type === 'dog' ? 'That dog was well hidden.' : '')}</span>
    <span class="duo">${film ? `<button class="btn small" data-act="seeStuck" data-n="${at + 1}">See it</button>` : ''}${kind ? `<button class="btn small" data-act="practise" data-k="${k}">Practise these</button>` : ''}</span></span></div>`;
}

function resultSheet(grand) {
  const { note, fresh, stuck, hat } = won, { kind, type } = g, name = kind === 'photo' || kind === 'made' ? '' : levelById(g.level).name, marks = marksOf(g.log), tip = weakest(coach, 1)[0];
  const btn = (act, text, main, data = '', ic = '') => `<button class="btn ${main ? 'primary' : ''}" data-act="${act}" ${data}>${ic ? icon(ic) : ''}${text}</button>`, sharing = (text, main) => (g.revealed ? '' : btn('shareResult', text, main, '', 'share'));
  const buttons = kind === 'boss' ? [bosses[g.date] ? sharing('Share result', 1) : ''] : kind === 'practice' ? [btn('practise', 'Try another', 1, `data-k="${g.spec.only}"`), sharing('Share')]
    : kind === 'daily' ? [sharing('Share result', 1), hat ? btn('shareHat', '🎩 Share your hat-trick', 0, `data-k="${g.date}" data-v="${type}"`) : '', btn('moreDaily', g.date === dayKey() ? 'Today’s other pictures' : 'More from that day')]
      : g.beat && !g.revealed ? [sharing('Send your result back', 1), btn('again', 'Another picture')]
        : kind === 'tour' && type !== 'classic' ? [btn('again', `Play a Breezy ${typeById(type).name}`, 1), sharing('Share')]
          : kind === 'tour' ? [btn('daily', 'Play today’s picture', 1), dailyWaiting('classic', 'breezy') ? '' : btn('again', 'Another like that'), sharing('Share')]
          : kind === 'photo' ? [btn('photo', 'Use another photo', 1), sharing('Share')] : kind === 'made' ? [sharing('Send your result back', 1), btn('make', 'Make one for them')]
            : [btn('again', `Another ${name}`, 1), sharing('Share result')];
  openSheet(`<div class="result ${grand ? 'grand' : ''}"><h2>${g.revealed ? 'Here they are' : kind === 'boss' ? `${bossOf(g.date).name}, beaten` : type === 'dog' ? 'Good dogs, all of them' : type === 'odd' ? 'All spotted' : 'You found them all'}</h2>
    ${g.revealed ? '<p>This one won’t count in your stats.</p>' : `<p class="time num">${fmt(g.t)}</p><p>${note ? `${note} ` : ''}${howItWent(g.misses, g.hints, looksOf(g.log))}</p>
    ${kind === 'daily' && ranked() && streaks().now > 1 ? `<p class="streak">${icon('flame')}${streaks().now} days in a row</p>` : ''}
    ${marksHTML(marks, type)}`}
    ${fresh.map((b) => `<div class="won">${b.art || spots(7)}<span><strong>${b.name}</strong><span>${b.how}</span></span></div>`).join('')}
    ${stuck ? stuckCard(stuck) : tip && g.hints && kind !== 'practice' ? `<button class="row card" data-act="practise" data-k="${tip.kind}">${icon('tabTips')}<span class="grow"><strong>Practise ${kindOf(tip.kind).name.toLowerCase()}</strong><span>${plural(tip.n, 'hint')} on these so far</span></span><span class="end">Go</span></button>` : ''}
    <div class="stack">${buttons.join('')}<div class="duo">${replays.some((x) => x.id === g.id) ? btn('replay', 'Watch it back', 0, `data-id="${g.id}" data-from="result"`) : ''}${btn('quit', 'Done')}</div></div></div>`);
  if (grand) fx.countUp($('.time'), g.t, fmt);
  if (big() && !g.revealed && animated()) fx.rain(sheet, won.pictures);
}

// ---- watching a finished game back

function openReplay(id, from = 'home', back = from === 'result' && won) {
  const game = replays.find((x) => x.id === id);
  if (!game) return;
  closeSheet();
  puzzle = makePuzzle(game.spec);
  if (goalOf(puzzle) !== game.goal) return toast('That picture has changed since, so it can’t be played back.');
  film = { game, from, won: back, at: 0, playing: animated(), stops: stuckMoments(game.log), seen: new Set(), pace: Math.max(450, Math.min(1100, 14000 / game.log.length)) };
  go('replay');
}
function backToResult() {
  const { from, won: back } = film;
  if (back.daily) { go(from); return dailyResult(...back.daily); }
  won = back; g = won.game; puzzle = picturesFor(g); go('game'); resultSheet();
}
function viewReplay() {
  const { game, stops } = film, pc = (x) => `${Math.min(100, (x / Math.max(1, game.t)) * 100).toFixed(2)}%`;
  app.innerHTML = `<div class="game" data-type="${game.type}" ${['classic', 'mirror', 'torch'].includes(game.type) ? 'data-two' : ''} data-film><header class="bar"><button class="icon-btn" data-act="leave" aria-label="Back">${icon('back')}</button><div class="title"><strong>${levelById(game.level).name}</strong><span>${sceneName(game.spec.scene || puzzle.scene)}, finished in ${fmt(game.t)}</span></div><span class="clock num" id="film-clock"></span></header>
  <div class="board-wrap"><div class="board" id="board"></div></div>
  <div class="tray"><div class="film"><div class="say" id="film-say" aria-live="polite"></div>
    <div class="track" id="track" role="slider" tabindex="0" aria-label="Point in the game" aria-valuemin="0" aria-valuemax="${game.log.length}"><i class="rail"></i>${stops.map((x) => `<i class="slow" style="left:${pc(x.from)};width:${pc(x.wait)}"></i>`).join('')}<i class="fill"></i><i class="knob"></i></div>
    <div class="player"><button class="icon-btn" data-act="filmBack" aria-label="Back one">${icon('back')}</button><button class="icon-btn big" data-act="filmPlay" id="film-play"></button><button class="icon-btn" data-act="filmNext" aria-label="On one">${icon('next')}</button></div></div></div></div>`;
  board = makeBoard($('#board'), { ...puzzle, type: game.type === 'torch' ? 'classic' : game.type });
  const track = $('#track'), to = (e) => { const b = track.getBoundingClientRect(), x = (e.clientX - b.left) / b.width; film.playing = false; seek(x > 0.98 ? game.log.length : game.log.filter((l) => l[0] <= x * game.t).length); };
  track.onpointerdown = (e) => { try { track.setPointerCapture(e.pointerId); } catch {} to(e); track.onpointermove = to; };
  track.onpointerup = track.onpointercancel = () => { track.onpointermove = null; };
  seek(0);
}
function seek(n) {
  const { game, stops } = film, { log } = game, forward = n === film.at + 1;
  film.at = n = Math.max(0, Math.min(log.length, n));
  const last = log[n - 1], stop = stops.find((x) => x.at === n - 1), t = n === log.length ? game.t : n ? last[0] : 0, finds = log.slice(0, n).filter((l) => l[1] === 'f');
  board.rings(finds.map((l) => ({ box: puzzle.changes[l[2]].box, cls: l[3] ? 'helped' : '' })), forward && last?.[1] === 'f' ? finds.length - 1 : -1);
  if (last?.[1] === 'm' && forward) board.slip(last[2], last[3]);
  if (film.playing && stop && !film.seen.has(n)) { film.playing = false; film.seen.add(n); }
  if (n === log.length) film.playing = false;
  $('#film-clock').textContent = fmt(t);
  const kind = last?.[1] === 'f' && kindOf(puzzle.changes[last[2]].k)?.says;
  $('#film-say').innerHTML = `<p>${stop ? `This one took you ${fmt(stop.wait)}${stop.hinted ? ' and a hint' : ''}. ${kind || ''}` : !n ? (stops.length ? 'The shaded parts of the bar are where you looked longest.' : 'You didn’t get stuck anywhere.') : last[1] === 'm' ? 'A wrong tap.' : `${finds.length} of ${game.goal}${last[3] ? ', with a hint' : ''}. ${kind || ''}`}</p>`;
  const play = $('#film-play'); play.innerHTML = icon(film.playing ? 'pause' : n === log.length ? 'again' : 'play'); play.setAttribute('aria-label', film.playing ? 'Pause' : n === log.length ? 'Play again' : 'Play');
  $('#track').setAttribute('aria-valuenow', n); $('#track').setAttribute('aria-valuetext', fmt(t));
  $('#track .fill').style.width = $('#track .knob').style.left = `${Math.min(100, (t / Math.max(1, game.t)) * 100)}%`;
  roll();
}
function roll() {
  const mine = film;
  clearTimeout(mine.timer);
  if (mine.playing) mine.timer = setTimeout(() => { if (film !== mine) return; if (document.hidden) roll(); else seek(mine.at + 1); }, mine.pace);
}

// ---- timer, pause, wake lock

const running = () => view === 'game' && g && !g.done && !paused && !document.hidden && !sheetOpen() && performance.now() > clockFrom;
let lastTick = performance.now(), ticks = 0;
setInterval(() => {
  const now = performance.now(), dt = (now - lastTick) / 1000;
  lastTick = now;
  if (!running()) return;
  g.t += Math.min(dt, 2);
  tickLabel(); race();
  if (++ticks % 20 === 0) saveGame();
}, 500);
function tickLabel() {
  const c = $('#clock');
  if (!c || c.hidden) return;
  const s = fmt(g.t);
  if (c._s === s + paused) return;
  c._s = s + paused;
  c.innerHTML = `${s}${icon(paused ? 'play' : 'pause')}`;
  c.setAttribute('aria-label', `${paused ? 'Resume' : 'Pause'}, ${s} played`);
}
function togglePause() { if (!g || g.done || busy) return; paused = !paused; if (paused) hint = null; saveGame(); paint(); }
let wake = null;
async function keepAwake() { if (S.awake && view === 'game' && !document.hidden) try { wake = await navigator.wakeLock?.request('screen'); } catch {} }
function releaseWake() { wake?.release?.().catch(() => {}); wake = null; }
document.addEventListener('visibilitychange', () => {
  if (view === 'game' && g) { if (document.hidden) { saveGame(); if (!g.done && (S.timer || g.beat)) { paused = true; paint(); } } else keepAwake(); }
  if (!document.hidden && view === 'home') render();
});
addEventListener('pagehide', () => view === 'game' && saveGame());

// ----------------------------------------------- making one for a friend

const MADE = 0.65; // how full a made picture is
const menuFor = (spec) => { const pic = makePicture(dice(`${spec.seed}|made`), spec.scene, spec.ed, MADE); return { pic, menu: findChanges(dice(`${spec.seed}|menu`), pic, spec.ed, 34) }; };
/** A made puzzle is a scene, a seed, and which of the possible changes to use. */
function madePuzzle(spec) {
  const { pic, menu } = menuFor(spec);
  return { type: 'classic', scene: spec.scene, pic, changes: spec.use.map((n) => menu[n]).filter(Boolean).map(({ was, layer, ...c }, k) => ({ ...c, on: c.k === 'part' && !was ? 1 : k % 2 })) };
}
function startMake(scene) {
  const ed = latestEdition(), spec = { type: 'classic', seed: seedNow(), ed, scene: scene || dice(seedNow()).pick(sceneNames(ed)), use: [] };
  const next = { spec, ...menuFor(spec) };
  if (view !== 'make') go('home');
  make = next; view = 'make'; guard(); render(); scrollTo(0, 0);
}
function viewMake() {
  const n = make.spec.use.length;
  app.innerHTML = `<div class="game making" data-type="classic"><header class="bar"><button class="icon-btn" data-act="leave" aria-label="Back">${icon('back')}</button><div class="title"><strong>For a friend</strong><span>${sceneName(make.spec.scene)}</span></div><button class="btn small" data-act="makeScene">Scene</button><button class="icon-btn" data-act="makeShuffle" aria-label="Shuffle the picture">${icon('shuffle')}</button></header>
  <div class="board-wrap"><div class="board" id="board"></div></div>
  <div class="tray"><p class="say" id="make-say"></p><div class="duo"><button class="btn" data-act="makeTry" ${n < 3 ? 'disabled' : ''}>${icon('play')}Try it</button><button class="btn primary" data-act="makeSend" ${n < 3 ? 'disabled' : ''}>${icon('share')}Send it</button></div></div></div>`;
  drawMake();
}
function drawMake() {
  const shown = { ...madePuzzle(make.spec), type: 'dog' }, n = make.spec.use.length;
  // One picture, with every change already made, so they can see what they've done.
  board = makeBoard($('#board'), { type: 'dog', images: null, pic: side({ pic: make.pic, changes: shown.changes.map((c) => ({ ...c, on: 1 })) }, 1), changes: [] }, { tap: tapped });
  board.rings(shown.changes.map((c) => ({ box: c.box })));
  $('#make-say').textContent = !n ? 'Tap anything in the picture to change it.' : n < 3 ? `${plural(n, 'change')} so far. Make at least 3.` : `${n} changes. ${n < 12 ? 'Add more, or send it.' : 'That’s plenty. Send it!'}`;
  document.querySelectorAll('[data-act=makeTry], [data-act=makeSend]').forEach((b) => { b.disabled = n < 3; });
}
const WAYS = { gone: 'Take it away', colour: 'Change its colour', swap: 'Swap it for something else', size: 'Change its size', flip: 'Turn it round', moved: 'Move it', part: 'Take a bit off', any: 'Change its pattern', turn: 'Turn part of it' };
/** Offers the ways to change whatever was tapped. */
/** A change to most of the background. Tapping anywhere would find it, and nothing else could be changed. The engine leaves the same ones out. */
const vast = (b) => b[2] - b[0] > 190 && b[3] - b[1] > 150;
function pickThing(x, y, near) {
  const { menu, spec, pic } = make, used = spec.use.findIndex((n) => { const b = menu[n].box; return x >= b[0] - 4 && x <= b[2] + 4 && y >= b[1] - 4 && y <= b[3] + 4; });
  if (used >= 0) { spec.use.splice(used, 1); buzz(8); drawMake(); return toast('Changed back.'); }
  if (spec.use.length >= 12) return toast('Twelve changes is the most you can have.');
  let k = pic.items.length - 1;
  while (k >= 0 && !covers(pic.items[k], x, y)) k--;
  if (k < 0) k = pic.items.map((i, n) => ({ n, at: hit([{ box: boxOf(i) }], x, y, near) })).filter((o) => o.at === 0).at(-1)?.n ?? -1;
  const clear = (c) => !spec.use.some((n) => { const b = menu[n].box, a = c.box; return Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > -8 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > -8; });
  const mine = menu.map((c, n) => ({ c, n })).filter(({ c }) => c.i === k && !vast(c.box) && clear(c) && (k >= 0 || hit([c], x, y, near) === 0));
  const best = {};
  for (const o of mine) if (!best[o.c.k] || o.c.size > best[o.c.k].c.size) best[o.c.k] = o;
  const list = KINDS.map((t) => best[t.id]).filter(Boolean);
  if (!list.length) return toast(k < 0 ? 'Nothing to change just there. Try one of the things.' : 'There’s no good way to change that one. Try another.');
  openSheet(sheetHead('What should change?') + `<div class="menu">${list.map(({ c, n }) => `<button data-act="makeUse" data-n="${n}">${WAYS[c.k]}</button>`).join('')}</div>`);
}
const madeLink = (spec) => `${baseURL()}#m=${spec.seed}~${spec.scene}~${spec.ed}~${spec.use.join('.')}`;

/** A puzzle from one of their own photos. The photo never leaves the phone. */
let picker = null;
function pickPhoto() {
  picker = document.createElement('input');
  picker.type = 'file'; picker.accept = 'image/*';
  picker.onchange = () => { const [file] = picker.files; picker = null; if (file) readPhoto(file); };
  picker.oncancel = () => { picker = null; };
  picker.click();
}
async function readPhoto(file) {
  openSheet(`<div class="loading">${spots(7)}<p>Changing a few things</p></div>`);
  const mine = sheet.firstChild;
  let got = null;
  await new Promise((r) => setTimeout(r, 60));
  try { got = await (await import('./photo.js')).fromPhoto(file); } catch (e) { console.warn(e); }
  if (sheet.firstChild !== mine) return; // they backed out
  closeSheet();
  if (!got) return openSheet(`<h2>That one’s tricky</h2><p>There isn’t enough going on in that photo to hide changes in. Busy, bright pictures work best: a shelf, a street, a messy table.</p><div class="stack"><button class="btn primary" data-act="photo">Try another photo</button><button class="btn" data-act="closeSheet">Not now</button></div>`);
  openGame({ type: 'classic', level: 'medium' }, { kind: 'photo', ...got });
}

// ------------------------------------------------------------------ sharing

// Everything shared ends with a link to the very same picture, whoever opens it and whenever they do.
const baseURL = () => location.origin + location.pathname.replace(/index\.html$/, '');
const dailyLink = (k, type, level) => `${baseURL()}#daily=${k}.${type}.${level}`;
const bossLink = (k) => `${baseURL()}#boss=${k}`;
/** Several from one day: each type, then a digit for each of its levels. `#daily=2027-01-05.all.classic124-dog0` */
const dayLink = (k, list) => `${baseURL()}#daily=${k}.all.${TYPES.map((v) => [v.id, list.filter((x) => x.type === v.id).map((x) => LEVELS.findIndex((l) => l.id === x.level)).join('')]).filter((x) => x[1]).map((x) => x.join('')).join('-')}`;
const readDay = (text = '') => text.split('-').flatMap((part) => { const [, type, ns] = /^([a-z]+)(\d+)$/.exec(part) || []; return typeById(type) ? [...new Set(ns)].filter((n) => levelsFor(type).includes(LEVELS[n])).map((n) => ({ type, level: LEVELS[n].id })) : []; });
async function share(text, url = '') {
  if (navigator.share) { try { await navigator.share(url ? { text, url } : { text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${text} ${url}`.trim()); toast('Copied. Paste it anywhere.'); } catch { toast('Sharing isn’t available in this browser.'); }
}
const scoreLine = ({ type, m, h, p, streak = 0 }) => [m ? `❌ ${m}` : '', h ? `💡 ${h}` : '', p ? `${faces(type)[3]} ${plural(p, 'free look')}${m || h ? '' : ', no wrong taps, no hints'}` : !m && !h ? '✨ No wrong taps, no hints' : '', streak > 1 ? `🔥 ${streak}` : ''].filter(Boolean).join('  ');
function resultText({ title, type, level, t, m, h, p, marks, streak = 0, dare = '' }, url) {
  return [title, `${typeById(type).name}${level ? `, ${level}` : ''} in ${fmt(t)}`,
    scoreLine({ type, m, h, p, streak }),
    ...(marks?.length ? ['', emojiRows(marks, type), ''] : ['']), ...(dare ? [dare] : []), url].join('\n');
}
const dayTitle = (k) => `${NAME}, ${shortDay(k)}`;
function shareDaily(k, type, level) {
  const r = solvedOn(k, type, level);
  if (r) share(resultText({ title: dayTitle(k), type, level: levelById(level).name, t: r.t, m: r.m || 0, h: r.h || 0, p: r.p, marks: r.marks, streak: r.on ? streaks().now : 0 }, dailyLink(k, type, level)));
}
/** Three results, each with its emoji. */
function shareHat(k, type) {
  const st = streaks().now;
  share([`${NAME} hat-trick 🎩 ${shortDay(k)}`, typeById(type).name, ...(st > 1 && k === dayKey() ? [`🔥 ${st}`] : []), '', ...rewards.HAT.flatMap((d) => { const r = solvedOn(k, type, d); return [`${levelById(d).name} ${fmt(r.t)}`, ...(r.marks?.length ? [r.marks.map((m) => faces(type)[m]).join('')] : [])]; }), '', dayLink(k, rewards.HAT.map((level) => ({ type, level })))].join('\n'));
}
/** One result shares in full. Several share as a list. */
function shareDay(k) {
  const all = TYPES.flatMap((v) => levelsFor(v.id).map((l) => ({ v, l, r: solvedOn(k, v.id, l.id) }))).filter((x) => x.r);
  if (all.length < 2) return all[0] && shareDaily(k, all[0].v.id, all[0].l.id);
  const st = all.some((x) => x.r.on) ? streaks().now : 0;
  share([dayTitle(k), '', ...all.map(({ v, l, r }) => `${v.id === 'dog' ? '🐶' : '👀'} ${v.name}, ${l.name} ${fmt(r.t)} ${[r.m ? `❌ ${r.m}` : '', r.h ? `💡 ${r.h}` : '', r.p ? `${faces(v.id)[3]} ${r.p}` : ''].filter(Boolean).join(' ') || '✨'}`), ...(st > 1 ? [`🔥 ${st}`] : []), '', dayLink(k, all.map(({ v, l }) => ({ type: v.id, level: l.id })))].join('\n'));
}
const specLink = (x) => `${baseURL()}#p=${[x.type, x.level, x.seed, x.ed, ...(x.scene || x.only ? [x.scene || ''] : []), ...(x.only ? [x.only] : [])].join('~')}`;
/** The game that's open, as itself: a daily stays a daily, and a boss a boss. */
const gameLink = (x) => (x.kind === 'daily' ? dailyLink(x.date, x.type, x.level) : x.kind === 'boss' ? bossLink(x.date) : x.kind === 'made' ? madeLink(x.spec) : specLink(x.spec));
/** A picture with a time to beat, and how it was going along the way if that's known. */
const dareLink = (r, spec, log, pace = rewards.packPace(rewards.paceOf(log, r.t))) => `${specLink(spec)}&c=${r.t}.${r.h}${pace ? `.${pace}` : ''}`;
function shareResult() {
  const t = Math.max(1, Math.floor(g.t)), marks = marksOf(g.log), level = levelById(g.level)?.name, base = { type: g.type, t, m: g.misses, h: g.hints, p: looksOf(g.log), marks };
  if (g.kind === 'daily') return solvedOn(g.date, g.type, g.level) && !g.replay ? shareDaily(g.date, g.type, g.level) : share(resultText({ ...base, title: dayTitle(g.date), level }, dailyLink(g.date, g.type, g.level)));
  if (g.kind === 'boss') return shareBoss(g.date);
  if (g.kind === 'photo') return share(resultText({ ...base, title: `${NAME}, from my own photo` }, baseURL()));
  if (g.kind === 'made') return share(resultText({ ...base, title: 'I found all your changes' }, gameLink(g)));
  if (g.beat) return share(resultText({ ...base, title: t < g.beat.t ? `I beat your ${fmt(g.beat.t)}` : t === g.beat.t ? 'A dead heat' : `You win, by ${fmt(t - g.beat.t)}`, level }, dareLink(base, g.spec, g.log)));
  dare({ ...base, level }, g.spec, g.log);
}
/** A result with the picture to try, if there's still a copy of it. */
const dare = (r, spec, log) => share(resultText({ ...r, title: NAME, dare: !spec ? '' : r.type === 'dog' ? 'Can you find them faster?' : 'Can you beat that?' }, spec ? dareLink(r, spec, log) : baseURL()));
/** One of the recent games on the Stats page. */
function shareRecord(r) {
  if (r.k && solvedOn(r.k, r.v, r.d)) return shareDaily(r.k, r.v, r.d);
  if (r.boss && bosses[r.boss]) return shareBoss(r.boss);
  const film = replays.find((x) => x.id === r.id), marks = r.b ? [...r.b].map(Number) : film && marksOf(film.log);
  dare({ type: r.v, level: levelById(r.d).name, t: Math.max(1, r.t), m: r.m, h: r.h, p: r.p, marks }, film?.spec || r.q, film?.log);
}
/** A friend's picture, with their time to beat. The clock waits until you're ready. */
function challenge(spec, beat) {
  const open = games.find((x) => x.beat && specLink(x.spec) === specLink(spec) && x.beat.t === beat.t);
  if (open) { g = open; return enterGame(); }
  openSheet(`<h2>Can you beat ${fmt(beat.t)}?</h2><p>A friend finished this ${levelById(spec.level).name} ${typeById(spec.type).name} in ${fmt(beat.t)}${beat.h ? `, with ${plural(beat.h, 'hint')}` : ' with no hints'}. Your clock starts when you do.</p><div class="stack"><button class="btn primary" id="yes">Start the clock</button><button class="btn" data-act="closeSheet">Not now</button></div>`);
  $('#yes').onclick = () => { closeSheet(); openGame(spec, { kind: 'challenge', beat }); };
}
const updateFirst = () => toast('That one needs a newer version. Open the app while you’re online and it’ll update.', null, 5000);
/** What a friend finished in a day, each one a tap away. */
function linkedDay(k, list) {
  if (!list.length) return go('daily');
  if (list.length === 1) return playDaily(k, list[0].type, list[0].level);
  // Behind it, the Daily page for the same day and type.
  day = k; prefs.type = list[0].type; savePrefs(); go('daily');
  const one = list.every((x) => x.type === list[0].type);
  openSheet(sheetHead(`${one ? typeById(list[0].type).name : 'Dailies'} ${k === dayKey() ? 'today' : `on ${shortDay(k)}`}`) + `<p>These are the pictures you were sent. They’re the same for everyone.</p><div class="list">${list.map(({ type, level }) => {
    const r = solvedOn(k, type, level), open = openDaily(k, type, level);
    return `<button class="row linked" data-act="playDaily" data-k="${k}" data-v="${type}" data-d="${level}">${spots(LEVELS.findIndex((l) => l.id === level) + 1)}<span class="grow"><strong>${one ? '' : `${typeById(type).name}, `}${levelById(level).name}</strong></span><span class="end num">${r ? fmt(r.t) : open ? progress(open) : 'Play'}</span></button>`; }).join('')}</div>`);
}
const isDay = (k) => /^\d{4}-\d\d-\d\d$/.test(k) && dayKey(fromKey(k)) === k;
function readHash() {
  const h = location.hash.slice(1);
  if (!h) return;
  try { history.replaceState(null, '', baseURL()); } catch {}
  // On an iPhone links always open in the browser, where a score wouldn't reach the app.
  if (isIOS && !standalone() && (h === 'boss' || /^(p|m|daily|boss)=/.test(h))) return whichWay(h);
  openLink(h);
}
/** Someone's link has opened in the browser. Play it here, or take it to the app? */
function whichWay(h) {
  const btn = (id, text, main) => `<button class="btn ${main ? 'primary' : ''}" id="${id}">${text}</button>`, app = prefs.links === 'app';
  const both = [btn('play-here', 'Play here', !app), btn('to-app', 'Copy for the app', app)];
  openSheet(`<h2>Where do you want to play?</h2><p>If you have the ${NAME} app, play it there so your score counts. The app and the browser keep separate scores.</p><div class="stack">${(app ? both.reverse() : both).join('')}</div>`);
  $('#play-here').onclick = () => { prefs.links = 'here'; savePrefs(); closeSheet(); openLink(h); };
  $('#to-app').onclick = async () => {
    if (!await copy(`${baseURL()}#${h}`)) return;
    prefs.links = 'app'; savePrefs();
    openSheet(`<h2>Link copied</h2><ol class="tips"><li>Open <strong>${NAME}</strong> from your home screen.</li><li>Tap <strong>Open a copied link</strong>, at the bottom.</li><li>If your phone asks, tap <strong>Paste</strong>.</li></ol><div class="stack"><button class="btn primary" data-act="closeSheet">Got it</button></div>`);
  };
}
// The clipboard has to be the first thing a tap does, or Safari may refuse.
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { toast('Your browser won’t let us copy that.'); return false; }
}
/** Opens whatever was copied, a link or scores, whichever button was tapped. */
async function pasteIn(missing) {
  let text;
  try { text = await navigator.clipboard.readText(); } catch { return toast('Your phone didn’t let us see what you copied. Try again, and tap Paste if it asks.', null, 6000); }
  const theirs = unpackScores(text);
  if (theirs) return addScores(theirs);
  const link = (text.match(/https?:\/\/\S+/g) || []).find((x) => x.startsWith(`${baseURL()}#`));
  if (!link) return toast(missing, null, 6000);
  closeSheet(); openLink(link.slice(link.indexOf('#') + 1).replace(/[).,]+$/, ''));
}
function addScores(theirs) {
  if (view === 'game') saveGame();
  const fresh = !records.length && !games.length && !prefs.taught, photos = games.filter((x) => x.kind === 'photo'), { data, added } = merge({ records, daily, badges, bosses, ghosts, coach, replays, games: games.filter((x) => x.kind !== 'photo'), prefs }, theirs, picturesFor);
  ({ records, daily, badges, bosses, ghosts, coach, replays, prefs } = data);
  games = [...photos, ...data.games];
  if (g && !g.done && view === 'game') { // the game on screen is left as it is
    if (g.kind !== 'photo' && finished(g, data)) g.replay = true;
    games = [g, ...games.filter((x) => x.id !== g.id && !(g.date && x.kind === g.kind && x.date === g.date && x.type === g.type && x.level === g.level))];
  }
  if (fresh) { Object.assign(S, cleanSettings(theirs.settings)); saveSettings(); applyTheme(); } // nothing's been set up here yet
  let ok = true;
  for (const [k, v] of Object.entries({ records, daily, badges, bosses, ghosts, coach, replays, games: games.filter((x) => x.kind !== 'photo'), prefs })) ok = save(k, v) && ok;
  standing = standingNow();
  closeSheet(); if (!onBoard()) render();
  const got = [added.results ? plural(added.results, 'result') : '', added.games ? plural(added.games, 'unfinished picture') : ''].filter(Boolean).join(' and ');
  toast(!ok ? 'There isn’t enough room on this device to keep all of that.' : got ? `Added ${got}. Everything already here is still here.` : 'All of those scores are already here.', null, 6000);
}
function openLink(h) {
  if (h === 'daily') return go('daily');
  if (h === 'boss') return playBoss();
  if (h === 'continue') return games[0] && actions.resume({ id: games[0].id });
  const q = new URLSearchParams(h);
  if (q.has('boss')) {
    const k = q.get('boss');
    if (!isDay(k) || bossDay(fromKey(k)) !== k) return playBoss();
    return k > bossDay() ? toast('That boss hasn’t arrived here yet.') : playBoss(k);
  }
  if (q.has('daily')) {
    const [k, type, level] = q.get('daily').split('.'), list = type === 'all' ? readDay(level) : null;
    if (!isDay(k) || (!list && (!typeById(type) || !levelsFor(type).some((l) => l.id === level)))) return go('daily');
    if (k > dayKey()) { go('daily'); return toast('That day hasn’t started here yet.'); }
    return list ? linkedDay(k, list) : playDaily(k, type, level);
  }
  if (q.has('m')) {
    const [seed, scene, ed, use = ''] = q.get('m').split('~'), spec = { type: 'classic', level: 'medium', seed, scene, ed: +ed, use: use.split('.').map(Number) };
    if (+ed > latestEdition()) return updateFirst();
    if (!seed || !SCENES[scene] || !(+ed >= 1) || spec.use.some((n) => !Number.isInteger(n) || n < 0) || madePuzzle(spec).changes.length < 1) return toast('That link is incomplete.');
    openSheet(`<h2>Somebody made this for you</h2>${thumb({ type: 'classic', level: 'medium', seed, scene, ed: +ed }, 'big blur')}<p>They’ve hidden ${plural(spec.use.length, 'difference')} between two pictures. Can you find ${spec.use.length === 1 ? 'it' : 'them all'}?</p><div class="stack"><button class="btn primary" id="yes">Play</button><button class="btn" data-act="closeSheet">Not now</button></div>`);
    $('#yes').onclick = () => { closeSheet(); openGame(spec, { kind: 'made' }); };
    return;
  }
  if (!q.has('p')) return;
  const [type, level, seed, ed, scene, only] = q.get('p').split('~'), said = (q.get('c') || '').split('.'), [t, hints = 0] = said.map(Number);
  if (+ed > latestEdition()) return updateFirst();
  if (!typeById(type) || !levelsFor(type).some((l) => l.id === level) || !seed || !(+ed >= 1) || (scene && !SCENES[scene]) || (only && !kindOf(only))) return toast('That link is incomplete.');
  const spec = { type, level, seed, ed: +ed, ...(scene ? { scene } : {}), ...(only ? { only } : {}) };
  if (t > 0 && t < 1e5) challenge(spec, { t: Math.floor(t), h: Math.min(99, Math.max(0, Math.floor(hints) || 0)), pace: rewards.unpackPace(said[2]) }); else openGame(spec, { kind: 'challenge' });
}
addEventListener('hashchange', readHash);

// ----------------------------------------------------------------- settings

const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ua = navigator.userAgent;
/** How to install in this particular browser. */
function installSteps() {
  if (installEvent) return null;
  if (/FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\//.test(ua)) return ['Open this page’s menu and choose the option to open it in your browser.', `Then, in ${isIOS ? 'Safari' : 'Chrome'}, come back here for the next step.`];
  if (isIOS && !/CriOS|FxiOS|EdgiOS/.test(ua)) return ['Tap <strong>Share</strong>, the square with an arrow. If you can’t see it, tap <strong>•••</strong> first.', 'Scroll down and tap <strong>Add to Home Screen</strong>.', `Tap <strong>Add</strong>, then open ${NAME} from your home screen.`];
  if (isIOS) return ['Tap <strong>Share</strong> in the address bar or menu.', 'Tap <strong>Add to Home Screen</strong>. If it isn’t there, open this page in Safari instead.', `Tap <strong>Add</strong>, then open ${NAME} from your home screen.`];
  if (/Android/.test(ua)) return ['Open the browser menu, usually <strong>⋮</strong> or <strong>☰</strong>.', 'Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.', `Confirm, then open ${NAME} from your home screen.`];
  if (/Firefox/.test(ua)) return ['Open this page in Chrome or Edge.', 'Click the install icon at the end of the address bar.'];
  if (/Safari/.test(ua) && !/Chrome|Edg/.test(ua)) return ['Open the <strong>File</strong> menu.', 'Choose <strong>Add to Dock</strong>.'];
  return ['Click the install icon at the end of the address bar, or open the browser menu.', `Choose <strong>Install ${NAME}</strong>.`];
}
function installSheet() {
  const steps = installSteps(), saved = records.length || games.length;
  openSheet(sheetHead(`Install ${NAME}`) + `<p>Put it on your ${/Mobi|Android/.test(ua) || isIOS ? 'home screen' : 'computer'} and it opens full screen, like any other app, and works with no signal.</p>
    ${steps ? `<ol class="tips">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>` : ''}
    ${isIOS ? `<p class="hintline">Open it once while you’re online so it can save itself for offline play.${saved ? ' The installed app starts fresh. To bring your scores, copy them here, then tap Bring my scores in the app.' : ''}</p>${saved ? '<button class="btn wide" data-act="copyScores">Copy my scores</button>' : ''}` : ''}
    <div class="stack">${steps ? '' : '<button class="btn primary" data-act="install">Install</button>'}<button class="btn" data-act="closeSheet">${steps ? 'Got it' : 'Not now'}</button></div>`, () => { delete sheet.dataset.kind; });
  sheet.dataset.kind = 'install';
}
/** Asks by itself on the home page, once they've played something, and at most once a fortnight. */
function offerInstall() {
  if (standalone() || view !== 'home' || sheetOpen() || !(records.length || prefs.taught) || Date.now() - load('installAsked', 0) < 14 * 864e5) return;
  save('installAsked', Date.now());
  installSheet();
}

const VERSION_SAYS = {
  checking: 'Checking for a newer version…', latest: 'You’re on the latest version.', loading: 'A newer version is downloading.', ready: 'A newer version is ready. It goes in when you close this.',
  offline: 'You’re offline, so there’s no way to check for a newer version.', failed: 'Couldn’t check for a newer version. Try again in a moment.',
};
let askVersion = null; // set once the service worker is registered
const sayVersion = (state) => { const p = $('#version'); if (p) p.textContent = VERSION_SAYS[state]; };
/** Whether this is the installed app or a web page, and whether it would open with no signal. */
async function sayMode() {
  const app = standalone(), can = 'serviceWorker' in navigator && isSecureContext;
  // Ask the cache itself, because phones can clear it to free up space.
  const saved = can && offlineReady && await caches.match('js/app.js').then(Boolean, () => false), box = $('#mode');
  if (!box) return;
  const line = (ok, name, text) => `<li class="${ok ? 'ok' : ''}">${icon(ok ? 'tick' : 'close')}<span><strong>${name}</strong><span>${text}</span></span></li>`;
  box.innerHTML = (app ? line(1, 'Installed app', 'Running as its own app, not in a browser.') : line(0, 'Web page', 'Running in a browser. The app isn’t installed, or you didn’t open it from its icon.'))
    + (!can ? line(0, 'Won’t work offline', 'This browser can’t save it. Try Safari or Chrome.')
      : !saved ? line(0, 'Not ready for offline yet', 'Stay connected for a moment while it saves.')
        : app ? line(1, 'Works offline', 'Everything it needs is saved on this device.')
          : line(1, 'Works offline for now', 'Browsers clear out sites you haven’t opened in a while. Install it to keep it.'));
}
function aboutSheet() {
  const dogs = Object.values(THINGS).filter((t) => /\bdog\b/.test(t.of)).length;
  openSheet(sheetHead(NAME) + `<p class="version"><strong>Version ${RELEASE.n}</strong><span>${fromKey(RELEASE.on).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</span></p>
  <p class="hintline" id="version" role="status"></p>
  <ul class="mode" id="mode"></ul>${standalone() ? '' : '<button class="btn wide" data-act="install">Install the app</button>'}
  <h3>What’s new</h3><ul class="news">${RELEASE.news.map((x) => `<li>${x}</li>`).join('')}</ul>
  <p class="hintline">Every picture is put together on your phone from ${Object.keys(THINGS).length} drawings and ${Object.keys(SCENES).length} places${dogs ? `, with ${dogs} dogs` : ''}.</p>`);
  sayMode();
  if (askVersion) { sayVersion('checking'); askVersion().then(sayVersion); }
}

let offlineReady = false;
const ACCENTS = ['sun', 'coral', 'mint', 'sky', 'lilac', 'rose', 'teal', 'lime'];
function settings() {
  const sw = (k, name, note = '') => `<button class="set" role="switch" aria-checked="${!!S[k]}" data-act="toggle" data-k="${k}"><span class="grow">${name}${note ? `<small>${note}</small>` : ''}</span><i class="switch"></i></button>`;
  const pick = (k, name, opts, note = '') => `<div class="set col"><span>${name}${note ? `<small>${note}</small>` : ''}</span><div class="seg" role="group" aria-label="${name}">${opts.map(([v, n]) => `<button data-act="pick" data-k="${k}" data-v="${v}" aria-pressed="${String(S[k]) === String(v)}">${n}</button>`).join('')}</div></div>`;
  const prizes = (k, name, opts, note = '') => `<div class="set col"><span>${name}${note ? `<small>${note}</small>` : ''}</span><div class="seg prizes" role="group" aria-label="${name}">${opts.map(([v, n]) => (owned(k, v) ? `<button data-act="pick" data-k="${k}" data-v="${v}" aria-pressed="${S[k] === v}">${n}</button>` : `<button data-act="locked" data-id="${k}:${v}" aria-label="${n}, locked">${icon('lock')}${n}</button>`)).join('')}</div></div>`;
  const top = sheet.scrollTop, keep = sheet.dataset.kind === 'settings' && sheetOpen();
  openSheet(sheetHead('Settings') + `
  <h3>Playing</h3>${sw('timer', 'Show the timer', 'Your times are kept either way.')}${sw('ghost', 'Race your best game', 'A ghost shows how far you’d got by now.')}${sw('left', 'Show how many are left')}
  ${pick('limit', 'Wrong taps allowed', [[0, 'Any number'], [5, '5'], [3, '3']])}${sw('awake', 'Keep the screen on')}
  <h3>Look and feel</h3>${pick('theme', 'Theme', [['auto', 'Auto'], ['day', 'Day'], ['paper', 'Paper'], ['night', 'Night'], ['black', 'Black']])}
  <div class="set col"><span>Colour</span><div class="inks" role="group" aria-label="Colour">${ACCENTS.map((a) => !owned('accent', a) ? `<button data-act="locked" data-id="accent:${a}" data-accent="${a}" aria-label="${a[0].toUpperCase() + a.slice(1)}, locked">${icon('lock')}</button>` : `<button data-act="pick" data-k="accent" data-v="${a}" data-accent="${a}" aria-pressed="${S.accent === a}" aria-label="${a[0].toUpperCase() + a.slice(1)}"></button>`).join('')}</div></div>
  ${prizes('confetti', 'Confetti', [['spots', 'Spots'], ['hearts', 'Hearts'], ['stars', 'Stars'], ['snow', 'Snow'], ['paws', 'Paws']])}${prizes('marks', 'Emoji results', [['spots', 'Spots'], ['hearts', 'Hearts'], ['fruit', 'Fruit']], `${faces().join(' ')} Hidden hounds always has dogs.`)}
  ${sw('motion', 'Animations')}${sw('sounds', 'Sounds')}${navigator.vibrate ? sw('haptics', 'Vibrate') : ''}
  <h3>App and data</h3><div class="duo"><button class="btn" data-act="copyScores">Copy my scores</button><button class="btn" data-act="pasteScores">Paste my scores</button></div>
  <p class="hintline">The app and your browser can keep separate scores. Copy them in one and paste them in the other. They’re added together, and nothing is wiped.</p><div class="stack">${standalone() ? '' : '<button class="btn" data-act="install">Install the app</button>'}<button class="btn" data-act="backup">Save a backup</button><button class="btn" data-act="restore">Restore a backup</button><button class="btn danger" data-act="reset">Erase everything</button></div>
  <p class="hintline" id="offline">${offlineReady ? 'Ready to play offline.' : 'Not saved for offline play yet. Stay connected for a moment.'}</p>
  <p class="hintline">Games, stats and photos stay on this device. Nothing is sent anywhere.</p>`, () => { delete sheet.dataset.kind; if (view === 'game') { $('#clock').hidden = !(S.timer || g.beat); paint(); } else if (!onBoard()) render(); });
  sheet.dataset.kind = 'settings';
  if (keep) sheet.scrollTop = top;
}

// ------------------------------------------------------------------ actions

const actions = {
  go: (d) => go(d.v), settings, closeSheet, about: aboutSheet,
  play: () => go('choose'), type: (d) => { prefs.type = d.v; savePrefs(); go('level'); }, typePick: (d) => { prefs.type = d.v; savePrefs(); render(); }, statType: (d) => { statType = d.v; render(); },
  newGame: (d) => { closeSheet(); newGame(d.v, d.d); },
  playDaily: (d) => { closeSheet(); playDaily(d.k, d.v, d.d); },
  daily: () => { closeSheet(); prefs.type = 'classic'; prefs.level = 'easy'; savePrefs(); cameFrom = 'home'; const p = todaysPick(); playDaily(p.k, p.type, p.level); },
  resume: (d) => { const x = games.find((y) => y.id === d.id); if (x) { closeSheet(); g = x; enterGame(); } },
  saved: () => openSheet(sheetHead('On the go') + `<div class="list">${games.map((x) => `<div class="saved"><button class="row" data-act="resume" data-id="${x.id}">${thumbOf(x)}<span class="grow"><strong>${x.kind === 'normal' || x.kind === 'daily' ? typeById(x.type).name : titleOf(x)}</strong><span>${x.kind === 'daily' ? `${shortDay(x.date)}, ` : ''}${x.level && x.kind !== 'tour' && x.kind !== 'photo' && x.kind !== 'made' ? `${levelById(x.level).name}, ` : ''}${progress(x)} found</span></span></button><button class="icon-btn" data-act="discard" data-id="${x.id}" aria-label="Delete this one">${icon('close')}</button></div>`).join('')}</div>`, render),
  discard: (d) => { const old = games; dropGame(d.id); if (games.length) actions.saved(); else closeSheet(); toast('Deleted.', { label: 'Undo', run: () => { games = old; save('games', games.filter((x) => x.kind !== 'photo')); if (sheetOpen()) actions.saved(); else render(); } }); },
  pickDay: (d) => { day = d.k; render(); scrollTo({ top: 0, behavior: animated() ? 'smooth' : 'auto' }); },
  month: (d) => { month = new Date(month.getFullYear(), month.getMonth() + +d.n, 1); render(); },
  shareDay: (d) => shareDay(d.k), shareDaily: (d) => shareDaily(d.k, d.v, d.d), shareRecord: (d) => shareRecord(records[+d.n]),
  againDaily: (d) => { closeSheet(); playDaily(d.k, d.v, d.d, true); },
  replayDaily: (d) => openReplay(d.id, view === 'daily' ? 'daily' : 'home', { daily: [d.k, d.v, d.d] }),
  watch: (d) => openExample(d.k), exampleNext: () => { lesson.auto = false; example(lesson.at < 3 ? lesson.at + 1 : 0); }, exampleAgain: () => { lesson.auto = animated(); example(0); },
  practise: (d) => { closeSheet(); openGame({ type: 'classic', level: 'medium', seed: seedNow(), ed: latestEdition(), scene: nextScene('classic'), only: d.k }, { kind: 'practice' }); toast(kindOf(d.k).says, null, 4000); },
  tour: ({ v = 'classic' }) => { closeSheet(); if (view === 'game') saveGame(); if (v === 'classic') { prefs.taught = true; savePrefs(); } games = games.filter((x) => x.kind !== 'tour'); openGame({ type: v, level: 'breezy', ed: 1, ...LESSONS[v].spec }, { kind: 'tour' }); },
  boss: () => playBoss(), bossAgain: (d) => { closeSheet(); playBoss(d.k, true); }, shareBoss: (d) => shareBoss(d.k), shareHat: (d) => shareHat(d.k, d.v),
  locked: (d) => { const u = rewards.UNLOCKS.find((x) => x.id === d.id); toast(`${u.how} to unlock this.`); },
  seeStuck: (d) => { openReplay(g.id, 'result'); if (film) { film.playing = false; seek(+d.n); } },
  review: (d) => reviewSheet(+d.y || yearsPlayed(records)[0]), sharePoster, replayPoster: () => shown?.play?.(),
  // game
  hint: openHint, hintSay: sayHint, hintShow: showHint, hintClose: closeHint, card: (d) => tapCard(+d.n),
  zoomIn: () => board?.zoom(1.6), zoomOut: () => board?.zoom(1 / 1.6), swap: () => { if (!paused && !busy && !g.done) { buzz(6); board?.swap(!animated()); } },
  pause: togglePause, result: () => resultSheet(),
  leave: () => { if (view === 'watch') return go('tips'); if (film?.won) return backToResult(); if (film) return go(film.from); go(view === 'game' ? (g.kind === 'practice' ? 'tips' : big() ? cameFrom : 'home') : view === 'level' ? 'choose' : 'home'); },
  quit: () => { closeSheet(); actions.leave(); }, moreDaily: () => { closeSheet(); day = g.date; prefs.type = g.type; savePrefs(); go('daily'); },
  again: () => { closeSheet(); newGame(g.type, g.kind === 'tour' ? 'breezy' : g.level); },
  menu: () => openSheet(sheetHead(titleOf(g)) + `<div class="menu">${g.done ? '' : `<button data-act="menuPause">Pause</button>`}${g.kind !== 'photo' ? '<button data-act="shareGame">Share this picture</button>' : ''}${g.kind === 'tour' ? '' : `<button data-act="tour" data-v="${g.type}">How ${typeById(g.type).name} works</button>`}<button data-act="settings">Settings</button><button data-act="askRestart">Start again</button>${g.done ? '' : '<button data-act="askReveal">Show me the answers</button>'}</div>`),
  menuPause: () => { closeSheet(); if (!paused) togglePause(); },
  shareGame: () => { closeSheet(); share(g.type === 'dog' ? 'Can you find all the dogs?' : 'Can you spot what’s different?', gameLink(g)); }, shareResult,
  askRestart: () => confirmSheet('Start again?', 'Everything you’ve found goes back into hiding.', 'Start again', restart), doRestart: () => { closeSheet(); restart(); },
  askReveal: () => confirmSheet('Show the answers?', 'This ends the game, and it won’t count in your stats.', 'Show them', () => { g.revealed = true; paused = false; if (g.type === 'odd') { g.found = puzzle.rounds.map((_, n) => ({ n, how: 1 })); drawRound(); } else puzzle.changes.forEach((_, n) => isFound(n) || g.found.push({ n, how: 1 })); win(); }, false),
  replay: (d) => openReplay(d.id, d.from),
  filmBack: () => { film.playing = false; seek(film.at - 1); }, filmNext: () => { film.playing = false; seek(film.at + 1); },
  filmPlay: () => { film.playing = !film.playing; if (film.playing) { film.seen.add(film.at); if (film.at === film.game.log.length) { film.seen.clear(); return seek(0); } } seek(film.at); },
  // making
  photo: () => { closeSheet(); pickPhoto(); }, make: () => { closeSheet(); startMake(); }, makeShuffle: () => startMake(make.spec.scene),
  makeScene: () => openSheet(sheetHead('Pick a scene') + `<div class="scenes">${sceneNames().map((n) => `<button data-act="makeIn" data-v="${n}">${thumb({ type: 'classic', level: 'medium', seed: 'cover', scene: n, ed: latestEdition() })}<span>${sceneName(n)}</span></button>`).join('')}</div>`),
  makeIn: (d) => { closeSheet(); startMake(d.v); }, makeUse: (d) => { closeSheet(); make.spec.use.push(+d.n); buzz(10); tone([523, 659]); drawMake(); },
  makeTry: () => { const spec = { ...make.spec, level: 'medium', use: [...make.spec.use] }; openGame(spec, { kind: 'made' }); },
  makeSend: () => share('I’ve changed a few things in this picture. Can you spot them?', madeLink(make.spec)),
  // settings
  toggle: (d) => { S[d.k] = !S[d.k]; saveSettings(); applyTheme(); if (d.k === 'sounds') tone([523, 784]); if (d.k === 'haptics') buzz(20); settings(); $(`[data-k="${d.k}"]`, sheet)?.focus({ preventScroll: true }); },
  pick: (d) => { S[d.k] = d.k === 'limit' ? +d.v : d.v; saveSettings(); applyTheme(); settings(); $(`[data-k="${d.k}"][data-v="${d.v}"]`, sheet)?.focus({ preventScroll: true }); },
  install: async () => { if (!installEvent) return installSheet(); const e = installEvent; installEvent = null; closeSheet(); try { await e.prompt(); } catch { installSheet(); } },
  openCopied: () => pasteIn(`Copy a ${NAME} link first, then tap this again.`),
  pasteScores: () => pasteIn(`No scores copied yet. Open ${NAME} in your ${standalone() ? 'browser' : 'app'}, then Settings, and tap Copy my scores.`),
  copyScores: async () => { if (view === 'game') saveGame(); if (await copy(packScores(exportAll()))) toast(standalone() ? `Scores copied. Now tap Paste my scores in the other ${NAME}.` : 'Scores copied. Now open the app and tap Paste my scores, in Settings.', null, 6000); },
  bring: () => openSheet(sheetHead('Bring your scores') + `<p>The app and your browser keep separate scores. If you’ve played in the browser, bring them across.</p><ol class="tips"><li>Open <strong>${NAME}</strong> in your browser.</li><li>Go to <strong>Settings</strong> and tap <strong>Copy my scores</strong>, near the bottom.</li><li>Come back here and tap the button.</li></ol><div class="stack"><button class="btn primary" data-act="pasteScores">Paste my scores</button></div>`),
  backup: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(exportAll())], { type: 'application/json' })); a.download = `spottydiff-backup-${dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
  restore: () => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = async () => { let ok = false; try { ok = importAll(JSON.parse(await f.files[0].text())); } catch {} if (ok) location.reload(); else toast(`That isn’t a ${NAME} backup.`); }; f.click(); },
  reset: () => confirmSheet('Erase everything?', 'Your games, stats, streaks and settings will be gone for good.', 'Erase', () => { g = null; view = 'home'; wipe(); location.reload(); }),
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) actions[b.dataset.act](b.dataset);
  else if (e.target === sheetWrap && !$('.loading', sheet)) closeSheet();
});
document.addEventListener('contextmenu', (e) => { if (e.target.closest('.game')) e.preventDefault(); });
document.addEventListener('gesturestart', (e) => { if (e.target.closest?.('.game')) e.preventDefault(); });

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (sheetOpen()) closeSheet(); else if (hint) closeHint(); else if (board?.z > 1) board.whole(); return; }
  if (sheetOpen()) {
    if (e.key !== 'Tab') return;
    const f = [...sheet.querySelectorAll('button:not(:disabled)')], a = document.activeElement;
    if (!f.length) return e.preventDefault();
    if (e.shiftKey && (a === f[0] || a === sheet)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    return;
  }
  if (view === 'replay') { const n = { ArrowLeft: 'filmBack', ArrowRight: 'filmNext' }[e.key]; if (n) { e.preventDefault(); actions[n](); } return; }
  if ((view !== 'game' && view !== 'make') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), move = { arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0] }[k];
  if (move && board) { e.preventDefault(); const far = e.shiftKey ? 32 : 8; return board.nudge(move[0] * far, move[1] * far); }
  if (k === 'enter' && document.activeElement?.closest?.('button')) return;
  if (k === 'enter' && board?.press()) return e.preventDefault();
  const act = { '+': 'zoomIn', '=': 'zoomIn', '-': 'zoomOut', h: 'hint', s: 'swap', p: 'pause' }[k];
  if (act && view === 'game' && !hint) actions[act]();
});

// -------------------------------------------------------------------- start

addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; if (sheetOpen() && sheet.dataset.kind === 'install') installSheet(); });
addEventListener('appinstalled', () => { installEvent = null; if (sheet.dataset.kind === 'install') closeSheet(); toast(`Installed. Look for ${NAME} with your other apps.`); });
setTimeout(offerInstall, 1500);
// Offline play needs https. Moves over by itself, but only if https answers.
if (location.protocol === 'http:' && !isSecureContext) { const to = location.href.replace(/^http:/, 'https:'); fetch(new URL('manifest.webmanifest', to), { mode: 'no-cors', cache: 'no-store' }).then(() => { if (view === 'home' && !sheetOpen()) location.replace(to); }).catch(() => {}); }
applyTheme();
// After an update, carry on from the same place.
let was = null;
try { was = JSON.parse(sessionStorage['spotty:at'] || 'null'); delete sessionStorage['spotty:at']; } catch {}
if (['choose', 'level', 'daily', 'stats', 'tips'].includes(was?.[0])) go(was[0]); else render();
if (was) scrollTo(0, was[1]);
readHash();
if (standalone()) navigator.storage?.persist?.().catch(() => {});

// New versions put themselves in, at a moment when nobody will notice: on one
// of the main pages, with nothing open and nobody mid-tap.
let pending = null, touched = 0;
for (const e of ['pointerdown', 'keydown', 'scroll']) addEventListener(e, () => { touched = performance.now(); }, { passive: true, capture: true });
const quiet = () => !onBoard() && !sheetOpen() && !picker && !toastEl.classList.contains('on') && !games.some((x) => x.kind === 'photo') && performance.now() - touched > 1200;
function whenQuiet(fn) {
  pending = fn;
  if (whenQuiet.timer) return;
  whenQuiet.timer = setInterval(() => { if (!quiet()) return; clearInterval(whenQuiet.timer); whenQuiet.timer = 0; pending(); }, 500);
}
if ('serviceWorker' in navigator && isSecureContext) {
  let had = !!navigator.serviceWorker.controller; // false on a first visit, when there's nothing to replace
  let swapped = false; // a newer version has taken over, and this page is about to reload into it
  navigator.serviceWorker.ready.then(() => { offlineReady = true; const p = $('#offline'); if (p) p.textContent = 'Ready to play offline.'; sayMode(); });
  navigator.serviceWorker.register('sw.js').then((reg) => {
    // Installed apps can stay open for days, so look on return and now and then.
    const look = () => { if (!document.hidden && navigator.onLine) reg.update().catch(() => {}); };
    document.addEventListener('visibilitychange', look);
    setInterval(look, 36e5);
    const ready = (w) => had && whenQuiet(() => w.postMessage('update'));
    if (reg.waiting) ready(reg.waiting);
    const state = () => (swapped || (had && reg.waiting) ? 'ready' : had && reg.installing ? 'loading' : 'latest');
    askVersion = async () => {
      if (state() === 'latest') { if (!navigator.onLine) return 'offline'; try { await reg.update(); } catch { return navigator.onLine ? 'failed' : 'offline'; } }
      const w = reg.installing;
      w?.addEventListener('statechange', () => sayVersion(w.state === 'redundant' ? 'failed' : state()));
      return state();
    };
    reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => w.state === 'installed' && ready(w)); });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    swapped = had;
    if (had) whenQuiet(() => { try { sessionStorage['spotty:at'] = JSON.stringify([view, scrollY]); } catch {} location.reload(); });
    had = true;
  });
}
