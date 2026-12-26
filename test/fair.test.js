import test from 'node:test';
import assert from 'node:assert/strict';
import { weekShift, dailyShift } from '../src/shifts.js';
import { play } from './pretend.js';

const YEAR = 365;
/** Someone new: reacts late or does something silly on 14% of beats and sees the light one beat late. */
const newcomer = { clumsy: 0.14 };
const share = (day, how, n = 300) => Array.from({ length: n }, (_, i) => play(weekShift(day, i), i * 97 + 5, how)).filter(r => r.won).length / n;

test('every daily shift for a year can be won with three boxes', () => {
  const lost = [];
  for (let n = 1; n <= YEAR; n++) if (![1, 2, 3].some(box => play(dailyShift(n), n * 11 + box).won)) lost.push(n);
  assert.deepEqual(lost, []);
});

test('careful play nearly always gets through Friday', () => assert.ok(share(4, {}) > 0.93));

test('a newcomer wins most Mondays and under half of Fridays', () => {
  const monday = share(0, newcomer), friday = share(4, newcomer);
  assert.ok(monday > 0.8 && monday < 0.92, `Monday ${monday}`);
  assert.ok(friday > 0.3 && friday < 0.5, `Friday ${friday}`);
});

test('ignoring the light does not work', () => {
  assert.ok(share(0, { reckless: true }) < 0.4);
  assert.ok(share(4, { reckless: true }) < 0.1);
});
