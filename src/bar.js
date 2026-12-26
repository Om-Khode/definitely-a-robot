import { el, signPicture, snackPicture } from './cards.js';
import { reactWords } from './words.js';
import { BOXES } from './daily.js';

/** The strip under the floor: day, boxes left, plates, tummy and sticky notes. */
export function makeBar(bar) {
  const part = name => bar.querySelector(`.${name}`), pinned = {};
  const showBoxes = run => part('boxes').replaceChildren(...(run.mode === 'daily' ? Array.from({ length: BOXES }, (_, i) => el('i', i < run.boxes ? '' : 'gone')) : []));
  function note(rule, how, fresh) {
    const paper = el('div', `note ${how ? '' : 'unknown'} ${fresh ? 'new' : ''}`, signPicture(rule.sign), el('span', '', how ? reactWords(rule) : '?'));
    pinned[rule.sign]?.isConnected ? pinned[rule.sign].replaceWith(paper) : part('notes').append(paper);
    pinned[rule.sign] = paper;
  }
  return {
    showBoxes, note,
    lay(shift, run) {
      part('day').textContent = shift.kind === 'daily' ? `Shift ${shift.number}` : shift.name;
      showBoxes(run);
      part('plates').replaceChildren(...Array.from({ length: shift.need }, () => el('i')));
      part('notes').replaceChildren(el('div', 'note', el('span', '', 'never stand still')));
      for (const rule of shift.rules) note(rule, run.known[rule.sign]);
    },
    plate(i, kind) { part('plates').children[i]?.replaceWith(snackPicture(kind, 'got')); },
    tummy(full) { part('tummy').querySelector('b').style.transform = `scaleX(${Math.max(0, full)})`; part('tummy').classList.toggle('low', full < 0.25); },
  };
}
