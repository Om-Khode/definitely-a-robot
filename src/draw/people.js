import { INK, RED, makePen } from './pen.js';
import { DIRS } from '../sim.js';

const TINTS = [['#f8ecd0', '#e9d3a0'], ['#cfe0e6', '#a5c3cf'], ['#f3c98b', '#dda258']];
const smooth = k => 1 - (1 - k) ** 3;
/** Where someone is right now, part way between two squares. */
export function whereIs(who, S) {
  const k = Math.min(1, (S.clock - who.movedAt) / (S.beat * 0.55)), q = smooth(k);
  return { x: who.fx + (who.x - who.fx) * q, y: who.fy + (who.y - who.fy) * q, k };
}
function legs(p, X, Y, k, color, shoe, odd) {
  const s = p.u, lift = Math.sin(Math.min(1, k) * Math.PI) * 0.1 * s;
  for (const q of [-1, 1]) {
    const up = (odd ? 1 : -1) === q ? lift : 0;
    p.box(X + (q * 0.13 - 0.055) * s, Y - 0.2 * s - up, 0.11 * s, 0.17 * s, 0).fill(color);
    p.box(X + (q * 0.13 - 0.085) * s, Y - 0.075 * s - up, 0.18 * s, 0.085 * s, 0.035 * s).inked(shoe, 0.03);
  }
}

/** What robots wear to the office. Never red: that is for the boss's tie and for trouble. */
const necktie = color => (p, X, top, s) => {
  p.path([[X - 0.05 * s, top - 0.41 * s], [X + 0.05 * s, top - 0.41 * s], [X + 0.03 * s, top - 0.34 * s], [X + 0.065 * s, top - 0.12 * s], [X, top - 0.05 * s], [X - 0.065 * s, top - 0.12 * s], [X - 0.03 * s, top - 0.34 * s]], true).inked(color, 0.028);
};
const lights = (p, X, top, s, trim, off) => {
  p.box(X - 0.14 * s, top - 0.31 * s, 0.28 * s, 0.17 * s, 0.04 * s).inked(trim, 0.028);
  p.dot(X - 0.06 * s, top - 0.225 * s, 0.03 * s).fill(off ? '#7d879e' : '#3f9d6b'); p.dot(X + 0.05 * s, top - 0.225 * s, 0.03 * s).fill(RED);
};
const pass = (p, X, top, s) => {
  p.path([[X - 0.15 * s, top - 0.42 * s], [X, top - 0.24 * s], [X + 0.15 * s, top - 0.42 * s]]).line(0.03, '#3f9d8a');
  p.box(X - 0.08 * s, top - 0.25 * s, 0.16 * s, 0.18 * s, 0.02 * s).inked('#fff', 0.026); p.dot(X, top - 0.18 * s, 0.035 * s).fill(INK);
};
const OUTFITS = [necktie('#7a4fd0'), lights, pass, necktie('#3f9d8a'), lights];

/** facing overrides where it looks, for when everybody turns to stare at you. */
export function drawRobot(p, r, S, spot, facing) {
  const { c, u: s } = p, t = S.clock, at = whereIs(r, S), [X, Y] = spot(at.x, at.y);
  const spinning = t - r.spinT < S.beat * 0.95, angry = facing !== undefined;
  let d = r.hold && S.sign?.react === 'wall' ? 0 : r.hold ? 2 : r.dir;
  if (spinning) d = Math.floor(((t - r.spinT) / (S.beat * 0.95)) * 8) % 4;
  if (angry) d = facing;
  const hop = Math.sin(at.k * Math.PI) * 0.07 * s, top = Y - 0.18 * s - hop, [body, trim] = TINTS[r.tint], droop = r.off ? 0.05 * s : 0;
  p.oval(X, Y, 0.32 * s, 0.12 * s).fill('rgba(38,48,74,.25)');
  legs(p, X, Y, at.k, INK, '#5a6684', (r.x + r.y) % 2);
  for (const q of [-1, 1]) p.path([[X + q * 0.3 * s, top - 0.34 * s], [X + q * 0.37 * s, top - 0.12 * s + q * Math.sin(at.k * Math.PI) * 0.05 * s]]).line(0.09);
  p.box(X - 0.28 * s, top - 0.42 * s, 0.56 * s, 0.43 * s, 0.08 * s).inked(body);
  if (d !== 0) OUTFITS[Math.floor(r.blink)](p, X, top, s, trim, r.off);
  const head = top - 0.79 * s + droop, tilt = r.off ? 0.07 * s : 0;
  p.path([[X, head], [X + tilt, head - 0.13 * s]]).line(0.04);
  p.dot(X + tilt, head - 0.16 * s, 0.055 * s).inked(spinning ? '#a678ff' : RED, 0.03);
  p.box(X - 0.26 * s, head, 0.52 * s, 0.34 * s, 0.1 * s).inked(body);
  if (d === 0) { for (let i = 0; i < 3; i++) p.box(X - 0.13 * s, head + (0.09 + i * 0.07) * s, 0.26 * s, 0.035 * s, 0).fill(trim); return; }
  const side = d === 1 ? 0.09 : d === 3 ? -0.09 : 0, shut = r.off || ((t + r.blink) % 4.3 < 0.12 && !angry);
  p.box(X + (side * 0.6 - 0.2) * s, head + 0.07 * s, 0.4 * s, 0.19 * s, 0.08 * s).fill(INK);
  for (const q of [-1, 1]) {
    const x = X + (q * 0.095 + side) * s, y = head + 0.165 * s;
    c.fillStyle = angry ? '#ff5a4d' : spinning ? '#c9a8ff' : '#ffe9a8';
    if (shut) c.fillRect(x - 0.045 * s, y - 0.012 * s, 0.09 * s, 0.025 * s);
    else p.dot(x, y, (angry ? 0.062 : 0.05) * s).fill(c.fillStyle);
  }
}

export function drawYou(p, S, spot, { eating, gone, calm }) {
  const { u: s } = p, me = S.me, t = S.clock, at = whereIs(me, S), bump = (t - me.bumpT) / 0.2;
  const push = bump > 0 && bump < 1 ? Math.sin(bump * Math.PI) * 0.16 : 0, [bx, by] = DIRS[me.bumpD];
  const [X0, Y] = spot(at.x + bx * push, at.y + by * push);
  if (!S.caught) p.oval(X0, Y, 0.4 * s, 0.16 * s).inked('rgba(255,226,122,.45)', 0.045).line(0.045, '#ffe27a');
  p.oval(X0, Y, 0.31 * s, 0.11 * s).fill('rgba(38,48,74,.3)');
  if (S.caught) { drawHuman(p, X0, Y, t, gone); return; }
  const spinning = t - me.spinT < S.beat * 0.8, scared = S.stare > 0, X = X0 + (scared ? Math.sin(t * 34) * 0.012 * s : 0);
  let d = eating ? 2 : me.dir;
  if (spinning) d = Math.floor(((t - me.spinT) / (S.beat * 0.8)) * 8) % 4;
  legs(p, X0, Y, at.k, '#3f66b0', '#ffffff', (me.x + me.y) % 2);
  const top = Y - 0.19 * s - Math.sin(at.k * Math.PI) * 0.09 * s;
  for (const q of [-1, 1]) p.path([[X + q * 0.3 * s, top - 0.26 * s], eating && q > 0 ? [X + 0.2 * s, top - 0.5 * s + Math.sin(t * 16) * 0.04 * s] : [X + q * 0.37 * s, top - 0.1 * s]]).line(0.085, '#8a5a3b');
  p.box(X - 0.31 * s, top - 0.42 * s, 0.62 * s, 0.44 * s, 0.02 * s).inked('#cc9a5e');
  if (d !== 0) {
    // a necktie, drawn on with a marker
    p.path([[X - 0.05 * s, top - 0.4 * s], [X + 0.045 * s, top - 0.39 * s], [X + 0.02 * s, top - 0.32 * s], [X + 0.06 * s, top - 0.13 * s], [X - 0.005 * s, top - 0.05 * s], [X - 0.06 * s, top - 0.12 * s], [X - 0.02 * s, top - 0.31 * s], [X - 0.05 * s, top - 0.41 * s]]).line(0.032);
    p.path([[X - 0.03 * s, top - 0.2 * s], [X + 0.04 * s, top - 0.25 * s]]).line(0.025); p.path([[X - 0.04 * s, top - 0.13 * s], [X + 0.05 * s, top - 0.18 * s]]).line(0.025);
    p.c.beginPath(); p.c.arc(X - 0.18 * s, top - 0.22 * s, 0.06 * s, 0, 5.6); p.line(0.03);
    p.path([[X + 0.13 * s, top - 0.26 * s], [X + 0.25 * s, top - 0.25 * s]]).line(0.03);
    p.path([[X + 0.13 * s, top - 0.18 * s], [X + 0.23 * s, top - 0.17 * s]]).line(0.03);
  } else { p.box(X - 0.05 * s, top - 0.4 * s, 0.1 * s, 0.4 * s, 0).fill('#e8cb96'); for (const q of [-0.18, 0.18]) p.path([[X + (q - 0.05) * s, top - 0.24 * s], [X + q * s, top - 0.3 * s], [X + (q + 0.05) * s, top - 0.24 * s], [X + q * s, top - 0.3 * s], [X + q * s, top - 0.08 * s]]).line(0.03); }
  const head = top - 0.82 * s;
  p.path([[X, head], [X + 0.05 * s, head - 0.08 * s], [X - 0.01 * s, head - 0.15 * s]]).line(0.035, '#6b7280');
  p.dot(X - 0.01 * s, head - 0.18 * s, 0.06 * s).inked('#d5dbe3', 0.028);
  p.box(X - 0.28 * s, head, 0.56 * s, 0.38 * s, 0.02 * s).inked('#d9a86b');
  if (d === 0) p.box(X - 0.28 * s, head + 0.15 * s, 0.56 * s, 0.07 * s, 0).fill('#e8cb96');
  else {
    const side = d === 1 ? 0.08 : d === 3 ? -0.08 : 0, mouth = head + 0.285 * s;
    for (const q of [-1, 1]) {
      const x = X + (q * 0.12 + side) * s, y = head + 0.15 * s;
      p.dot(x, y, (q > 0 ? 0.075 : 0.065) * s).inked('#fff', 0.025);
      p.dot(x + (scared ? Math.sin(t * 9) * 0.03 : side * 0.3) * s, y, 0.027 * s).fill(INK);
    }
    if (eating) p.oval(X + side * s, mouth, 0.06 * s, (0.02 + 0.035 * Math.abs(Math.sin(t * 16))) * s).fill(INK);
    else p.path([0, 1, 2, 3, 4].map(i => [X + (side - 0.1 + i * 0.05) * s, mouth + (i % 2 ? -0.02 : 0.02) * s])).line(0.03);
  }
  if (scared && !calm) for (const i of [0, 1]) { const k = (t * 1.6 + i * 0.5) % 1; p.dot(X + (i ? 1 : -1) * (0.34 + 0.1 * k) * s, head + (0.05 + 0.3 * k) * s, 0.045 * s).fill(`rgba(90,170,220,${1 - k})`); }
  if (t < 5 && S.eaten === 0) {
    const bob = Math.sin(t * 6) * 0.05 * s;
    p.path([[X0 - 0.13 * s, head - 0.55 * s + bob], [X0 + 0.13 * s, head - 0.55 * s + bob], [X0, head - 0.36 * s + bob]], true).fill(RED);
    p.words('you', X0, head - 0.62 * s + bob, 0.3, RED);
  }
}

function drawHuman(p, X, Y, t, gone) {
  const { c, u: s } = p, k = Math.min(1, gone / 0.7);
  c.save(); c.translate(X, Y);
  for (const q of [-1, 1]) {
    p.box((q * 0.1 - 0.06) * s, -0.3 * s, 0.12 * s, 0.28 * s, 0).fill('#3f66b0');
    p.box((q * 0.1 - 0.08) * s, -0.06 * s, 0.18 * s, 0.08 * s, 0.03 * s).inked('#fff', 0.03);
    p.path([[q * 0.17 * s, -0.52 * s], [q * 0.32 * s, -0.86 * s + Math.sin(t * 22 + q) * 0.03 * s]]).line(0.08, '#8a5a3b');
  }
  p.box(-0.18 * s, -0.62 * s, 0.36 * s, 0.36 * s, 0.08 * s).inked('#e8b530');
  p.dot(0, -0.82 * s, 0.19 * s).inked('#8a5a3b');
  c.beginPath(); c.arc(0, -0.87 * s, 0.19 * s, Math.PI, 0); p.fill('#2a1a14');
  for (const q of [-1, 1]) { p.dot(q * 0.075 * s, -0.81 * s, 0.045 * s).fill('#fff'); p.dot(q * 0.075 * s, -0.81 * s, 0.02 * s).fill(INK); }
  p.oval(0, -0.71 * s, 0.035 * s, 0.045 * s).fill(INK);
  c.restore();
  c.save(); c.translate(X + smooth(k) * 0.95 * s, Y - (0.75 + Math.sin(k * Math.PI) * 0.9 - k * 0.55) * s); c.rotate(k * 2.2);
  p.box(-0.28 * s, -0.19 * s, 0.56 * s, 0.38 * s, 0.02 * s).inked('#d9a86b');
  p.dot(-0.1 * s, -0.03 * s, 0.06 * s).inked('#fff', 0.025); p.dot(0.1 * s, -0.03 * s, 0.07 * s).inked('#fff', 0.025);
  c.restore();
}

/** Your staff photo: the box on its own, looking at the camera. */
export function drawPhoto(canvas, wide, tall) {
  const c = canvas.getContext('2d'), p = makePen(c, wide * 0.92);
  canvas.width = wide; canvas.height = tall;
  p.box(0, 0, wide, tall, 0).fill('#98c8b1');
  const me = { x: 0, y: 0, fx: 0, fy: 0, movedAt: -9, dir: 2, spinT: -9, bumpT: -9, bumpD: 0 };
  drawYou(p, { me, clock: 9, beat: 0.5, stare: 0, eaten: 1 }, () => [wide / 2, tall * 1.02], { eating: false, gone: 0, calm: true });
}
