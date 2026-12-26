import { INK, CREAM, RED } from './pen.js';
/** Drawn around the middle of the square's front edge. */
const DRAW = {
  desk(p, s, t) {
    p.box(-0.4 * s, -0.34 * s, 0.8 * s, 0.36 * s, 0.03 * s).inked('#a65f78');
    for (const q of [-1, 1]) { p.box((q * 0.2 - 0.15) * s, -0.24 * s, 0.3 * s, 0.17 * s, 0.02 * s).line(0.028); p.path([[(q * 0.2 - 0.05) * s, -0.16 * s], [(q * 0.2 + 0.05) * s, -0.16 * s]]).line(0.04); }
    p.box(-0.45 * s, -0.56 * s, 0.9 * s, 0.24 * s, 0.04 * s).inked('#dba0a8');
    p.box(-0.06 * s, -0.6 * s, 0.12 * s, 0.12 * s, 0).inked('#5a6684', 0.028); p.box(-0.26 * s, -0.94 * s, 0.52 * s, 0.37 * s, 0.04 * s).inked('#5a6684');
    p.box(-0.21 * s, -0.89 * s, 0.42 * s, 0.26 * s, 0.02 * s).fill('#bfe9d2');
    for (let i = 0; i < 3; i++) p.box(-0.17 * s, (-0.85 + i * 0.07) * s, (0.12 + 0.18 * Math.abs(Math.sin(Math.floor(t * 3) * 1.7 + i * 2))) * s, 0.03 * s, 0).fill('#3f9d8a');
    p.box(0.29 * s, -0.56 * s, 0.1 * s, 0.11 * s, 0.02 * s).inked('#fff', 0.025);
  },
  plant(p, s, t) {
    const sway = Math.sin(t * 1.3) * 0.02 * s;
    [[-0.24, -0.5, -0.9], [0.24, -0.52, 0.9], [-0.13, -0.68, -0.4], [0.14, -0.7, 0.4], [0, -0.78, 0]].forEach(([x, y, turn], i) => p.oval(x * s + sway, y * s, 0.1 * s, 0.25 * s, turn).inked(i % 2 ? '#5fa35a' : '#468a5a', 0.035));
    p.path([[-0.24 * s, -0.36 * s], [0.24 * s, -0.36 * s], [0.18 * s, 0.02 * s], [-0.18 * s, 0.02 * s]], true).inked('#f09a55'); p.box(-0.28 * s, -0.42 * s, 0.56 * s, 0.13 * s, 0.03 * s).inked('#f7b67e');
  },
  cabinet(p, s) {
    p.box(-0.36 * s, -0.88 * s, 0.72 * s, 0.9 * s, 0.04 * s).inked('#8fa0c8');
    for (let i = 0; i < 3; i++) { p.box(-0.29 * s, (-0.81 + i * 0.27) * s, 0.58 * s, 0.22 * s, 0.02 * s).inked('#aebbe0', 0.03); p.path([[-0.08 * s, (-0.7 + i * 0.27) * s], [0.08 * s, (-0.7 + i * 0.27) * s]]).line(0.05); }
    p.box(-0.22 * s, -1 * s, 0.34 * s, 0.12 * s, 0.01 * s).inked('#fff', 0.028);
  },
  cooler(p, s, t) {
    p.box(-0.21 * s, -0.98 * s, 0.42 * s, 0.46 * s, 0.1 * s).inked('#a9dcf2');
    for (let i = 0; i < 2; i++) { const k = (t * 0.5 + i * 0.5) % 1; p.dot((i ? 0.07 : -0.06) * s, (-0.6 - k * 0.28) * s, 0.035 * s).fill('#fff'); }
    p.box(-0.27 * s, -0.54 * s, 0.54 * s, 0.56 * s, 0.05 * s).inked(CREAM); p.box(-0.15 * s, -0.34 * s, 0.3 * s, 0.16 * s, 0.02 * s).inked('#c5cfe2', 0.028);
    p.dot(-0.09 * s, -0.43 * s, 0.045 * s).inked('#4fb3e3', 0.02); p.dot(0.09 * s, -0.43 * s, 0.045 * s).inked(RED, 0.02);
  },
};
export function drawFurniture(p, kind, X, Y, t) {
  const { c, u } = p;
  p.oval(X, Y, 0.46 * u, 0.13 * u).fill('rgba(38,48,74,.22)');
  c.save(); c.translate(X, Y); DRAW[kind](p, u, t); c.restore();
}
