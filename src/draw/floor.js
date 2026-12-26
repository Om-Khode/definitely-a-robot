import { COLS, ROWS, DIRS } from '../sim.js';
import { INK, CREAM, RED, makePen } from './pen.js';
import { drawRobot, drawYou, whereIs } from './people.js';
import { drawSnack } from './snacks.js';
import { drawSign } from './signs.js';
import { drawRoom, hooksFor } from './room.js';
import { drawFurniture } from './furniture.js';
import { drawLight, drawEye } from './boss.js';

export function makeFloor(canvas) {
  const c = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** u and v: width and height of a floor square. big: people and wall things are drawn larger on a phone held upright. */
  let u = 60, v = 47, big = 1, head = 2.15, W = 0, H = 0, ox = 0, oy = 0, scale = 1, floorPen, bodyPen, wallPen, glare = 0, shake = 0, bits = [], bubble = null;
  const spot = (x, y) => [ox + (x + 0.5) * u, oy + (y + 0.82) * v];

  /** below: how much room the bar under the floor needs. */
  function size(below) {
    const upright = innerWidth < 700 && innerHeight > innerWidth, tall = upright ? 1.14 : 0.78, edge = innerWidth < 1000 ? 8 : 40;
    big = upright ? 1.3 : 1; head = upright ? 2.6 : 2.15;
    u = Math.max(16, Math.floor(Math.min((innerWidth - edge) / (COLS + 1.1), (innerHeight - below - (upright ? 150 : 24)) / (head + ROWS * tall + 0.2))));
    v = u * tall; W = Math.round(u * (COLS + 1.1)); H = Math.round(u * (head + ROWS * tall + 0.2));
    ox = (W - COLS * u) / 2; oy = head * u; scale = Math.min(devicePixelRatio || 1, 2);
    floorPen = makePen(c, u); bodyPen = makePen(c, u * big); wallPen = makePen(c, u * (upright ? 1.12 : 1));
    canvas.width = W * scale; canvas.height = H * scale; canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
  }

  function snack(s, t) {
    const [X, Y] = spot(s.x, s.y), p = bodyPen, k = p.u, bob = calm ? 0 : Math.sin(t * 4 + s.x) * 0.04 * k;
    p.oval(X, Y - 0.02 * k, 0.24 * k, 0.08 * k).fill('rgba(38,48,74,.18)');
    drawSnack(c, s.kind, X, Y - 0.24 * k + bob, k * Math.max(0.01, Math.min(1, (t - s.born) * 4)) * 1.12);
    for (let i = 0; i < 4; i++) p.dot(X + (i - 1.5) * 0.13 * k, Y + 0.12 * k, 0.045 * k).inked(i < s.left ? CREAM : RED, 0.02);
  }
  /** Robots standing together share a spark, so "stand next to a robot" can be read at a glance. */
  function sparks(S) {
    if (S.sign?.react !== 'buddy') return;
    for (const r of S.robots) for (const d of [1, 2]) {
      const o = S.robots.find(q => q.x === r.x + DIRS[d][0] && q.y === r.y + DIRS[d][1]);
      if (!o || !r.hold || !o.hold) continue;
      const [ax, ay] = spot(r.x, r.y), [bx, by] = spot(o.x, o.y), jag = calm ? 0.05 : 0.09 * Math.sin(S.clock * 30 + r.x);
      floorPen.path([0, 1, 2, 3, 4].map(i => [ax + ((bx - ax) * i) / 4 + (d === 2 ? (i % 2 ? jag : -jag) * u : 0), ay - 0.45 * u + ((by - ay) * i) / 4 + (d === 1 ? (i % 2 ? jag : -jag) * u : 0)])).line(0.09, INK).line(0.05, '#ffe14d');
    }
  }
  function signs(S, ex, ey) {
    const rules = S.shift.rules, hooks = hooksFor(rules.length), p = wallPen, k = p.u;
    rules.forEach(({ sign }, i) => {
      const on = S.sign?.sign === sign, X = ex + hooks[i] * u;
      if (on) { const go = calm ? 0.3 : (S.clock * 1.6) % 1; p.dot(X, ey, (0.75 + 0.5 * go) * k).line(0.07, `rgba(255,243,220,${1 - go})`); p.dot(X, ey, 0.82 * k).fill('rgba(255,243,220,.55)'); }
      drawSign(c, sign, X, ey, k * (on ? 1.15 : 0.92), on, calm ? 0.3 : S.clock);
    });
  }
  function confetti(dt) {
    for (const b of bits) {
      b.left -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.text) { c.globalAlpha = Math.max(0, Math.min(1, b.left * 2)); c.font = `${0.36 * bodyPen.u}px 'Bagel Fat One'`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 0.12 * u; c.strokeStyle = CREAM; c.strokeText(b.text, b.x, b.y); c.fillStyle = INK; c.fillText(b.text, b.x, b.y); c.globalAlpha = 1; }
      else { b.vy += 7 * u * dt; c.fillStyle = b.color; c.fillRect(b.x, b.y, b.size, b.size); }
    }
    bits = bits.filter(b => b.left > 0);
  }

  /** gone: seconds since being found out. days: what the sign on the wall counts. */
  function paint(sim, dt, gone, days) {
    const { S, me } = sim, t = S.clock, hot = S.stare > 0 || !!S.caught, ex = W / 2, ey = 0.86 * wallPen.u, X = ox + (S.light.x + 0.5) * u, Y = oy + (S.light.y + 0.5) * v;
    glare += ((hot ? 1 : 0) - glare) * 0.2;
    c.setTransform(scale, 0, 0, scale, 0, 0); c.clearRect(0, 0, W, H); c.save();
    if (shake > 0 && !calm) c.translate((Math.random() - 0.5) * shake * u, (Math.random() - 0.5) * shake * u);
    shake = Math.max(0, shake - dt * 0.5);
    drawRoom(floorPen, wallPen, S, { W, ox, oy, v, ey, days, sway: calm ? 0 : hot ? Math.sin(t * 22) : Math.sin(t * 2) * 0.4 });
    const things = [...S.furniture.map(f => [f.y, () => drawFurniture(floorPen, f.kind, ...spot(f.x, f.y), calm ? 0 : t)]), ...S.snacks.map(s => [s.y - 0.3, () => snack(s, t)])];
    for (const r of S.robots) {
      let facing;
      if (S.caught && gone > 0.25) { const dx = me.x - r.x, dy = me.y - r.y; facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : 2; }
      things.push([whereIs(r, S).y, () => drawRobot(bodyPen, r, S, spot, facing)]);
    }
    things.push([whereIs(me, S).y + 0.01, () => drawYou(bodyPen, S, spot, { eating: !S.caught && me.act === 'still' && !!sim.snackAt(me.x, me.y), gone, calm })]);
    things.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
    sparks(S);
    drawLight(floorPen, S, { X, Y, ex, ey, ox, oy, v, W, H, hot });
    drawEye(wallPen, S, { X, Y, ex, ey, hot, glare, bubble });
    signs(S, ex, ey); confetti(dt); c.restore();
  }
  return {
    size, paint,
    clear() { bits = []; bubble = null; shake = 0; glare = 0; },
    say(text, until) { bubble = { text, until }; },
    shake() { shake = 0.18; },
    pop(text, x, y) { const [X, Y] = spot(x, y); bits.push({ text, x: Math.min(W - 1.4 * u, Math.max(1.4 * u, X)), y: Y - 1.2 * bodyPen.u, vx: 0, vy: -0.7 * u, left: 1.4 }); },
    burst(x, y, amount, colors, force = 2.2) { const [X, Y] = spot(x, y); for (let i = 0; i < amount; i++) bits.push({ x: X, y: Y - 0.5 * u, vx: (Math.random() - 0.5) * force * u, vy: -Math.random() * force * u, left: 0.6 + Math.random() * 0.5, color: colors[i % colors.length], size: (0.05 + Math.random() * 0.07) * u }); },
  };
}
