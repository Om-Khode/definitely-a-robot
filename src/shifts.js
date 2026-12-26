import { makeRandom, shuffled, pick } from './random.js';

export const SIGNS = ['bell', 'lamp', 'phone', 'clock', 'printer', 'radio'];
export const REACTIONS = ['freeze', 'spin', 'march', 'dance', 'wall', 'buddy'];
/** Easy to spot and easy to copy, for the first day. */
const GENTLE = ['freeze', 'march', 'wall'];

/*
 * need: snacks to eat. beat: seconds per step. radius, speed: the light. gap: quiet beats between signs.
 * near: how often the light wanders towards you. ear: how often a crunch brings it.
 * eager: how often it comes to check on you when a known sign goes off.
 */
const WEEK = [
  { name: 'Monday', need: 3, beat: 0.52, robots: 12, radius: 1.6, speed: 2.9, near: 0.45, ear: 0.6, eager: 0.7, gap: 5 },
  { name: 'Tuesday', need: 4, beat: 0.5, robots: 14, radius: 1.7, speed: 3.3, near: 0.5, ear: 0.68, eager: 0.8, gap: 5 },
  { name: 'Wednesday', need: 4, beat: 0.48, robots: 15, radius: 1.8, speed: 3.7, near: 0.56, ear: 0.75, eager: 0.85, gap: 4 },
  { name: 'Thursday', need: 5, beat: 0.46, robots: 16, radius: 1.95, speed: 4.1, near: 0.62, ear: 0.82, eager: 0.9, gap: 3 },
  { name: 'Friday', need: 6, beat: 0.43, robots: 18, radius: 2.1, speed: 4.6, near: 0.7, ear: 0.9, eager: 1, gap: 2 },
];
const DAILY = { name: 'Daily shift', need: 5, beat: 0.47, robots: 16, radius: 1.85, speed: 3.9, near: 0.58, ear: 0.78, eager: 0.9, gap: 3 };

function drawRules(signs, reactions, random, yesterday = []) {
  for (;;) {
    const order = shuffled(reactions, random);
    const rules = signs.map((sign, i) => ({ sign, react: order[i], dir: Math.floor(random() * 4) }));
    if (!rules.some(r => yesterday.some(y => y.sign === r.sign && y.react === r.react))) return rules;
  }
}

export function weekShift(day, seed) {
  const random = makeRandom(seed * 7919 + 17);
  let rules = [];
  for (let d = 0; d <= day; d++) {
    const before = rules;
    if (d === 0) rules = drawRules([pick(SIGNS, random)], GENTLE, random);
    else if (d === 1) rules = drawRules([before[0].sign], REACTIONS, random, before);
    else rules = drawRules(shuffled(SIGNS, random).slice(0, d === 4 ? 3 : 2), REACTIONS, random, before);
  }
  return { ...WEEK[day], kind: 'week', day, rules };
}

export function dailyShift(number) {
  const random = makeRandom(number * 104729 + 31);
  return { ...DAILY, kind: 'daily', number, rules: drawRules(shuffled(SIGNS, random).slice(0, 3), REACTIONS, random) };
}

/** Shift 1 is the first day out. Counts calendar days where the player lives, so clock changes cannot skip one. */
const FIRST_DAY = Date.UTC(2026, 11, 26);
export const dailyNumber = date => Math.max(1, Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - FIRST_DAY) / 864e5) + 1);
