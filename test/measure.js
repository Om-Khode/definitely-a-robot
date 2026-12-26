// node test/measure.js [tall] [careful sloppy novice reckless] : how hard is each day for different players?
import { weekShift, dailyShift, REACTIONS } from '../src/shifts.js';
import { play } from './pretend.js';
const kinds = { careful: {}, sloppy: { clumsy: 0.08 }, novice: { clumsy: 0.14 }, reckless: { reckless: true } }, N = 300;
const args = process.argv.slice(2), shape = args.includes('tall') ? 'tall' : 'wide', only = args.filter(a => a !== 'tall');
for (const [who, how] of Object.entries(kinds).filter(([k]) => !only.length || only.includes(k))) for (let day = 0; day < 6; day++) {
  const runs = Array.from({ length: N }, (_, i) => play(day < 5 ? weekShift(day, i) : dailyShift(i + 1), i * 97 + 5, { ...how, shape }));
  const won = runs.filter(r => r.won), why = {};
  for (const r of runs) if (!r.won) { const k = r.caught ? r.caught.react || r.caught.why : 'stuck'; why[k] = (why[k] || 0) + 1; }
  const learned = runs.flatMap(r => Object.keys(r.shown).map(s => r.known[s] || 'untested')), share = k => Math.round((100 * learned.filter(x => x === k).length) / learned.length);
  console.log(who.padEnd(9), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Daily'][day].padEnd(6), `win ${Math.round((100 * won.length) / N)}%`.padEnd(9), `${Math.round(won.reduce((s, r) => s + r.seconds, 0) / (won.length || 1))}s`.padEnd(5), `worked ${share('worked')}% slip ${share('slip')}% untested ${share('untested')}%`.padEnd(42), JSON.stringify(why));
}
