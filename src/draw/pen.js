export const INK = '#26304a', CREAM = '#fff3dc', RED = '#d8332f';
/** A canvas with the few shortcuts every drawing here uses. unit is the width of one floor square. */
export function makePen(c, unit) {
  const pen = {
    c, u: unit,
    box(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); return pen; },
    dot(x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); return pen; },
    oval(x, y, a, b, turn = 0) { c.beginPath(); c.ellipse(x, y, a, b, turn, 0, 7); return pen; },
    path(points, close = false) { c.beginPath(); points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); return pen; },
    fill(color) { c.fillStyle = color; c.fill(); return pen; },
    line(width = 0.045, color = INK) { c.lineWidth = Math.max(1.4, width * pen.u); c.strokeStyle = color; c.lineCap = c.lineJoin = 'round'; c.stroke(); return pen; },
    inked(color, width) { return pen.fill(color).line(width); },
    words(text, x, y, size, color = INK, align = 'center') { c.font = `${size * pen.u}px 'Bagel Fat One'`; c.textAlign = align; c.fillStyle = color; c.fillText(text, x, y); return pen; },
  };
  return pen;
}
