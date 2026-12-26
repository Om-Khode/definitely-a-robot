import { INK, RED, makePen } from './pen.js';
const DRAW = {
  donut(p, s) { p.dot(0, 0, 0.24 * s).inked('#e8b170', 0.035); p.dot(0, -0.015 * s, 0.2 * s).fill('#ef6fa5'); p.dot(0, 0, 0.075 * s).inked('#9ccbb4', 0.03); ['#fff', '#ffe27a', '#7a4fd0', '#fff', '#ffe27a'].forEach((q, i) => { const a = i * 1.3 + 0.4; p.box((Math.cos(a) * 0.14 - 0.02) * s, (Math.sin(a) * 0.14 - 0.01) * s, 0.045 * s, 0.022 * s, 0).fill(q); }); },
  coffee(p, s) { p.dot(0.17 * s, -0.01 * s, 0.09 * s).line(0.05); p.box(-0.17 * s, -0.16 * s, 0.33 * s, 0.32 * s, 0.05 * s).inked('#fff', 0.035); p.oval(-0.005 * s, -0.14 * s, 0.14 * s, 0.045 * s).inked('#6b4027', 0.025); },
  sandwich(p, s) { p.path([[-0.26 * s, 0.14 * s], [0.26 * s, 0.14 * s], [0, -0.2 * s]], true).inked('#f3d9a4', 0.035); p.box(-0.2 * s, 0.05 * s, 0.4 * s, 0.04 * s, 0).fill('#5fa35a'); p.box(-0.15 * s, -0.01 * s, 0.3 * s, 0.04 * s, 0).fill(RED); },
  apple(p, s) { for (const paint of [q => q.line(0.07), q => q.fill('#e23b36')]) for (const x of [-0.08, 0.08]) paint(p.dot(x * s, 0.02 * s, 0.15 * s)); p.path([[0, -0.1 * s], [0.03 * s, -0.24 * s]]).line(0.04); p.oval(0.11 * s, -0.21 * s, 0.09 * s, 0.045 * s, -0.4).inked('#5fa35a', 0.025); p.dot(-0.13 * s, -0.03 * s, 0.035 * s).fill('rgba(255,255,255,.7)'); },
  icecream(p, s) { p.path([[-0.12 * s, 0], [0.12 * s, 0], [0, 0.27 * s]], true).inked('#dda258', 0.035); p.dot(0, -0.08 * s, 0.16 * s).inked('#fbd3e0', 0.035); p.dot(0.02 * s, -0.25 * s, 0.045 * s).inked(RED, 0.02); },
};
export function drawSnack(c, kind, x, y, size) {
  c.save(); c.translate(x, y); DRAW[kind](makePen(c, size), size); c.restore();
}
