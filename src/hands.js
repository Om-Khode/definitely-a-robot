/** Keys, fingers and the spin button, turned into "this way", "spin" and "still holding this way". */
const KEYS = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
const HOLD = 150;

export function makeHands({ onStep, onSpin, playing, spinButton }) {
  let held = [], stick = null;
  const lift = d => { held = held.filter(h => h.d !== d); };
  const press = d => { lift(d); held.push({ d, at: performance.now() }); onStep(d); };
  const letGo = () => { held = []; stick = null; };

  addEventListener('keydown', e => {
    if (e.code in KEYS) { e.preventDefault(); if (!e.repeat) press(KEYS[e.code]); }
    else if (e.code === 'Space' && playing()) { e.preventDefault(); if (!e.repeat) onSpin(); }
  });
  addEventListener('keyup', e => { if (e.code in KEYS) lift(KEYS[e.code]); });
  addEventListener('blur', letGo);
  document.addEventListener('visibilitychange', letGo);

  addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || stick || e.target.closest('button, .card:not([hidden])')) return;
    stick = { id: e.pointerId, x: e.clientX, y: e.clientY, d: -1 };
  });
  addEventListener('pointermove', e => {
    if (e.pointerId !== stick?.id) return;
    const dx = e.clientX - stick.x, dy = e.clientY - stick.y, far = Math.hypot(dx, dy);
    if (far < 16) return;
    const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
    if (d !== stick.d) { lift(stick.d); stick.d = d; press(d); }
    if (far > 44) { stick.x += dx * (1 - 44 / far); stick.y += dy * (1 - 44 / far); }
  });
  const drop = e => { if (e.pointerId === stick?.id) { lift(stick.d); stick = null; } };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  spinButton.addEventListener('pointerdown', e => { e.preventDefault(); onSpin(); });

  return { letGo, heldLong: () => { const h = held.at(-1); return h && performance.now() - h.at > HOLD ? h.d : -1; } };
}
