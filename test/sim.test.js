import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim } from '../src/sim.js';
import { weekShift, dailyShift, REACTIONS } from '../src/shifts.js';

const LEFT = 3, RIGHT = 1;
const shiftWith = (react, dir = LEFT) => ({ ...weekShift(0, 1), rules: [{ sign: 'bell', react, dir }] });
/** A shift where the sign has been seen once and starts now, with the light on the player. */
function testing(react, { x = 6, y = 3, dir } = {}) {
  const sim = createSim(shiftWith(react, dir), 5), { S, me } = sim;
  S.robots.length = 0; S.furniture.length = 0; S.snacks.length = 0; sim.clearFurniture();
  Object.assign(me, { x, y, fx: x, fy: y });
  S.shown.bell = 1;
  sim.startSign('bell');
  return sim;
}
const shine = ({ S, me }) => Object.assign(S.light, { x: me.x, y: me.y, tx: me.x, ty: me.y, wait: 99 });
/** Plays one sign, doing act(beat) on each beat with the light on the player. */
function perform(sim, act) {
  for (let beat = 0; sim.S.sign && beat < 20; beat++) { shine(sim); act(beat, sim); shine(sim); sim.tick(-1); }
  return sim;
}

test('freezing on a freeze sign teaches the rule', () => {
  const { S } = perform(testing('freeze'), () => {});
  assert.equal(S.stare, 0);
  assert.equal(S.known.bell, 'worked');
});

test('walking on a freeze sign gets a stare, and a second slip gets you caught', () => {
  const sim = perform(testing('freeze'), (beat, s) => s.step(beat % 2 ? LEFT : RIGHT));
  assert.equal(sim.S.known.bell, 'slip');
  assert.equal(sim.S.caught?.sign, 'bell');
});

test('each reaction can be obeyed', () => {
  const acts = {
    freeze: () => {},
    spin: (beat, s) => beat === 1 && s.spin(),
    march: (beat, s) => s.step(LEFT),
    dance: (beat, s) => s.step(beat % 2 ? LEFT : RIGHT),
    wall: (beat, s) => s.me.y > 0 && s.step(0),
    buddy: () => {},
  };
  for (const react of REACTIONS) {
    const sim = testing(react, { x: 11, y: 3 });
    if (react === 'buddy') sim.addRobot(sim.me.x + 1, sim.me.y);
    perform(sim, acts[react]);
    assert.equal(sim.S.known.bell, 'worked', react);
    assert.equal(sim.S.stare, 0, react);
  }
});

test('each reaction can be got wrong', () => {
  const wrong = { freeze: (b, s) => s.step(b % 2 ? 1 : 3), spin: (b, s) => s.step(b % 2 ? 1 : 3), march: (b, s) => s.step(RIGHT), dance: (b, s) => s.step(b % 2 ? 0 : 2), wall: (b, s) => s.step(b % 2 ? 1 : 3), buddy: (b, s) => s.step(b % 2 ? 1 : 3) };
  for (const react of REACTIONS) assert.equal(perform(testing(react, { x: 5, y: 3 }), wrong[react]).S.known.bell, 'slip', react);
});

test('there are two beats to react before anything counts', () => {
  const sim = testing('freeze');
  for (const d of [LEFT, RIGHT]) { shine(sim); sim.step(d); shine(sim); sim.tick(-1); }
  assert.equal(sim.S.stare, 0);
});

test('nothing is learned in the dark', () => {
  const sim = testing('freeze');
  while (sim.S.sign) { Object.assign(sim.S.light, { x: 0, y: 0, tx: 0, ty: 0, wait: 99 }); sim.me.x = 11; sim.me.y = 7; sim.tick(-1); }
  assert.equal(sim.S.known.bell, undefined);
});

test('standing still in the light is noticed, but not in the dark', () => {
  const sim = testing('freeze'); sim.S.sign = null;
  for (let i = 0; i < 4; i++) { shine(sim); sim.tick(-1); }
  assert.ok(sim.S.stare > 0);
});

test('the first showing of every sign keeps the light away and waits for a stare to end', () => {
  for (let n = 1; n <= 80; n++) {
    const sim = createSim(dailyShift(n), n), { S, me } = sim;
    let turn = 0;
    for (let i = 0; i < 400 && !S.caught && !S.won; i++) {
      if (i === 5) sim.slip({ why: 'still' });
      const fresh = S.sign && S.shown[S.sign.sign] === 1;
      if (fresh && S.sign.beat === 0) assert.equal(S.stare, 0, `shift ${n} showed a new sign during a stare`);
      if (fresh && S.sign.beat > 0) assert.ok(!sim.lit(), `shift ${n} lit the player during a first showing`);
      if (S.stare > 0) S.grace = 9;
      if (i % 3 === 0) turn = (turn + 1) % 4;
      for (let k = 0; k < 8; k++) sim.glide(S.beat / 8);
      sim.tick(fresh ? -1 : turn);
      me.still = 0;
    }
  }
});

test('robots stay on the floor and never share a square', () => {
  for (let n = 1; n <= 60; n++) {
    const sim = createSim(dailyShift(n), n * 3);
    for (let i = 0; i < 200; i++) {
      sim.glide(sim.S.beat); sim.tick(-1); sim.S.caught = null; sim.S.stare = 0;
      const seen = new Set();
      for (const r of sim.S.robots) {
        assert.ok(r.x >= 0 && r.y >= 0 && r.x < sim.S.cols && r.y < sim.S.rows && !sim.solid(r.x, r.y));
        assert.ok(!seen.has(r.y * 99 + r.x)); seen.add(r.y * 99 + r.x);
      }
    }
  }
});

test('robots do what the sign says', () => {
  const run = (react, look, beats = 6) => { let good = 0, all = 0; for (let n = 0; n < 30; n++) { const sim = createSim({ ...dailyShift(3), rules: [{ sign: 'bell', react, dir: LEFT }] }, n); for (let i = 0; i < 5; i++) sim.tick(-1); sim.S.caught = null; sim.S.shown.bell = 1; sim.startSign('bell'); const from = sim.S.robots.map(r => ({ ...r })); for (let i = 0; i < beats; i++) { sim.S.stare = 0; sim.tick(-1); sim.S.caught = null; } sim.S.robots.forEach((r, i) => { all++; good += look(r, from[i], sim) ? 1 : 0; }); } return good / all; };
  assert.ok(run('wall', r => r.x === 0 || r.y === 0 || r.x === 12 || r.y === 7) > .85, 'most robots reach the wall');
  assert.ok(run('buddy', (r, _, s) => [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([a, b]) => s.robotAt(r.x + a, r.y + b))) > .85, 'most robots find a buddy');
  assert.ok(run('march', r => r.dir === LEFT, 4) > .95, 'robots march left');
});

test('food is never put where furniture hides it', () => {
  for (let n = 1; n < 200; n++) {
    const { S } = createSim(dailyShift(n), n);
    for (const s of S.snacks) assert.ok(!S.furniture.some(f => f.x === s.x && f.y === s.y + 1));
  }
});

test('the tall floor has as much room as the wide one, with everything on it', () => {
  const wide = createSim(dailyShift(1), 1).S;
  for (let n = 1; n < 100; n++) {
    const sim = createSim(dailyShift(n), n, 'tall'), { S, me } = sim;
    assert.equal(S.cols * S.rows, wide.cols * wide.rows);
    assert.equal(S.robots.length, wide.robots.length);
    for (const thing of [me, S.door, S.light, ...S.robots, ...S.snacks]) assert.ok(!sim.solid(thing.x, thing.y), JSON.stringify(thing));
  }
});
