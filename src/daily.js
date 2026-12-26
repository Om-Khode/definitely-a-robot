/** What is remembered between visits, and the results people share. No page, no clock of its own. */
import { SIGNS } from './shifts.js';

export const BOXES = 3;
const KEY = 'definitely-a-robot', FRESH = { daily: null, streak: 0, last: 0, week: null, quiet: false };
const whole = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
const count = n => (whole(n, 0, 1e6) ? n : 0);
/** Only signs that exist, each worked out ("worked") or learned by slipping ("slip"). */
const cleanKnown = known => Object.fromEntries(Object.entries(known ?? {}).filter(([sign, how]) => SIGNS.includes(sign) && (how === 'worked' || how === 'slip')));

function cleanDaily(d) {
  if (!d || !whole(d.number, 1, 1e6) || !whole(d.boxes, 0, BOXES) || (d.boxes === 0 && !d.done)) return null;
  const done = d.done ? { won: !!d.done.won, seconds: count(d.done.seconds), snacks: count(d.done.snacks) } : null;
  return { number: d.number, boxes: d.boxes, known: cleanKnown(d.known), done };
}
function cleanWeek(w) {
  if (!w || !whole(w.day, 0, 4) || !whole(w.seed, 0, 1e9)) return null;
  return { day: w.day, seed: w.seed, known: cleanKnown(w.known), caught: count(w.caught), snacks: count(w.snacks), since: count(w.since) };
}

/** getStorage is a function because reading window.localStorage can itself be refused. */
export function makeSave(getStorage) {
  return {
    load() {
      let raw = null;
      try { raw = JSON.parse(getStorage().getItem(KEY)); } catch { /* blocked or broken: start fresh */ }
      if (!raw || typeof raw !== 'object') return { ...FRESH };
      return { daily: cleanDaily(raw.daily), streak: count(raw.streak), last: count(raw.last), week: cleanWeek(raw.week), quiet: raw.quiet === true };
    },
    store(data) { try { getStorage().setItem(KEY, JSON.stringify(data)); } catch { /* play on without saving */ } },
  };
}

/** Today's shift as it was left, or a new one with three boxes. */
export const dailyFor = (data, number) => (data.daily?.number === number ? data.daily : { number, boxes: BOXES, known: {}, done: null });
export const streakOn = (data, number) => (data.last >= number - 1 ? data.streak : 0);

export function finishDaily(data, { number, boxes, known }, done) {
  const next = { ...data, daily: { number, boxes, known, done } };
  if (number <= data.last) return next;
  next.streak = done.won ? (data.last === number - 1 ? data.streak : 0) + 1 : 0;
  next.last = number;
  return next;
}

/* ---------- words for sharing ---------- */
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const times = n => (n === 0 ? 'never caught' : n === 1 ? 'caught once' : n === 2 ? 'caught twice' : `caught ${n} times`);
/** Different shapes, not only colours: worked out by watching, learned the hard way, never tested. */
const MARKS = { worked: '👀', slip: '💥' };

export function dailyText({ number, boxes, known, done }, rules, link) {
  const how = done.won ? `${plural(done.snacks, 'snack')} in ${plural(done.seconds, 'second')}` : `found out after ${plural(done.snacks, 'snack')}`;
  return [`Definitely a Robot, shift ${number}`, `${'📦'.repeat(boxes)}${'❌'.repeat(BOXES - boxes)} ${how}`, rules.map(r => MARKS[known[r.sign]] ?? '❓').join(''), link].filter(Boolean).join('\n');
}
export const weekTitle = caught => ['Employee of the month', 'Robot enough', 'Robot enough'][caught] ?? (caught < 7 ? 'Mostly cardboard' : 'Suspiciously human');
export const weekText = ({ snacks, caught }, link) => ['Definitely a Robot', `Worked a whole week in a box: ${plural(snacks, 'snack')}, ${times(caught)}.`, weekTitle(caught), link].filter(Boolean).join('\n');

export function untilNext(now) {
  const minutes = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 6e4), h = Math.floor(minutes / 60);
  return h ? `${h} h ${minutes % 60} min` : `${minutes} min`;
}
