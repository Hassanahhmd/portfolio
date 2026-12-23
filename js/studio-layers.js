/* The home painting as a place with depth: the table with Hassan stands nearer than the room, and the view outside the
   window stands farther. A mouse moves them apart by a few pixels. On the first visit his two drawings also start as
   blank paper and are drawn line by line. The pictures are cut from scenes/01-home-1672.webp; places are in percent of it. */
window.StudioLayers = (() => {
  'use strict';
  const NEAR = { x: 44.677, y: 34.75, w: 49.821, h: 65.25 };
  const VIEW = { x: 11.842, y: 6.695, w: 27.153, h: 54.304 };
  /* width and height are the picture's own pixels; the hand sweeps the sheet in rows of ROW pixels */
  const SHEETS = [
    { id: 'table', src: 'scenes/01-sheet-table.webp', x: 59.031, y: 63.231, w: 20.993, h: 12.965, width: 351, height: 122, near: true, wait: 700, time: 2600 },
    { id: 'board', src: 'scenes/01-sheet-board.webp', x: 58.373, y: 24.973, w: 13.278, h: 18.385, width: 222, height: 173, near: false, wait: 2300, time: 3000 }
  ];
  const ROW = 13;
  const NEAR_PX = 9, VIEW_PX = 8;      // for the pointer going from one edge of the screen to the other
  const PAPER_LIMIT = 700;             // blank paper that comes later than this would replace a drawing already seen

  const near = [];
  let view = null, loading = false;

  const place = ({ x, y, w, h }) => `data-x="${x}" data-y="${y}" data-w="${w}" data-h="${h}"`;
  function add(cam, html) {
    cam.insertAdjacentHTML('beforeend', html);
    return cam.lastElementChild;
  }
  function decoded(src) {
    const img = new Image();
    img.src = src;
    return img.decode();
  }

  /* the layers are fetched at the first move of a mouse, so a phone never downloads them */
  async function load(cam, layout) {
    if (loading) return;
    loading = true;
    try { await Promise.all(['scenes/01-near.webp', 'scenes/01-view.webp', 'scenes/01-view-mask.webp'].map(decoded)); }
    catch { return; }   // the painting is whole without them
    const outside = add(cam, `<div class="ly ly-view" ${place(VIEW)} aria-hidden="true"><img src="scenes/01-view.webp" alt="" width="454" height="511"></div>`);
    const table = add(cam, `<img class="ly ly-near" ${place(NEAR)} src="scenes/01-near.webp" alt="" width="833" height="614" aria-hidden="true">`);
    layout();
    view = outside.firstElementChild;
    near.push(table);
    const radio = cam.querySelector('.radio');
    if (radio) near.push(radio);
  }

  /* x and y run from -0.5 to 0.5, already smoothed by the camera */
  function move(x, y) {
    if (!view) return;
    const at = (px, share) => `${(x * px).toFixed(2)}px ${(y * px * share).toFixed(2)}px`;
    near.forEach(el => { el.style.translate = at(-NEAR_PX, .5); });
    view.style.translate = at(VIEW_PX, .5);
  }

  /* the hand goes back and forth over the sheet, and the blank paper leaves under it */
  function sweep({ width, height }) {
    const rows = Math.ceil(height / ROW) + 1;
    return 'M-9 0' + Array.from({ length: rows }, (_, i) => `H${i % 2 ? -9 : width + 9}v${ROW}`).join('');
  }
  function sheetHTML(s) {
    return `<svg class="ly ly-sheet" ${place(s)} viewBox="0 0 ${s.width} ${s.height}" preserveAspectRatio="none" aria-hidden="true">
      <mask id="sheet-${s.id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${s.width}" height="${s.height}"><path d="${sweep(s)}" pathLength="1" fill="none" stroke="#fff" stroke-width="${ROW + 2}" stroke-dasharray="1 1"/></mask>
      <image href="${s.src}" width="${s.width}" height="${s.height}" mask="url(#sheet-${s.id})"/></svg>`;
  }
  async function draw(cam, layout) {
    const late = new Promise((_, no) => setTimeout(no, PAPER_LIMIT));
    try { await Promise.race([Promise.all(SHEETS.map(s => decoded(s.src))), late]); }
    catch { return; }   // the drawings simply stay as they are painted
    SHEETS.forEach(s => {
      const sheet = add(cam, sheetHTML(s));
      if (s.near) near.push(sheet);
      const done = () => { sheet.remove(); if (near.includes(sheet)) near.splice(near.indexOf(sheet), 1); };
      sheet.querySelector('path').animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -1 }], { delay: s.wait, duration: s.time, easing: 'cubic-bezier(.45,.1,.55,.9)', fill: 'both' }).finished.then(done, done);
    });
    layout();
  }

  return { load, move, draw };
})();
