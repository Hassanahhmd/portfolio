/* Small things to play with in the painted scenes. No buttons, nothing to learn: they answer the pointer and leave. */
(() => {
'use strict';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const world = document.getElementById('world');
if (calm || !world) return;

const NS = 'http://www.w3.org/2000/svg';
const TAP_PX = 8;            // less travel than this is a tap, not a line
const MIN_POINT_PX = 3;      // spacing between recorded points
const STRAIGHT = 0.985;      // chord / path length above which a stroke counts as a ruled line
const MIN_RULED_PX = 60;
const PX_PER_METRE = 120;    // the drawing's pretend scale
const DRY_MS = 1500, FADE_MS = 900;

const paper = document.createElementNS(NS, 'svg');
paper.setAttribute('class', 'sketch'); paper.setAttribute('aria-hidden', 'true');
document.body.appendChild(paper);

const draw = (name, attrs, parent) => {
  const el = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return parent.appendChild(el);
};
const letGo = mark => {
  setTimeout(() => mark.classList.add('gone'), DRY_MS);
  setTimeout(() => mark.remove(), DRY_MS + FADE_MS);
};
/* only the painting itself: never on top of a link, a control or a piece of text */
const onPainting = target => target instanceof Element && target.matches('.scene, .cam, .bg, .spots, .hero');

/* ---------- a tap leaves a compass circle, a drag leaves a pencil line ---------- */
let stroke = null;
const pathOf = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');

function compassMark({ x, y }) {
  const g = draw('g', { class: 'mark', transform: `translate(${x} ${y})` }, paper);
  draw('path', { d: 'M-34 0H34M0 -34V34' }, g);
  draw('circle', { r: 22, pathLength: 1 }, g);
  letGo(g);
}
function ruledLine(g, a, b, length) {
  const angle = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(angle) * 9, ny = Math.cos(angle) * 9;
  const tick = p => `M${p.x - nx} ${p.y - ny}L${p.x + nx} ${p.y + ny}`;
  g.replaceChildren();
  draw('path', { d: `${pathOf([a, b])}${tick(a)}${tick(b)}` }, g);
  const flipped = Math.abs(angle) > Math.PI / 2;   // keep the figure the right way up
  const label = draw('text', { transform: `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${(angle * 180) / Math.PI + (flipped ? 180 : 0)})`, y: -10, 'text-anchor': 'middle' }, g);
  label.textContent = `${(length / PX_PER_METRE).toFixed(2)} m`;
}
function finish() {
  const { pts, g, travelled } = stroke; stroke = null;
  document.body.classList.remove('sketching');
  const a = pts[0], b = pts[pts.length - 1], chord = Math.hypot(b.x - a.x, b.y - a.y);
  if (travelled < TAP_PX) { g.remove(); compassMark(a); return; }
  if (chord > MIN_RULED_PX && chord / travelled > STRAIGHT) ruledLine(g, a, b, chord);
  letGo(g);
}
addEventListener('pointerdown', e => {
  if (e.button !== 0 || !e.isPrimary || !onPainting(e.target)) return;
  const g = draw('g', { class: 'line' }, paper);
  stroke = { id: e.pointerId, pts: [{ x: e.clientX, y: e.clientY }], travelled: 0, g, path: draw('path', {}, g), pen: e.pointerType !== 'touch' };
  if (stroke.pen) document.body.classList.add('sketching');
}, { passive: true });
addEventListener('pointermove', e => {
  if (!stroke || e.pointerId !== stroke.id) return;
  const last = stroke.pts[stroke.pts.length - 1], step = Math.hypot(e.clientX - last.x, e.clientY - last.y);
  if (step < MIN_POINT_PX) return;
  stroke.travelled += step; stroke.pts.push({ x: e.clientX, y: e.clientY });
  if (stroke.pen) stroke.path.setAttribute('d', pathOf(stroke.pts));
}, { passive: true });
const cancel = () => { if (!stroke) return; stroke.g.remove(); stroke = null; document.body.classList.remove('sketching'); };
addEventListener('pointerup', e => {
  if (!stroke || e.pointerId !== stroke.id) return;
  if (!stroke.pen && stroke.travelled >= TAP_PX) return cancel();   // a finger swipe moves the scene, it does not draw
  finish();
});
addEventListener('pointercancel', cancel);
addEventListener('blur', cancel);

if (!fine) return;

/* ---------- a warm light follows the mouse across the room ---------- */
const lamp = document.createElement('div');
lamp.className = 'lamp'; lamp.setAttribute('aria-hidden', 'true');
world.appendChild(lamp);
let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, frame = 0;
const glide = () => {
  x += (tx - x) * 0.09; y += (ty - y) * 0.09;
  lamp.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(glide) : 0;
};
world.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  tx = e.clientX; ty = e.clientY; lamp.classList.add('lit');
  if (!frame) frame = requestAnimationFrame(glide);
}, { passive: true });
world.addEventListener('pointerleave', () => lamp.classList.remove('lit'));

/* ---------- the three project cards tilt toward the pointer ---------- */
const cards = document.getElementById('hero-features');
const TILT_DEG = 14;
cards?.addEventListener('pointermove', e => {
  const card = e.target.closest('.hero-feature'); if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * TILT_DEG).toFixed(1)}deg`);
  card.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * TILT_DEG).toFixed(1)}deg`);
}, { passive: true });
})();
