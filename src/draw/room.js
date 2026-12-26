import { COLS, ROWS } from '../sim.js';
import { INK, CREAM, RED } from './pen.js';
import { drawSnack } from './snacks.js';

const SKIES = ['#cfeaf0', '#9fd8ee', '#f9b46b', '#4a4580'];
/** Where up to three signs hang, in wall units from the middle. Posters fill the hooks nobody uses. */
const HOOKS = [[3.1], [-4.7, 3.1], [-4.7, 2.75, 4.65]];
const POSTERS = [['no', -4.4], ['bob', 4.75]];
export const hooksFor = count => HOOKS[count - 1];

const wallThings = {
  /** Days without a human. Drops to zero the moment you are found. */
  days(p, x, y, { days }) {
    const s = p.u;
    p.box(x - 0.66 * s, y - 0.66 * s, 1.32 * s, 1.32 * s, 0.08 * s).inked(CREAM);
    p.words('Days without', x, y - 0.42 * s, 0.17).words('a human', x, y - 0.23 * s, 0.17);
    p.box(x - 0.52 * s, y - 0.12 * s, 1.04 * s, 0.64 * s, 0.05 * s).inked(days ? INK : RED, 0.03);
    p.words(String(days), x, y + 0.36 * s, 0.52, days ? '#ffe27a' : '#fff');
  },
  /** The sky outside gets later with every snack. */
  window(p, x, y, { late }) {
    const { c, u: s } = p, sky = SKIES[Math.min(3, Math.floor(late * 3.99))], night = late >= 0.76;
    p.box(x - 0.66 * s, y - 0.66 * s, 1.32 * s, 1.32 * s, 0.05 * s).inked(CREAM);
    c.save(); p.box(x - 0.55 * s, y - 0.55 * s, 1.1 * s, 1.1 * s, 0).fill(sky); c.clip();
    p.dot(x + (0.3 - late * 0.55) * s, y - (0.3 - late * 0.12) * s, 0.13 * s).fill(night ? '#fff3dc' : '#ffe27a');
    [[-0.55, 0.3, 0.32], [-0.2, 0.55, 0.26], [0.08, 0.2, 0.22], [0.32, 0.42, 0.3]].forEach(([a, h, w], i) => {
      p.box(x + a * s, y + (0.56 - h) * s, w * s, h * s, 0).fill(night ? '#2d2a55' : '#7c8fb0');
      for (let k = 0; k < 2; k++) p.box(x + (a + 0.05 + k * 0.1) * s, y + (0.64 - h) * s, 0.05 * s, 0.06 * s, 0).fill(night || i === 1 ? '#ffe27a' : '#a9bad4');
    });
    c.restore(); p.box(x - 0.55 * s, y - 0.55 * s, 1.1 * s, 1.1 * s, 0).line(0.035);
    p.path([[x, y - 0.55 * s], [x, y + 0.55 * s]]).line(0.05, CREAM); p.path([[x - 0.74 * s, y + 0.68 * s], [x + 0.74 * s, y + 0.68 * s]]).line(0.09);
  },
  no(p, x, y) {
    const s = p.u, m = y - 0.1 * s;
    p.box(x - 0.5 * s, y - 0.55 * s, s, 1.1 * s, 0.03 * s).inked('#fff', 0.035); drawSnack(p.c, 'donut', x, m, 0.85 * s);
    p.dot(x, m, 0.31 * s).line(0.06, RED); p.path([[x - 0.22 * s, m - 0.22 * s], [x + 0.22 * s, m + 0.22 * s]]).line(0.06, RED); p.words('no snacks', x, y + 0.43 * s, 0.17);
  },
  bob(p, x, y) {
    const s = p.u;
    p.box(x - 0.5 * s, y - 0.55 * s, s, 1.1 * s, 0.03 * s).inked('#7a4fd0', 0.035);
    p.path([[x, y - 0.3 * s], [x, y - 0.42 * s]]).line(0.03); p.dot(x, y - 0.44 * s, 0.04 * s).fill('#ffe27a');
    p.box(x - 0.24 * s, y - 0.3 * s, 0.48 * s, 0.36 * s, 0.09 * s).inked('#f8ecd0', 0.03); p.box(x - 0.18 * s, y - 0.22 * s, 0.36 * s, 0.17 * s, 0.06 * s).fill(INK);
    for (const q of [-1, 1]) p.dot(x + q * 0.08 * s, y - 0.135 * s, 0.04 * s).fill('#ffe9a8');
    p.words('Be more', x, y + 0.25 * s, 0.19, CREAM).words('like Bob', x, y + 0.44 * s, 0.19, CREAM);
  },
};

/** The boss is a screen with a necktie. This is the tie; the screen goes on top of the crowd later. */
function tie(p, x, top, sway) {
  const s = p.u, a = sway * 0.12 * s;
  p.path([[x - 0.09 * s, top], [x + 0.09 * s, top], [x + 0.06 * s, top + 0.13 * s], [x - 0.06 * s, top + 0.13 * s]], true).inked(RED, 0.035);
  p.path([[x - 0.06 * s, top + 0.13 * s], [x + 0.06 * s, top + 0.13 * s], [x + 0.13 * s + a, top + 0.4 * s], [x + a, top + 0.53 * s], [x - 0.13 * s + a, top + 0.4 * s]], true).inked(RED, 0.035);
  p.path([[x - 0.09 * s + a * 0.6, top + 0.33 * s], [x + 0.09 * s + a * 0.6, top + 0.24 * s]]).line(0.035, '#ffe27a');
}

/** Everything behind the crowd. p draws floor-sized things, w draws wall-sized things. */
export function drawRoom(p, w, S, { W, ox, oy, v, ey, days, sway }) {
  const { c, u } = p, middle = W / 2, late = S.eaten / S.need, used = S.shift.rules.length;
  c.fillStyle = '#e8938a'; c.fillRect(0, oy - 0.34 * v, W, 0.34 * v);
  c.fillStyle = '#fbd9c9'; c.fillRect(0, oy - 0.4 * v, W, 0.07 * v);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { c.fillStyle = (x + y) % 2 ? '#a5d3bc' : '#98c8b1'; c.fillRect(ox + x * u, oy + y * v, u + 0.6, v + 0.6); }
  wallThings.days(w, middle - 6.25 * u, ey, { days: S.caught ? 0 : days });
  wallThings.window(w, middle + 6.25 * u, ey, { late });
  if (used === 1) wallThings.no(w, middle + POSTERS[0][1] * u, ey);
  if (used < 3) wallThings.bob(w, middle + POSTERS[1][1] * u, ey);
  tie(w, middle, ey + 0.72 * w.u, sway);

  const X = ox + COLS * u, Y = oy + S.door.y * v, mat = ox + S.door.x * u;
  p.box(mat + 0.1 * u, Y + 0.16 * v, 0.84 * u, 0.7 * v, 0.06 * u).fill('#7fb59c');
  p.box(X - 0.04 * u, Y - 0.55 * v, 0.34 * u, 1.5 * v, 0).inked(S.open ? '#ffe27a' : '#e8938a', 0.05);
  p.dot(X + 0.06 * u, Y + 0.2 * v, 0.05 * u).fill(INK);
  if (S.open) { c.fillStyle = `rgba(255,226,122,${0.6 + 0.3 * Math.sin(S.clock * 8)})`; c.fillRect(mat, Y, u, v); p.words('home', mat + 0.5 * u, Y + 0.6 * v, 0.27); }
}
