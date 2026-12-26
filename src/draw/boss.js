import { COLS, ROWS } from '../sim.js';
import { INK, CREAM, RED } from './pen.js';

/** The searchlight: a dim floor, a bright patch and the beam from the screen. (X, Y) is the middle of the patch. */
export function drawLight(p, S, { X, Y, ex, ey, ox, oy, v, W, H, hot }) {
  const { c, u } = p, { r } = S.light, ring = more => c.ellipse(X, Y, (r + more) * u, (r + more) * v, 0, 0, 7), all = () => { c.beginPath(); c.rect(ox, oy, COLS * u, ROWS * v); };
  for (const more of [0, 0.1, 0.2]) { c.save(); all(); c.clip(); all(); ring(more); c.fillStyle = 'rgba(30,38,72,.125)'; c.fill('evenodd'); c.restore(); }
  c.save(); c.beginPath(); c.rect(0, 0, W, oy + ROWS * v); c.clip();
  c.fillStyle = S.caught ? 'rgba(230,40,40,.3)' : hot ? 'rgba(255,150,50,.24)' : 'rgba(255,238,150,.17)';
  c.beginPath(); ring(0); c.fill(); c.beginPath(); c.rect(0, 0, W, H); ring(0); c.clip('evenodd');
  const a = Math.atan2(Y - ey, X - ex), px = -Math.sin(a), py = Math.cos(a);
  c.beginPath(); c.moveTo(ex + px * 0.2 * u, ey + py * 0.2 * u); c.lineTo(X + px * r * u * 0.97, Y + py * r * v * 0.97); c.lineTo(X - px * r * u * 0.97, Y - py * r * v * 0.97); c.lineTo(ex - px * 0.2 * u, ey - py * 0.2 * u); c.fill(); c.restore();
  c.save(); c.beginPath(); c.rect(0, 0, W, oy + ROWS * v + 2); c.clip(); c.beginPath(); ring(0); p.line(0.05, S.caught ? RED : hot ? '#ff9a3c' : 'rgba(255,246,196,.8)'); c.restore();
}

/** The boss: one big eye on a screen. glare runs from 0 (bored) to 1 (furious). */
export function drawEye(p, S, { X, Y, ex, ey, hot, glare, bubble }) {
  const { c, u } = p, t = S.clock, tall = 0.6 * u;
  p.box(ex - 1.35 * u, ey - 0.78 * u, 2.7 * u, 1.52 * u, 0.24 * u).inked('#5a6684'); p.box(ex - 1.24 * u, ey - 0.67 * u, 2.48 * u, 1.3 * u, 0.16 * u).inked('#fbd9c9', 0.03);
  c.save(); p.oval(ex, ey - 0.02 * u, 1.02 * u, tall).fill('#fff'); c.clip();
  const a = Math.atan2(Y - ey, X - ex), q = Math.min(1, Math.hypot(X - ex, Y - ey) / (5 * u)), ix = ex + Math.cos(a) * q * 0.58 * u, iy = ey + Math.sin(a) * q * 0.26 * u;
  p.dot(ix, iy, 0.34 * u).inked(hot ? RED : '#e07b39'); p.dot(ix, iy, (hot ? 0.1 : 0.17) * u).fill(INK); p.dot(ix - 0.1 * u, iy - 0.12 * u, 0.06 * u).fill('#fff');
  const top = ey - 0.02 * u - tall, lid = t % 5.3 < 0.13 && !hot ? 1.1 * u : (0.16 + glare * 0.24) * u;
  c.beginPath(); c.moveTo(ex - 1.2 * u, top - u); c.lineTo(ex + 1.2 * u, top - u); c.lineTo(ex + 1.2 * u, top + lid); c.quadraticCurveTo(ex, top + lid + (0.05 + glare * 0.12) * u, ex - 1.2 * u, top + lid); p.inked('#d98479');
  c.restore(); p.oval(ex, ey - 0.02 * u, 1.02 * u, tall).line(0.055);
  p.dot(ex + 1.14 * u, ey + 0.56 * u, 0.045 * u).fill(hot || Math.floor(t * 1.5) % 2 ? RED : '#8a2f2c');
  if (!bubble || t >= bubble.until) return;
  c.font = `${0.34 * u}px 'Bagel Fat One'`;
  const wide = c.measureText(bubble.text).width + 0.46 * u, right = ex - 1.5 * u;
  p.box(right - wide, ey - 0.8 * u, wide, 0.6 * u, 0.2 * u).inked(CREAM); p.path([[right - 0.02 * u, ey - 0.6 * u], [right + 0.14 * u, ey - 0.42 * u], [right - 0.02 * u, ey - 0.4 * u]], true).inked(CREAM, 0.035);
  p.box(right - 0.12 * u, ey - 0.62 * u, 0.1 * u, 0.24 * u, 0).fill(CREAM); p.words(bubble.text, right - wide / 2, ey - 0.39 * u, 0.34);
}
