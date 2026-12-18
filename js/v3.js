/* Hassan Lasheen portfolio v3. Plain JS, no libraries. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const phone = () => innerWidth <= 760;
const contactPortrait = () => phone() && innerWidth / innerHeight <= .75;
let EN = true;
const t = (ar, en) => (EN ? en : ar);

/* ---------- scene config. Every x/y is a % of the painting (2560 x 1440), measured on Hassan's Gemini scenes. ---------- */
const SCENES = ['home', 'works', 'journey', 'beyond', 'about', 'contact'];
const IMG_RATIO = 2560 / 1440;
// where each painting stays centred when the screen crops it (phones pan from here)
const FOCAL = { home: 0.78, works: 0.72, about: 0.66, journey: 0.3, beyond: 0.5, contact: 0.66 };
// R2-2: on a phone the painting is cropped hard, so each scene keeps the slice that holds its objects.
const FOCAL_P = { home: 0.78, works: 0.72, about: 0.59, journey: 0.0, beyond: 0.53, contact: 1.0 };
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
/* the project's fixed fields: one status, one project type, and the disciplines it sits in */
const STATUS = { built: ['منفّذ', 'Built'], proposed: ['تصميم مقترح', 'Proposed design'], in_progress: ['قيد التنفيذ', 'In progress'], design_supervision: ['تصميم وإشراف تنفيذ', 'Design & site supervision'] };
const SECTOR = { residential: ['سكني', 'Residential'], commercial: ['تجاري', 'Commercial'], industrial: ['صناعي', 'Industrial'] };
const DISC = { architecture: ['معماري', 'Architecture'], interior: ['تصميم داخلي', 'Interior design'], fitout: ['تشطيب وإشراف', 'Fit-out and supervision'] };
const label = pair => (pair ? t(pair[0], pair[1]) : '');
const statusLabel = p => label(STATUS[p.status_key]);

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
  n.setAttribute('aria-hidden', 'true');   // R2-7: read the name once from the link, never letter by letter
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
  buildSpots(); buildFlags(); buildRing(); buildNav(); buildHeroCards(); if ($('#stack').children.length) buildProjects(); buildPrints(); buildRail(); buildMainNav();
  $('#where').textContent = nameOf(document.body.classList.contains('pj-open') ? 'work' : current);
  syncCompassName();
  if (activeStop !== null) renderStop(activeStop);
  Sound.set(Sound.on);
  if (fileId) openFile(fileId, true);   // an open project file redraws in the language just picked
  Hint.cur = ''; Hint.scene();
}

/* ---------- painting geometry: map % of the painting to pixels, as object-fit: cover shows it ---------- */
const pan = {}; SCENES.forEach(k => (pan[k] = null));   // null = the scene's own focal point, see panOf()
const panOf = scene => pan[scene] ?? (phone() ? (FOCAL_P[scene] ?? FOCAL[scene]) : FOCAL[scene]);
function geo(scene) {
  /* R2-2: every painting covers the whole viewport, at every screen shape. No framed, letterboxed mode:
     the scene is the screen, so nothing is ever shown inside a dark border and no object sits outside the paint. */
  const el = sceneEl(scene), W = el.clientWidth || innerWidth, H = el.clientHeight || innerHeight;
  let dw, dh; if (W / H > IMG_RATIO) { dw = W; dh = W / IMG_RATIO; } else { dh = H; dw = H * IMG_RATIO; }
  if (scene === 'contact' && contactPortrait()) {
    // A cover crop on a tall phone cannot hold both Hassan and the tray. Wider framing uses the same picture.
    dw = W / .41; dh = dw / IMG_RATIO;
    const fx = pan[scene] ?? (dw * .72 - W / 2) / (dw - W);
    return { W, H, dw, dh, ox: (W - dw) * fx, oy: (H - dh) * .5, fx, fy: .5, scenicFrame: true };
  }
  const fx = W / H > IMG_RATIO ? 0.5 : panOf(scene);
  const fy = W / H > IMG_RATIO ? 0.5 : 0.5;
  return { W, H, dw, dh, ox: (W - dw) * fx, oy: (H - dh) * fy, fx, fy };
}
const toPx = (g, x, y) => [g.ox + (x / 100) * g.dw, g.oy + (y / 100) * g.dh];
function layout(scene) {
  const el = sceneEl(scene); if (!el) return;
  const g = geo(scene);
  const bg = $('.bg', el);
  if (bg) bg.style.objectPosition = `${g.fx * 100}% ${g.fy * 100}%`;
  if (scene === 'contact') {
    el.classList.toggle('scenic-frame', !!g.scenicFrame);
    el.style.setProperty('--scenic-height', g.scenicFrame ? `${g.dh}px` : '100%');
    el.style.setProperty('--scenic-top', g.scenicFrame ? `${g.oy}px` : '0px');
  }
  $$('[data-x]', el).forEach(n => {
    if ('deskOnly' in n.dataset && phone()) { n.style.left = n.style.top = n.style.width = n.style.height = ''; n.classList.remove('off'); return; }
    let [l, t2] = toPx(g, +n.dataset.x, +n.dataset.y);
    n.style.left = l.toFixed(1) + 'px'; n.style.top = t2.toFixed(1) + 'px';
    if (n.dataset.w) { n.style.width = (+n.dataset.w / 100 * g.dw).toFixed(1) + 'px'; n.style.height = (+n.dataset.h / 100 * g.dh).toFixed(1) + 'px'; }
    const out = l < -10 || l > g.W + 10 || t2 < 0 || t2 > g.H;
    n.classList.toggle('off', out && !n.dataset.w);
  });
  /* the zoom pivot has to sit inside the screen, or scaling about it pulls one edge of the painting
     inwards and leaves a dark band (R2-2). Kept inside, the painting always covers. */
  const pivot = (id, ox, oy) => {
    if (!camEl[id] || !CAM[id]) return;
    const px = Math.min(Math.max(ox, 0), g.W), py = Math.min(Math.max(oy, 0), g.H);
    camEl[id].style.transformOrigin = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
    CAM[id].ox = px; CAM[id].oy = py;
  };
  if (scene === 'home') {
    /* the zoom pivots around his face, and the pivot is chosen so that at the tightest zoom the face
       lands on TIGHT, whatever the screen shape. Pulling back then settles it where the painting has it. */
    const p = phone(), T = p ? TIGHT_P : TIGHT, S = p ? TIGHT_S_P : TIGHT_S;
    const [fx, fy] = toPx(g, FACE.x, FACE.y);
    pivot('home', (S * fx - g.W * T.x) / (S - 1), (S * fy - g.H * T.y) / (S - 1));
  }
  if (scene === 'works') { const [sx, sy] = toPx(g, SHEET_C.x, SHEET_C.y); pivot('works', sx, sy); }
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
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; start = panOf(current); axis = null; moved = false;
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
  if (homePush !== homePushT) {
    homePush += (homePushT - homePush) * 0.12;
    if (Math.abs(homePushT - homePush) < 0.002) homePush = homePushT; else moving = true;
  }
  activeCams.forEach(id => {
    const c = CAM[id], el = camEl[id]; if (!el) return;
    if (c.dur > 0) { const k = Math.min(1, (now - c.t0) / c.dur); c.s = c.from + (c.to - c.from) * c.ease(k); if (k < 1) moving = true; else c.dur = 0; }
    else c.s = c.to;
    let sc = c.s;
    if (id === 'home') { const s = phone() ? TIGHT_S_P : TIGHT_S; sc *= (s - (s - 1.03) * easeOut(homeP)) / 1.03; sc *= 1 + 0.12 * homePush; }
    sc = Math.min(1.15, sc);
    /* the drift follows the pointer only as far as the zoom leaves room, so the painting never
       slides off its own edge (R2-2) */
    const W = el.clientWidth || innerWidth, H = el.clientHeight || innerHeight;
    const ox = c.ox ?? W / 2, oy = c.oy ?? H / 2;
    const tx = Math.min(ox * (sc - 1), Math.max(-(W - ox) * (sc - 1), -lx * 22));
    const ty = Math.min(oy * (sc - 1), Math.max(-(H - oy) * (sc - 1), -ly * 14));
    el.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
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

  b.setAttribute('aria-label', t(h.ar, h.en));   // R2-7: the name is there from the first load
  b.innerHTML = `<span class="dot"></span><span class="lab" aria-hidden="true">${esc(t(h.ar, h.en))}</span>`;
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
  bx.classList.add('labels');   // R2-7: the materials name themselves without waiting for a tap
  const cx = $('#spots-contact'); cx.innerHTML = '';
  ordered(HOTSPOTS.contact).forEach(h => makeSpot(cx, { ...h, href: h.to === 'wa' ? $('.quick-wa').href : $('.contact-email').href }));
  const bl = $('#bulbs'); bl.innerHTML = BULBS.map(([x, y], i) => `<span class="bulb" data-x="${x}" data-y="${y}" style="animation-delay:${(i * 0.37) % 3.6}s"></span>`).join('');
  layoutAll();
}

/* ---------- home camera: wheel/touch pulls back from the pen to the whole studio ---------- */
let homeP = 1, homeTarget = 1, homeKey = '', homeScrolled = false;
/* R3: the studio pushes in as the work list rises over it. 0 is the resting frame, 1 is fully pushed,
   and the scroll is what moves it, so coming down from the header reads as one move. */
let homePush = 0, homePushT = 0;
function homeUI() {
  const hero = $('#s-home .hero');
  if (hero) hero.style.transform = `translate3d(0,${(-homeP * 20).toFixed(1)}px,0)`;
  const done = true, key = done + '|' + (current === 'home') + '|' + homeScrolled;
  if (key === homeKey) return;
  homeKey = key;
  if (!Hint.hover) Hint.scene();
  $('#spots').classList.toggle('on', done);
  $('#home-opts').classList.toggle('on', done && current === 'home');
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
  if (busy) return;
  if (!opts.keepWindows) closeWindows();
  ensureScene(id);
  if (projectsOpen()) closeProjects(true);
  if (id === current) { layout(id); if (!opts.noHash) setHash(id); return; }
  busy = true;
  await Promise.race([ensureScene(id), new Promise(resolve => setTimeout(resolve, 65))]);
  const prev = current, from = sceneEl(prev), to = sceneEl(id);
  const instant = calm || opts.instant;
  const pt = opts.pt || { x: innerWidth / 2, y: innerHeight * 0.55 };
  from.classList.add('title-off');
  to.classList.remove('title-off');
  current = id;
  to.hidden = false; to.removeAttribute('aria-hidden');
  /* R3: the studio always rests at the wide frame. The tight start it used to open on is gone with the
     intro pull-back, so coming home from a scene settles in one move instead of stopping zoomed in. */
  if (id === 'home') { homeTarget = homeP = 1; homePushT = 0; }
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
    CAM[prev].ox = pt.x; CAM[prev].oy = pt.y;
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
  if (opts.focus || from.contains(document.activeElement)) to.focus({ preventScroll: true });

  $('#where').textContent = nameOf(id); pageTitle(id); syncCompassName();
  $$('.cp-nav a').forEach(a => a.setAttribute('aria-current', String(a.dataset.to === id)));
  $$('[data-rail]').forEach(a => a.setAttribute('aria-current', String(a.dataset.rail === id)));
  syncMainNav();
  if (!opts.noHash) setHash(id);
  live(nameOf(id)); panCue(id);
  if (!Hint.hover) Hint.scene();
  if (id === 'about' && !calm) setTimeout(() => swingAll(0.5), 700);

}

function setHash(id) { const h = hashOf(id); if (location.hash !== '#' + h) history.replaceState(null, '', '#' + h); }
function step(dir) {
  if (busy) return;
  if (current === 'home') {
    /* R3: coming down from the header is one move now: the studio pushes in while the work list rises */
    if (dir > 0) { homeScrolled = true; homePushT = 1; homeKey = ''; homeUI(); Tick.add(camJob); openProjects(); return; }
    if (dir < 0) { homePushT = 0; Tick.add(camJob); }
    return;
  }
  if (current === 'works' && dir > 0) return dive();
  if (current === 'journey' && dir < 0) return openProjects({ fromEnd: true });
  const i = SCENES.indexOf(current) + dir;
  if (i >= 0 && i < SCENES.length) go(SCENES[i]);
}

/* wheel, keys, swipe */
let wheelAcc = 0, wheelLock = 0;
const projectsOpen = () => $('#projects').classList.contains('on');
const projectBottom = () => {
  const p = $('#projects');
  return p.scrollHeight - p.clientHeight - p.scrollTop <= 3;
};
const nextJourney = () => go('journey', { focus: true });
let projectWheelAt = 0, projectWheelReady = false, projectWheelDelta = 0;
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
  if (projectsOpen() && !modalOpen()) {
    const at = performance.now();
    if (at - projectWheelAt > 300) { projectWheelReady = projectBottom(); projectWheelDelta = 0; }
    projectWheelAt = at;
    if (!projectBottom() || e.deltaY < 0) projectWheelReady = false;
    if (projectWheelReady && Math.abs(e.deltaX) < e.deltaY) {
      projectWheelDelta += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (projectWheelDelta >= 80) { projectWheelReady = false; wheelLock = Date.now() + 900; nextJourney(); }
    }
    return;
  }
  if (overlayOpen()) return;
  if (scrollableInside(e.target, e.deltaY)) return;
  if (current === 'home') {
    /* R3: the scroll drives the studio camera again, as it did before the framed mode was removed. Down
       pushes the painting in and the work list comes up with it; up pulls the room back. */
    const d = Math.max(-1, Math.min(1, e.deltaY / 200));
    if (d > 0) {
      homeScrolled = true;
      homePushT = Math.min(1, homePushT + d);
      homeKey = ''; homeUI(); Tick.add(camJob);
      if (homePushT >= 1 && Date.now() > wheelLock) { wheelLock = Date.now() + 1100; openProjects(); }
    } else if (d < 0 && homePushT > 0) {
      homePushT = Math.max(0, homePushT + d);
      Tick.add(camJob);
    }
    wheelAcc = 0;
    return;
  }
  wheelAcc += e.deltaY;
  if (Math.abs(wheelAcc) > 90 && Date.now() > wheelLock) { wheelLock = Date.now() + 1100; step(Math.sign(wheelAcc)); wheelAcc = 0; }
  clearTimeout(scrollableInside.t); scrollableInside.t = setTimeout(() => (wheelAcc = 0), 200);
}, { passive: true });
let swipe = null;
addEventListener('touchstart', e => {
  swipe = e.touches.length === 1 && !e.target.closest('.contact') ? {
    x: e.touches[0].clientX, y: e.touches[0].clientY,
    projectEnd: projectsOpen() && projectBottom() && !modalOpen(),
    scrollTop: e.target.closest('#s-about')?.scrollTop
  } : null;
}, { passive: true });
addEventListener('touchcancel', () => { swipe = null; }, { passive: true });
addEventListener('touchend', e => {
  const start = swipe; swipe = null;
  if (!start || e.touches.length) return;
  const touch = e.changedTouches[0], dy = start.y - touch.clientY;
  if (Math.abs(dy) < 50 || Math.abs(touch.clientX - start.x) > Math.abs(dy)) return;
  if (projectsOpen() && !modalOpen()) { if (start.projectEnd && dy > 0 && projectBottom()) nextJourney(); return; }
  if (overlayOpen() || scrollableInside(e.target, dy)) return;
  if (start.scrollTop != null && Math.abs((e.target.closest('#s-about')?.scrollTop ?? start.scrollTop) - start.scrollTop) > 3) return;
  step(Math.sign(dy));
}, { passive: true });
addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#tour').classList.contains('on')) return Tour.stop();
    if ($('#lb').classList.contains('on')) return closeLb();
    if ($('#file').classList.contains('on')) return closeFile();
    if ($('#compass').classList.contains('on')) return closeCompass();
    if ($('#arc').classList.contains('on')) return closeArc();
    if ($('#projects').classList.contains('on')) return closeProjects();
  }
  if (modalOpen() || e.target.closest?.('#s-contact .contact') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  if (projectsOpen()) {
    if (!e.repeat && projectBottom() && ['ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); nextJourney(); }
    return;
  }
  if (['ArrowDown','PageDown','ArrowUp','PageUp'].includes(e.key) && scrollableInside(e.target, ['ArrowDown','PageDown'].includes(e.key) ? 1 : -1)) return;
  if (['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && document.activeElement === document.body)) { e.preventDefault(); step(1); }
  if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
});
const modalOpen = () => ['#compass', '#file', '#lb', '#tour', '#arc'].some(s => $(s).classList.contains('on'));
const overlayOpen = () => projectsOpen() || modalOpen();
/* R2-3: changing scene closes whatever was open over the old one. The tour drives its own scene changes,
   so it is left alone while it is the one moving. */
function closeWindows() {
  if ($('#arc').classList.contains('on')) closeArc();
  if ($('#file').classList.contains('on')) closeFile();
  if ($('#lb').classList.contains('on')) closeLb();
  if ($('#compass').classList.contains('on')) closeCompass();
  if ($('#tour').classList.contains('on') && !Tour.driving) Tour.stop();
}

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
function openProjects({ fromEnd = false } = {}) {
  const p = $('#projects');
  if (p.classList.contains('on')) return;
  closeWindows();
  projectTrigger = document.activeElement;
  $('#world').inert = true; $('#rail').inert = true;
  p.inert = false; p.hidden = false;
  if (!$('#stack').children.length) buildProjects();
  p.classList.add('on');
  fitCards();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCards);   // the webfonts change the height a little
  document.body.classList.add('pj-open');
  p.scrollTop = fromEnd ? p.scrollHeight : 0;
  projectWheelAt = 0; projectWheelReady = false;
  setHash('work');
  $('#where').textContent = nameOf('work'); pageTitle('work'); syncCompassName(); syncMainNav();
  requestAnimationFrame(() => (fromEnd ? $('.projects-next .next-cue') : $('.pj-h', p)).focus({ preventScroll: true }));
  setTimeout(() => { if (p.classList.contains('on')) $('#world').classList.add('asleep'); }, 700);   // nothing behind an opaque page needs to draw
  Tick.add(stackJob);
  Hint.scene();
}
function closeProjects(silent) {
  if ($('#arc').classList.contains('on')) closeArc();
  const p = $('#projects');
  p.classList.remove('on'); p.inert = true; document.body.classList.remove('pj-open');
  $('#world').inert = false; $('#rail').inert = false;
  homePushT = 0; Tick.add(camJob);        // the studio settles back as the list goes
  wakeWorld();
  sceneEl(current).classList.remove('title-off');
  setTimeout(() => { if (!p.classList.contains('on')) p.hidden = true; }, 650);
  Hint.scene();
  syncMainNav();
  if (!silent) { setHash(current); $('#where').textContent = nameOf(current); pageTitle(current); syncCompassName(); const target = projectTrigger; (target?.getClientRects().length && target !== document.body ? target : current === 'home' ? $('.quick-work') : $('.compass-btn')).focus(); }
}

/* ---------- the archive: off the work scroll, opened only from the All projects control ---------- */
const arcOpen = () => $('#arc').classList.contains('on');
let arcFromWork = false;
function openArc() {
  const a = $('#arc');
  if (a.classList.contains('on')) return;
  if (!$('#stack').children.length) buildProjects();
  if ($('#compass').classList.contains('on')) closeCompass();
  arcFromWork = $('#projects').classList.contains('on');
  a.hidden = false;
  if (arcFromWork) { $('#projects').inert = true; $('#all-btn').setAttribute('aria-expanded', 'true'); }
  requestAnimationFrame(() => a.classList.add('on'));
  $('#arc-panel').scrollTop = 0;
  setTimeout(() => { if (a.classList.contains('on')) $('#arch-h').focus({ preventScroll: true }); }, 80);
}
function closeArc() {
  const a = $('#arc');
  if (!a.classList.contains('on')) return;
  a.classList.remove('on');
  $('#all-btn').setAttribute('aria-expanded', 'false');
  if (arcFromWork) $('#projects').inert = false;
  setTimeout(() => { if (!a.classList.contains('on')) a.hidden = true; }, 420);
  const back = arcFromWork ? $('#all-btn') : $('#compass-btn');
  back?.focus?.();
}

/* ---------- projects: folder cards that stack while you scroll ---------- */
/* R2-9: every line of a project story comes from the project's own data and is left out when the data is
   empty. The columns are the ones in data/projects-todo.csv, so filling that file fills these lines.
   Nothing here is ever filled in by the site itself. */
/* the extra lines inside the open project file: the size and the duration, and the design decisions.
   Status, year, type and place are on the fact line, and the challenge, scope and outcome are in caseBlock,
   so none of them is printed twice. */
function story(p) {
  const duration = typeof p.duration === 'object' && p.duration ? p.duration[EN ? 'en' : 'ar'] : p.duration;
  const months = p.duration_months ? `${p.duration_months} ${t('شهر','months')}` : null;
  const facts = [[t('المساحة','Area'),p.area_m2 ? `${p.area_m2} ${t('م²','m²')}` : null], [t('المدة','Duration'),months || duration]].filter(([,value]) => value);
  const one = p[EN ? 'decision_en' : 'decision_ar'];
  const decisions = [one, ...(Array.isArray(p.decisions) ? p.decisions : []).map(d => typeof d === 'string' ? d : d?.[EN ? 'en' : 'ar'])].filter(Boolean).slice(0,3);
  if (!(facts.length || decisions.length)) return '';
  return `<section class="case-story">${facts.length ? `<dl class="case-facts">${facts.map(([label,value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>` : ''}${decisions.length ? `<h4>${t('قرارات التصميم','Design decisions')}</h4><ul>${decisions.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}</section>`;
}
function mediaPanels(p, renders) {
  const title = p[EN ? 'title_en' : 'title_ar'];
  const photos = (Array.isArray(p.site_media) ? p.site_media : []).map(m => typeof m === 'string' ? {src:m} : m).filter(m => m && /^(a|scenes)\/[\w./%-]+$/i.test(m.src || '') && !m.src.includes('..'));
  if (!photos.length) return renders;
  return `<div class="case-media"><div class="case-controls" role="group" aria-label="${t('صور المشروع','Project media')}"><button type="button" data-media="render" aria-pressed="true">${t('الرندر','Renders')}</button><button type="button" data-media="site" aria-pressed="false">${t('الموقع واللوحات','Site and drawings')}</button></div><div data-panel="render">${renders}</div><div class="case-site" data-panel="site" hidden>${photos.map(m => {
    const caption = m[EN ? 'caption_en' : 'caption_ar'] || t('صورة موقع أو لوحة: ','Site photo or drawing: ') + title;
    return `<button type="button" data-lb="${esc(m.src)}" data-cap="${esc(caption)}"><img src="${esc(m.src)}" alt="${(m[EN ? 'caption_en' : 'caption_ar']) ? '' : esc(caption)}" width="800" height="600" decoding="async" loading="lazy">${(m[EN ? 'caption_en' : 'caption_ar']) ? `<span class="gal-cap">${esc(m[EN ? 'caption_en' : 'caption_ar'])}</span>` : ''}</button>`;
  }).join('')}</div></div>`;
}
const HERO_COVERS = {"retail-mivida":"a/retail-mivida/featured-thumb.svg","facade":"a/facade/featured-thumb.svg","store":"a/store/featured-thumb.svg"};
function buildHeroCards() {
  const feat = projects.filter(p => p.featured);
  $('#hero-features').innerHTML = feat.slice(0, 3).map(p => {
    const title = EN ? p.title_en : p.title_ar;
    const src = HERO_COVERS[p.id] || p.media.renders?.[0];
    return `<button type="button" class="hero-feature" data-open="${esc(p.id)}" aria-label="${esc(t('افتح مشروع ', 'Open project ') + title)}">${src ? `<img src="${esc(src)}" alt="" width="120" height="90" decoding="async" loading="lazy">` : ''}<span>${esc(title)}</span></button>`;
  }).join('');
 }
/* the card's one fact line: status · year · type · place. A part the data has not got is left out,
   never shown as an empty slot. */
function caseLine(p) {
  const st = statusLabel(p);
  const bits = [st, p.year, label(SECTOR[p.sector]), p.place && (EN ? p.place_en || p.place : p.place)].filter(Boolean);
  if (!bits.length) return '';
  return `<p class="case-line">${bits.map((b, i) => (i === 0 && st ? `<b>${esc(b)}</b>` : esc(b))).join('<i aria-hidden="true">·</i>')}</p>`;
}
function caseRole(p) {
  const role = p[EN ? 'role_en' : 'role_ar'];
  return role ? `<p class="case-role"><span>${esc(t('الدور', 'Role'))}</span> ${esc(role)}</p>` : '';
}
/* the scope block that replaced the all-caps paragraph: the challenge, the scope of work, the outcome.
   Each line is left out when the project has no data for it. */
function caseBlock(p) {
  const problem = p[EN ? 'problem_en' : 'problem_ar'];
  const scope = p[EN ? 'scope_en' : 'scope_ar'] || p[EN ? 'idea_en' : 'idea_ar'];
  const outcome = p[EN ? 'outcome_en' : 'outcome_ar'];
  if (!(problem || scope || outcome)) return '';
  return `<section class="case-story">${problem ? `<h4>${esc(t('التحدي', 'Challenge'))}</h4><p>${esc(problem)}</p>` : ''}${scope ? `<h4>${esc(t('نطاق العمل', 'My scope'))}</h4><p>${esc(scope)}</p>` : ''}${outcome ? `<h4>${esc(t('النتيجة', 'Outcome'))}</h4><p>${esc(outcome)}</p>` : ''}</section>`;
}
/* the archive filters: three groups, and more than one choice can be on at a time.
   Choices inside a group are OR-ed, the groups are AND-ed, so two groups narrow the list. */
const MAPS = { discipline: DISC, sector: SECTOR, status: STATUS };
const FILTER_GROUPS = [
  { key: 'discipline', label: ['التخصص', 'Discipline'], opts: ['architecture', 'interior', 'fitout'] },
  { key: 'sector', label: ['نوع المشروع', 'Project type'], opts: ['residential', 'commercial', 'industrial'] },
  { key: 'status', label: ['الحالة', 'Status'], opts: ['built', 'proposed', 'in_progress', 'design_supervision'] }
];
const activeFilters = { discipline: new Set(), sector: new Set(), status: new Set() };
function filterValues(p) {
  const fallback = p.category === 'architectural' ? ['architecture'] : p.category === 'industrial' ? ['fitout'] : ['interior'];
  return {
    discipline: p.disciplines && p.disciplines.length ? p.disciplines : fallback,
    sector: p.sector ? [p.sector] : [],
    status: p.status_key ? [p.status_key] : []
  };
}
function buildFilters() {
  /* a language switch rebuilds this row, so the choices already on stay on */
  $('#filters').innerHTML = FILTER_GROUPS.map(g => `<div class="fgroup" role="group" aria-label="${esc(label(g.label))}"><span class="flabel" aria-hidden="true">${esc(label(g.label))}</span>${g.opts.map(o => `<button type="button" data-g="${g.key}" data-v="${o}" aria-pressed="${activeFilters[g.key].has(o)}">${esc(label(MAPS[g.key][o]))}</button>`).join('')}</div>`).join('') +
    `<button type="button" class="fclear" data-fclear${FILTER_GROUPS.some(g => activeFilters[g.key].size) ? '' : ' hidden'}>${esc(t('مسح المرشحات', 'Clear filters'))}</button>`;
}
function applyFilters(announce = true) {
  $$('#grid .gcard').forEach(c => {
    const p = projects.find(x => x.id === c.dataset.open); if (!p) return;
    const v = filterValues(p);
    const show = FILTER_GROUPS.every(g => !activeFilters[g.key].size || v[g.key].some(x => activeFilters[g.key].has(x)));
    c.classList.toggle('out', !show);
  });
  const any = FILTER_GROUPS.some(g => activeFilters[g.key].size);
  const clear = $('[data-fclear]'); if (clear) clear.hidden = !any;
  if (!announce) return;
  const shown = $$('#grid .gcard:not(.out)').length;
  live(t(`${shown} مشروع ظاهر`, `${shown} projects shown`));
}
function buildProjects() {
  const st = $('#stack'), feat = projects.filter(p => p.featured);
  st.innerHTML = feat.map((p, i) => {
    const title = EN ? p.title_en : p.title_ar, sum = EN ? p.summary_en : p.summary_ar;
    /* the right-hand column carries the client and the tools; status, year, type and place sit in the
       single line under the title, so nothing is printed twice */
    const meta = [
      [t('العميل', 'CLIENT'), p.client],
      [t('الأدوات', 'TOOLS'), (p.tools || []).join(' · ')]
    ].filter(x => x && x[1]);
    const r = p.media.renders || [];
    const shot = (src, k, cls = '') => `<div class="shot ${cls}" data-open="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(t('افتح ملف ', 'Open the file for ') + title)}"><img ${sizeAttrs(src)} src="${esc(src)}" alt="${esc(t('رندر من مشروع ', 'Render from ') + title)}${k ? ' ' + (k + 1) : ''}" loading="lazy" decoding="async"></div>`;
    return `<article class="card" style="--c:${COLORS[i % COLORS.length]};top:calc(var(--top) + 96px + ${i * 16}px)" data-i="${i}">
      <div class="tabs"><span class="tab">${esc(p.number)} · ${esc(title)}</span></div>
      <div class="sheetc">
        <header class="chead"><div><h3>${esc(title)}</h3>${sum ? `<p class="sub">${esc(sum)}</p>` : ''}${caseLine(p)}${caseRole(p)}</div>
          <dl class="meta">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></header>
        ${mediaPanels(p, `<div class="cgrid${r[1] ? ' three' : ''}">
          <div class="lead">${caseBlock(p)}
            <button class="more" type="button" data-open="${esc(p.id)}">${t('افتح الملف', 'Open the file')} <span aria-hidden="true">↗</span></button></div>
          ${r[0] ? shot(r[0], 0) : ''}${r[1] ? shot(r[1], 1, 'side') : ''}
        </div>`)}
        <span class="dim" aria-hidden="true"></span>
      </div>
    </article>`;
  }).join('');
  buildFilters();
  const cover = p => ['renders','after','drawings','before'].flatMap(k => p.media[k] || [])[0];
  $('#grid').innerHTML = projects.map(p => `<button type="button" class="gcard" data-open="${esc(p.id)}" data-c="${esc(p.category)}">${cover(p) ? `<img src="${esc(cover(p))}" alt="" width="320" height="240" loading="lazy" decoding="async">` : `<span class="gcard-noimg" aria-hidden="true"><i>${esc(p.code || '')}</i></span>`}<b>${esc(EN ? p.title_en : p.title_ar)}</b><small>${esc(p.number)}${statusLabel(p) ? ' · ' + esc(statusLabel(p)) : ''}</small></button>`).join('');
  applyFilters(false);     // the choices already on keep working after a rebuild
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
/* a card taller than the window cannot be pinned without its end staying off screen,
   so it is left in the flow: it scrolls through in full and the next file comes after it.
   Cards that do fit keep the folder stack. Called when the work opens and on resize. */
function fitCards() {
  const pj = $('#projects'); if (!pj) return;
  const cards = $$('.card', pj); if (!cards.length) return;
  if (innerWidth <= 760) { cards.forEach(c => c.classList.remove('flow')); return; }   // on a phone the cards already sit in the flow
  const vh = innerHeight;
  const base = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top')) || 72;
  cards.forEach((c, i) => {
    const stickyTop = base + 96 + i * 16;                     // the same offset the card is built with
    c.classList.toggle('flow', c.offsetHeight > vh - stickyTop - 16);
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
let fileId = null;   // the project file on screen, so a language flip can redraw it in place, not only when reopened
/* the window's own history entry is dropped without moving, so closing by hand never rewinds the scene */
function dropWindowHistory() { try { if (history.state && history.state.hlFile) history.replaceState(null, '', location.href); } catch (e) {} }
function openFile(id, again) {
  destroyPano();
  const p = projects.find(x => x.id === id); if (!p) return;
  fileId = id;
  /* again: the language flipped under an open file, so redraw it here in the new language and keep
     the media tab, the compare slider and the scroll position the reader already had. */
  const keepTab = again ? $('#file [data-media][aria-pressed="true"]')?.dataset.media : null;
  const keepTop = again ? ($('#file .file-in')?.scrollTop || 0) : 0;
  const keepCmp = again ? $('#file .cmp-r')?.value : null;
  if (!again) lastFocus = document.activeElement;
  const title = EN ? p.title_en : p.title_ar, cat = CAT[p.category] || ['', ''];
  $('#file-body').innerHTML = `<p class="cp-label">${esc(p.number)} · ${esc(EN ? cat[1] : cat[0])}</p>
    <h3 id="file-t">${esc(title)}</h3>
    ${caseLine(p)}${caseRole(p)}
    ${caseBlock(p)}
    ${story(p)}
    ${p.pano && p.pano.length ? panoHTML(p) : ''}
    ${p.sketch ? `<div class="cmp" dir="ltr">
      <div class="cmp-imgs"><img loading="lazy" decoding="async" ${sizeAttrs(p.sketch)} class="cmp-a" src="${esc(p.sketch)}" alt="${esc(t('رسمة قلم للمشروع: ', 'Pencil drawing of ') + title)}"><img loading="lazy" decoding="async" ${sizeAttrs(p.media.renders[0])} class="cmp-b" src="${esc(p.media.renders[0])}" alt="${esc(t('رندر المشروع: ', 'Render of ') + title)}"><span class="cmp-handle" aria-hidden="true"><i></i></span></div>
      <input class="cmp-r" type="range" min="0" max="100" value="52" step="0.5" aria-label="${esc(t('اسحب: من الرسمة للرندر', 'Drag: drawing or render'))}">
      <p class="cmp-cap"><span>${esc(t('قلم', 'Pencil'))}</span><span>${esc(t('رندر', 'Render'))}</span></p>
      <p class="cmp-hint">${esc(t('اسحب الخط: المشروع من الرسمة للرندر.', 'Drag the line: the project from drawing to render.'))}</p>
    </div>` : ''}
    ${mediaPanels(p, `<div class="file-gal${p.wide ? ' has-plates' : ''}">${p.media.renders.map((src, i) => { const caps = (EN ? p.captions_en : p.captions_ar) || []; const plate = (p.wide || []).indexOf(i) > -1; return `<button type="button"${plate ? ' class="wide"' : ''} data-lb="${esc(src)}" data-cap="${esc(caps[i] || title)}"><img loading="lazy" decoding="async" ${sizeAttrs(src)} src="${esc(src)}" alt="${caps[i] ? '' : esc((EN ? p.caption_en : p.caption_ar) || (t('رندر ', 'Render ') + (i + 1) + ': ' + title))}">${caps[i] ? `<span class="gal-cap">${esc(caps[i])}</span>` : ''}</button>`; }).join('')}</div>`)}
    ${(p.caption_ar || p.caption_en) ? `<p class="viz-cap" style="opacity:.72;font-size:.85em;margin:.5em 0 0">${esc(EN ? p.caption_en : p.caption_ar)}</p>` : ''}
    ${[p.client && `${t('العميل','Client')}: ${p.client}`, (p.tools || []).join(' · ')].some(Boolean) ? `<p class="plain">${[p.client && `${t('العميل','Client')}: ${p.client}`, (p.tools || []).join(' · ')].filter(Boolean).map(esc).join(' · ')}</p>` : ''}`;
  if (p.pano && p.pano.length) requestAnimationFrame(() => initPano(p.pano));
  const cmpR = $('#file .cmp-r');
  if (cmpR) {
    const box = $('#file .cmp-imgs');
    const set = () => box.style.setProperty('--p', cmpR.value + '%');
    cmpR.addEventListener('input', set); set();
  }
  if (keepTab && keepTab !== 'render') {
    const b = $('#file [data-media="' + keepTab + '"]');
    if (b) {
      const group = b.closest('.case-media');
      $$('[data-media]', group).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $$('[data-panel]', group).forEach(x => { x.hidden = x.dataset.panel !== keepTab; });
    }
  }
  if (keepCmp) { const r = $('#file .cmp-r'); if (r) { r.value = keepCmp; r.dispatchEvent(new Event('input')); } }
  if (keepTop) requestAnimationFrame(() => { const s = $('#file .file-in'); if (s) s.scrollTop = keepTop; });
  const f = $('#file'); f.hidden = false; document.body.classList.add('file-open'); requestAnimationFrame(() => f.classList.add('on'));
  if (again) return;   // a redraw of the same window: no second history entry, no refocus, no blip
  try { history.pushState({ hlFile: id }, '', location.href); } catch (e) {}   // R2-3: Back closes this window
  setTimeout(() => $('.f-x').focus(), 60);
  Sound.blip(520);
}
function closeFile() { fileId = null; destroyPano(); const f = $('#file'); f.classList.remove('on'); document.body.classList.remove('file-open'); dropWindowHistory(); wakeWorld(); setTimeout(() => (f.hidden = true), 420); lastFocus?.focus?.(); }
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
  const l = $('#lb'); l.hidden = false; document.body.classList.add('lb-open'); requestAnimationFrame(() => l.classList.add('on'));
  setTimeout(() => $('[data-closelb]').focus(), 60);
}
function closeLb() { const l = $('#lb'); const v = $('#lb-vid'); if (v) v.innerHTML = ''; l.classList.remove('on'); document.body.classList.remove('lb-open'); dropWindowHistory(); wakeWorld(); setTimeout(() => (l.hidden = true), 420); lbFocus?.focus?.(); }

/* ---------- compass menu ---------- */
function syncCompassName() {
  const id = document.body.classList.contains('pj-open') ? 'work' : current;
  $('#compass-btn').setAttribute('aria-label', t('افتح البوصلة. إنت دلوقتي في: ', 'Open the menu. You are on: ') + nameOf(id));
}
function buildNav() {
  const items = SCENES;   // R2-4: one entry for the work; #work stays an alias
  const rows = items.map(id => ({ id }));
  rows.splice(items.indexOf('works') + 1, 0, { arc: true });   // the archive lives here now, not in the work scroll
  $('#cp-nav').innerHTML = rows.map((r, i) => r.arc
    ? `<li class="cp-arc"><a href="#archive" data-arc style="--i:${i}"><small aria-hidden="true">↗</small>${esc(t('أرشيف المشاريع', 'Project archive'))}<span class="cp-count">${projects.length}</span></a></li>`
    : `<li><a href="#${hashOf(r.id)}" data-to="${r.id}" style="--i:${i}" aria-current="${r.id === current}"><small>0${items.indexOf(r.id) + 1}</small>${esc(nameOf(r.id))}</a></li>`).join('');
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
  const pts = STOPS.map(st => toPx(g, st.x, st.y));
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
/* the visible menu in the header: one labelled link per part of the site, so nobody has to find the compass */
function buildMainNav() {
  const ids = SCENES.filter(id => id !== 'home').map(id => (id === 'works' ? 'work' : id));
  $('#main-nav').innerHTML = ids.map(id => `<a href="#${hashOf(id === 'work' ? 'works' : id)}" data-mnav="${id}">${esc(nameOf(id))}</a>`).join('');
  syncMainNav();
}
function syncMainNav() {
  const id = document.body.classList.contains('pj-open') || current === 'works' ? 'work' : current;
  $$('[data-mnav]').forEach(a => a.setAttribute('aria-current', String(a.dataset.mnav === id)));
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
  projects: ['انزل وكل مشروع بيفتح كامل ورا التاني، ودوس على أي صورة تفتح الملف', 'Scroll and every project opens in full, then the next file; click any image to open it'],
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
  ['#filters button', () => t('رشّح المشاريع: التخصص والنوع والحالة، وأكتر من مرشح مع بعض', 'Filter the projects by discipline, type and status, more than one at a time')],
  ['.me-pola', () => t('ده أنا، حسن', "That's me, Hassan")],
  ['.brand', () => t('ارجع لأول الموقع', 'Back to the start')],
  ['[data-next]', el => el.getAttribute('aria-label')]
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

/* ---------- touch/mouse drag for the phone contact sheet ---------- */
function initContactSheet() {
  const sheet = $('#s-contact .contact'), handle = $('.contact-handle', sheet), details = $('#contact-details');
  const isCollapsed = () => sheet.dataset.collapsed === 'true';
  const setCollapsed = (collapsed, focus = false) => {
    if (focus && collapsed && details.contains(document.activeElement)) handle.focus();
    sheet.dataset.collapsed = String(collapsed);
    handle.setAttribute('aria-expanded', String(!collapsed));
    details.inert = phone() && collapsed;
  };
  const breakpoint = matchMedia('(max-width:760px)');
  breakpoint.addEventListener('change', () => setCollapsed(isCollapsed()));
  setCollapsed(isCollapsed());
  let drag = null, suppressClick = false;
  handle.addEventListener('pointerdown', e => {
    if (!phone() || !e.isPrimary || e.button !== 0) return;
    suppressClick = false;
    const travel = Math.max(0, sheet.offsetHeight - handle.offsetHeight - sheet.clientTop);
    const y = sheet.getBoundingClientRect().top - sheet.parentElement.getBoundingClientRect().bottom + sheet.offsetHeight;
    drag = { id: e.pointerId, y: e.clientY, initial: Math.min(travel, Math.max(0, y)), travel, moved: false };
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dy) < 7) return;
    drag.moved = true;
    sheet.classList.add('is-dragging');
    sheet.style.setProperty('--sheet-offset', `${Math.min(drag.travel, Math.max(0, drag.initial + dy))}px`);
  });
  const end = (e, cancel = false) => {
    if (drag?.id !== e.pointerId) return;
    const d = drag; drag = null;
    if (d.moved) {
      suppressClick = true;
      const dy = e.clientY - d.y;
      const threshold = Math.max(32, Math.min(72, d.travel * .2));
      if (!cancel && Math.abs(dy) >= threshold) setCollapsed(dy > 0, true);
    }
    sheet.classList.remove('is-dragging');
    if (d.moved && !calm) void sheet.offsetHeight; // snap from the real drag position
    sheet.style.removeProperty('--sheet-offset');
  };
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', e => end(e, true));
  handle.addEventListener('lostpointercapture', e => end(e, true));
  handle.addEventListener('click', e => {
    if (suppressClick && e.detail) { suppressClick = false; return; }
    setCollapsed(!isCollapsed(), true);
  });
  handle.addEventListener('keydown', e => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault(); setCollapsed(e.key === 'ArrowDown');
  });
}

/* ---------- clicks everywhere ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('[data-closeprojects]')) return closeProjects();
  if (e.target.closest('[data-work]')) { e.preventDefault(); return openProjects(); }
  if (phone() && !overlayOpen() && e.target.closest('.scene.is-on .bg') && !$('#pan-cue').dataset.seen) {
    $('#pan-cue').dataset.seen = '1';
    Hint.show(t('اسحب يمين وشمال تشوف المشهد كله','Drag sideways to look around'), false);
    setTimeout(() => Hint.scene(), 4000);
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
  if (e.target.closest('[data-closearc]')) return closeArc();
  if (e.target.closest('[data-close]')) return closeCompass();
  const arcLink = e.target.closest('[data-arc]'); if (arcLink) { e.preventDefault(); return openArc(); }
  const nav = e.target.closest('.cp-nav a, .cp-cta'); if (nav) { e.preventDefault(); closeCompass(); const to = (nav.dataset.to || nav.getAttribute('href').slice(1)); setTimeout(() => go(to), calm ? 0 : 300); return; }
  const mn = e.target.closest('[data-mnav]'); if (mn) { e.preventDefault(); return go(mn.dataset.mnav, { pt: centre(mn) }); }
  const ra = e.target.closest('[data-rail]'); if (ra) { e.preventDefault(); return go(ra.dataset.rail, { pt: centre(ra) }); }
  const fb = e.target.closest('#filters button[data-g]');
  if (fb) { const set = activeFilters[fb.dataset.g], v = fb.dataset.v; if (set.has(v)) set.delete(v); else set.add(v); fb.setAttribute('aria-pressed', String(set.has(v))); applyFilters(); return; }
  if (e.target.closest('[data-fclear]')) { FILTER_GROUPS.forEach(g => activeFilters[g.key].clear()); $$('#filters button[data-g]').forEach(b => b.setAttribute('aria-pressed', 'false')); applyFilters(); return; }
  const next = e.target.closest('[data-next]');
  if (next && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    return go(sceneForHash(next.dataset.next), { focus: true });
  }
  if (e.target.closest('#all-btn')) return openArc();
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
    if (current !== 'works' || idleFor() >= 12000) return;
    const all = $$('img', box);
    all[k].classList.toggle('on', false); k = (k + 1) % all.length; all[k].classList.toggle('on', true);
  }, 2600);
}

/* ---------- start ---------- */
// Release the first painting without waiting for optional project content or fonts.
async function showFirstPainting(firstScene) {
  const loader = $('#loader');
  if (!loader) { document.fonts.ready.then(() => document.body.classList.add('fonts-ready')); return; }
  await Promise.race([ensureScene(firstScene), new Promise(resolve => setTimeout(resolve, 160))]);
  loader.classList.add('done');
  if (!calm) await new Promise(resolve => setTimeout(resolve, 80));
  loader.remove(); document.body.classList.remove('loading');
  document.fonts.ready.then(() => document.body.classList.add('fonts-ready'));
  setTimeout(firstVisitTip, 1400);
}
/* first visit only: one short line that says the glowing dots are tappable (and, on a phone, that the scene drags sideways) */
function firstVisitTip() {
  const box = $('#tip');
  try { if (!box || localStorage.getItem('hl-tip') === 'done' || current !== 'home' || overlayOpen()) return; } catch (e) { if (!box) return; }
  $('#tip-t').textContent = phone()
    ? t('اختار من الأزرار اللي فوق تتنقل في المرسم، أو اسحب لتحت تشوف الشغل', 'Pick a button at the top to explore the studio, or scroll down for the work')
    : t('دوس على النقط المنوّرة في الرسمة تكتشف المرسم', 'Click the glowing dots in the painting to explore the studio');
  box.hidden = false; requestAnimationFrame(() => box.classList.add('on'));
  const off = () => {
    box.classList.remove('on'); setTimeout(() => (box.hidden = true), 500);
    try { localStorage.setItem('hl-tip', 'done'); } catch (e) {}
    for (const ev of ['pointerdown', 'keydown', 'wheel']) removeEventListener(ev, off);
  };
  setTimeout(() => { for (const ev of ['pointerdown', 'keydown', 'wheel']) addEventListener(ev, off, { passive: true }); }, 600);
  setTimeout(off, 12000);
}
/* phones: the first time you enter a scene, say that it drags sideways (the painting is wider than the screen) */
const panCueSeen = new Set();
function panCue(id) {
  const c = $('#pan-cue'); if (!c || !phone() || id === 'home' || panCueSeen.has(id)) return;
  panCueSeen.add(id); c.classList.add('show');
  setTimeout(() => c.classList.remove('show'), 4500);
}
async function showImageFirst(scene) { if (scene === 'home') await Promise.race([ensureScene(scene),new Promise(resolve => setTimeout(resolve,600))]); }
async function start() {
  const firstHash = sceneForHash(location.hash.slice(1));
  const firstScene = firstHash === 'work' ? 'works' : SCENES.includes(firstHash) ? firstHash : 'home';
  showFirstPainting(firstScene);
  await showImageFirst(firstScene);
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
  initContactSheet();
  $('#open-board').addEventListener('click', dive);
  $('#sheet-glow').addEventListener('click', dive);
  $('#shake').addEventListener('click', () => { swingAll(1.4); Sound.jingle(); });
  $('.brand').addEventListener('click', e => {
    e.preventDefault();
    /* R3: his name always lands on the home page, from a scene, from the work list, from an open window,
       and in both languages. */
    if (overlayOpen()) closeWindows();
    if ($('#projects').classList.contains('on')) closeProjects();
    homeScrolled = false; homePushT = 0;
    if (current !== 'home') return go('home', { homeStart: true, pt: centre($('.brand-face')) });
    homeTarget = homeP = 1; homeKey = ''; homeUI(); Tick.add(camJob);
  });
  $('#projects').addEventListener('scroll', () => Tick.add(stackJob), { passive: true });
  addEventListener('resize', () => { $$('.card').forEach(c => delete c.dataset.st); fitCards(); Tick.add(stackJob); });
  addEventListener('hashchange', () => route());
addEventListener('popstate', () => {
  if ($('#file').classList.contains('on')) return closeFile();
  if ($('#lb').classList.contains('on')) return closeLb();
  if ($('#compass').classList.contains('on')) return closeCompass();
  if ($('#tour').classList.contains('on')) return Tour.stop();
  route();
});

  splitName(); splitGiant();
  buildSpots(); buildFlags(); buildRing(); buildNav(); buildHeroCards(); buildPrints(); buildRail(); buildMainNav();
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
  if (!first) closeWindows();
  if (h === 'work') {
    if (first) await go('works', { noHash:true, instant:true });
    return openProjects();
  }
  if (SCENES.includes(h) && (h !== current || $('#projects').classList.contains('on'))) return go(h, { noHash: true, instant: true });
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
            'Every card is a project: its best image, the idea and the client. Scroll and each project opens in full, then the next file comes.'],
        sel: '#stack .card', run: async () => { if (!$('#projects').classList.contains('on')) openProjects(); } },
      { k: ['٤ · الأرشيف', '4 · Archive'], t: ['كل المشاريع', 'Every project'],
        b: ['وزرار «كل المشاريع» اللي فوق بيفتح الأرشيف: كل المشاريع مرتبة بالرقم، وتقدر تفلترها بالنوع: معماري، داخلي، تجاري، صناعي.',
            'The All projects button up top opens the archive: every project in order, and you can filter by type: architecture, interior, commercial, industrial.'],
        sel: '#filters', run: async () => { $('#all-btn')?.click(); } },
      { k: ['٥ · الملف', '5 · The file'], t: ['ملف المشروع', 'A project file'],
        b: ['دوس على أي مشروع يفتح ملف كامل: الرندرات، لوحة الأثاث، اللوحات التنفيذية، وبيانات المشروع في الآخر.',
            'Open any project for its full file: the renders, the layout board, the execution plates, and the project details at the end.'],
        sel: '#grid .gcard', run: async () => { const g = $('#grid .gcard'), box = $('#arc-panel'); if (g && box) box.scrollTo({ top: box.scrollTop + g.getBoundingClientRect().top - box.getBoundingClientRect().top - 110, behavior: calm ? 'auto' : 'smooth' }); } },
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
    if (s.run) { this.driving = true; try { await s.run(); } finally { this.driving = false; } await nap(calm ? 80 : 980); }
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
