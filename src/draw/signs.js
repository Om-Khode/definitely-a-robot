import { INK, CREAM, RED, makePen } from './pen.js';
/**
 * The six things on the wall. Each is drawn around (0, 0), about one unit wide.
 * on: whether it is going off. t: seconds, for the shaking. Each changes shape when on, not only colour.
 */
const DRAW = {
  bell({ c, dot }, s, on, t) {
    c.save(); c.translate(0, -0.35 * s); c.rotate(on ? Math.sin(t * 42) * 0.2 : 0);
    c.beginPath(); c.moveTo(-0.42 * s, 0.6 * s); c.quadraticCurveTo(-0.36 * s, -0.06 * s, 0, -0.08 * s); c.quadraticCurveTo(0.36 * s, -0.06 * s, 0.42 * s, 0.6 * s); c.closePath();
    this.pen.inked(on ? '#ffe14d' : '#e0a92f'); dot(on ? Math.sin(t * 42 + 1) * 0.12 * s : 0, 0.67 * s, 0.1 * s).inked('#b07d18'); c.restore();
  },
  lamp({ c, box, path }, s, on, t) {
    if (on) for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI, r = 0.62 + 0.06 * Math.sin(t * 20); path([[Math.cos(a) * r * s, 0.2 * s + Math.sin(a) * r * s], [Math.cos(a) * (r + 0.2) * s, 0.2 * s + Math.sin(a) * (r + 0.2) * s]]).line(0.07, CREAM); }
    c.beginPath(); c.arc(0, 0.2 * s, 0.42 * s, Math.PI, 0); c.closePath(); this.pen.inked(on ? '#9b6bff' : '#8c86a8');
    box(-0.52 * s, 0.2 * s, 1.04 * s, 0.22 * s, 0.05 * s).inked('#5a6684');
  },
  phone({ c, box, dot }, s, on, t) {
    box(-0.45 * s, -0.12 * s, 0.9 * s, 0.56 * s, 0.14 * s).inked('#d8544a'); dot(0, 0.17 * s, 0.17 * s).inked(CREAM, 0.035);
    c.save(); c.translate(0, on ? -0.34 * s + Math.sin(t * 50) * 0.05 * s : -0.2 * s); c.rotate(on ? Math.sin(t * 46) * 0.14 : 0);
    box(-0.55 * s, -0.12 * s, 1.1 * s, 0.2 * s, 0.1 * s).inked('#b93c34'); for (const q of [-1, 1]) box((q * 0.42 - 0.14) * s, -0.06 * s, 0.28 * s, 0.26 * s, 0.08 * s).inked('#b93c34'); c.restore();
  },
  clock({ box, dot, path }, s, on, t) {
    if (on) { const y = (-0.5 - 0.1 * Math.abs(Math.sin(t * 9))) * s; path([[-0.05 * s, -0.2 * s], [-0.05 * s, y]]).line(0.05, '#7a5230'); dot(-0.05 * s, y, 0.16 * s).inked('#4fb3e3', 0.035); dot(0, y - 0.03 * s, 0.03 * s).fill(INK); path([[0.09 * s, y - 0.06 * s], [0.32 * s, y], [0.09 * s, y + 0.06 * s]], true).inked('#ffb02e', 0.03); }
    path([[-0.5 * s, -0.08 * s], [0, on ? -0.3 * s : -0.5 * s], [0.5 * s, -0.08 * s]], true).inked('#8a4b2a'); box(-0.38 * s, -0.12 * s, 0.76 * s, 0.6 * s, 0.04 * s).inked('#b26a3c');
    dot(0, 0.18 * s, 0.22 * s).inked(CREAM, 0.035); path([[0, 0.05 * s], [0, 0.18 * s], [0.1 * s, 0.22 * s]]).line(0.035);
  },
  printer({ box, path, dot }, s, on, t) {
    const jam = on ? Math.sin(t * 38) * 0.03 * s : 0;
    if (on) path([[-0.28 * s, -0.2 * s], [-0.32 * s, -0.5 * s], [-0.12 * s, -0.42 * s], [0, -0.68 * s], [0.12 * s, -0.44 * s], [0.3 * s, -0.56 * s], [0.28 * s, -0.2 * s]], true).inked('#fff', 0.035);
    else box(-0.28 * s, -0.42 * s, 0.56 * s, 0.3 * s, 0.02 * s).inked('#fff', 0.035);
    box(-0.52 * s + jam, -0.18 * s, 1.04 * s, 0.5 * s, 0.08 * s).inked('#7fa7b8'); box(-0.32 * s + jam, 0.12 * s, 0.64 * s, 0.32 * s, 0.03 * s).inked('#fff', 0.035); dot(0.38 * s + jam, -0.04 * s, 0.06 * s).fill(on ? RED : '#3f9d6b');
  },
  radio({ box, dot, path, words }, s, on, t) {
    path([[0.25 * s, -0.25 * s], [0.42 * s, -0.62 * s]]).line(0.05); const b = on ? 1 + 0.12 * Math.abs(Math.sin(t * 13)) : 1;
    box(-0.55 * s, -0.25 * s, 1.1 * s, 0.68 * s, 0.12 * s).inked('#3f9d8a'); for (const x of [-0.27, 0.27]) { dot(x * s, 0.1 * s, 0.19 * s * b).inked(CREAM, 0.035); dot(x * s, 0.1 * s, 0.07 * s * b).fill(INK); }
    if (on) for (const [x, o] of [[-0.45, 0], [0.02, 1.5]]) { const k = (t * 1.3 + o) % 1; words('♪', x * s, (-0.22 - k * 0.3) * s, 0.5, INK); }
  },
};
export function drawSign(c, name, x, y, size, on = false, t = 0) {
  const pen = makePen(c, size);
  c.save(); c.translate(x, y); DRAW[name].call({ pen }, pen, size, on, t); c.restore();
}
