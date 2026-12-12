/* Hassan Lasheen portfolio v3. Plain JS, no libraries. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const phone = () => innerWidth <= 760;
let EN = false;
const t = (ar, en) => (EN ? en : ar);

/* ---------- scene config. Every x/y is a % of the painting (2560 x 1440), measured on Hassan's Gemini scenes. ---------- */
const SCENES = ['home', 'works', 'about', 'journey', 'beyond', 'contact'];
const IMG_RATIO = 2560 / 1440;
// where each painting stays centred when the screen crops it (phones pan from here)
const FOCAL = { home: 0.78, works: 0.72, about: 0.66, journey: 0.3, beyond: 0.5, contact: 0.66 };
const FACE = { x: 74.5, y: 43 };        // Hassan's face in the home painting: the camera zooms around it
const TIGHT = { x: 0.66, y: 0.42 };     // where the face sits on screen at the tightest framing (desktop)
const TIGHT_P = { x: 0.60, y: 0.40 };   // same, on a phone
const TIGHT_S = 1.15;                    // the tightest zoom on a desktop
const TIGHT_S_P = 1.15;                  // the tightest zoom on a phone
const SHEET_C = { x: 69.1, y: 45.6 };   // centre of the blank sheet on the drawing board
const HOTSPOTS = {
  home: [
    { x: 64.5, y: 31,   to: 'works',   ar: 'لوحة الرسم: الشغل',      en: 'Drawing board: work' },
    { x: 83.5, y: 72.5, to: 'about',   ar: 'الدفتر: أنا مين',        en: 'Notebook: about me' },
    { x: 51.4, y: 61.5, to: 'sound',   ar: 'الراديو: صوت المرسم',    en: 'Radio: studio sound' },
    { x: 91.2, y: 85.5, to: 'beyond',  ar: 'العينات: الخامات',  en: 'Samples: Materials' },
    { x: 89.6, y: 50.5, to: 'journey', ar: 'الخوذة: المشوار',    en: 'Helmet: Journey' },
    { x: 33,   y: 27,   to: 'contact', ar: 'الشباك: كلمني',          en: 'Window: talk to me' }
  ],
  beyond: [
    { x: 26,   y: 30,   ar: 'رخام كرارة', en: 'Carrara marble' },
    { x: 56.7, y: 21.5, ar: 'خشب بلوط', en: 'Oak' },
    { x: 79.8, y: 24.5, ar: 'تيرازو', en: 'Terrazzo' },
    { x: 39.2, y: 52,   ar: 'نحاس', en: 'Brass' },
    { x: 70,   y: 47.5, ar: 'ماكيت دراسة', en: 'Study model' },
    { x: 20.8, y: 70,   ar: 'كتان', en: 'Linen' },
    { x: 61.5, y: 76,   ar: 'مروحة ألوان', en: 'Colour fan' },
    { x: 85.5, y: 60,   ar: 'المتر', en: 'Tape measure' }
  ],
  contact: [
    { x: 89.2, y: 82.6, to: 'wa',   ar: 'الموبايل: واتساب', en: 'Phone: WhatsApp' },
    { x: 89.4, y: 75.8, to: 'mail', ar: 'الشاي: ابعتلي إيميل', en: 'Tea: send an email' }
  ]
};
const BULBS = [[56, 5.3], [61.6, 11], [65.2, 12], [69, 11], [75.3, 13.8], [85.5, 14.7], [96.8, 10.2], [69, 21.3], [70.4, 26.7], [71.4, 29.3], [72.4, 29.3], [73.9, 32.4], [74.9, 36], [77.4, 35.1], [81.8, 36.6], [86.5, 36.4], [91.3, 34]];
const PRINT_SPOTS = [[43.5, 15.5], [67.5, 15.5], [55.5, 40.5], [83.6, 45], [42.5, 78.5], [78.2, 66]];
const PRINT_SPOTS_PHONE = [[49.8, 39.1], [57.0, 39.1], [49.8, 51], [57.0, 51], [43.5, 68.7], [43.5, 80.6]];
const STOPS = [
  { x: 7.2, y: 61.0, yr: '2016', ar: ['أول مرة', 'أول مرة أروح مواقع بناء وأشوف التشطيبات بتتعمل قدامي. من هنا بدأت الحكاية.'], en: ['First time', 'The first time I walked onto building sites and watched the finishing work happen. That is where it started.'] },
  { x: 11.3, y: 63.5, yr: '2019', ar: ['أول خط', 'بدأت دراسة العمارة في CIC بالجيزة، وأول مرة أفتح AutoCAD وPhotoshop.'], en: ['First line', 'Started architecture at CIC in Giza, and opened AutoCAD and Photoshop for the first time.'] },
  { x: 14.4, y: 65.5, yr: '2021', ar: ['أول موديل', 'اتعلمت Revit و3ds Max، وبقيت أبني المكان قبل ما أرسمه.'], en: ['First model', 'Learned Revit and 3ds Max, and started building the space before drawing it.'] },
  { x: 19.7, y: 67.8, yr: '2022', ar: ['أول ضوء', 'Lumion للرندر والأنيميشن: إزاي المكان يبان في النور قبل ما يتبني.'], en: ['First light', 'Lumion for renders and animation: how a place looks in the light before it is built.'] },
  { x: 27.2, y: 70.8, yr: '2023', ar: ['أول موقع', 'تدريب في الموقع مع ريدكون في Linear Park: لاندسكيب وتشطيبات خارجية.'], en: ['First site', 'Site training with Redcon at Linear Park: landscape and external finishing.'] },
  { x: 39,   y: 74.8, yr: '2024', ar: ['الواجهات', 'تدريب مع أوراسكوم في Zed Park: حوائط ستائرية وعزل وGRC. وتخرجت بشهادة معتمدة من Cape Breton University في كندا.'], en: ['Facades', 'Training with Orascom at Zed Park: curtain walls, insulation and GRC. Graduated with a degree validated by Cape Breton University in Canada.'] },
  { x: 61.1, y: 81.3, yr: '2025–26', ar: ['من الفكرة للمفتاح', 'بقود التصميم المعماري والداخلي من الفكرة لحد التسليم، وD5 للرندر اللحظي. ومنهم شقة نيوكلاسيك اتنفذت واتسلّمت مفتاح.'], en: ['From idea to keys', 'I lead architectural and interior design from the idea to handover, with D5 for real-time renders. One of them, a neoclassical apartment, was built and handed over turnkey.'] }
];
const TOOLS = ['AutoCAD 2019', 'Revit 2021', 'SketchUp', '3ds Max 2021', 'Lumion 2022', 'D5 Render 2025'];
const COLORS = ['#b8562f', '#1f5c5a', '#6f7a3c', '#9a6a26', '#2b2620', '#7d3b22', '#164644', '#55602c'];
const CAT = { architectural: ['معماري', 'Architecture'], interior: ['داخلي', 'Interior'], retail: ['تجاري', 'Commercial'], industrial: ['صناعي', 'Industrial'] };

let projects = [], imageSizes = {};
function sizeAttrs(src) { const [w,h] = imageSizes[src] || [800,600]; return `width="${w}" height="${h}"`; }
let current = 'home';
let busy = false;

/* ---------- small helpers ---------- */
const live = msg => { const l = $('#live'); l.textContent = ''; setTimeout(() => (l.textContent = msg), 30); };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sceneEl = id => $('#s-' + id);
const nameOf = id => { const s = sceneEl(id === 'work' ? 'works' : id); return s ? (EN ? s.dataset.nameEn : s.dataset.name) : ''; };
const hashOf = id => sceneEl(id)?.dataset.hash || id;
const sceneForHash = hash => SCENES.find(id => id === hash || hashOf(id) === hash) || hash;
function pageTitle(id) { document.title = `${nameOf(id)} · ${t('حسن لاشين','Hassan Lasheen')}`; }

/* ---------- sound: everything is synthesised, nothing to download ---------- */
const Sound = {
  ctx: null, on: false, bed: null, t0: 0, pos: 0, timer: 0,
  init() {
    if (this.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    this.ctx = new AC();
    this.master = this.ctx.createGain(); this.master.gain.value = 0; this.master.connect(this.ctx.destination);
    return true;
  },
  makeBed() {
    const c = this.ctx, len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
    const room = c.createBufferSource(); room.buffer = buf; room.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
    const rg = c.createGain(); rg.gain.value = 0.32;
    room.connect(lp).connect(rg).connect(this.master); room.start();
    // a slow warm pad: three detuned notes that breathe
    const pad = c.createGain(); pad.gain.value = 0.05; pad.connect(this.master);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 0.03; lfo.connect(lg).connect(pad.gain); lfo.start();
    const oscs = [146.8, 220, 277.2].map((f, i) => { const o = c.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (i - 1) * 6; o.connect(pad); o.start(); return o; });
    this.bed = { room, lfo, oscs };
    this.scratchLoop();
  },
  scratchLoop() {
    clearTimeout(this.timer);
    if (!this.on) return;
    this.pen();
    this.timer = setTimeout(() => this.scratchLoop(), 2500 + Math.random() * 5000);
  },
  pen() { // a soft pen stroke on paper
    const c = this.ctx, n = c.sampleRate * 0.45, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) * (0.6 + 0.4 * Math.sin(i / 300));
    const s = c.createBufferSource(); s.buffer = b;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 0.8;
    const g = c.createGain(); g.gain.value = 0.05;
    s.connect(bp).connect(g).connect(this.master); s.start();
  },
  blip(f = 660, dur = 0.12, type = 'sine', vol = 0.12) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, c.currentTime); o.frequency.exponentialRampToValueAtTime(f * 1.5, c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g).connect(this.master); o.start(); o.stop(c.currentTime + dur + 0.02);
  },
  jingle() { [1320, 1760, 1480, 1980].forEach((f, i) => setTimeout(() => this.blip(f, 0.25, 'triangle', 0.06), i * 70)); },
  whoosh() {
    if (!this.on) return;
    const c = this.ctx, n = c.sampleRate * 0.9, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * i / n), 2);
    const s = c.createBufferSource(); s.buffer = b;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(300, c.currentTime); f.frequency.exponentialRampToValueAtTime(4000, c.currentTime + 0.8);
    const g = c.createGain(); g.gain.value = 0.18; s.connect(f).connect(g).connect(this.master); s.start();
  },
  set(v) {
    if (v && !this.init()) return;
    this.on = v;
    if (v) {
      this.ctx.resume?.();
      if (!this.bed) this.makeBed();
      this.master.gain.setTargetAtTime(0.9, this.ctx.currentTime, 0.4);
      this.t0 = performance.now() - this.pos * 1000;
      this.scratchLoop();
      this.tick();
    } else if (this.ctx) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
      clearTimeout(this.timer);
    }
    $('.player')?.classList.toggle('on', v);
    $('#cp-sound')?.setAttribute('aria-pressed', String(v));
    const pl = $('#play');
    if (pl) {
      pl.innerHTML = v ? '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
      pl.setAttribute('aria-label', v ? t('وقّف صوت المرسم', 'Pause the studio sound') : t('شغّل صوت المرسم', 'Play the studio sound'));
    }
  },
  tick() { // seek bar: the ambient bed is a 5-minute loop; updates only while it plays
    clearInterval(this.iv);
    if (!this.on) return;
    this.iv = setInterval(() => {
      if (!this.on) return clearInterval(this.iv);
      this.pos = ((performance.now() - this.t0) / 1000) % 300;
      const sk = $('#seek'); if (sk && document.activeElement !== sk) sk.value = Math.floor(this.pos);
      const m = Math.floor(this.pos / 60), s = String(Math.floor(this.pos % 60)).padStart(2, '0');
      $('#t-now').textContent = `${m}:${s}`;
    }, 500);
  }
};

/* ---------- text: split the giant titles into words that rise in ---------- */
function splitGiant() {
  $$('.giant span[data-en], .giant > span:not(.row2)').forEach(sp => {
    if (sp.querySelector('.player') || sp.classList.contains('row2')) return;
    const words = sp.textContent.trim().split(/\s+/);
    sp.innerHTML = words.map((w, i) => `<span class="w"><b style="--i:${i + (sp.closest('.row2') ? 2 : 0)}">${esc(w)}</b></span>`).join(' ');
  });
}
function splitName() {
  const n = $('#brand-name'); const txt = n.textContent;
  n.closest('.brand').setAttribute('aria-label', txt);
  const parts = EN ? [...txt] : txt.split(/(\s+)/).filter(Boolean);   // Arabic letters join, so Arabic moves word by word
  n.innerHTML = parts.map((ch, i) => `<span class="l" aria-hidden="true" style="--i:${i * (EN ? 1 : 3)}">${/^\s+$/.test(ch) ? '&nbsp;' : esc(ch)}</span>`).join('');
}

/* ---------- language ---------- */
function applyLang() {
  document.documentElement.lang = EN ? 'en' : 'ar';
  document.documentElement.dir = EN ? 'ltr' : 'rtl';
  document.body.classList.toggle('en', EN);
  $$('[data-en]').forEach(el => {
    if (!('ar' in el.dataset)) el.dataset.ar = el.textContent;
    el.textContent = EN ? el.dataset.en : el.dataset.ar;
  });
  $$('[data-en-aria]').forEach(el => {
    if (!('arAria' in el.dataset)) el.dataset.arAria = el.getAttribute('aria-label') || '';
    el.setAttribute('aria-label', EN ? el.dataset.enAria : el.dataset.arAria);
  });
  $$('[data-en-alt]').forEach(el => {
    if (!('arAlt' in el.dataset)) el.dataset.arAlt = el.alt;
    el.alt = EN ? el.dataset.enAlt : el.dataset.arAlt;
  });
  $$('[data-en-href]').forEach(el => {
    if (!('arHref' in el.dataset)) el.dataset.arHref = el.getAttribute('href') || '';
    el.setAttribute('href', EN ? el.dataset.enHref : el.dataset.arHref);
  });
  $$('[data-en-content]').forEach(el => {
    if (!('arContent' in el.dataset)) el.dataset.arContent = el.content;
    el.content = EN ? el.dataset.enContent : el.dataset.arContent;
  });
  const nm = $('#brand-name'); nm.textContent = EN ? 'Hassan Lasheen' : 'حسن لاشين'; splitName();
  $('#lang').textContent = EN ? 'ع' : 'EN';
  $('#lang').setAttribute('aria-label', EN ? 'ع · Switch to Arabic' : 'EN · Switch to English');
  $('#lang').setAttribute('lang', EN ? 'ar' : 'en');
  pageTitle(document.body.classList.contains('pj-open') ? 'work' : current);
  splitGiant();
  buildSpots(); buildFlags(); buildRing(); buildNav(); buildHeroCards(); if ($('#stack').children.length) buildProjects(); buildPrints(); buildRail();
  $('#where').textContent = nameOf(document.body.classList.contains('pj-open') ? 'work' : current);
  if (activeStop !== null) renderStop(activeStop);
  Sound.set(Sound.on);
  Hint.cur = ''; Hint.scene();
}

/* ---------- painting geometry: map % of the painting to pixels, as object-fit: cover shows it ---------- */
let framedScene = null;
const pan = {}; SCENES.forEach(k => (pan[k] = FOCAL[k]));
function geo(scene) {
  const el = sceneEl(scene), W = el.clientWidth || innerWidth, H = el.clientHeight || innerHeight;
  if (scene === framedScene && !phone()) {
    const top = $('.top').offsetHeight + (phone() ? 60 : 10);
    const bottom = phone() ? 88 : 28;
    const room = Math.max(100, H - top - bottom);
    const dw = Math.min(W, room * IMG_RATIO), dh = dw / IMG_RATIO;
    return { W, H, dw, dh, ox:(W-dw)/2, oy:top+(room-dh)/2, fx:.5, fy:.5, framed:true };
  }
  let dw, dh; if (W / H > IMG_RATIO) { dw = W; dh = W / IMG_RATIO; } else { dh = H; dw = H * IMG_RATIO; }
  const fx = W / H > IMG_RATIO ? 0.5 : pan[scene];
  const fy = W / H > IMG_RATIO ? 0.5 : 0.5;
  return { W, H, dw, dh, ox: (W - dw) * fx, oy: (H - dh) * fy, fx, fy, framed: scene === framedScene };
}
const toPx = (g, x, y) => [g.ox + (x / 100) * g.dw, g.oy + (y / 100) * g.dh];
function layout(scene) {
  const el = sceneEl(scene); if (!el) return;
  const g = geo(scene);
  const bg = $('.bg', el);
  el.classList.toggle('framed', !!g.framed);
  if (bg) {
    bg.style.objectPosition = `${g.fx * 100}% ${g.fy * 100}%`;
    [bg.style.left,bg.style.top,bg.style.width,bg.style.height] = (g.framed && !phone()) ? [g.ox,g.oy,g.dw,g.dh].map(v => v+'px') : ['', '', '', ''];
  }
  $$('[data-x]', el).forEach(n => {
    if ('deskOnly' in n.dataset && phone()) { n.style.left = n.style.top = n.style.width = n.style.height = ''; n.classList.remove('off'); return; }
    let [l, t2] = toPx(g, +n.dataset.x, +n.dataset.y);
    if (g.framed && phone() && n.classList.contains('flag')) {
      const i = [...n.parentNode.children].indexOf(n);
      l = 28 + i * (g.W - 56) / (STOPS.length - 1);
      t2 = Math.round(g.H * .68);
    }
    n.style.left = l.toFixed(1) + 'px'; n.style.top = t2.toFixed(1) + 'px';
    if (n.dataset.w) { n.style.width = (+n.dataset.w / 100 * g.dw).toFixed(1) + 'px'; n.style.height = (+n.dataset.h / 100 * g.dh).toFixed(1) + 'px'; }
    if (g.framed && n.classList.contains('print')) {
      const i = [...n.parentNode.children].indexOf(n);
      if (phone()) { l = 39 + i % 3 * (g.W - 78) / 2; t2 = g.H - 166 + Math.floor(i / 3) * 61; }
      else { l = g.W * (.20 + i * .12); t2 = g.oy + g.dh - 36; }
      n.style.left = l+'px'; n.style.top = t2+'px';
    }
    if (g.framed && phone() && n.matches('#spots-beyond .spot')) { const i = [...n.parentNode.children].indexOf(n); l = 42 + i % 4 * (g.W - 84) / 3; t2 = Math.round(g.H * .47) + Math.floor(i / 4) * 60; n.style.left = l+'px'; n.style.top = t2+'px'; }
    const out = l < -10 || l > g.W + 10 || t2 < 0 || t2 > g.H;
    n.classList.toggle('off', out && !n.dataset.w);
  });
  if (scene === 'home') {
    /* the zoom pivots around his face, and the pivot is chosen so that at the tightest zoom the face
       lands on TIGHT, whatever the screen shape. Pulling back then settles it where the painting has it. */
    const p = phone(), T = p ? TIGHT_P : TIGHT, S = p ? TIGHT_S_P : TIGHT_S;
    const [fx, fy] = toPx(g, FACE.x, FACE.y);
    const ox = (S * fx - g.W * T.x) / (S - 1);
    const oy = (S * fy - g.H * T.y) / (S - 1);
    $('#home-cam').style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
  }
  if (scene === 'works') { const [sx, sy] = toPx(g, SHEET_C.x, SHEET_C.y); $('#works-cam').style.transformOrigin = `${sx}px ${sy}px`; }
  if (scene === 'journey') drawTrail(g);
}
const layoutAll = () => SCENES.forEach(layout);
addEventListener('resize', () => { clearTimeout(layoutAll.t); layoutAll.t = setTimeout(layoutAll, 60); });

/* phones: drag sideways to look around the painting */
(() => {
  /* A swipe is only a pan once it is clearly sideways. A mostly-vertical swipe is left completely alone
     so the page keeps its own vertical step: no jump, no capture, nothing to fight. */
  let sx = null, sy = null, start = 0, axis = null, moved = false;
  const reset = () => { sx = sy = null; axis = null; moved = false; };
  addEventListener('touchstart', e => {
    if (!phone() || overlayOpen() || e.touches.length > 1 || e.target.closest('.print,.paper,.page,.board,button,a,input,.pano')) { reset(); return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; start = pan[current]; axis = null; moved = false;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (sx == null) return;
    if (e.touches.length > 1) { reset(); return; }
    const t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (axis === null) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;             // dead zone: undecided
      axis = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'x' : 'y';
      if (axis === 'y') { reset(); return; }                          // vertical: hands off
    }
    if (axis !== 'x') return;
    const g = geo(current), span = g.dw - g.W; if (span <= 0) return;
    const eff = dx - Math.sign(dx) * 10;                              // no jump when the pan starts
    moved = true;
    pan[current] = Math.min(1, Math.max(0, start - eff / span));
    layout(current);
    $('#pan-cue')?.classList.remove('show');
  }, { passive: true });
  addEventListener('touchend', reset, { passive: true });
  addEventListener('touchcancel', reset, { passive: true });
})();

/* ---------- one animation clock: it runs only while something moves, and sleeps otherwise ---------- */
let lastInput = performance.now();
let idleTimer;
const idleFor = () => performance.now() - lastInput;
function markInput() {
  lastInput = performance.now();
  clearTimeout(idleTimer);
  document.body.classList.remove('quiet');
  if (typeof Dust !== 'undefined') Dust.wake();
  idleTimer = setTimeout(() => document.body.classList.add('quiet'), 12000);
}
for (const type of ['pointerdown','pointermove','keydown','wheel','touchstart']) addEventListener(type, markInput, {passive:true});
const Tick = {
  jobs: new Set(), raf: 0,
  add(fn) { this.jobs.add(fn); this.wake(); },
  wake() { if (!this.raf && this.jobs.size && !document.hidden) this.raf = requestAnimationFrame(n => this.run(n)); },
  run(now) {
    this.raf = 0;
    const list = [...this.jobs]; this.jobs.clear();
    for (const f of list) { try { if (f(now)) this.jobs.add(f); } catch (err) { console.error(err); } }
    this.wake();
  }
};
document.addEventListener('visibilitychange', () => Tick.wake());
const easeOut = x => 1 - Math.pow(1 - x, 3);
const easeIn = x => x * x * x;
const easeInOut = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/* camera: one transform per moving scene, written straight to the layer (no CSS variables, so nothing else recalculates) */
const camEl = {}, CAM = {}, activeCams = new Set(['home']);
SCENES.forEach(k => (CAM[k] = { s: 1.03, from: 1.03, to: 1.03, t0: 0, dur: 0, ease: easeOut }));
function zoom(id, to, dur = 1400, ease = easeOut, from) {
  const c = CAM[id];
  c.from = Math.min(1.15, from ?? c.s); c.to = Math.min(1.15, to); c.t0 = performance.now(); c.dur = calm ? 0 : dur; c.ease = ease;
  if (!c.dur) c.s = c.to;
  Tick.add(camJob);
}
let mx = 0, my = 0, lx = 0, ly = 0;
if (fine && !calm) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; if (!overlayOpen()) Tick.add(camJob); }, { passive: true });
function camJob(now) {
  let moving = false;
  lx += (mx - lx) * 0.06; ly += (my - ly) * 0.06;
  if (Math.abs(mx - lx) > 0.0005 || Math.abs(my - ly) > 0.0005) moving = true;
  if (homeP !== homeTarget) {
    homeP += (homeTarget - homeP) * 0.09;
    if (Math.abs(homeTarget - homeP) < 0.0008) homeP = homeTarget; else moving = true;
    homeUI();
  }
  const tx = (-lx * 22).toFixed(2), ty = (-ly * 14).toFixed(2);
  activeCams.forEach(id => {
    const c = CAM[id], el = camEl[id]; if (!el) return;
    if (c.dur > 0) { const k = Math.min(1, (now - c.t0) / c.dur); c.s = c.from + (c.to - c.from) * c.ease(k); if (k < 1) moving = true; else c.dur = 0; }
    else c.s = c.to;
    let sc = c.s;
    if (id === framedScene) { el.style.transform = 'none'; return; }
    if (id === 'home') { const s = phone() ? TIGHT_S_P : TIGHT_S; sc *= (s - (s - 1.03) * easeOut(homeP)) / 1.03; }
    el.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${Math.min(1.15, sc).toFixed(4)})`;
  });
  return moving;
}

/* ---------- hotspots ---------- */
const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function makeSpot(box, h, onClick) {
  const tag = h.href ? 'a' : 'button';
  const b = document.createElement(tag);
  if (h.href) { b.href = h.href; if (/^https?:/.test(h.href)) { b.target = '_blank'; b.rel = 'noopener'; } } else b.type = 'button';
  b.className = 'spot'; b.dataset.x = h.x; b.dataset.y = h.y; b.style.setProperty('--i', box.children.length);

  b.innerHTML = `<span class="dot"></span><span class="lab">${esc(t(h.ar, h.en))}</span>`;
  if (onClick) b.addEventListener('click', onClick);
  box.appendChild(b);
  return b;
}
function buildSpots() {
  const box = $('#spots'); box.innerHTML = '';
  const ordered = list => [...list].sort((a,b) => Math.floor(a.y / 12) - Math.floor(b.y / 12) || (EN ? a.x - b.x : b.x - a.x));
  ordered(HOTSPOTS.home).forEach(h => makeSpot(box, h, e => { Sound.blip(880); if (h.to === 'sound') return Sound.set(!Sound.on); go(h.to, { pt: centre(e.currentTarget.querySelector('.dot')) }); }));
  /* phones crop the painting to a narrow slice, so most of the room's dots sit outside the frame.
     The same six options are laid out as a menu instead, and it arrives with the wide frame. */
  const opts = $('#home-opts');
  if (opts) {
    opts.innerHTML = '';
    ordered(HOTSPOTS.home).forEach(h => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'opt';
      const short = h.ar.split(':').pop().trim(), shortEn = h.en.split(':').pop().trim();
      b.setAttribute('aria-label', t(h.ar,h.en));
      b.innerHTML = `<i></i><span>${esc(t(short, shortEn))}</span>`;
      b.addEventListener('click', () => { Sound.blip(880); if (h.to === 'sound') return Sound.set(!Sound.on); go(h.to); });
      opts.appendChild(b);
    });
  }
  const bx = $('#spots-beyond'); bx.innerHTML = '';
  ordered(HOTSPOTS.beyond).forEach((h, i) => makeSpot(bx, h, e => { Sound.blip(300 + i * 90, 0.15, 'triangle'); live(t(h.ar, h.en)); e.currentTarget.classList.toggle('pin'); }));
  $$('#spots-beyond .spot').forEach(n => n.classList.add('mat'));
  const cx = $('#spots-contact'); cx.innerHTML = '';
  ordered(HOTSPOTS.contact).forEach(h => makeSpot(cx, { ...h, href: h.to === 'wa' ? $('.quick-wa').href : $('.contact-email').href }));
  const bl = $('#bulbs'); bl.innerHTML = BULBS.map(([x, y], i) => `<span class="bulb" data-x="${x}" data-y="${y}" style="animation-delay:${(i * 0.37) % 3.6}s"></span>`).join('');
  layoutAll();
}

/* ---------- home camera: wheel/touch pulls back from the pen to the whole studio ---------- */
let homeP = 1, homeTarget = 1, homeKey = '', homeScrolled = false;
function homeUI() {
  const hero = $('#s-home .hero');
  if (hero) hero.style.transform = `translate3d(0,${(-homeP * 20).toFixed(1)}px,0)`;
  const done = true, key = done + '|' + (current === 'home');
  if (key === homeKey) return;
  homeKey = key;
  if (!Hint.hover) Hint.scene();
  $('#spots').classList.toggle('on', done);
  $('#home-opts').classList.toggle('on', done && current === 'home');
  $('#home-cue').classList.toggle('show', !done && current === 'home');
  $('#spot-cue').classList.toggle('show', done && current === 'home');
}

/* ---------- dust in the light: a few motes drifting through the current scene ---------- */
const Dust = {
  c: null, x: null, motes: [], on: false, f: 0,
  init() {
    if (calm) return;
    this.c = document.createElement('canvas'); this.c.id = 'dust'; this.c.setAttribute('aria-hidden', 'true');
    this.x = this.c.getContext && this.c.getContext('2d');
    if (!this.x) { this.c = null; return; }
    for (let i = 0; i < 34; i++) this.motes.push({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() * 1.6, vx: (Math.random() - 0.3) * 0.0005, vy: -0.0002 - Math.random() * 0.0005, a: Math.random() * 6.28 });
    this.job = () => this.frame();
    this.move();
  },
  move() {
    if (!this.c) return;
    const sc = sceneEl(current); sc.insertBefore(this.c, $('.cam', sc).nextSibling);
    this.size(); this.on = current !== 'contact'; this.c.style.display = this.on ? '' : 'none';
    this.wake();
  },
  wake() { if (this.c && this.on) Tick.add(this.job); },
  size() { if (!this.c) return; this.c.width = Math.round(innerWidth * 0.6); this.c.height = Math.round(innerHeight * 0.6); },
  frame() {
    if (!this.on || overlayOpen() || idleFor() >= 12000) return false;
    if ((this.f++ & 1) === 0) return true;   // draw every other frame: plenty for slow dust
    const x = this.x, W = this.c.width, H = this.c.height, k = W / innerWidth;
    x.clearRect(0, 0, W, H);
    x.fillStyle = '#ffecc8';
    for (const m of this.motes) {
      m.a += 0.02; m.x += m.vx + Math.sin(m.a) * 0.0003; m.y += m.vy;
      if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); } if (m.x > 1.02) m.x = -0.02; if (m.x < -0.02) m.x = 1.02;
      x.globalAlpha = 0.3 + 0.3 * Math.sin(m.a * 2);
      x.beginPath(); x.arc(m.x * W, m.y * H, m.r * k * 1.4, 0, 6.283); x.fill();
    }
    x.globalAlpha = 1;
    return true;
  }
};
addEventListener('resize', () => Dust.size());
function wakeWorld() { $('#world').classList.remove('asleep'); Tick.add(camJob); Dust.wake(); }

/* ---------- scene paintings load when they are about to be seen, not all at once ---------- */
const loaded = {};
function ensureScene(id) {
  if (loaded[id]) return loaded[id];
  const img = $('.bg', sceneEl(id));
  if (!img) return (loaded[id] = Promise.resolve());
  const source = width => img.getAttribute(`data-scene-${width}`);
  const chosen = phone() ? source(1280)
    : ((devicePixelRatio >= 2 && innerWidth >= 1600 && source(2560)) || source(1920) || source(1672) || source(1280));
  if (id !== 'home' && img.getAttribute('src') !== chosen) img.src = chosen;
  // A hidden scene deliberately postpones ordinary lazy images. Decode this painting on explicit scene entry.
  if (id !== 'home') img.loading = 'eager';
  const ready = img.decode ? img.decode().catch(() => {}) : new Promise(r => { if (img.complete && img.naturalWidth) r(); else { img.onload = img.onerror = () => r(); } });
  loaded[id] = Promise.race([ready, new Promise(r => setTimeout(r, 1600))]);
  return loaded[id];
}

/* ---------- moving between scenes ---------- */
async function go(id, opts = {}) {
  if (id === 'work') return openProjects();
  if (!SCENES.includes(id)) id = 'home';
  ensureScene(id);
  if ($('#projects').classList.contains('on')) closeProjects(true);
  if (opts.framed) { framedScene = id; if (phone()) pan[id] = ({works:.72,about:.59,journey:.28,beyond:.53,contact:.98})[id] ?? FOCAL[id]; }
  if (id === current) { layout(id); if (!opts.noHash) setHash(id); return; }
  if (busy) return;
  busy = true;
  await Promise.race([ensureScene(id), new Promise(resolve => setTimeout(resolve, 65))]);
  const prev = current, from = sceneEl(prev), to = sceneEl(id);
  if (!opts.framed) framedScene = null;
  const instant = calm || opts.instant;
  const pt = opts.pt || { x: innerWidth / 2, y: innerHeight * 0.55 };
  from.classList.add('title-off');
  to.classList.remove('title-off');
  current = id;
  to.hidden = false; to.removeAttribute('aria-hidden');
  if (id === 'home') { if (opts.homeStart && !calm) homeTarget = homeP = 0; else homeTarget = homeP = 1; }
  layout(id);
  if (id !== 'home' && id !== 'works') camEl[id].style.transformOrigin = '';
  activeCams.add(id);
  homeKey = ''; homeUI();
  if (instant) {
    from.classList.remove('is-on'); from.hidden = true; to.classList.add('is-on');
    activeCams.delete(prev); CAM[id].s = CAM[id].to = 1.03; CAM[id].dur = 0;
    Tick.add(camJob); busy = false;
  } else {
    Sound.whoosh();

    camEl[prev].style.transformOrigin = `${pt.x.toFixed(0)}px ${pt.y.toFixed(0)}px`;
    zoom(prev, 1.08, 600, easeInOut);
    zoom(id, 1.03, 600, easeOut, 1.08);
    from.classList.add('leaving'); to.classList.add('entering');

    void to.offsetWidth;            // let the closed circle paint before it opens
    to.classList.add('is-on'); from.classList.remove('is-on');
    setTimeout(() => {
      from.classList.remove('leaving'); from.hidden = true; to.classList.remove('entering');
      activeCams.delete(prev); Object.assign(CAM[prev], { s: 1.03, to: 1.03, dur: 0 });
      camEl[prev].style.transformOrigin = ''; camEl[prev].style.transform = '';
      if (prev === 'home' || prev === 'works') layout(prev);
      busy = false;
    }, 600);
  }
  Dust.move();

  $('#where').textContent = nameOf(id); pageTitle(id);
  $$('.cp-nav a').forEach(a => a.setAttribute('aria-current', String(a.dataset.to === id)));
  $$('[data-rail]').forEach(a => a.setAttribute('aria-current', String(a.dataset.rail === id)));
  if (!opts.noHash) setHash(id);
  live(nameOf(id));
  if (!Hint.hover) Hint.scene();
  if (id === 'about' && !calm) setTimeout(() => swingAll(0.5), 700);

}

function setHash(id) { const h = hashOf(id); if (location.hash !== '#' + h) history.replaceState(null, '', '#' + h); }
function step(dir) {
  if (busy) return;
  if (current === 'home') { if (dir > 0) { homeScrolled = true; openProjects(); } return; }
  if (current === 'works' && dir > 0) return dive();
  const i = SCENES.indexOf(current) + dir;
  if (i >= 0 && i < SCENES.length) go(SCENES[i]);
}

/* wheel, keys, swipe */
let wheelAcc = 0, wheelLock = 0, homeLastWheel = 0;
function scrollableInside(el, dy) {
  for (; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) {
      if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      if (dy < 0 && el.scrollTop > 0) return true;
    }
  }
  return false;
}
addEventListener('wheel', e => {
  if (overlayOpen()) return;
  if (scrollableInside(e.target, e.deltaY)) return;
  if (current === 'home') { if (e.deltaY > 0) step(1); return; }
  wheelAcc += e.deltaY;
  if (Math.abs(wheelAcc) > 90 && Date.now() > wheelLock) { wheelLock = Date.now() + 1100; step(Math.sign(wheelAcc)); wheelAcc = 0; }
  clearTimeout(scrollableInside.t); scrollableInside.t = setTimeout(() => (wheelAcc = 0), 200);
}, { passive: true });
let ty = null;
addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', e => {
  if (ty == null || overlayOpen()) return;
  const dy = ty - e.changedTouches[0].clientY; ty = null;
  if (Math.abs(dy) < 50 || scrollableInside(e.target, dy)) return;
  step(Math.sign(dy));
}, { passive: true });
addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#tour').classList.contains('on')) return Tour.stop();
    if ($('#lb').classList.contains('on')) return closeLb();
    if ($('#file').classList.contains('on')) return closeFile();
    if ($('#compass').classList.contains('on')) return closeCompass();
    if ($('#projects').classList.contains('on')) return closeProjects();
  }
  if (overlayOpen() || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  if (['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && document.activeElement === document.body)) { e.preventDefault(); step(1); }
  if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
});
const overlayOpen = () => ['#compass', '#file', '#lb', '#projects', '#tour'].some(s => $(s).classList.contains('on'));

/* ---------- works: dive into the bright sheet ---------- */
function dive() {
  if (busy) return;
  if (calm) return openProjects();
  const scene = sceneEl('works');
  busy = true; Sound.whoosh();
  zoom('works', 1.08, 600, easeInOut, 1);
  scene.classList.add('dive-fade', 'title-off');
  setTimeout(() => {
    openProjects(); scene.classList.remove('dive-fade');
    zoom('works', 1, 0); busy = false;
  }, 600);
}
let projectTrigger = null;
function openProjects() {
  const p = $('#projects');
  if (p.classList.contains('on')) return;
  projectTrigger = document.activeElement;
  $('#world').inert = true; $('#rail').inert = true;
  p.inert = false; p.hidden = false;
  if (!$('#stack').children.length) buildProjects();
  p.classList.add('on');
  document.body.classList.add('pj-open');
  p.scrollTop = 0;
  setHash('work');
  $('#where').textContent = nameOf('work'); pageTitle('work');
  requestAnimationFrame(() => $('.pj-h', p).focus({ preventScroll: true }));
  setTimeout(() => { if (p.classList.contains('on')) $('#world').classList.add('asleep'); }, 700);   // nothing behind an opaque page needs to draw
  Tick.add(stackJob);
  Hint.scene();
}
function closeProjects(silent) {
  const p = $('#projects');
  p.classList.remove('on'); p.inert = true; document.body.classList.remove('pj-open');
  $('#world').inert = false; $('#rail').inert = false;
  wakeWorld();
  sceneEl(current).classList.remove('title-off');
  setTimeout(() => { if (!p.classList.contains('on')) p.hidden = true; }, 650);
  Hint.scene();
  if (!silent) { setHash(current); $('#where').textContent = nameOf(current); pageTitle(current); const target = projectTrigger; (target?.getClientRects().length && target !== document.body ? target : current === 'home' ? $('.quick-work') : $('.compass-btn')).focus(); }
}

/* ---------- projects: folder cards that stack while you scroll ---------- */
const PROJECT_STAGES = {
  design:['تصميم','Design'], 'design+execution':['تصميم وتنفيذ','Design and fit-out'], execution:['تنفيذ','Fit-out']
};
function story(p) {
  const stage = PROJECT_STAGES[p.stage];
  const badge = p.built === true ? t('منفّذ','Built') : (p.stage === 'design' || p.built === false) ? t('تصميم','Design') : '';
  const duration = typeof p.duration === 'object' && p.duration ? p.duration[EN ? 'en' : 'ar'] : p.duration;
  const facts = [[t('المساحة','Area'),p.area_m2 ? `${p.area_m2} ${t('م²','m²')}` : null], [t('المدة','Duration'),duration], [t('السنة','Year'),p.year], [t('المرحلة','Stage'),stage && t(...stage)]].filter(([,value]) => value);
  const problem = p[EN ? 'problem_en' : 'problem_ar'];
  const decisions = (Array.isArray(p.decisions) ? p.decisions : []).slice(0,3).map(d => typeof d === 'string' ? d : d?.[EN ? 'en' : 'ar']).filter(Boolean);
  if (!(badge || facts.length || problem || decisions.length)) return '';
  return `<section class="case-story">${badge ? `<strong class="case-badge">${esc(badge)}</strong>` : ''}${facts.length ? `<dl class="case-facts">${facts.map(([label,value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>` : ''}${problem ? `<h4>${t('التحدي','The brief')}</h4><p>${esc(problem)}</p>` : ''}${decisions.length ? `<h4>${t('قرارات التصميم','Design decisions')}</h4><ul>${decisions.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}</section>`;
}
function mediaPanels(p, renders) {
  const title = p[EN ? 'title_en' : 'title_ar'];
  const photos = (Array.isArray(p.site_media) ? p.site_media : []).map(m => typeof m === 'string' ? {src:m} : m).filter(m => m && /^(a|scenes)\/[\w./%-]+$/i.test(m.src || '') && !m.src.includes('..'));
  if (!photos.length) return renders;
  return `<div class="case-media"><div class="case-controls" role="group" aria-label="${t('صور المشروع','Project media')}"><button type="button" data-media="render" aria-pressed="true">${t('الرندر','Renders')}</button><button type="button" data-media="site" aria-pressed="false">${t('الموقع واللوحات','Site and drawings')}</button></div><div data-panel="render">${renders}</div><div class="case-site" data-panel="site" hidden>${photos.map(m => {
    const caption = m[EN ? 'caption_en' : 'caption_ar'] || t('صورة موقع أو لوحة: ','Site photo or drawing: ') + title;
    return `<button type="button" data-lb="${esc(m.src)}" data-cap="${esc(caption)}"><img src="${esc(m.src)}" alt="${esc(caption)}" width="800" height="600" decoding="async" loading="lazy"></button>`;
  }).join('')}</div></div>`;
}
const HERO_COVERS = {"retail-mivida":"data:image/webp;base64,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","facade":"data:image/webp;base64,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","store":"data:image/webp;base64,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"};
function buildHeroCards() {
  const feat = projects.filter(p => p.featured);
  $('#hero-features').innerHTML = feat.slice(0, 3).map(p => {
    const title = EN ? p.title_en : p.title_ar;
    const src = HERO_COVERS[p.id] || p.media.renders?.[0];
    return `<button type="button" class="hero-feature" data-open="${esc(p.id)}" aria-label="${esc(t('افتح مشروع ', 'Open project ') + title)}">${src ? `<img src="${esc(src)}" alt="" width="120" height="90" decoding="async" loading="lazy">` : ''}<span>${esc(title)}</span></button>`;
  }).join('');
 }
function buildProjects() {
  const st = $('#stack'), feat = projects.filter(p => p.featured);
  st.innerHTML = feat.map((p, i) => {
    const title = EN ? p.title_en : p.title_ar, sum = EN ? p.summary_en : p.summary_ar, idea = EN ? p.idea_en : p.idea_ar;
    const cat = CAT[p.category] || ['', ''];
    const meta = [
      [t('النوع', 'TYPE'), EN ? cat[1] : cat[0]],
      [t('العميل', 'CLIENT'), p.client],
      p.place ? [t('المكان', 'PLACE'), EN ? p.place_en || p.place : p.place] : null,
      p.status ? [t('الحالة', 'STATUS'), EN ? p.status_en || p.status : p.status] : null,
      [t('الأدوات', 'TOOLS'), (p.tools || []).slice(0, 3).join(' · ')]
    ].filter(x => x && x[1]);
    const points = (EN ? p.tools || [] : p.tags || []).slice(0, 4);
    const tags = [...(p.tools || []), ...(EN ? [] : p.tags || [])];
    const loop = [...tags.map(x => `<span>${esc(x)}</span>`), ...tags.map(x => `<span class="dup">${esc(x)}</span>`), ...tags.map(x => `<span class="dup">${esc(x)}</span>`)].join('');
    const r = p.media.renders || [];
    const shot = (src, k, cls = '') => `<div class="shot ${cls}" data-open="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(t('افتح ملف ', 'Open the file for ') + title)}"><img ${sizeAttrs(src)} src="${esc(src)}" alt="${esc(t('رندر من مشروع ', 'Render from ') + title)}${k ? ' ' + (k + 1) : ''}" loading="lazy" decoding="async"></div>`;
    return `<article class="card" style="--c:${COLORS[i % COLORS.length]};top:calc(var(--top) + 96px + ${i * 16}px)" data-i="${i}">
      <div class="tabs"><span class="tab">${esc(p.number)} · ${esc(title)}</span></div>
      <div class="sheetc">
        <header class="chead"><div><h3>${esc(title)}</h3>${sum ? `<p class="sub">${esc(sum)}</p>` : ''}${story(p)}</div>
          <dl class="meta">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></header>
        ${mediaPanels(p, `<div class="cgrid${r[1] ? ' three' : ''}">
          <div class="lead">${idea && idea !== sum ? `<p>${esc(idea)}</p>` : ''}${points.length ? `<ul>${points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
            <button class="more" type="button" data-open="${esc(p.id)}">${t('افتح الملف', 'Open the file')} <span aria-hidden="true">↗</span></button></div>
          ${r[0] ? shot(r[0], 0) : ''}${r[1] ? shot(r[1], 1, 'side') : ''}
        </div>`)}
        <div class="marq" aria-hidden="true"><div>${loop}</div></div>
        ${tags.length ? `<ul class="sr" aria-label="${t('أدوات ووسوم المشروع','Project tools and tags')}">${[...new Set(tags)].map(tag => `<li>${esc(tag)}</li>`).join('')}</ul>` : ''}
        <span class="dim" aria-hidden="true"></span>
      </div>
    </article>`;
  }).join('') + `<p style="text-align:center;margin:0"><button class="tab-btn" type="button" id="to-about" style="margin:auto">${t('اللي بعده: أنا مين', 'Next: About')}</button></p>`;
  const cats = ['all', ...new Set(projects.map(p => p.category))];
  $('#filters').innerHTML = cats.map((c, i) => `<button type="button" data-f="${c}" aria-pressed="${i === 0}">${esc(c === 'all' ? t('الكل', 'All') : t(CAT[c][0], CAT[c][1]))}</button>`).join('');
  const cover = p => ['renders','after','drawings','before'].flatMap(k => p.media[k] || [])[0];
  $('#grid').innerHTML = projects.map(p => `<button type="button" class="gcard" data-open="${esc(p.id)}" data-c="${esc(p.category)}">${cover(p) ? `<img src="${esc(cover(p))}" alt="" width="320" height="240" loading="lazy" decoding="async">` : `<span class="gcard-noimg" aria-hidden="true"><i>${esc(p.code || '')}</i></span>`}<b>${esc(EN ? p.title_en : p.title_ar)}</b><small>${esc(p.number)} · ${esc(t(CAT[p.category][0], CAT[p.category][1]))}</small></button>`).join('');
  watchShots();
}
// renders open like a curtain the first time they scroll into view
let shotIO = null;
function watchShots() {
  const items = $$('#projects .shot, #projects .gcard');
  if (calm || !('IntersectionObserver' in window)) { items.forEach(n => n.classList.add('seen')); return; }
  shotIO?.disconnect();
  shotIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); shotIO.unobserve(e.target); } }), { root: $('#projects'), threshold: 0.12, rootMargin: '0px 0px 10% 0px' });
  items.forEach(n => shotIO.observe(n));
  revealInView();                                    // safety net: anything already on screen shows even if the observer stays quiet
  if (!revealInView.bound) {
    revealInView.bound = 1;
    const pj = $('#projects');
    pj.addEventListener('scroll', () => { if (!revealInView.raf) revealInView.raf = requestAnimationFrame(() => { revealInView.raf = 0; revealInView(); }); }, { passive: true });
  }
}
function revealInView() {
  const pj = $('#projects'); if (!pj) return;
  const box = pj.getBoundingClientRect();
  $$('#projects .shot:not(.seen), #projects .gcard:not(.seen)').forEach(n => {
    const r = n.getBoundingClientRect();
    if (r.top < box.bottom + 80 && r.bottom > box.top - 80) n.classList.add('seen');
  });
}
function stackJob() {
  const pj = $('#projects');
  if (calm || !pj.classList.contains('on')) return false;
  const cards = $$('.card', pj); if (!cards.length) return false;
  const top = pj.getBoundingClientRect().top, rects = cards.map(c => c.getBoundingClientRect());   // read everything first...
  cards.forEach((c, i) => {                                                                          // ...then write
    if (!c.dataset.st) c.dataset.st = parseFloat(getComputedStyle(c).top) || 0;
    const next = rects[i + 1];
    const over = next ? Math.min(1, Math.max(0, 1 - (next.top - top - +c.dataset.st) / Math.max(1, rects[i].height))) : 0;
    c.style.transform = over > 0.001 ? `scale(${(1 - over * 0.06).toFixed(4)})` : '';
    const d = c.querySelector('.dim'); if (d) d.style.opacity = (over * 0.32).toFixed(3);
  });
  return false;
}

/* ---------- 360 panorama viewer (project 038) ---------- */
let panoViewer = null;
function panoHTML(p) {
  return `<div class="pano">
    <div class="pano-stage" id="pano-stage">
      <div class="pano-view" id="pano-view" role="img" aria-label="${esc(t('منظر بانورامي ٣٦٠ للمشروع', '360 panorama of the project'))}"></div>
      <p class="pano-load">${esc(t('بيحمّل الجولة…', 'Loading the tour…'))}</p>
      <div class="pano-ui">
        <p class="pano-hint">${esc(t('اسحب تلف حوالين المكان', 'Drag to look around'))}</p>
        <button type="button" class="pano-fs" id="pano-fs" aria-pressed="false" aria-label="${esc(t('ملء الشاشة', 'Fullscreen'))}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>
          <span>${esc(t('ملء الشاشة', 'Fullscreen'))}</span>
        </button>
      </div>
    </div>
    <div class="pano-strip" role="tablist" aria-label="${esc(t('مشاهد الجولة', 'Tour views'))}">
      ${p.pano.map((s, i) => `<button type="button" class="pano-th${i === 0 ? ' on' : ''}" role="tab" aria-selected="${i === 0}" data-pano-i="${i}"><img ${sizeAttrs(s.preview || s.src)} src="${esc(s.preview || s.src)}" alt="" loading="lazy" decoding="async"><span>${esc(t(s.ar, s.en))}</span></button>`).join('')}
    </div>
  </div>`;
}
function syncFsBtn(on) {
  const b = $('#pano-fs'); if (!b) return;
  b.setAttribute('aria-pressed', on ? 'true' : 'false');
  const sp = b.querySelector('span'); if (sp) sp.textContent = on ? t('اقفل الشاشة الكاملة', 'Exit fullscreen') : t('ملء الشاشة', 'Fullscreen');
}
function panoFullscreen() {
  const stage = $('#pano-stage'); if (!stage) return;
  const on = document.fullscreenElement === stage || stage.classList.contains('pano-fs');
  if (on) {
    if (document.fullscreenElement) document.exitFullscreen?.();
    stage.classList.remove('pano-fs'); syncFsBtn(false);
    setTimeout(() => panoViewer?.resize(), 140);
    return;
  }
  const req = stage.requestFullscreen || stage.webkitRequestFullscreen;
  const fallback = () => { stage.classList.add('pano-fs'); syncFsBtn(true); setTimeout(() => panoViewer?.resize(), 140); };
  if (req) {
    try { const r = req.call(stage); if (r && r.then) r.then(() => { syncFsBtn(true); setTimeout(() => panoViewer?.resize(), 160); }, fallback); else { syncFsBtn(true); setTimeout(() => panoViewer?.resize(), 160); } }
    catch (e) { fallback(); }
  } else fallback();
}
function loadPanoLib() {
  if (window.pannellum) return Promise.resolve();
  if (loadPanoLib.p) return loadPanoLib.p;
  loadPanoLib.p = new Promise((res, rej) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'css/pannellum.css';
    document.head.appendChild(css);
    const sc = document.createElement('script'); sc.src = 'js/pannellum.js';
    sc.onload = () => res(); sc.onerror = () => rej(new Error('pannellum failed'));
    document.head.appendChild(sc);
  });
  return loadPanoLib.p;
}
function initPano(list) {
  destroyPano();
  const el = $('#pano-view'); if (!el) return;
  loadPanoLib().then(() => {
    if (!document.body.contains(el) || !window.pannellum) return;
    buildPano(el, list);
  }).catch(() => { const l = $('.pano-load'); if (l) l.textContent = t('مش قادر يحمّل الجولة دلوقتي.', "Couldn't load the tour right now."); });
}
function buildPano(el, list) {
  const scenes = {};
  list.forEach((s, i) => { scenes['v' + i] = { type: 'equirectangular', panorama: s.src, preview: s.preview || undefined, hfov: 105, autoRotate: -0.7, autoRotateInactivityDelay: 4000 }; });
  panoViewer = window.pannellum.viewer(el, {
    'default': { firstScene: 'v0', sceneFadeDuration: 700, autoLoad: true },
    scenes,
    showControls: false, showFullscreenCtrl: false, showZoomCtrl: false,
    mouseZoom: true, draggable: true, keyboardZoom: false,
    backgroundColor: [18, 16, 13], friction: 0.18
  });
  panoViewer.on('load', () => { const l = $('.pano-load'); if (l) l.remove(); });
  $('#pano-fs')?.addEventListener('click', panoFullscreen);
  $$('.pano-th').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.panoI;
    $$('.pano-th').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
    panoViewer?.loadScene('v' + i);
  }));
}
function destroyPano() {
  const stage = $('#pano-stage');
  if (stage) stage.classList.remove('pano-fs');
  if (document.fullscreenElement && document.fullscreenElement.id === 'pano-stage') document.exitFullscreen?.();
  if (panoViewer) { try { panoViewer.destroy(); } catch (e) {} panoViewer = null; }
}
addEventListener('fullscreenchange', () => { if (!panoViewer) return; syncFsBtn(document.fullscreenElement && document.fullscreenElement.id === 'pano-stage'); setTimeout(() => panoViewer?.resize(), 120); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('#pano-stage')?.classList.contains('pano-fs')) { $('#pano-stage').classList.remove('pano-fs'); syncFsBtn(false); setTimeout(() => panoViewer?.resize(), 140); } });

/* ---------- project file + lightbox ---------- */
let lastFocus = null;
function openFile(id) {
  destroyPano();
  const p = projects.find(x => x.id === id); if (!p) return;
  lastFocus = document.activeElement;
  const title = EN ? p.title_en : p.title_ar, cat = CAT[p.category] || ['', ''];
  $('#file-body').innerHTML = `<p class="cp-label">${esc(p.number)} · ${esc(EN ? cat[1] : cat[0])}</p>
    <h3 id="file-t">${esc(title)}</h3>
    ${(EN ? p.idea_en || p.summary_en : p.idea_ar || p.summary_ar) ? `<p>${esc(EN ? p.idea_en || p.summary_en : p.idea_ar || p.summary_ar)}</p>` : ''}
    ${story(p)}
    ${p.pano && p.pano.length ? panoHTML(p) : ''}
    ${p.sketch ? `<div class="cmp" dir="ltr">
      <div class="cmp-imgs"><img loading="lazy" decoding="async" ${sizeAttrs(p.sketch)} class="cmp-a" src="${esc(p.sketch)}" alt="${esc(t('رسمة قلم للمشروع: ', 'Pencil drawing of ') + title)}"><img loading="lazy" decoding="async" ${sizeAttrs(p.media.renders[0])} class="cmp-b" src="${esc(p.media.renders[0])}" alt="${esc(t('رندر المشروع: ', 'Render of ') + title)}"><span class="cmp-handle" aria-hidden="true"><i></i></span></div>
      <input class="cmp-r" type="range" min="0" max="100" value="52" step="0.5" aria-label="${esc(t('اسحب: من الرسمة للرندر', 'Drag: drawing or render'))}">
      <p class="cmp-cap"><span>${esc(t('قلم', 'Pencil'))}</span><span>${esc(t('رندر', 'Render'))}</span></p>
      <p class="cmp-hint">${esc(t('اسحب الخط: المشروع من الرسمة للرندر.', 'Drag the line: the project from drawing to render.'))}</p>
    </div>` : ''}
    ${mediaPanels(p, `<div class="file-gal${p.wide ? ' has-plates' : ''}">${p.media.renders.map((src, i) => { const caps = (EN ? p.captions_en : p.captions_ar) || []; const plate = (p.wide || []).indexOf(i) > -1; return `<button type="button"${plate ? ' class="wide"' : ''} data-lb="${esc(src)}" data-cap="${esc(caps[i] || title)}"><img loading="lazy" decoding="async" ${sizeAttrs(src)} src="${esc(src)}" alt="${esc(caps[i] || (EN ? p.caption_en : p.caption_ar) || (t('رندر ', 'Render ') + (i + 1) + ': ' + title))}">${caps[i] ? `<span class="gal-cap">${esc(caps[i])}</span>` : ''}</button>`; }).join('')}</div>`)}
    ${(p.caption_ar || p.caption_en) ? `<p class="viz-cap" style="opacity:.72;font-size:.85em;margin:.5em 0 0">${esc(EN ? p.caption_en : p.caption_ar)}</p>` : ''}
    ${[p.client && `${t('العميل','Client')}: ${p.client}`, EN ? p.place_en : p.place, EN ? p.status_en : p.status, (p.tools || []).join(' · ')].some(Boolean) ? `<p class="plain">${[p.client && `${t('العميل','Client')}: ${p.client}`, EN ? p.place_en : p.place, EN ? p.status_en : p.status, (p.tools || []).join(' · ')].filter(Boolean).map(esc).join(' · ')}</p>` : ''}`;
  if (p.pano && p.pano.length) requestAnimationFrame(() => initPano(p.pano));
  const cmpR = $('#file .cmp-r');
  if (cmpR) {
    const box = $('#file .cmp-imgs');
    const set = () => box.style.setProperty('--p', cmpR.value + '%');
    cmpR.addEventListener('input', set); set();
  }
  const f = $('#file'); f.hidden = false; requestAnimationFrame(() => f.classList.add('on'));
  setTimeout(() => $('.f-x').focus(), 60);
  Sound.blip(520);
}
function closeFile() { destroyPano(); const f = $('#file'); f.classList.remove('on'); wakeWorld(); setTimeout(() => (f.hidden = true), 420); lastFocus?.focus?.(); }
let lbFocus = null;
function openVideo(id, cap) {
  lbFocus = document.activeElement;
  const l = $('#lb'), im = $('#lb-img');
  im.removeAttribute('src'); im.style.display = 'none';
  let box = $('#lb-vid');
  if (!box) { box = document.createElement('div'); box.id = 'lb-vid'; l.insertBefore(box, $('#lb-cap')); }
  box.innerHTML = `<iframe src="https://www.tiktok.com/player/v1/${id}?autoplay=1&muted=1&loop=0&controls=1&progress_bar=1&play_button=1&volume_control=1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" title="${esc(cap)}" loading="eager"></iframe>`;
  $('#lb-cap').textContent = cap;
  l.hidden = false; requestAnimationFrame(() => l.classList.add('on'));
  setTimeout(() => $('[data-closelb]').focus(), 60);
}
function openLb(src, cap) {
  lbFocus = document.activeElement;
  const v = $('#lb-vid'); if (v) v.innerHTML = '';
  const im = $('#lb-img'); im.style.display = '';
  [im.width,im.height] = imageSizes[src] || [800,600];
  $('#lb-img').src = src; $('#lb-img').alt = cap; $('#lb-cap').textContent = cap;
  const l = $('#lb'); l.hidden = false; requestAnimationFrame(() => l.classList.add('on'));
  setTimeout(() => $('[data-closelb]').focus(), 60);
}
function closeLb() { const l = $('#lb'); const v = $('#lb-vid'); if (v) v.innerHTML = ''; l.classList.remove('on'); wakeWorld(); setTimeout(() => (l.hidden = true), 420); lbFocus?.focus?.(); }

/* ---------- compass menu ---------- */
function buildNav() {
  const items = ['home','works','work','about','journey','beyond','contact'];
  $('#cp-nav').innerHTML = items.map((id, i) => `<li><a href="#${hashOf(id)}" data-to="${id}" style="--i:${i}" aria-current="${id === current}"><small>0${i + 1}</small>${esc(id === 'work' ? t('كل المشاريع','All projects') : nameOf(id))}</a></li>`).join('');
}
let cpFocus = null;
function openCompass() {
  cpFocus = document.activeElement;
  const c = $('#compass'); c.hidden = false;
  requestAnimationFrame(() => c.classList.add('on'));
  $('#compass-btn').setAttribute('aria-expanded', 'true');
  Sound.blip(440, 0.18);
  setTimeout(() => $('.cp-x', c).focus(), 80);
}
function closeCompass() {
  const c = $('#compass'); c.classList.remove('on'); wakeWorld();
  $('#compass-btn').setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (!c.classList.contains('on')) c.hidden = true; }, 700);
  cpFocus?.focus?.();
}
// keep Tab inside open dialogs
addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const box = ['#tour', '#lb', '#file', '#compass'].map(s => $(s)).find(el => el.classList.contains('on'));
  if (!box) return;
  const f = $$('a[href],button:not([disabled]),input,[tabindex="0"]', box).filter(el => el.offsetParent !== null || el === document.activeElement);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (!box.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

/* ---------- tools ring: tags swing like real tags on a key ring ---------- */
const tags = [];
function buildRing() {
  const r = $('#ring'); r.innerHTML = ''; tags.length = 0;
  const N = TOOLS.length, R = 40, NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ring-wires'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('aria-hidden', 'true');
  r.appendChild(svg);
  TOOLS.forEach((name, i) => {
    const a = -90 + (i * 360) / N, rad = a * Math.PI / 180;
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', (50 + 17.4 * Math.sin(rad)).toFixed(2)); l.setAttribute('y1', (50 - 17.4 * Math.cos(rad)).toFixed(2));
    l.setAttribute('x2', (50 + 30 * Math.sin(rad)).toFixed(2)); l.setAttribute('y2', (50 - 30 * Math.cos(rad)).toFixed(2));
    svg.appendChild(l);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tag';
    b.style.left = (50 + R * Math.sin(rad)).toFixed(2) + '%';
    b.style.top = (50 - R * Math.cos(rad)).toFixed(2) + '%';
    b.innerHTML = `<span>${esc(name)}</span>`;
    r.appendChild(b);
    const st = { el: b, rest: 0, a: 0, v: 0 };
    tags.push(st);
    const kick = d => { st.v += d; ringLoop(); Sound.blip(1200 + i * 120, 0.08, 'triangle', 0.05); };
    b.addEventListener('pointerenter', e => kick(Math.max(-3, Math.min(3, (e.movementX || 2) * 0.3))));
    b.addEventListener('focus', () => kick(2));
    b.addEventListener('click', () => kick(3));
  });
  draw();
}
function swingAll(f = 1) { tags.forEach((s, i) => (s.v += (i % 2 ? -1 : 1) * (3.5 + Math.random() * 2.5) * f)); ringLoop(); }
let ringRunning = false;
function ringLoop() {
  if (calm || ringRunning) return;
  ringRunning = true;
  const tick = () => {
    let energy = 0;
    tags.forEach(s => { const acc = -0.06 * (s.a - s.rest); s.v = (s.v + acc) * 0.965; s.a += s.v; energy += Math.abs(s.v) + Math.abs(s.a - s.rest) * 0.1; });
    draw();
    if (energy > 0.05) requestAnimationFrame(tick); else ringRunning = false;
  };
  requestAnimationFrame(tick);
}
function draw() { tags.forEach(s => (s.el.style.transform = `translate(-50%,-50%) rotate(${s.a.toFixed(2)}deg)`)); }

/* ---------- journey: a marker on each real survey flag, joined by a dotted walk ---------- */
function buildFlags() {
  const ol = $('#flags'); ol.innerHTML = '';
  STOPS.forEach((st, i) => {
    const li = document.createElement('li'); li.className = 'flag';
    li.dataset.x = st.x; li.dataset.y = st.y;
    li.innerHTML = `<button type="button" aria-pressed="false"><span class="ring2" aria-hidden="true"></span><span class="yr2">${esc(st.yr)}</span><span class="sr">${esc(t(st.ar[0], st.en[0]))}</span></button>`;
    li.querySelector('button').addEventListener('click', () => showStop(i));
    ol.appendChild(li);
  });
  layout('journey');
}
function drawTrail(g) {
  let svg = $('#trail');
  if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'trail'; svg.setAttribute('class', 'trail'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = '<path/>'; $('#s-journey .cam').appendChild(svg); }
  const pts = g.framed && phone() ? $$('.flag').map(f => [parseFloat(f.style.left), parseFloat(f.style.top)]) : STOPS.map(st => toPx(g, st.x, st.y));
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let k = 1; k < pts.length; k++) { const [a, b] = pts[k - 1], [c, e] = pts[k]; d += ` Q${((a + c) / 2).toFixed(1)} ${(Math.max(b, e) + 18).toFixed(1)} ${c.toFixed(1)} ${e.toFixed(1)}`; }
  $('path', svg).setAttribute('d', d);
}
let activeStop = null;
function renderStop(i) {
  const s = STOPS[i], b = $('#board'), [h,p] = EN ? s.en : s.ar;
  $$('.flag').forEach((f,j) => { f.classList.toggle('on',j===i); f.querySelector('button').setAttribute('aria-pressed',String(j===i)); });
  b.innerHTML = `<p class="yr">${esc(s.yr)} · ${i + 1}/${STOPS.length}</p><h3>${esc(h)}</h3><p>${esc(p)}</p>`;
}
function showStop(i) {
  activeStop = i;
  const b = $('#board');
  b.classList.add('flip'); Sound.blip(330, 0.2, 'triangle');
  setTimeout(() => { renderStop(activeStop); b.classList.remove('flip'); }, calm ? 0 : 220);
}

/* ---------- material table: prints of real renders you can drag around ---------- */
const VIDEOS = [
  { id: '7718057986731642133', cover: 'a/tiktok6/7718057986731642133.jpg' },
  { id: '7716326619807337749', cover: 'a/tiktok6/7716326619807337749.jpg' },
  { id: '7716195771187744021', cover: 'a/tiktok6/7716195771187744021.jpg' },
  { id: '7715220563328781588', cover: 'a/tiktok6/7715220563328781588.jpg' },
  { id: '7711057361452043541', cover: 'a/tiktok6/7711057361452043541.jpg' },
  { id: '7627161276568931605', cover: 'a/tiktok6/7627161276568931605.jpg' }
].map(v => ({ ...v, url: 'https://www.tiktok.com/@designscape_art/video/' + v.id }));
function buildPrints() {
  const box = $('#prints'); box.innerHTML = '';
  const spots = phone() ? PRINT_SPOTS_PHONE : PRINT_SPOTS;
  VIDEOS.slice(0, spots.length).forEach((p, i) => {
    const el = document.createElement('div'); el.className = 'print';
    const [x, y] = spots[i];
    el.dataset.x = x; el.dataset.y = y;
    const rot = (i % 2 ? 1 : -1) * (3 + (i * 7) % 6);
    el.style.transform = `translate(-50%,-50%) rotate(${rot}deg)`;
    el.innerHTML = `<img ${sizeAttrs(p.cover)} src="${esc(p.cover)}" alt="" loading="lazy" decoding="async"><a class="tt" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(t('شوفه على تيك توك', 'Watch on TikTok'))}</a>`;
    const open = () => window.open(p.url, '_blank', 'noopener');
    let sx, sy, ox, oy, moved = false, axis = null;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('.tt')) return;
      sx = e.clientX; sy = e.clientY; ox = parseFloat(el.style.left) || 0; oy = parseFloat(el.style.top) || 0; moved = false; axis = null;
      el.setPointerCapture?.(e.pointerId); el.classList.add('grab');
      el.style.zIndex = String(++buildPrints.z);
    });
    el.addEventListener('pointermove', e => {
      if (!el.classList.contains('grab')) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (axis === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (axis === 'y' && e.pointerType !== 'mouse') {           // a vertical swipe belongs to the page
        el.classList.remove('grab'); el.releasePointerCapture?.(e.pointerId);
        el.style.transform = `translate(-50%,-50%) rotate(${rot}deg)`;
        return;
      }
      if (Math.hypot(dx, dy) > 6) moved = true;
      el.style.left = ox + dx + 'px'; el.style.top = oy + dy + 'px';
      el.style.transform = `translate(-50%,-50%) rotate(${rot + dx * 0.04}deg) scale(1.05)`;
    });
    const up = () => {
      if (!el.classList.contains('grab')) return;
      el.classList.remove('grab'); el.style.transform = `translate(-50%,-50%) rotate(${rot}deg)`;
      const g = geo('beyond');
      el.dataset.x = (((parseFloat(el.style.left) - g.ox) / g.dw) * 100).toFixed(2);
      el.dataset.y = (((parseFloat(el.style.top) - g.oy) / g.dh) * 100).toFixed(2);
      if (moved) Sound.blip(220, 0.1, 'triangle', 0.08);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('click', e => { if (e.target.closest('.tt')) return; if (!moved) open(); });

    box.appendChild(el);
  });
  layout('beyond');
}
buildPrints.z = 10;

/* ---------- Cairo clock ---------- */
function clock() {
  const now = new Intl.DateTimeFormat(EN ? 'en-GB' : 'ar-EG', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit', weekday: 'long' }).format(new Date());
  $('#clock').textContent = t('الساعة دلوقتي في القاهرة: ', 'Now in Cairo: ') + now;
}

/* ---------- cursor bubble over images ---------- */
function cursor() {
  if (!fine || calm) return;
  const b = $('#bubble'), r = $('#cur');
  let x = -200, y = -200, bx = -200, by = -200, rx = -200, ry = -200, on = false, hot = false;
  document.body.classList.add('has-cur');
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    const over = !!e.target.closest?.('.shot, .gcard, #sheet-glow');
    if (over !== on) { on = over; b.classList.toggle('on', on); r.classList.toggle('hide', on); }
    const h = !over && !!e.target.closest?.('a, button, [role=button], .print');
    if (h !== hot) { hot = h; r.classList.toggle('hot', h); }
    Tick.add(job);
  }, { passive: true });
  const job = () => {
    bx += (x - bx) * 0.2; by += (y - by) * 0.2; rx += (x - rx) * 0.3; ry += (y - ry) * 0.3;
    b.style.transform = `translate3d(${bx.toFixed(1)}px,${by.toFixed(1)}px,0)`;
    r.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
    return Math.abs(x - bx) + Math.abs(y - by) + Math.abs(x - rx) + Math.abs(y - ry) > 0.4;
  };
}
/* buttons lean toward the pointer */
function magnetic() {
  if (!fine || calm) return;
  $$('.open-btn, .play, .cp-cta, .lang, .compass-btn, .btn.primary').forEach(el => {
    el.classList.add('mag');
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1)}px`; });
    el.addEventListener('pointerleave', () => (el.style.translate = ''));
  });
}
/* the scene rail: six dots on the side, always one click from anywhere */
function buildRail() {
  $('#rail').innerHTML = SCENES.map(id => `<a href="#${hashOf(id)}" data-rail="${id}" aria-current="${id === current}"><i></i><span>${esc(nameOf(id))}</span></a>`).join('');
}

/* ---------- the glass hint bubble in the header: what to do here, and what the thing under the pointer does ---------- */
const SCENE_HINT = {
  home0: ['اسحب لتحت','Scroll down'],
  home: ['دوس على أي حاجة في المرسم','Tap anything in the studio'],
  works: ['دوس على الورقة المنوّرة أو «افتح اللوحة» وادخل جوه الشغل', 'Click the glowing sheet or "Open the board" to dive into the work'],
  projects: ['انزل لتحت والكروت هتتراص، ودوس على أي صورة تفتح المشروع', 'Scroll and the cards stack; click any image to open the project'],
  about: ['اقرا عني في الدفتر، وهز الحلقة تشوف البرامج اللي بشتغل بيها', 'Read about me in the sketchbook, and shake the ring to see my tools'],
  journey: ['دوس على كل علم برتقاني تشوف السنة دي حصل فيها إيه', 'Click each orange flag to see what happened that year'],
  beyond: ['اسحب الصور على الترابيزة، ودوس على أي خامة تعرف اسمها', 'Drag the prints around, and click a material to see its name'],
  contact: ['دوس على الموبايل للواتساب، أو على كوباية الشاي تبعتلي إيميل', 'Click the phone for WhatsApp, or the tea glass to email me']
};
const HINT_FOR = [
  ['#spots-contact .spot', el => t('دوس: ', 'Click: ') + el.querySelector('.lab').textContent],
  ['.spot.mat', el => t('دوس تثبّت اسم الخامة: ', 'Click to pin the name: ') + el.querySelector('.lab').textContent],
  ['.spot', el => t('دوس وروح على ', 'Click to go to ') + el.querySelector('.lab').textContent],
  ['[data-rail]', el => t('روح على: ', 'Go to: ') + el.textContent.trim()],
  ['#compass-btn', () => t('البوصلة: كل المشاهد والصوت في مكان واحد', 'The compass: every scene and the sound in one place')],
  ['#lang', () => t('حوّل الموقع للإنجليزي', 'Switch the site to Arabic')],
  ['#play, #cp-sound', () => t('شغّل صوت المرسم أو اقفله', 'Play or stop the studio sound')],
  ['#sheet-glow, #open-board', () => t('دوس وادخل جوه اللوحة تشوف المشاريع', 'Click to dive into the board and see the projects')],
  ['.tag', () => t('عدّي عليها بالماوس وهي تتهز', 'Hover it and it swings')],
  ['#shake', () => t('هز الحلقة كلها مرة واحدة', 'Shake the whole ring')],
  ['.flag', () => t('دوس تشوف السنة دي حصل فيها إيه', 'Click to see what happened that year')],
  ['.print', () => t('اسحب الصورة على الترابيزة، أو دوس تكبّرها', 'Drag the print around, or click to enlarge it')],
  ['.tab2', () => t('انزل لكل المشاريع مرة واحدة', 'Jump to every project')],
  ['.shot, .gcard, .more', () => t('دوس تفتح ملف المشروع كامل', 'Click to open the full project file')],
  ['[data-f]', () => t('فلتر المشاريع حسب النوع', 'Filter the projects by type')],
  ['.me-pola', () => t('ده أنا، حسن', "That's me, Hassan")],
  ['.brand', () => t('ارجع لأول الموقع', 'Back to the start')],
  ['#to-about', () => t('كمّل على الدفتر', 'Go on to the sketchbook')]
];
const Hint = {
  el: null, txt: null, cur: '', hover: null, back: 0,
  init() {
    this.el = $('#hint'); this.txt = $('#hint-t'); if (!this.el) return;
    const find = target => { for (const [sel, fn] of HINT_FOR) { const m = target.closest?.(sel); if (m) return [m, fn]; } return null; };
    const enter = e => {
      if (current === 'home' && !document.body.classList.contains('pj-open')) return;
      const hit = find(e.target); if (!hit) return;
      clearTimeout(this.back); this.hover = hit[0]; this.show(hit[1](hit[0]), true);
    };
    const leave = e => {
      if (!this.hover || this.hover.contains(e.relatedTarget)) return;
      this.hover = null; clearTimeout(this.back); this.back = setTimeout(() => this.scene(), 600);
    };
    document.addEventListener('pointerover', enter); document.addEventListener('pointerout', leave);
    document.addEventListener('focusin', enter); document.addEventListener('focusout', leave);
    this.scene();
  },
  scene() {
    if (!this.el) return;
    let k = current;
    if (document.body.classList.contains('pj-open')) k = 'projects';
    else if (current === 'home' && !homeScrolled) k = 'home0';
    this.show(t(...SCENE_HINT[k]), false);
  },
  show(text, hot) {
    this.el.classList.toggle('hot', hot);
    if (text === this.cur) return;
    this.cur = text;
    this.txt.classList.remove('in'); void this.txt.offsetWidth;
    this.txt.textContent = text; this.txt.classList.add('in');
  }
};

/* ---------- clicks everywhere ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('[data-closeprojects]')) return closeProjects();
  if (e.target.closest('[data-work]')) { e.preventDefault(); return openProjects(); }
  if (phone() && !overlayOpen() && e.target.closest('.scene.is-on .bg') && !$('#pan-cue').dataset.seen) {
    $('#pan-cue').dataset.seen = '1';
    Hint.show(t('اسحب يمين وشمال تشوف المشهد كله','Drag sideways to look around'), false);
    setTimeout(() => Hint.scene(), 4000);
  }
  const handle = e.target.closest('.contact-handle');
  if (handle) {
    const card = handle.closest('.contact'); const collapsed = card.dataset.collapsed !== 'true';
    card.dataset.collapsed = String(collapsed); handle.setAttribute('aria-expanded', String(!collapsed));
    return;
  }
  const media = e.target.closest('[data-media]');
  if (media) {
    const group = media.closest('.case-media');
    $$('[data-media]', group).forEach(b => b.setAttribute('aria-pressed', String(b === media)));
    $$('[data-panel]', group).forEach(p => { p.hidden = p.dataset.panel !== media.dataset.media; });
    return;
  }
  if (e.target.closest('.skip')) { e.preventDefault(); (document.body.classList.contains('pj-open') ? $('.pj-h') : $('#world')).focus(); return; }
  const op = e.target.closest('[data-open]'); if (op) { e.preventDefault(); return openFile(op.dataset.open); }
  const lb = e.target.closest('[data-lb]'); if (lb) return openLb(lb.dataset.lb, lb.dataset.cap);
  if (e.target.closest('[data-closelb]') || e.target.id === 'lb') return closeLb();
  if (e.target.closest('[data-closefile]') || e.target.id === 'file') return closeFile();
  if (e.target.closest('[data-close]')) return closeCompass();
  const nav = e.target.closest('.cp-nav a, .cp-cta'); if (nav) { e.preventDefault(); closeCompass(); const to = (nav.dataset.to || nav.getAttribute('href').slice(1)); setTimeout(() => go(to), calm ? 0 : 300); return; }
  const ra = e.target.closest('[data-rail]'); if (ra) { e.preventDefault(); return go(ra.dataset.rail, { pt: centre(ra) }); }
  const f = e.target.closest('[data-f]');
  if (f) { $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === f))); $$('.gcard').forEach(g => g.classList.toggle('out', f.dataset.f !== 'all' && g.dataset.c !== f.dataset.f)); return; }
  if (e.target.closest('#to-about')) return go('about');
  if (e.target.closest('#all-btn')) return $('#archive').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
});
document.addEventListener('keydown', e => {
  const sh = e.target.closest?.('.shot[data-open]');
  if (sh && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openFile(sh.dataset.open); }
});

/* ---------- the blank sheet slowly shows his work, like a drawing coming through the paper ---------- */
function sheetShow() {
  const box = $('#sheet-in'); if (!box) return;
  const imgs = projects.filter(p => p.featured).map(p => p.media.renders[0]);
  box.innerHTML = imgs.map((src, i) => `<img decoding="async" ${sizeAttrs(src)} src="${esc(src)}" alt="" loading="lazy" class="${i ? '' : 'on'}">`).join('');
  if (calm || imgs.length < 2) return;
  let k = 0;
  setInterval(() => {
    if (current !== 'works' || framedScene === 'works' || idleFor() >= 12000) return;
    const all = $$('img', box);
    all[k].classList.toggle('on', false); k = (k + 1) % all.length; all[k].classList.toggle('on', true);
  }, 2600);
}

/* ---------- start ---------- */
// Release the first painting without waiting for optional project content or fonts.
async function showFirstPainting(firstScene) {
  const loader = $('#loader');
  await Promise.race([ensureScene(firstScene), new Promise(resolve => setTimeout(resolve, 330))]);
  loader.classList.add('done');
  if (!calm) await new Promise(resolve => setTimeout(resolve, 130));
  loader.remove(); document.body.classList.remove('loading');
  document.fonts.ready.then(() => document.body.classList.add('fonts-ready'));
}
async function start() {
  const firstHash = sceneForHash(location.hash.slice(1));
  const firstScene = firstHash === 'work' ? 'works' : SCENES.includes(firstHash) ? firstHash : 'home';
  showFirstPainting(firstScene);
  await Promise.all([
    fetch('data/projects.json').then(r => r.json()).then(d => { projects = d.projects || []; }).catch(() => {}),
    fetch('data/image-sizes.json').then(r => r.json()).then(d => { imageSizes = d; }).catch(() => {})
  ]);
  SCENES.forEach(k => (camEl[k] = $('.cam', sceneEl(k))));
  $('#compass-btn').addEventListener('click', openCompass);
  const flipLanguage = () => { EN = !EN; applyLang(); clock(); };
  $('#lang').addEventListener('click', flipLanguage);
  $('#cp-lang').addEventListener('click', flipLanguage);
  $('#cp-tour').addEventListener('click', () => { closeCompass(); Tour.start(); });
  $('#play').addEventListener('click', () => Sound.set(!Sound.on));
  $('#cp-sound').addEventListener('click', () => Sound.set(!Sound.on));
  $('#seek').addEventListener('input', e => { Sound.pos = +e.target.value; Sound.t0 = performance.now() - Sound.pos * 1000; });
  $('#open-board').addEventListener('click', dive);
  $('#sheet-glow').addEventListener('click', dive);
  $('#shake').addEventListener('click', () => { swingAll(1.4); Sound.jingle(); });
  $('.brand').addEventListener('click', e => {
    e.preventDefault();
    if (current !== 'home') return go('home', { homeStart: true, pt: centre($('.brand-face')) });
    if (!calm) { homeTarget = homeP = 0; homeKey = ''; homeUI(); Tick.add(camJob); }
  });
  $('#projects').addEventListener('scroll', () => Tick.add(stackJob), { passive: true });
  addEventListener('resize', () => { $$('.card').forEach(c => delete c.dataset.st); Tick.add(stackJob); });
  addEventListener('hashchange', () => route());

  splitName(); splitGiant();
  buildSpots(); buildFlags(); buildRing(); buildNav(); buildHeroCards(); buildPrints(); buildRail();
  clock(); setInterval(() => { if (idleFor() < 12000) clock(); }, 30000);
  markInput();
  cursor(); magnetic(); Dust.init(); Hint.init();
  $$('.page > *').forEach((n, i) => { n.classList.add('ln'); n.style.setProperty('--i', i); });
  sheetShow();
  layoutAll();
  homeUI(); Tick.add(camJob);

  await route(true);
}
async function route(first) {
  const h = sceneForHash(location.hash.slice(1)) || 'home';
  if (h === 'work') {
    if (first) await go('works', { noHash:true, instant:true, framed:true });
    return openProjects();
  }
  if (SCENES.includes(h) && (h !== current || $('#projects').classList.contains('on'))) return go(h, { noHash: true, instant: true, framed: h !== 'home' });
  if ((!h || h === 'home') && $('#projects').classList.contains('on')) closeProjects(true);
}
/* ---------- guided tour: a glass bubble in the header that plays like a short video ---------- */
const nap = ms => new Promise(r => setTimeout(r, ms));
const Tour = {
  i: 0, on: false, playing: true, t: 0, dur: 7800, tick: 0, n: 0, opened: false,
  init() {
    this.el = $('#tour'); this.hole = $('#tr-hole'); this.card = $('#tr-card'); this.btn = $('#tour-btn');
    this.k = $('#tr-k'); this.ttl = $('#tour-t'); this.body = $('#tr-body'); this.prog = $('#tr-prog'); this.playBtn = $('[data-tr="play"]');
    try { if (localStorage.getItem('hl-tour') === 'done') this.btn.dataset.seen = '1'; } catch (e) {}
    this.btn.addEventListener('click', () => this.start());
    this.el.addEventListener('click', e => {
      const b = e.target.closest('[data-tr]'); if (!b) return;
      const a = b.dataset.tr;
      if (a === 'close') this.stop();
      else if (a === 'next') this.go(1);
      else if (a === 'back') this.go(-1);
      else if (a === 'play') this.play(!this.playing);
    });
    this.steps = [
      { k: ['جولة', 'Tour'], t: ['جولة سريعة في الموقع', 'A quick tour of the site'],
        b: ['الموقع ده فيه ست مشاهد مرسومة، وكل مشهد فيه حاجة. هخدك في جولة زي فيديو قصير، وتقدر توقف وتكمّل في أي وقت.',
            'This site has six painted scenes, and each scene holds something. I will walk you through it like a short video, and you can pause or leave any time.'],
        run: async () => { if ($('#projects').classList.contains('on')) closeProjects(true); if (current !== 'home') await go('home', { instant: true }); } },
      { k: ['١ · المشاهد', '1 · Scenes'], t: ['ست مشاهد', 'Six scenes'],
        b: ['الشريط اللي على الجنب بيوريك المشاهد الستة. دوس على أي نقطة تنط للمشهد على طول، والزراير اللي تحت بتوصلك بالسيرة والخامات.',
            'The rail on the side lists the six scenes. Tap a dot to jump straight to one, and the links at the bottom reach the CV and the materials.'],
        sel: '#rail' },
      { k: ['٢ · الشغل', '2 · Work'], t: ['لوحة الرسم', 'The drawing board'],
        b: ['الشغل كله معلّق على لوحة الرسم. دوس على الورقة المنوّرة، أو على الزرار، تدخل ملف المشاريع.',
            'The work is pinned to the drawing board. Tap the bright sheet, or the button, to open the project folder.'],
        sel: '#open-board', run: async () => { if (current !== 'works') await go('works'); } },
      { k: ['٣ · المشاريع', '3 · Projects'], t: ['كروت المشاريع', 'Project cards'],
        b: ['كل كارت مشروع: أحسن صورة، والفكرة، والعميل. اسحب لتحت والكروت بتتراكم فوق بعض زي ملفات على المكتب.',
            'Every card is a project: its best image, the idea and the client. Scroll and the cards stack over each other like files on a desk.'],
        sel: '#stack .card', run: async () => { if (!$('#projects').classList.contains('on')) openProjects(); } },
      { k: ['٤ · الأرشيف', '4 · Archive'], t: ['كل المشاريع', 'Every project'],
        b: ['وتحت الكروت، كل المشاريع مرتبة بالرقم، وتقدر تفلترها بالنوع: معماري، داخلي، تجاري، صناعي.',
            'Below the cards, every project in order, and you can filter by type: architecture, interior, commercial, industrial.'],
        sel: '#filters', run: async () => { $('#all-btn')?.click(); } },
      { k: ['٥ · الملف', '5 · The file'], t: ['ملف المشروع', 'A project file'],
        b: ['دوس على أي مشروع يفتح ملف كامل: الرندرات، لوحة الأثاث، اللوحات التنفيذية، وبيانات المشروع في الآخر.',
            'Open any project for its full file: the renders, the layout board, the execution plates, and the project details at the end.'],
        sel: '#grid .gcard', run: async () => { const g = $('#grid .gcard'), box = $('#projects'); if (g && box) box.scrollTo({ top: box.scrollTop + g.getBoundingClientRect().top - box.getBoundingClientRect().top - 110, behavior: calm ? 'auto' : 'smooth' }); } },
      { k: ['٦ · اللغة', '6 · Language'], t: ['عربي وإنجليزي', 'Arabic and English'],
        b: ['الموقع كله بلغتين. الزرار ده بيقلب اللغة في أي مكان، ومن غير ما تسيب الصفحة.',
            'The whole site runs in two languages. This button flips it anywhere, without losing your place.'],
        sel: phone() ? '#compass-btn' : '#lang', run: async () => { if ($('#projects').classList.contains('on')) { closeProjects(true); await nap(800); } } },
      { k: ['٧ · البوصلة', '7 · Compass'], t: ['البوصلة', 'The compass'],
        b: ['البوصلة فيها كل حاجة بسرعة: المشاهد، السوشيال، والسيرة. وهي كمان بتقولك إنت واقف فين.',
            'The compass has everything at speed: the scenes, the socials and the CV. It also tells you where you are.'],
        sel: '#compass-btn' },
      { k: ['٨ · السطح', '8 · Contact'], t: ['كلمني', 'Talk to me'],
        b: ['وفي الآخر، السطح. إيميل وواتساب ولينكدإن وبهانس، والسيرة الذاتية PDF كامل بكل المشاريع واللوحات.',
            'And at the end, the rooftop. Email, WhatsApp, LinkedIn and Behance, and the full CV as a PDF with every project and plate.'],
        sel: '.contact .links', run: async () => { if (current !== 'contact') await go('contact'); } },
      { k: ['خلصنا', 'Done'], t: ['دي كانت الجولة', 'That was the tour'],
        b: ['تقدر تعيد الجولة من الزرار اللي فوق في أي وقت. وأي حاجة تحب تشوفها تاني، أنا موجود.',
            'You can run the tour again from the button up top any time. And if you want to see anything again, I am here.'],
        sel: null },
    ];
  },
  async start() {
    if (this.on) return;
    this.on = true; this.i = 0; this.opened = false;
    this.btn.setAttribute('aria-expanded', 'true');
    this.el.hidden = false;
    requestAnimationFrame(() => this.el.classList.add('on'));
    this.play(true, true);
    clearInterval(this.tick); this.tick = setInterval(() => this.tick100(), 100);
    await this.show(0);
    setTimeout(() => this.playBtn.focus(), 120);
    Sound.blip(620, .16);
  },
  async show(i) {
    this.i = Math.max(0, Math.min(this.steps.length - 1, i));
    const s = this.steps[this.i];
    this.t = 0; this.n = 0; this.prog.style.width = '0%';
    [[this.k, s.k], [this.ttl, s.t], [this.body, s.b]].forEach(([el, pair]) => {
      el.dataset.ar = pair[0]; el.dataset.en = pair[1]; el.textContent = EN ? pair[1] : pair[0];
    });
    this.hole.classList.remove('on');
    if (s.run) { await s.run(); await nap(calm ? 80 : 980); }
    this.place();
    live(EN ? s.t[1] : s.t[0]);
    Sound.blip(540 + this.i * 34, .1);
  },
  go(dir) {
    const i = this.i + dir;
    if (i >= this.steps.length) return this.stop();
    this.show(Math.max(0, i));
  },
  tick100() {
    if (!this.playing || !this.on || idleFor() >= 12000) return;
    this.t += 100;
    this.prog.style.width = Math.min(100, (this.t / this.dur) * 100) + '%';
    if (++this.n % 3 === 0) this.place();
    if (this.t >= this.dur) this.go(1);
  },
  play(on, silent) {
    this.playing = on;
    this.playBtn.innerHTML = on
      ? '<svg viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/></svg>';
    const ar = on ? 'وقّف الجولة' : 'كمّل الجولة', en = on ? 'Pause the tour' : 'Play the tour';
    this.playBtn.setAttribute('aria-label', EN ? en : ar);
    this.playBtn.dataset.arAria = ar; this.playBtn.dataset.enAria = en; this.playBtn.dataset.enAria = en;
    if (!silent) Sound.blip(on ? 700 : 520, .1);
  },
  place() {
    if (!this.on) return;
    const s = this.steps[this.i], el = s.sel ? $(s.sel) : null;
    const pad = 10, mob = phone();
    const ch = this.card.offsetHeight, cw = this.card.offsetWidth;
    let box = null;
    if (el) {
      const b = el.getBoundingClientRect();
      if (b.width > 4 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth) {
        let top = Math.max(b.top, 6), bot = Math.min(b.bottom, innerHeight - 6);
        let left = Math.max(b.left, 6), right = Math.min(b.right, innerWidth - 6);
        if (bot - top > innerHeight * 0.58) bot = top + innerHeight * 0.58;
        if (right - left > innerWidth * 0.94) right = left + innerWidth * 0.94;
        box = { top, bottom: bot, left, right };
      }
    }
    let x = (innerWidth - cw) / 2, y = (innerHeight - ch) / 2;
    if (box && !mob) {
      y = box.bottom + pad + 12;
      if (y + ch > innerHeight - 12) {
        const above = box.top - pad - 12 - ch;
        if (above >= 12) y = above;
        else {
          const room = innerHeight - 12 - ch - pad - 12 - box.top;
          if (room > 140) { box.bottom = box.top + room; y = box.bottom + pad + 12; }
          else y = Math.max(12, innerHeight - ch - 12);
        }
      }
      x = Math.min(Math.max(12, (box.left + box.right) / 2 - cw / 2), innerWidth - cw - 12);
    }
    if (box) {
      this.hole.style.left = (box.left - pad) + 'px';
      this.hole.style.top = (box.top - pad) + 'px';
      this.hole.style.width = (box.right - box.left + pad * 2) + 'px';
      this.hole.style.height = (box.bottom - box.top + pad * 2) + 'px';
      this.hole.classList.add('on');
    } else this.hole.classList.remove('on');
    this.el.classList.toggle('nohole', !box);
    if (mob) { this.card.style.left = ''; this.card.style.top = ''; return; }
    this.card.style.left = Math.round(x) + 'px';
    this.card.style.top = Math.round(y) + 'px';
  },
  stop() {
    if (!this.on) return;
    this.on = false; this.playing = false;
    clearInterval(this.tick); this.tick = 0;
    this.el.classList.remove('on'); this.hole.classList.remove('on');
    this.btn.setAttribute('aria-expanded', 'false');
    this.btn.dataset.seen = '1';
    try { localStorage.setItem('hl-tour', 'done'); } catch (e) {}
    setTimeout(() => { if (!this.on) this.el.hidden = true; }, 480);
    if ($('#projects').classList.contains('on')) closeProjects();
    (phone() ? $('#compass-btn') : this.btn).focus?.();
    Sound.blip(440, .12);
  },
};
Tour.init();

start();
})();
