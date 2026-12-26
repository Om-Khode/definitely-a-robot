import { createSim, DIRS } from '../src/sim.js';
import { makeRandom } from '../src/random.js';

const back = d => (d + 2) % 4;
/** First step of a shortest way to a square that passes goal(x, y), or -1. Goes round robots, or past them if there is no way round. */
const way = (sim, goal) => { const round = search(sim, goal, true); return round < 0 ? search(sim, goal, false) : round; };
function search(sim, goal, round) {
  const { me, S } = sim, queue = [[me.x, me.y, -1, 0]], seen = new Set([me.y * 99 + me.x]);
  if (goal(me.x, me.y)) return -1;
  while (queue.length) {
    const [x, y, first, n] = queue.shift();
    for (let d = 0; d < 4; d++) {
      const a = x + DIRS[d][0], b = y + DIRS[d][1], key = b * 99 + a;
      if (sim.solid(a, b) || seen.has(key) || (round && n < 2 && sim.robotAt(a, b))) continue;
      if (goal(a, b)) return first < 0 ? d : first;
      seen.add(key);
      queue.push([a, b, first < 0 ? d : first, n + 1]);
    }
  }
  return -1;
}

/**
 * A pretend player. It learns a sign only by having seen it once before.
 * clumsy: chance per beat of reacting late or doing something silly. It also sees the light one beat late.
 * reckless: goes for the food and never looks up.
 */
export function play(shift, seed, { clumsy = 0, reckless = false, shape } = {}) {
  const sim = createSim(shift, seed, shape), { S, me } = sim, random = makeRandom(seed * 31 + 7);
  const slips = () => clumsy > 0 && random() < clumsy;
  let was = { x: 99, y: 99, sign: null }, beats = 0, last = -1;
  for (; beats < 900 && !S.caught && !S.won; beats++) {
    const light = clumsy ? was : S.light, near = Math.hypot(me.x - light.x, me.y - light.y) < S.light.r + 1;
    const sign = slips() ? was.sign : S.sign, knows = sign && S.shown[sign.sign] > 1;
    was = { x: S.light.x, y: S.light.y, sign: S.sign };
    const food = S.open ? S.door : [...S.snacks].sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0];
    const eating = !S.open && food && me.x === food.x && me.y === food.y;
    const stroll = () => { const open = [0, 1, 2, 3].filter(d => !sim.solid(me.x + DIRS[d][0], me.y + DIRS[d][1]) && !sim.robotAt(me.x + DIRS[d][0], me.y + DIRS[d][1])); const on = open.filter(d => last < 0 || d !== back(last)); return on.length ? on[Math.floor(random() * on.length)] : open[0] ?? [0, 1, 2, 3].find(d => !sim.solid(me.x + DIRS[d][0], me.y + DIRS[d][1])); };
    const hungry = () => (eating ? (near ? stroll() : -1) : food ? way(sim, (x, y) => x === food.x && y === food.y) : stroll());
    let d = -1, turn = false;
    if (reckless) d = food && !eating ? way(sim, (x, y) => x === food.x && y === food.y) : -1;
    else if (knows && (near || S.stare)) {
      if (sign.react === 'march') d = sign.dir;
      else if (sign.react === 'dance') { d = sign.beat % 2 ? 3 : 1; if (sim.solid(me.x + DIRS[d][0], me.y)) d = back(d); }
      else if (sign.react === 'spin') { if (me.spunAt < sign.from) turn = true; else d = stroll(); }
      else if (sign.react === 'wall') d = way(sim, (x, y) => sim.onEdge(x, y) && !sim.robotAt(x, y));
      else if (sign.react === 'buddy') d = way(sim, (x, y) => !sim.robotAt(x, y) && DIRS.some(([a, b]) => sim.robotAt(x + a, y + b)));
    } else { d = hungry(); if (near && d < 0) d = stroll(); }
    if (slips()) { d = Math.floor(random() * 5) - 1; turn = false; }
    if (turn) sim.spin(); else if (d >= 0) sim.step(d);
    last = me.act === 'move' ? d : -1;
    for (let i = 0; i < 4; i++) sim.glide(S.beat / 4);
    sim.tick(-1);
  }
  return { won: S.won, caught: S.caught, seconds: beats * S.beat, known: S.known, shown: S.shown };
}
