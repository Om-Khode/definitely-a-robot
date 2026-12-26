import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource/nanum-pen-script/latin-400.css';
import '@fontsource-variable/familjen-grotesk/wght.css';
import './style.css';
import { createSim } from './sim.js';
import { weekShift, dailyShift, dailyNumber } from './shifts.js';
import { makeSave, dailyFor, finishDaily, streakOn, dailyText, weekText, weekTitle, times, untilNext } from './daily.js';
import { makeFloor } from './draw/floor.js';
import { makeSound } from './sound.js';
import { makeHands } from './hands.js';
import { makeCards, table, el, signPicture } from './cards.js';
import { makeBar } from './bar.js';
import { TITLE, INTRO, HOW, reactWords, whyCaught } from './words.js';

const $ = id => document.getElementById(id), touch = matchMedia('(pointer: coarse)').matches;
const floor = makeFloor($('floor')), sound = makeSound(), bar = makeBar($('bar')), cards = makeCards($('card'), $('card-in'), sound.wake);
const save = makeSave(() => localStorage), RECORD = 214;
let data = save.load();
const keep = change => { data = { ...data, ...change }; save.store(data); };

/** A phone held upright gets the floor standing up. Chosen when a try starts, so turning the phone never moves the walls. */
const shape = () => (innerWidth < 700 && innerHeight > innerWidth ? 'tall' : 'wide');
const resize = () => { const room = $('stage').getBoundingClientRect(); floor.size(sim.S, room.width, room.height); };
/** What lasts longer than one try. week: day, seed, known, caught, snacks, since. daily: day (its number), boxes, known, done. */
let run, shift, sim;
/** demo: robots at work behind the title card. play: your turn. rest: a card is up and the floor waits. */
let mode = 'demo', beatLeft = 0, last = 0, after = 0;
/** Pressed after this beat's move was already used, so it happens on the next beat: a direction, 'spin' or null. */
let waiting = null;

const live = () => mode === 'play' && !sim.S.caught && !sim.S.won;
const hands = makeHands({
  playing: live, spinButton: $('spin'),
  onStep(d) { if (!live()) return; if (sim.me.act === 'still') sim.step(d); else waiting = d; },
  onSpin() { if (!live()) return; if (sim.me.act === 'still') sim.spin(); else waiting = 'spin'; },
});

/* ---------- starting shifts ---------- */
const newWeek = () => ({ mode: 'week', day: 0, seed: (Math.random() * 1e6) | 0, known: {}, caught: 0, snacks: 0, since: RECORD });
function load() {
  shift = run.mode === 'daily' ? dailyShift(run.day) : weekShift(run.day, run.seed);
  sim = createSim(shift, (Math.random() * 2 ** 31) | 0, shape());
  sim.S.known = run.known; // rules worked out before a lost try stay worked out, because they stay true
  floor.clear(); bar.lay(shift, run); resize(); after = 0; waiting = null;
}
function begin() { cards.hide(); hands.letGo(); document.body.dataset.at = 'work'; mode = 'play'; beatLeft = 0; last = performance.now(); }
/** Puts a shift on the floor and shows its card first, if it has one. */
function openDay(day) {
  Object.assign(run, { day }); load(); document.body.dataset.at = 'work'; mode = 'rest';
  if (INTRO[day]) cards.show({ head: INTRO[day][0], lines: [INTRO[day][1]], buttons: [['Start work', begin]] }); else begin();
}
function startWeek(saved) { run = saved ? { mode: 'week', ...saved, known: { ...saved.known } } : newWeek(); saveRun(); openDay(run.day); }
function startDaily() {
  const today = dailyFor(data, dailyNumber(new Date()));
  run = { mode: 'daily', day: today.number, boxes: today.boxes, known: { ...today.known }, done: today.done, since: RECORD + today.number };
  load(); document.body.dataset.at = 'work'; mode = 'rest';
  if (run.done) { showDaily(); return; }
  const boxes = run.boxes === 3 ? 'You have three boxes.' : run.boxes === 2 ? 'Two boxes left.' : 'Last box.';
  cards.show({ head: `Shift ${run.day}`, lines: [`Three secret rules, the same for everybody today. ${boxes}`], buttons: [['Start work', begin], ['Menu', title, true]] });
}
function saveRun() {
  if (run.mode === 'daily') { if (!run.done) keep({ daily: { number: run.day, boxes: run.boxes, known: { ...run.known }, done: null } }); }
  else { const { day, seed, known, caught, snacks, since } = run; keep({ week: { day, seed, known: { ...known }, caught, snacks, since } }); }
}

/* ---------- cards ---------- */
function title() {
  const week = data.week, today = dailyFor(data, dailyNumber(new Date())), started = week && (week.day > 0 || week.caught > 0 || Object.keys(week.known).length > 0);
  run = { ...newWeek(), day: 4 }; load(); mode = 'demo'; hands.letGo(); document.body.dataset.at = 'title';
  const buttons = [[started ? `Back to ${weekShift(week.day, 0).name}` : 'Go to work', () => startWeek(started ? week : null)], [today.done ? 'Today’s result' : `Daily shift ${today.number}`, startDaily, true]];
  if (started) buttons.push(['New week', () => startWeek(null), true]);
  cards.show({ kind: 'badge', head: TITLE.head, lines: [TITLE.story, el('ul', '', ...TITLE.rules.map(r => el('li', '', r))), touch ? TITLE.touch : TITLE.keys], buttons });
}
const link = () => (/^https?:$/.test(location.protocol) && !/^(localhost|127\.|192\.168\.)/.test(location.hostname) ? location.origin + location.pathname : '');
async function share(button, text) {
  if (touch && navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch { prompt('Copy this:', text); }
}
const SHARE = touch && navigator.share ? 'Share result' : 'Copy result';

function lost() {
  const { S } = sim, why = whyCaught(S.caught);
  if (run.done) { showDaily(why); return; }
  const left = run.mode === 'daily' ? ` ${run.boxes === 1 ? 'One box' : 'Two boxes'} left.` : '';
  cards.show({ head: 'That’s a human!', lines: [why, `${S.eaten} of ${S.need} snacks eaten.${left}`], buttons: [[run.mode === 'daily' ? 'Put on another box' : `Try ${shift.name} again`, () => { load(); begin(); }], ['Menu', title, true]] });
}
function won(seconds) {
  if (run.mode === 'daily') { showDaily(); return; }
  if (shift.day < 4) { cards.show({ head: `${shift.name} survived`, lines: [`${sim.S.eaten} snacks in ${seconds} seconds. Nobody noticed the box.`], buttons: [[`Go to ${weekShift(run.day, 0).name}`, () => openDay(run.day)], ['Menu', title, true]] }); return; }
  const week = { snacks: run.snacks, caught: run.caught };
  cards.show({ kind: 'slip', head: weekTitle(run.caught), lines: [table([['Days worked', '5'], ['Snacks taken', String(week.snacks)], ['Found out', run.caught ? times(run.caught).replace('caught ', '') : 'never'], ['Salary', 'paid in full']])],
    buttons: [['Try the daily shift', startDaily], [SHARE, b => share(b, weekText(week, link())), true], ['New week', () => startWeek(null), true]] });
}
function showDaily(why) {
  const { done, boxes, known, day } = run, days = streakOn(data, dailyNumber(new Date()));
  const rules = el('ul', 'learned', ...shift.rules.map(r => el('li', known[r.sign] ?? 'untested', signPicture(r.sign), el('b', '', reactWords(r)), el('span', '', HOW[known[r.sign]] ?? 'never tested'))));
  const next = el('p', 'next'), tell = () => { next.textContent = `${days > 1 ? `${days} days in a row. ` : ''}${day < dailyNumber(new Date()) ? 'The next shift is open.' : `Next shift in ${untilNext(new Date())}.`}`; };
  tell(); const clock = setInterval(() => (next.isConnected ? tell() : clearInterval(clock)), 5000);
  const line = done.won ? `${done.snacks} snacks in ${done.seconds} seconds, ${boxes === 3 ? 'all three boxes intact' : boxes === 2 ? 'two boxes left' : 'in the last box'}.` : `${why ? `${why} ` : ''}${done.snacks} of ${shift.need} snacks eaten.`;
  cards.show({ kind: 'slip', head: done.won ? `Shift ${day} survived` : 'Out of boxes', lines: [line, rules, next], buttons: [[SHARE, b => share(b, dailyText({ number: day, boxes, known, done }, shift.rules, link()))], ['Menu', title, true]] });
}

/* ---------- what happened this beat ---------- */
/** Counts a finished try at once, so closing the page during the ending changes nothing. */
function settle(survived) {
  const { S } = sim, done = { won: survived, seconds: Math.round(S.clock), snacks: S.eaten };
  if (!survived) run.since = 0;
  if (run.mode === 'daily') {
    if (!survived) { run.boxes--; bar.showBoxes(run); }
    if (survived || run.boxes === 0) { run.done = done; keep(finishDaily(data, { number: run.day, boxes: run.boxes, known: { ...run.known } }, done)); } else saveRun();
  } else if (!survived) { run.caught++; saveRun(); }
  else { run.snacks += S.eaten; run.since++; if (run.day === 4) keep({ week: null }); else { Object.assign(run, { day: run.day + 1, known: {} }); saveRun(); } }
  return done.seconds;
}
const CRUMBS = ['#e8b170', '#fff3dc', '#d9a86b'], ruleFor = sign => shift.rules.find(r => r.sign === sign);
function learned(sign) { bar.note(ruleFor(sign), run.known[sign], true); saveRun(); }
let seconds = 0;
function hear(e) {
  const { S, me } = sim;
  sound.play(e.type);
  switch (e.type) {
    case 'munch': floor.burst(e.x, e.y, 5, CRUMBS, 1.4); break;
    case 'ate': floor.pop('yum', e.x, e.y); bar.plate(S.eaten - 1, e.kind); break;
    case 'open': floor.say('Shift over', S.clock + 2.5); floor.pop('time to go home', me.x, me.y); break;
    case 'slip': floor.say(e.why === 'rumble' ? 'A tummy?' : 'Hm?', S.clock + S.beat * 7); if (e.sign) learned(e.sign); break;
    case 'rumble': floor.pop('grrrumble', me.x, me.y); break;
    case 'relax': floor.say('Carry on.', S.clock + 1.4); break;
    case 'sign': sound.sign(e.sign); if (e.fresh) floor.say('Back soon.', S.clock + 3); break;
    case 'learned': learned(e.sign); floor.pop('got it', me.x, me.y); break;
    case 'caught': if (e.sign) learned(e.sign); floor.shake(); settle(false); after = 0.001; break;
    case 'won': floor.burst(me.x, me.y, 40, ['#ffe27a', '#d8332f', '#7a4fd0', '#fff3dc'], 4); seconds = settle(true); after = 0.001; break;
  }
}

/* ---------- time ---------- */
function play(dt) {
  const { S } = sim;
  if (after) {
    after += dt; S.clock += dt;
    if (after > (S.caught ? 1.9 : 1)) { mode = 'rest'; if (S.caught) { after = 9; lost(); } else { after = 0; won(seconds); } }
    return;
  }
  beatLeft += dt; let left = dt;
  while (beatLeft >= S.beat && live()) {
    beatLeft -= S.beat; sim.glide(Math.max(0, left - beatLeft)); left = Math.min(left, beatLeft);
    const held = hands.heldLong(), next = waiting; waiting = null;
    if (next === 'spin') { sim.tick(-1); sim.spin(); } else sim.tick(held >= 0 ? held : next ?? -1);
    sound.beat(S);
  }
  sim.glide(left); bar.tummy(S.hunger);
  for (const e of S.events.splice(0)) hear(e);
}
/** Behind the title the robots just work. Nobody is judged and nothing makes a sound. */
function demo(dt) {
  const { S } = sim; beatLeft += dt; sim.glide(dt);
  while (beatLeft >= S.beat) { beatLeft -= S.beat; Object.assign(S, { stare: 0, grace: 9, hunger: 1 }); sim.tick(-1); }
  S.events.length = 0;
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
  if (mode === 'play') play(dt); else if (mode === 'demo') demo(dt);
  floor.paint(sim, dt, after, run.since);
}

const labelMute = () => { $('mute').textContent = data.quiet ? 'Unmute' : 'Mute'; };
$('mute').onclick = e => { keep({ quiet: !data.quiet }); sound.quiet(data.quiet); sound.wake(); labelMute(); e.currentTarget.blur(); };
$('menu').onclick = title;
Promise.all([document.fonts.load("20px 'Bagel Fat One'"), document.fonts.load("20px 'Nanum Pen Script'")]).finally(() => {
  sound.quiet(data.quiet); labelMute(); title(); requestAnimationFrame(frame);
  addEventListener('resize', () => { if (mode === 'demo' && (sim.S.rows > sim.S.cols) !== (shape() === 'tall')) title(); else resize(); });
  if (import.meta.env.DEV) window.robot = { get sim() { return sim; }, get run() { return run; }, get data() { return data; }, openDay, startDaily, startWeek, begin, load, title };
});
