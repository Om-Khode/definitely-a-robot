import test from 'node:test';
import assert from 'node:assert/strict';
import { createSim, DIRS } from '../src/sim.js';
import { dailyShift } from '../src/shifts.js';

const quiet = sim => { sim.S.stare = 0; sim.S.caught = null; sim.S.grace = 9; };

test('a player with robots on every side can always walk out', () => {
  for (const [d, dx, dy] of [[0, 0, -1], [1, 1, 0], [2, 0, 1]]) {
    const sim = createSim(dailyShift(4), 1), { S, me } = sim;
    S.robots.length = 0; sim.clearFurniture(); S.snacks.length = 0;
    Object.assign(me, { x: 0, y: 3, fx: 0, fy: 3 });
    for (const [x, y] of [[0, 2], [1, 3], [0, 4]]) sim.addRobot(x, y);
    assert.equal(sim.step(d), true);
    assert.deepEqual([me.x, me.y], [dx, 3 + dy]);
    assert.ok(sim.robotAt(0, 3), 'the robot takes the place you left');
    assert.equal(S.robots.length, 3);
  }
});

test('the crowd spreads out again soon after walking to one side', () => {
  let packed = 0, all = 0;
  for (let n = 0; n < 60; n++) for (const dir of [0, 1, 2, 3]) {
    const sim = createSim({ ...dailyShift(4), gap: 99, rules: [{ sign: 'bell', react: 'march', dir }] }, n), { S } = sim;
    S.shown.bell = 1;
    for (let round = 0; round < 3; round++) { sim.startSign('bell'); while (S.sign) { quiet(sim); sim.tick(-1); } }
    for (let i = 0; i < 6; i++) { quiet(sim); S.sign = null; sim.tick(-1); }
    for (const r of S.robots) { all++; if (DIRS.every(([a, b]) => sim.solid(r.x + a, r.y + b) || sim.robotAt(r.x + a, r.y + b))) packed++; }
  }
  assert.ok(packed / all < 0.03, `${Math.round((100 * packed) / all)}% of robots still packed in`);
});

test('robots obey their own rule and never stand still between signs', () => {
  for (let n = 1; n < 40; n++) {
    const sim = createSim({ ...dailyShift(n), gap: 99 }, n), { S } = sim;
    for (let i = 0; i < 60; i++) {
      quiet(sim); S.sign = null; sim.glide(S.beat); sim.tick(-1);
      for (const r of S.robots) assert.equal(r.movedAt, S.clock, 'a robot stood still');
    }
  }
});

test('leaning on a wall is explained as leaning on a wall', () => {
  const sim = createSim(dailyShift(4), 1), { S, me } = sim;
  S.robots.length = 0; sim.clearFurniture(); Object.assign(me, { x: 0, y: 3, fx: 0, fy: 3 });
  for (let i = 0; i < 3 && !S.stare; i++) { Object.assign(S.light, { x: 0, y: 3, tx: 0, ty: 3, wait: 99 }); sim.step(3); sim.tick(-1); }
  assert.equal(S.events.find(e => e.type === 'slip')?.why, 'lean');
});
