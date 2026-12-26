import test from 'node:test';
import assert from 'node:assert/strict';
import { SIGNS, REACTIONS, weekShift, dailyShift, dailyNumber } from '../src/shifts.js';

test('six signs and six reactions', () => {
  assert.equal(new Set(SIGNS).size, 6);
  assert.equal(new Set(REACTIONS).size, 6);
});

test('the week has 1, 1, 2, 2, 3 signs, with no sign or reaction twice in a day', () => {
  for (let seed = 0; seed < 200; seed++) {
    [1, 1, 2, 2, 3].forEach((count, day) => {
      const { rules } = weekShift(day, seed);
      assert.equal(rules.length, count);
      assert.equal(new Set(rules.map(r => r.sign)).size, count);
      assert.equal(new Set(rules.map(r => r.react)).size, count);
    });
  }
});

test('Tuesday reuses the sign from Monday with a new meaning', () => {
  for (let seed = 0; seed < 200; seed++) {
    const [monday] = weekShift(0, seed).rules, [tuesday] = weekShift(1, seed).rules;
    assert.equal(tuesday.sign, monday.sign);
    assert.notEqual(tuesday.react, monday.react);
  }
});

test('a sign never means the same thing two days running', () => {
  for (let seed = 0; seed < 200; seed++) for (let day = 1; day < 5; day++) {
    const before = weekShift(day - 1, seed).rules;
    for (const rule of weekShift(day, seed).rules) assert.ok(!before.some(b => b.sign === rule.sign && b.react === rule.react));
  }
});

test('a daily shift is the same for everybody and changes from day to day', () => {
  assert.deepEqual(dailyShift(12), dailyShift(12));
  const seen = new Set(Array.from({ length: 60 }, (_, i) => JSON.stringify(dailyShift(i + 1).rules)));
  assert.ok(seen.size > 50, `only ${seen.size} different shifts in 60 days`);
  assert.equal(dailyShift(5).rules.length, 3);
});

test('the daily number follows the calendar where the player lives', () => {
  const a = dailyNumber(new Date(2027, 2, 27, 23, 59)), b = dailyNumber(new Date(2027, 2, 28, 0, 1)), c = dailyNumber(new Date(2027, 2, 29, 12));
  assert.equal(b, a + 1);
  assert.equal(c, b + 1);
});
