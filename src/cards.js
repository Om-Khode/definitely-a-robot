import { drawPhoto } from './draw/people.js';
import { drawSign } from './draw/signs.js';
import { drawSnack } from './draw/snacks.js';

export function el(tag, look = '', ...inside) { const e = document.createElement(tag); if (look) e.className = look; e.append(...inside); return e; }
/** A small square picture. draw gets the canvas pen and its size in dots. */
export function picture(look, draw, dots = 96) { const k = el('canvas', look); k.width = k.height = dots; draw(k.getContext('2d'), dots); return k; }
export const signPicture = sign => picture('sign', (c, s) => drawSign(c, sign, s / 2, s * 0.53, s * 0.62));
export const snackPicture = (kind, look) => picture(look, (c, s) => drawSnack(c, kind, s / 2, s * 0.52, s * 1.45));

/**
 * One card at a time, over the floor. kind picks the paper: badge, slip or memo.
 * lines: text or elements. buttons: [text, what it does, quiet].
 */
export function makeCards(box, inside, wake) {
  let shownAt = 0;
  return {
    hide() { box.hidden = true; },
    get open() { return !box.hidden; },
    show({ kind = 'memo', head, lines, buttons }) {
      const row = el('div', 'go'), text = el('div', 'text', el('h1', '', head), ...lines.map(l => (typeof l === 'string' ? el('p', '', l) : l)), row);
      for (const [words, act, quiet] of buttons) {
        const b = el('button', quiet ? 'quiet' : '', words); b.type = 'button';
        // a key still being hammered from the game must not press a button nobody has read
        b.onclick = () => { if (performance.now() - shownAt < 350) return; wake(); act(b); };
        row.append(b);
      }
      inside.className = kind; inside.replaceChildren(text);
      if (kind === 'badge') { const photo = el('canvas', 'photo'); drawPhoto(photo, 300, 340); inside.prepend(photo); }
      box.hidden = false; box.scrollTop = 0; shownAt = performance.now();
      row.firstChild.focus({ preventScroll: true });
    },
  };
}
/** Rows of a payslip: what, how much. */
export const table = rows => el('dl', 'rows', ...rows.flatMap(([a, b]) => [el('dt', '', a), el('dd', '', b)]));
