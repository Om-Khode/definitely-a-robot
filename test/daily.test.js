import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSave, dailyFor, finishDaily, dailyText, weekText, weekTitle, untilNext, streakOn } from '../src/daily.js';
import { createSim } from '../src/sim.js';
import { dailyShift } from '../src/shifts.js';

const box = (start = {}) => { const m = new Map(Object.entries(start)); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m }; };
const KEY = 'definitely-a-robot';
const survive = (data, number, won = true) => finishDaily(data, { ...dailyFor(data, number), boxes: won ? 2 : 0 }, { won, seconds: 50, snacks: 5 });

test('blocked or broken saved data still gives a fresh start', () => {
  const blocked = makeSave(() => { throw new Error('SecurityError'); });
  assert.equal(blocked.load().week, null);
  blocked.store(blocked.load());
  for (const text of ['', '{', 'null', '7', '[]', '{"daily":5,"week":"x","streak":"a"}', '{"daily":{"number":1,"boxes":99,"known":[]},"week":{"day":9}}']) {
    const data = makeSave(() => box({ [KEY]: text })).load();
    assert.equal(data.week, null, text);
    assert.equal(data.streak, 0, text);
    assert.deepEqual(dailyFor(data, 1), { number: 1, boxes: 3, known: {}, done: null }, text);
  }
});

test('a daily shift carries on with the boxes and notes it had', () => {
  const store = box(), save = makeSave(() => store), data = save.load();
  data.daily = { number: 4, boxes: 1, known: { bell: 'slip', lamp: 'worked' }, done: null };
  save.store(data);
  assert.deepEqual(dailyFor(makeSave(() => store).load(), 4), data.daily);
  assert.equal(dailyFor(makeSave(() => store).load(), 5).boxes, 3);
});

test('a shift that runs past midnight keeps its number, and the new day is still open', () => {
  const data = survive(makeSave(() => box()).load(), 7);
  assert.equal(data.daily.number, 7);
  assert.equal(dailyFor(data, 7).done.won, true);
  assert.equal(dailyFor(data, 8).done, null);
});

test('days in a row', () => {
  let data = makeSave(() => box()).load();
  data = survive(data, 3); data = survive(data, 4);
  assert.equal(data.streak, 2);
  assert.equal(streakOn(data, 5), 2);
  assert.equal(streakOn(data, 6), 0, 'a missed day ends it');
  assert.equal(survive(data, 5, false).streak, 0);
  assert.equal(survive(data, 6).streak, 1);
  assert.equal(survive(data, 4).streak, 2, 'finishing the same day twice does not count twice');
});

test('the shared result never names a sign or a rule', () => {
  const shift = dailyShift(9), [a, b] = shift.rules, daily = { number: 9, boxes: 2, known: { [a.sign]: 'worked', [b.sign]: 'slip' }, done: { won: true, seconds: 50, snacks: 5 } };
  assert.equal(dailyText(daily, shift.rules, 'https://example.org/'), 'Definitely a Robot, shift 9\n📦📦❌ 5 snacks in 50 seconds\n👀💥❓\nhttps://example.org/');
  const lost = dailyText({ ...daily, boxes: 0, done: { won: false, seconds: 9, snacks: 1 } }, shift.rules, '');
  assert.equal(lost, 'Definitely a Robot, shift 9\n❌❌❌ found out after 1 snack\n👀💥❓');
  for (const word of ['bell', 'lamp', 'phone', 'clock', 'printer', 'radio', 'freeze', 'walk', 'wall']) assert.ok(!lost.includes(word));
});

test('the week result', () => {
  assert.equal(weekTitle(0), 'Employee of the month');
  assert.notEqual(weekTitle(20), weekTitle(1));
  assert.equal(weekText({ snacks: 22, caught: 0 }, ''), 'Definitely a Robot\nWorked a whole week in a box: 22 snacks, never caught.\nEmployee of the month');
  assert.match(weekText({ snacks: 22, caught: 2 }, ''), /caught twice/);
});

test('time until the next shift', () => {
  assert.equal(untilNext(new Date(2026, 11, 26, 18, 48, 10)), '5 h 12 min');
  assert.equal(untilNext(new Date(2026, 11, 26, 23, 59, 30)), '1 min');
});

test('signs still untested come up more often, so few daily shifts end with a rule never tested', () => {
  let open = 0, all = 0;
  for (let n = 1; n <= 400; n++) {
    const sim = createSim(dailyShift(n), n), { S } = sim, first = dailyShift(n).rules[0].sign, count = {};
    for (let i = 0; i < 170; i++) {
      S.stare = 0; S.caught = null; S.grace = 9; S.hunger = 1;
      for (const r of S.shift.rules) if (r.sign !== first && S.shown[r.sign] > 1) S.known[r.sign] = 'worked';
      if (S.sign && !S.sign.fresh && S.sign.beat === 0 && Object.keys(S.known).length === 2) { count[S.sign.sign] = 1; all++; if (S.sign.sign === first) open++; }
      sim.glide(S.beat); sim.tick(-1);
    }
  }
  assert.ok(open / all > 0.6, `${Math.round((100 * open) / all)}%`);
});
