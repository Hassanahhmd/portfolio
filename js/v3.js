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
const SCENES = ['home', 'about', 'contact'];   // the work is a page of its own, between home and about
/* links from the older six-scene site still land somewhere useful */
const OLD_LINKS = { works: 'work', archive: 'work', journey: 'about', materials: 'about', beyond: 'about' };
const IMG_RATIO = 2560 / 1440;
// where each painting stays centred when the screen crops it (phones pan from here)
const FOCAL = { home: 0.78, about: 0.66, contact: 0.66 };
// R2-2: on a phone the painting is cropped hard, so each scene keeps the slice that holds its objects.
const FOCAL_P = { home: 0.78, about: 0.59, contact: 1.0 };
const FACE = { x: 74.5, y: 43 };        // Hassan's face in the home painting: the camera zooms around it
const TIGHT = { x: 0.66, y: 0.42 };     // where the face sits on screen at the tightest framing (desktop)
const TIGHT_P = { x: 0.60, y: 0.40 };   // same, on a phone
const TIGHT_S = 1.15;                    // the tightest zoom on a desktop
const TIGHT_S_P = 1.15;                  // the tightest zoom on a phone
const BULBS = [[56, 5.3], [61.6, 11], [65.2, 12], [69, 11], [75.3, 13.8], [85.5, 14.7], [96.8, 10.2], [69, 21.3], [70.4, 26.7], [71.4, 29.3], [72.4, 29.3], [73.9, 32.4], [74.9, 36], [77.4, 35.1], [81.8, 36.6], [86.5, 36.4], [91.3, 34]];
const CAT = { architectural: ['معماري', 'Architecture'], interior: ['داخلي', 'Interior'], retail: ['تجاري', 'Commercial'], industrial: ['صناعي', 'Industrial'] };
/* the project's fixed fields: one status, one project type, and the disciplines it sits in */
const STATUS = { built: ['منفّذ', 'Built'], proposed: ['تصميم مقترح', 'Proposed design'], in_progress: ['قيد التنفيذ', 'In progress'], design_supervision: ['تصميم وإشراف تنفيذ', 'Design & site supervision'] };
const SECTOR = { residential: ['سكني', 'Residential'], commercial: ['تجاري', 'Commercial'], industrial: ['صناعي', 'Industrial'] };
const label = pair => (pair ? t(pair[0], pair[1]) : '');
const statusLabel = p => label(STATUS[p.status_key]);

let projects = [], imageSizes = {};
/* the copies tools/small-pictures.py makes, by folder and width. The browser takes the smallest that fills the space. */
const COPIES = [['t', 320], ['s', 640], ['m', 1080]];
/* a phone picture fills the width, yet two pixels to the point look the same as three and weigh half: ask for less */
const PHONE_SHARE = '54vw';
function sizeAttrs(src, sizes) {
  const [w, h] = imageSizes[src] || [800, 600], box = `width="${w}" height="${h}"`;
  if (!sizes || !imageSizes[src] || !src.endsWith('.webp')) return box;
  const at = src.lastIndexOf('/') + 1;
  const offers = COPIES.filter(([dir, px]) => px <= w || (dir === 'm' && w > 640)).map(([dir, px]) => `${src.slice(0, at)}${dir}/${src.slice(at)} ${Math.min(px, w)}w`);
  if (w > 1080 || w < 640) offers.push(`${src} ${w}w`);
  return `${box} srcset="${esc(offers.join(', '))}" sizes="${sizes}"`;
}
let current = 'home';
let busy = false;

/* ---------- small helpers ---------- */
const live = msg => { const l = $('#live'); l.textContent = ''; setTimeout(() => (l.textContent = msg), 30); };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sceneEl = id => $('#s-' + id);
const nameOf = id => { const s = id === 'work' ? $('#projects') : sceneEl(id); return s ? (EN ? s.dataset.nameEn : s.dataset.name) : ''; };
const hashOf = id => sceneEl(id)?.dataset.hash || id;
const sceneForHash = hash => OLD_LINKS[hash] || SCENES.find(id => id === hash || hashOf(id) === hash) || hash;
function pageTitle(id) {
  document.title = id === 'home'
    ? t('حسن لاشين · معماري ومصمم داخلي', 'Hassan Lasheen · Architect and interior designer')
    : `${nameOf(id)} · ${t('حسن لاشين','Hassan Lasheen')}`;
}

/* ---------- text: split the giant titles into words that rise in ---------- */
function splitGiant() {
  $$('.giant span[data-en]').forEach(sp => {
    if (sp.querySelector('.w')) return;   // .w: already split, keep its motion
    const words = sp.textContent.trim().split(/\s+/);
    sp.innerHTML = words.map((w, i) => `<span class="w"><b style="--i:${i}">${esc(w)}</b></span>`).join(' ');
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
  buildNav(); buildHeroCards(); buildFilters(); buildGrid(); buildMainNav();
  if (fileId) openFile(fileId, true);   // an open project file redraws in the language just picked
  placeGuide();
}

/* ---------- the cartoon architect (guide/, a copy of the studio's public/guide) ----------
   He is one block that moves into the part being read, in a place of its own, so he never covers anything. */
let guide = null;
const GUIDE_AT = {
  file: () => $('#file-guide'),
  work: () => $('#pj-guide'),
  about: () => (phone() ? $('#s-about .about-card') : $('#s-about .services')),
  contact: () => $('#contact-details'),
};
function placeGuide() {
  if (!guide) return;
  const p = fileId && projects.find(x => x.id === fileId);
  const at = GUIDE_AT[p ? 'file' : projectsOpen() ? 'work' : current]?.();
  if (!at) { guide.remove(); return; }
  const facts = { lang: EN ? 'en' : 'ar', page: projectsOpen() ? 'projects' : current, status: p?.status_key, 'project-id': p?.id, project: p && t(p.title_ar, p.title_en) };
  for (const [name, value] of Object.entries(facts)) {
    if (!value) guide.removeAttribute(name);
    else if (guide.getAttribute(name) !== value) guide.setAttribute(name, value);
  }
  if (guide.parentNode !== at) at.append(guide);
}
/* he comes once the page is loaded and quiet, so the first view does not wait for him */
function inviteGuide() {
  guide = document.createElement('site-guide');
  guide.addEventListener('guide-open', e => { if (!e.detail) return; e.preventDefault(); openFile(e.detail); });
  const code = document.createElement('script');
  code.type = 'module'; code.src = 'guide/guide.js?v=1';
  code.onload = placeGuide;
  document.head.append(code);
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
  if (bg) bg.style.objectPosition = bg.style.backgroundPosition = `${g.fx * 100}% ${g.fy * 100}%`;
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
    if (!phone() || overlayOpen() || e.touches.length > 1 || e.target.closest('.paper,.page,button,a,input,.pano')) { reset(); return; }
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
    if (id === 'home') window.StudioLayers?.move(lx, ly);
  });
  return moving;
}

const centre = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
/* ---------- the string lights over the roof ---------- */
function buildBulbs() {
  $('#bulbs').innerHTML = BULBS.map(([x, y], i) => `<span class="bulb" data-x="${x}" data-y="${y}" style="animation-delay:${(i * 0.37) % 3.6}s"></span>`).join('');
}

/* ---------- home camera: wheel/touch pulls back from the pen to the whole studio ---------- */
let homeP = 1, homeTarget = 1;
/* R3: the studio pushes in as the work list rises over it. 0 is the resting frame, 1 is fully pushed,
   and the scroll is what moves it, so coming down from the header reads as one move. */
let homePush = 0, homePushT = 0;
function homeUI() {
  const hero = $('#s-home .hero');
  if (hero) hero.style.transform = `translate3d(0,${(-homeP * 20).toFixed(1)}px,0)`;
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
  id = OLD_LINKS[id] || id;
  if (id === 'work') return openProjects();
  if (!SCENES.includes(id)) id = 'home';
  if (busy) return;
  if (!opts.keepWindows) closeWindows();
  ensureScene(id);
  const leftWork = projectsOpen(), focusInWork = leftWork && $('#projects').contains(document.activeElement);
  if (leftWork) closeProjects(true);
  if (id === current) {
    layout(id); if (!opts.noHash) setHash(id);
    if (leftWork) { pageTitle(id); live(nameOf(id)); }
    placeGuide();
    if (opts.focus || focusInWork) sceneEl(id).focus({ preventScroll: true });
    return;
  }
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
  if (id !== 'home') camEl[id].style.transformOrigin = '';
  activeCams.add(id);
  homeUI();
  if (instant) {
    from.classList.remove('is-on'); from.hidden = true; to.classList.add('is-on');
    activeCams.delete(prev); CAM[id].s = CAM[id].to = 1.03; CAM[id].dur = 0;
    Tick.add(camJob); busy = false;
  } else {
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
      if (prev === 'home') layout(prev);
      busy = false;
    }, 600);
  }
  Dust.move();
  if (opts.focus || from.contains(document.activeElement)) to.focus({ preventScroll: true });

  pageTitle(id);
  syncMainNav();
  placeGuide();
  if (!opts.noHash) setHash(id);
  live(nameOf(id));
}

/* Back returns to the part you came from. An entry that already stands for this part (an old link, a first
   visit with no hash, a window closed on the way here) is rewritten, so Back never lands on a dead step. */
let spareEntry = false;
function setHash(id, state = null) {
  const h = hashOf(id), at = location.hash.slice(1), here = sceneForHash(at) || 'home';
  if (at === h && !spareEntry) return;
  const rewrite = spareEntry || here === id || ![...SCENES, 'work'].includes(here);
  spareEntry = false;
  history[rewrite ? 'replaceState' : 'pushState'](rewrite ? null : state, '', '#' + h);
}
function step(dir) {
  if (busy) return;
  if (current === 'home') {
    /* R3: coming down from the header is one move now: the studio pushes in while the work list rises */
    if (dir > 0) { homePushT = 1; Tick.add(camJob); openProjects(); return; }
    if (dir < 0) { homePushT = 0; Tick.add(camJob); }
    return;
  }
  if (current === 'about' && dir < 0) return openProjects({ fromEnd: true });
  const i = SCENES.indexOf(current) + dir;
  if (i >= 0 && i < SCENES.length) go(SCENES[i]);
}

/* wheel, keys, swipe */
let wheelAcc = 0, wheelLock = 0;
const projectsOpen = () => $('#projects').classList.contains('on');
/* The work page leads on at both ends: up past its first row to the home page, down past its last to About. */
const UP = -1, DOWN = 1;
const atWorkEdge = dir => {
  const p = $('#projects');
  return (dir === UP ? p.scrollTop : p.scrollHeight - p.clientHeight - p.scrollTop) <= 3;
};
function leaveWork(dir) {
  /* back to the home page it was opened from: the same step back as Escape, so the history does not pile up */
  if (dir === UP && current === 'home' && history.state?.workFrom === 'home') return closeProjects();
  go(dir === UP ? 'home' : 'about', { focus: true });
}
/* One long scroll never runs through two parts: after a change of part, the wheel has to rest first. */
const WHEEL_REST_MS = 300;
/* How far to push past an edge. A wheel notch can be as small as 33px (page zoom, one line per notch), so slow
   notches add up as long as they come within the memory. */
const PUSH_PX = 60, PUSH_MEMORY_MS = 1500;
/* A mouse wheel that keeps turning on the edge without a pause leaves too. It is told from the glide of a
   trackpad by its separate notches: a glide sends an event on every frame, and fades. */
const EDGE_HOLD_MS = 700, NOTCH_PX = 40, NOTCH_GAP_MS = 40;
let lastWheelAt = 0, wheelHeld = false, workPush = { dir: 0, ready: false, px: 0, at: 0 };
/* Since when the work page has been resting on each edge. The browser scrolls before it reports the wheel, so
   the position alone cannot tell "was already at the edge" from "this very notch got there". */
let workEdgeAt = { [UP]: 0, [DOWN]: 0 };
function noteWorkEdges(fresh = false) {
  const since = dir => (atWorkEdge(dir) ? (!fresh && workEdgeAt[dir]) || performance.now() : 0);
  workEdgeAt = { [UP]: since(UP), [DOWN]: since(DOWN) };
}
function pushWork(e, gap) {
  const dir = Math.sign(e.deltaY), px = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
  if (!dir || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
  const held = atWorkEdge(dir) && workEdgeAt[dir] ? e.timeStamp - workEdgeAt[dir] : 0;
  const same = dir === workPush.dir && e.timeStamp - workPush.at < PUSH_MEMORY_MS;
  const ready = held > 0 && ((same && workPush.ready) || (gap > WHEEL_REST_MS && held > WHEEL_REST_MS)
    || (held > EDGE_HOLD_MS && px >= NOTCH_PX && gap >= NOTCH_GAP_MS));
  workPush = { dir, ready, px: ready ? (same ? workPush.px : 0) + px : 0, at: e.timeStamp };
  if (workPush.px < PUSH_PX) return;
  workPush = { dir: 0, ready: false, px: 0, at: 0 };
  wheelLock = Date.now() + 900; wheelHeld = true;
  leaveWork(dir);
}
/* The browser scrolls a card before it reports the wheel, so a notch that has just brought the card to its edge
   looks like one that began there. The last scroll seen tells them apart. */
const CARD_REST_MS = 150;
const cardScroll = new WeakMap();
document.addEventListener('scroll', e => {
  if (e.target instanceof Element) cardScroll.set(e.target, { top: e.target.scrollTop, at: performance.now() });
}, { capture: true, passive: true });
function justScrolled(el) {
  const last = cardScroll.get(el);
  return !!last && (last.top !== el.scrollTop || performance.now() - last.at < CARD_REST_MS);
}
function scrollableInside(el, dy) {
  for (; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) {
      if (dy && justScrolled(el)) return true;
      if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      if (dy < 0 && el.scrollTop > 0) return true;
    }
  }
  return false;
}
addEventListener('wheel', e => {
  if (e.ctrlKey) return;   // a pinch, or a page zoom
  const gap = e.timeStamp - lastWheelAt;
  lastWheelAt = e.timeStamp;
  if (gap > WHEEL_REST_MS) wheelHeld = false;
  if (wheelHeld) return;
  if (projectsOpen() && !modalOpen()) return pushWork(e, gap);
  if (overlayOpen()) return;
  if (scrollableInside(e.target, e.deltaY)) return;
  if (current === 'home') {
    /* R3: the scroll drives the studio camera again, as it did before the framed mode was removed. Down
       pushes the painting in and the work list comes up with it; up pulls the room back. */
    const d = Math.max(-1, Math.min(1, e.deltaY / 200));
    if (d > 0) {
      homePushT = Math.min(1, homePushT + d);
      Tick.add(camJob);
      if (homePushT >= 1 && Date.now() > wheelLock) { wheelLock = Date.now() + 1100; wheelHeld = true; openProjects(); }
    } else if (d < 0 && homePushT > 0) {
      homePushT = Math.max(0, homePushT + d);
      Tick.add(camJob);
    }
    wheelAcc = 0;
    return;
  }
  wheelAcc += e.deltaY;
  if (Math.abs(wheelAcc) > 90 && Date.now() > wheelLock) { wheelLock = Date.now() + 1100; wheelHeld = true; step(Math.sign(wheelAcc)); wheelAcc = 0; }
  clearTimeout(scrollableInside.t); scrollableInside.t = setTimeout(() => (wheelAcc = 0), 200);
}, { passive: true });
let swipe = null;
addEventListener('touchstart', e => {
  swipe = e.touches.length === 1 && !e.target.closest('.contact') ? {
    x: e.touches[0].clientX, y: e.touches[0].clientY,
    workEdges: projectsOpen() && !modalOpen() ? [UP, DOWN].filter(atWorkEdge) : [],
    scrollTop: e.target.closest('#s-about')?.scrollTop
  } : null;
}, { passive: true });
addEventListener('touchcancel', () => { swipe = null; }, { passive: true });
addEventListener('touchend', e => {
  const start = swipe; swipe = null;
  if (!start || e.touches.length) return;
  const touch = e.changedTouches[0], dy = start.y - touch.clientY;
  if (Math.abs(dy) < 50 || Math.abs(touch.clientX - start.x) > Math.abs(dy)) return;
  if (projectsOpen() && !modalOpen()) { const dir = Math.sign(dy); if (start.workEdges.includes(dir) && atWorkEdge(dir)) leaveWork(dir); return; }
  if (overlayOpen() || scrollableInside(e.target, dy)) return;
  if (start.scrollTop != null && Math.abs((e.target.closest('#s-about')?.scrollTop ?? start.scrollTop) - start.scrollTop) > 3) return;
  step(Math.sign(dy));
}, { passive: true });
let keyHeld = false;   // the key that left the work page is still down: its repeats must not run on through the next part
addEventListener('keyup', () => { keyHeld = false; });
addEventListener('keydown', e => {
  if (e.repeat && keyHeld) return e.preventDefault();
  if (e.key === 'Escape') {
    if ($('#lb').classList.contains('on')) return closeLb();
    if ($('#file').classList.contains('on')) return closeFile();
    if ($('#compass').classList.contains('on')) return closeCompass();
    if ($('#projects').classList.contains('on')) return closeProjects();
  }
  if (modalOpen() || e.target.closest?.('#s-contact .contact') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  if (projectsOpen()) {
    const dir = { ArrowUp: UP, PageUp: UP, ArrowDown: DOWN, PageDown: DOWN }[e.key];
    if (dir && !e.repeat && atWorkEdge(dir)) { e.preventDefault(); keyHeld = true; leaveWork(dir); }
    return;
  }
  const keyDir = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (keyDir && scrollableInside(e.target, keyDir)) return;
  if (keyDir && e.key !== ' ' && !e.target.closest?.('.scene') && scrollableInside(sceneEl(current), keyDir)) {   // focus is still on the menu
    e.preventDefault(); sceneEl(current).scrollBy({ top: keyDir * (e.key.startsWith('Page') ? innerHeight * 0.8 : 80), behavior: calm ? 'auto' : 'smooth' });
    return;
  }
  if (['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && document.activeElement === document.body)) { e.preventDefault(); step(1); }
  if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
});
const modalOpen = () => ['#compass', '#file', '#lb'].some(s => $(s).classList.contains('on'));
const overlayOpen = () => projectsOpen() || modalOpen();
/* R2-3: changing scene closes whatever was open over the old one. */
function closeWindows() {
  if ($('#lb').classList.contains('on')) closeLb();
  if ($('#file').classList.contains('on')) { spareEntry = Boolean(history.state?.hlFile); closeFile(false); }
  if ($('#compass').classList.contains('on')) closeCompass();
}

/* ---------- the work page ---------- */
let projectTrigger = null;
function openProjects({ fromEnd = false } = {}) {
  const p = $('#projects');
  if (p.classList.contains('on')) return;
  closeWindows();
  projectTrigger = document.activeElement;
  $('#world').inert = true;
  p.inert = false; p.hidden = false;
  p.classList.add('on');
  document.body.classList.add('pj-open');
  p.scrollTop = fromEnd ? p.scrollHeight : 0;
  noteWorkEdges(true); stackFolders();
  setHash('work', { workFrom: current });
  pageTitle('work'); syncMainNav();
  placeGuide();
  requestAnimationFrame(() => (fromEnd ? $('.pj-wa') : $('.pj-h', p)).focus({ preventScroll: true }));
  setTimeout(() => { if (p.classList.contains('on')) $('#world').classList.add('asleep'); }, 700);   // nothing behind an opaque page needs to draw
}
function closeProjects(silent) {
  const p = $('#projects');
  p.classList.remove('on'); p.inert = true; document.body.classList.remove('pj-open');
  $('#world').inert = false;
  homePushT = 0; Tick.add(camJob);        // the studio settles back as the list goes
  wakeWorld();
  sceneEl(current).classList.remove('title-off');
  setTimeout(() => { if (!p.classList.contains('on')) p.hidden = true; }, 650);
  syncMainNav();
  if (!silent) placeGuide();
  if (!silent) { if (history.state?.workFrom === current) history.back(); else history.replaceState(null, '', '#' + hashOf(current)); pageTitle(current); const target = projectTrigger; (target?.getClientRects().length && target !== document.body ? target : $('.brand')).focus(); }
}

/* ---------- projects ---------- */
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
/* two pictures of one place under a draggable line: pencil and render, or before and after.
   The range input carries the keyboard and screen readers; pullLine carries the finger and the mouse. */
function compareHTML(a, b, names, hint, title) {
  const pic = (src, cls, name) => `<img loading="lazy" decoding="async" ${sizeAttrs(src, `(max-width:760px) ${PHONE_SHARE}, 440px`)} class="${cls}" src="${esc(src)}" alt="${esc(name + ': ' + title)}">`;
  return `<div class="cmp" dir="ltr">
      <div class="cmp-imgs">${pic(a, 'cmp-a', names[0])}${pic(b, 'cmp-b', names[1])}<span class="cmp-handle" aria-hidden="true"><i></i></span><input class="cmp-r" type="range" min="0" max="100" value="50" step="0.5" aria-label="${esc(t('اسحب للمقارنة: ', 'Drag to compare: ') + names.join(' / ') + ', ' + title)}"></div>
      <p class="cmp-cap"><span>${esc(names[0])}</span><span>${esc(names[1])}</span></p>
      <p class="cmp-hint" dir="auto">${esc(hint)}</p>
    </div>`;
}
/* the line follows the mouse from anywhere on the picture. A touch waits for a sideways move or a tap,
   so scrolling the page over a picture never moves the line. */
const PULL_START = 6;
function pullLine(box, range) {
  let press = null;
  const put = e => {
    const r = box.getBoundingClientRect();
    range.value = (e.clientX - r.left) / r.width * 100;
    range.dispatchEvent(new Event('input'));
  };
  const take = e => { press.on = true; box.setPointerCapture(e.pointerId); put(e); };
  box.addEventListener('pointerdown', e => { if (e.button) return; press = { x: e.clientX, on: false }; if (e.pointerType === 'mouse') take(e); });
  box.addEventListener('pointermove', e => { if (press && (press.on || Math.abs(e.clientX - press.x) > PULL_START)) take(e); });
  box.addEventListener('pointerup', e => { if (press) put(e); press = null; });
  box.addEventListener('pointercancel', () => { press = null; });
}
/* a project's pictures in the order the work happened: the render first, then before and after,
   the finished place, and the drawings. Captions and `wide` count through the lists as one. */
const PICTURE_GROUPS = [['renders', 'الرندر', 'Render'], ['after', 'بعد التشطيب', 'After the fit-out'], ['drawings', 'اللوحات', 'Drawings']];
function galleries(p, title) {
  const caps = (EN ? p.captions_en : p.captions_ar) || [];
  const groups = PICTURE_GROUPS.filter(([key]) => p.media[key]?.length);
  const pairs = p.pairs || [];
  const named = groups.length + pairs.length > 1;
  const heading = name => named ? `<h4 class="gal-h">${esc(name)}</h4>` : '';
  let n = 0;
  const blocks = groups.map(([key, ar, en]) => {
    const list = p.media[key];
    const tiles = list.map((src, k) => {
      const i = n + k, cap = caps[i];
      const alt = cap ? '' : esc((EN ? p.caption_en : p.caption_ar) || (t('رندر ', 'Render ') + (i + 1) + ': ' + title));
      return `<button type="button"${p.wide?.includes(i) ? ' class="wide"' : ''} data-lb="${esc(src)}" data-cap="${esc(cap || title)}"><img loading="lazy" decoding="async" ${sizeAttrs(src, `(max-width:760px) ${PHONE_SHARE}, ${p.wide?.includes(i) ? 900 : 440}px`)} src="${esc(src)}" alt="${alt}">${cap ? `<span class="gal-cap">${esc(cap)}</span>` : ''}</button>`;
    });
    n += list.length;
    return [key, `${heading(t(ar, en))}<div class="file-gal${list.length > PHOTO_WALL ? ' wall' : p.wide ? ' has-plates' : ''}">${tiles.join('')}</div>`];
  });
  if (pairs.length) {
    const html = `${heading(t('قبل وبعد من نفس المكان', 'Before and after, same spot'))}<div class="cmp-set">${pairs.map(x => { const place = x[EN ? 'en' : 'ar']; return compareHTML(x.before, x.after, [t('قبل', 'Before'), t('بعد', 'After')], place, place); }).join('')}</div>`;
    blocks.splice(blocks[0]?.[0] === 'renders' ? 1 : 0, 0, ['pairs', html]);
  }
  return mediaPanels(p, blocks.map(b => b[1]).join(''));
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
/* index.html already holds these three cards in English, so they are there before any data. They are only
   redrawn when the data or the language says something else. */
function buildHeroCards() {
  const box = $('#hero-features'), feat = projects.filter(p => p.featured).slice(0, 3);
  const titles = feat.map(shortTitle);
  if (!feat.length || $$('.hero-feature', box).map(b => b.dataset.open + b.textContent.trim()).join() === feat.map((p, i) => p.id + titles[i]).join()) return;
  box.innerHTML = feat.map((p, i) => {
    const src = p.media.renders?.[0];
    return `<button type="button" class="hero-feature" data-open="${esc(p.id)}" aria-label="${esc(t('افتح مشروع ', 'Open project ') + (EN ? p.title_en : p.title_ar))}">${src ? `<img ${sizeAttrs(src, HERO_CARD_SIZES)} src="${esc(src)}" alt="" decoding="async" loading="lazy">` : ''}<span>${esc(titles[i])}</span></button>`;
  }).join('');
}
const HERO_CARD_SIZES = '(max-width:760px) 30vw, 172px';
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
/* the work grid: the picked projects first, everything one press away, and one filter: the project type */
let sector = 'all', showAll = false;
let mapArea = null;   // the area picked on the map, null while the folders show
const coverOf = p => ['renders', 'after', 'drawings', 'before'].flatMap(k => p.media[k] || [])[0];
function shownProjects() {
  if (sector === 'tours') return projects.filter(p => p.tour);
  if (sector !== 'all') return projects.filter(p => p.sector === sector);
  const picked = projects.filter(p => p.featured);
  return showAll ? [...picked, ...projects.filter(p => !p.featured)] : picked;
}
function buildFilters() {
  if (!projects.length) return;
  const types = [...(projects.some(p => p.tour) ? ['tours'] : []), ...Object.keys(SECTOR).filter(k => projects.some(p => p.sector === k))];
  const names = { all: ['الكل', 'All'], tours: ['جولات 3D', '3D tours'], ...SECTOR };
  $('#pj-filters').innerHTML = ['all', ...types].map(k => `<button type="button" data-sector="${k}" aria-pressed="${!mapArea && k === sector}">${esc(label(names[k]))}</button>`).join('')
    + (window.WorkMap ? `<button type="button" class="pj-map" data-map aria-pressed="${Boolean(mapArea)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/></svg>${esc(t('الخريطة', 'Map'))}</button>` : '');
}
/* the picked projects are paper folders: a coloured sheet with its name on the tab. On scroll each one
   slides over the one before it. The rest of the archive follows as small folders. */
const FOLDER_COLORS = ['#853e22', '#1f5c5a', '#55602c', '#7a4f1a', '#2b2620', '#164644'];
const FOLDER_PICTURES = 3;
const PHOTO_WALL = 9;   // more pictures than this, upright and wide mixed, are packed in columns
/* narrow spots show the short name where a project has one, so the part that matters is not cut off */
const shortTitle = p => (EN ? p.short_en || p.title_en : p.short_ar || p.title_ar);
const folderTab = p => `<span class="fd-tab"><span class="fd-no">${esc(p.number)}</span><span class="fd-name" aria-hidden="true">${esc(shortTitle(p))}</span></span>`;
const folderImg = (src, sizes, first) => `<img ${sizeAttrs(src, sizes)} src="${esc(src)}" alt="" loading="lazy" decoding="async"${first ? ' fetchpriority="high"' : ''}>`;
/* how wide a folder's pictures show: one fills the sheet, of two or three the first is the large one */
const folderSizes = (i, n) => `(max-width:760px) ${PHONE_SHARE}, ${n === 1 ? 58 : i ? 20 : 38}vw`;
/* the render leads; a built project then shows the finished place behind it */
function folderPictures({ renders = [], after = [], drawings = [] }) {
  const list = after.length ? [...renders.slice(0, 1), ...after] : renders.length ? renders : drawings;
  return list.slice(0, FOLDER_PICTURES);
}
function folderHTML(p, i) {
  const pics = folderPictures(p.media);
  const status = statusLabel(p), role = p[EN ? 'role_en' : 'role_ar'], text = p[EN ? 'scope_en' : 'scope_ar'] || p[EN ? 'summary_en' : 'summary_ar'];
  const where = [label(SECTOR[p.sector]), p.place && (EN ? p.place_en || p.place : p.place), p.year].filter(Boolean).join(' · ');
  return `<button type="button" class="pj-card fd${i % 3 ? '' : ' fd-first'}" data-open="${esc(p.id)}" style="--i:${i};--c:${FOLDER_COLORS[i % FOLDER_COLORS.length]};--slot:${i % 3}">${folderTab(p)}<span class="fd-sheet">
    <span class="fd-text"><b>${esc(EN ? p.title_en : p.title_ar)}</b>${status ? `<span class="pj-status">${esc(status)}</span>` : ''}<span class="fd-where" aria-hidden="true">${esc(where)}</span>${text ? `<span class="fd-sum" aria-hidden="true">${esc(text)}</span>` : ''}${role ? `<span class="fd-role" aria-hidden="true">${esc(role)}</span>` : ''}<span class="fd-open">${esc(p.tour ? t('ادخل الجولة', 'Enter the tour') : t('افتح الملف', 'Open the file'))}</span></span>
    <span class="fd-pics" data-n="${pics.length}">${pics.map((src, k) => folderImg(src, folderSizes(k, pics.length), !i && !k)).join('')}</span></span></button>`;
}
function miniFolderHTML(p, i) {
  const src = coverOf(p), status = statusLabel(p);
  return `<button type="button" class="pj-card fd-mini" data-open="${esc(p.id)}" style="--c:${FOLDER_COLORS[i % FOLDER_COLORS.length]}">${folderTab(p)}<span class="fd-sheet"><span class="pj-pic">${src ? folderImg(src, `(max-width:760px) ${PHONE_SHARE}, 340px`) : ''}${status ? `<span class="pj-status">${esc(status)}</span>` : ''}</span><b>${esc(EN ? p.title_en : p.title_ar)}</b></span></button>`;
}
function buildGrid() {
  if (!projects.length) return;   // the outline in index.html, or the retry note, stays until there is something to show
  if (mapArea) return buildMap();
  const shown = shownProjects(), big = shown.filter(p => p.featured), small = shown.filter(p => !p.featured);
  $('#pj-grid').innerHTML = `${big.length ? `<div class="fd-stack" style="--n:${big.length}">${big.map(folderHTML).join('')}</div>` : ''}${small.length ? `<div class="fd-more">${small.map(miniFolderHTML).join('')}</div>` : ''}`;
  const more = $('#pj-more');
  more.hidden = sector !== 'all' || showAll;
  more.textContent = t(`كل المشاريع (${projects.length})`, `All ${projects.length} projects`);
  noteWorkEdges(true);   // the page may have changed length without a scroll
  stackFolders();
}
/* the same small folders, by place: a drawn map, and under it the projects of the area picked on it */
const areaListHTML = () => {
  const here = WorkMap.projectsIn(mapArea, projects);
  return `<h3 class="wm-h">${esc(WorkMap.name(mapArea, EN))}</h3><div class="fd-more">${here.map(miniFolderHTML).join('')}</div>`;
};
function buildMap() {
  $('#pj-grid').innerHTML = `${WorkMap.html(mapArea, projects, EN)}<div class="wm-list">${areaListHTML()}</div>`;
  $('#pj-more').hidden = true;
  noteWorkEdges(true);
}
function openMap() {
  if (mapArea) return;
  mapArea = WorkMap.FIRST;
  $$('#pj-filters button').forEach(b => b.setAttribute('aria-pressed', String('map' in b.dataset)));
  buildGrid();
  live(t('الخريطة ظاهرة', 'The map is shown'));
}
/* the map stays where it is, only the list under it changes */
function pickArea(id) {
  mapArea = id;
  $$('.wm-pin').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.area === id)));
  $('.wm-list').innerHTML = areaListHTML();
  noteWorkEdges(true);
  live(`${WorkMap.name(id, EN)}: ${t('عدد المشاريع', 'projects')} ${WorkMap.projectsIn(id, projects).length}`);
}
/* where a folder sits before it sticks: folders are all one height, so this is plain arithmetic */
const folderStep = cards => cards[0]?.offsetHeight ? cards[0].offsetHeight + parseFloat(getComputedStyle(cards[0]).marginBottom) : 0;
/* a covered folder sinks back a little and darkens */
function stackFolders() {
  const pj = $('#projects'), cards = $$('.fd-stack .fd'), step = folderStep(cards);
  if (calm || !step || getComputedStyle(cards[0]).position !== 'sticky') { cards.forEach(c => c.style.removeProperty('--over')); return; }
  const stuckAt = $('.fd-stack').offsetTop - parseFloat(getComputedStyle(cards[0]).top);
  cards.forEach((c, i) => {
    const over = i === cards.length - 1 ? 0 : Math.min(1, Math.max(0, (pj.scrollTop - stuckAt) / step - i));
    c.style.setProperty('--over', over.toFixed(3));
  });
}
/* the keyboard can land on a folder that lies under the others, so the page moves to where it is on top */
let tabbing = false;
function uncoverFolder(card) {
  const cards = $$('.fd-stack .fd'), i = cards.indexOf(card);
  if (i < 0 || !tabbing || getComputedStyle(card).position !== 'sticky') return;
  $('#projects').scrollTop = $('.fd-stack').offsetTop - parseFloat(getComputedStyle(cards[0]).top) + i * folderStep(cards);
}
function pickSector(next) {
  sector = next; mapArea = null;
  $$('#pj-filters button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sector === sector)));
  buildGrid();
  const n = shownProjects().length;
  live(t(`${n} مشروع ظاهر`, `${n} projects shown`));
}
function showEveryProject() {
  const first = shownProjects().length;
  showAll = true; buildGrid();
  $$('#pj-grid .pj-card')[first]?.focus({ preventScroll: true });   // the button is gone, so focus moves to what it revealed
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

/* ---------- 3D tours (project file): a walk inside the page (web), a walk on a page of its own (page), or a film ---------- */
const TOUR_MESSAGE = ['أهلًا يا بشمهندس حسن، شفت الجولة الـ3D على موقعك وعايز أعمل زيها لمشروعي.', 'Hi Hassan, I saw the 3D tour on your site and I would like one for my project.'];
function tourHTML(p) {
  const { kind, src, film, cover, megabytes = 30 } = p.tour, web = kind !== 'film', page = kind === 'page', walk = page ? `${src}?lang=${EN ? 'en' : 'ar'}` : src;
  const start = page ? t('امشي جوه المكان', 'Walk inside') : web ? t('ادخل الجولة', 'Enter the tour') : t('شغّل فيلم الجولة', 'Play the tour film');
  const note = page
    ? t('امشي جوه المكان بنفسك من الموبايل أو الكمبيوتر، من غير ما تنزّل برنامج. بتحمّل حوالي ' + megabytes.toLocaleString('ar-EG') + ' ميجا، فالأحسن على واي فاي.', 'Walk through it yourself on a phone or a computer, with nothing to install. It downloads about ' + megabytes + ' MB, so Wi-Fi is best.')
    : web
    ? t('جولة تفاعلية من المتصفح، والأفضل على الموبايل تفتحها في صفحة كاملة.', 'An interactive walk in the browser. On a phone it is best opened as a full page.')
    : t('ده فيلم من الجولة. الجولة نفسها برنامج على الويندوز بتمشي فيه بنفسك.', 'A film of the tour, narrated in Arabic. The tour itself is a Windows program you walk through yourself.');
  const face = `<img src="${esc(cover)}" alt="" decoding="async"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>${esc(start)}</span>`;
  return `<section class="tour tour-${web ? 'web' : 'film'}" aria-label="${esc(t('جولة 3D', '3D tour'))}">
    <div class="tour-stage">${page ? `<a class="tour-start" href="${esc(walk)}" target="_blank" rel="noopener">${face}</a>` : `<button type="button" class="tour-start" data-tour>${face}</button>`}</div>
    <div class="tour-side"><p>${esc(note)}</p>
      ${film ? `<a class="tour-link" href="${esc(film)}" target="_blank" rel="noopener">${esc(t('اتفرّج على الفيلم', 'Watch the film (in Arabic)'))}</a>` : ''}
      ${kind === 'web' ? `<a class="tour-link" href="${esc(src)}" target="_blank" rel="noopener">${esc(t('افتحها في صفحة كاملة', 'Open as a full page'))}</a>` : ''}
      <a class="tour-link tour-ask" href="https://wa.me/201096978258?text=${encodeURIComponent(label(TOUR_MESSAGE))}" target="_blank" rel="noopener">${esc(t('عايز جولة زيها؟ راسلني', 'Want one like it? Message me'))}</a></div>
  </section>`;
}
/* nothing is downloaded before the press */
function startTour() {
  const p = projects.find(x => x.id === fileId), stage = $('#file .tour-stage');
  if (!p?.tour || !stage) return;
  const web = p.tour.kind === 'web', player = document.createElement(web ? 'iframe' : 'video');
  player.className = 'tour-live'; player.src = p.tour.src;
  if (web) { player.title = EN ? p.title_en : p.title_ar; player.allow = 'fullscreen'; }
  else { player.controls = true; player.playsInline = true; player.poster = p.tour.cover; player.setAttribute('aria-label', EN ? p.title_en : p.title_ar); }
  stage.replaceChildren(player);
  player.focus();
  if (!web) player.play().catch(() => {});   // refused: the controls are there to press
}
function stopTour() { $('#file .tour-live')?.remove(); }

/* ---------- project file + lightbox ---------- */
/* a project's first pictures, laid on the table at the top of its file. A press shows one large. */
function spreadHTML(p) {
  const pics = folderPictures(p.media), title = p[EN ? 'title_en' : 'title_ar'];
  if (!pics.length) return '';
  return `<div class="spread" data-n="${pics.length}">${pics.map((src, i) => `<button type="button" data-lb="${esc(src)}" data-cap="${esc(title)}" aria-label="${esc(t('كبّر الصورة ', 'Enlarge picture ') + (i + 1) + ': ' + title)}"><img ${sizeAttrs(src, `(max-width:760px) ${i ? '46vw' : PHONE_SHARE}, ${i ? 300 : 560}px`)} src="${esc(src)}" alt="" decoding="async"></button>`).join('')}</div>`;
}
/* Opening a project: its folder swings open, and the pictures come out of it and settle on the table.
   Everything that moves is a copy in one layer, so nothing here can leave the page itself half way. */
const OUT_MS = 720, BACK_MS = 360, STAGGER_MS = 70;
let flight = null, openedFrom = null;
function land() { flight?.layer.remove(); flight?.spread?.classList.remove('waiting'); flight = null; }
const boxOf = el => { const r = el.getBoundingClientRect(); return { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }; };
/* a phone shows fewer pictures on a folder than it holds */
const shownPictures = card => $$('img', card).filter(img => img.offsetWidth);
const inSight = el => { const r = el?.getBoundingClientRect(); return Boolean(r && r.width && r.bottom > 0 && r.top < innerHeight); };
function flyLayer() {
  const layer = document.createElement('div');
  layer.className = 'fly'; layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  return layer;
}
function flyPicture(layer, img, from, to, options) {
  const copy = document.createElement('img');
  copy.alt = ''; copy.src = img.currentSrc || img.src;
  layer.append(copy);
  return copy.animate([from, to], { fill: 'both', easing: 'cubic-bezier(.2,.75,.25,1)', ...options }).finished;
}
function flyFolder(layer, card) {
  const paper = $('.fd-sheet', card);
  if (!paper) return;
  const folder = document.createElement('div');
  folder.className = 'fly-folder'; folder.innerHTML = '<i></i>';
  Object.assign(folder.style, boxOf(paper));
  folder.style.setProperty('--c', getComputedStyle(card).getPropertyValue('--c'));
  layer.append(folder);
  folder.firstChild.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(-172deg)' }], { duration: OUT_MS * .7, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' });
  folder.animate([{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: OUT_MS, fill: 'both' });
}
function unfold(card) {
  land();
  openedFrom = card || null;
  const spread = $('#file .spread'), out = card ? shownPictures(card) : [];
  if (calm || !spread || !out.length || !inSight(card)) return;
  /* where the pictures will lie once the window has finished rising */
  const sheet = $('#file .file-in');
  sheet.scrollTop = 0; sheet.style.transition = 'none'; sheet.style.transform = 'none';
  const places = $$('img', spread).map(boxOf);
  sheet.style.transform = ''; void sheet.offsetWidth; sheet.style.transition = '';
  const layer = flyLayer(), mine = flight = { layer, spread };
  spread.classList.add('waiting');
  flyFolder(layer, card);
  const starts = out.map(boxOf);
  const trips = places.map((to, i) => flyPicture(layer, out[i] || $$('img', spread)[i], starts[i] || starts[0], to, { duration: OUT_MS, delay: STAGGER_MS * (i + 1) }));
  Promise.all(trips).then(() => { if (flight === mine) land(); }, () => {});
}
/* closing: the pictures go back to the folder they came from, if it is still on screen */
function foldBack() {
  const card = openedFrom, spread = $('#file .spread'), into = card?.isConnected ? shownPictures(card) : [];
  land(); openedFrom = null;
  if (calm || !spread || !into.length || !inSight(card) || !inSight(spread)) return;
  const layer = flyLayer(), mine = flight = { layer };
  const trips = $$('img', spread).map((img, i) => flyPicture(layer, img, { ...boxOf(img), opacity: 1 }, { ...boxOf(into[i] || into[0]), opacity: i < into.length ? 1 : 0 }, { duration: BACK_MS }));
  Promise.all(trips).then(() => { if (flight === mine) land(); }, () => {});
}

let lastFocus = null;
let whenLoaded = null;   // what a press asked for before the projects arrived: it happens by itself once they do
let fileId = null;   // the project file on screen, so a language flip can redraw it in place, not only when reopened
function openFile(id, again, card) {
  destroyPano();
  if (!projects.length) { whenLoaded = () => openFile(id, false, card); return; }
  const p = projects.find(x => x.id === id); if (!p) return;
  fileId = id;
  /* again: the language flipped under an open file, so redraw it here in the new language and keep
     the media tab, the compare slider and the scroll position the reader already had. */
  const keepTab = again ? $('#file [data-media][aria-pressed="true"]')?.dataset.media : null;
  const keepTop = again ? ($('#file .file-in')?.scrollTop || 0) : 0;
  const keepCmp = again ? $$('#file .cmp-r').map(r => r.value) : [];
  if (!again) lastFocus = document.activeElement;
  const title = EN ? p.title_en : p.title_ar, cat = CAT[p.category] || ['', ''];
  $('#file-body').innerHTML = `${spreadHTML(p)}<p class="cp-label">${esc(p.number)} · ${esc(EN ? cat[1] : cat[0])}</p>
    <h3 id="file-t">${esc(title)}</h3>
    ${caseLine(p)}${caseRole(p)}
    ${p.tour ? tourHTML(p) : ''}
    ${caseBlock(p)}
    ${story(p)}
    ${p.pano && p.pano.length ? panoHTML(p) : ''}
    ${p.sketch ? compareHTML(p.sketch, p.media.renders[0], [t('قلم', 'Pencil'), t('رندر', 'Render')], t('اسحب الخط: المشروع من الرسمة للرندر.', 'Drag the line: the project from drawing to render.'), title) : ''}
    <div class="guide-slot" id="file-guide"></div>
    ${galleries(p, title)}
    ${(p.caption_ar || p.caption_en) ? `<p class="viz-cap" style="opacity:.72;font-size:.95rem;margin:.5em 0 0">${esc(EN ? p.caption_en : p.caption_ar)}</p>` : ''}
    ${[p.client && `${t('العميل','Client')}: ${p.client}`, (p.tools || []).join(' · ')].some(Boolean) ? `<p class="plain">${[p.client && `${t('العميل','Client')}: ${p.client}`, (p.tools || []).join(' · ')].filter(Boolean).map(esc).join(' · ')}</p>` : ''}`;
  placeGuide();
  if (p.pano && p.pano.length) requestAnimationFrame(() => initPano(p.pano));
  $$('#file .cmp-r').forEach((range, i) => {
    const box = $('.cmp-imgs', range.closest('.cmp'));
    const set = () => box.style.setProperty('--p', range.value + '%');
    if (keepCmp[i]) range.value = keepCmp[i];
    range.addEventListener('input', set); set(); pullLine(box, range);
  });
  if (keepTab && keepTab !== 'render') {
    const b = $('#file [data-media="' + keepTab + '"]');
    if (b) {
      const group = b.closest('.case-media');
      $$('[data-media]', group).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $$('[data-panel]', group).forEach(x => { x.hidden = x.dataset.panel !== keepTab; });
    }
  }
  if (keepTop) requestAnimationFrame(() => { const s = $('#file .file-in'); if (s) s.scrollTop = keepTop; });
  clearTimeout(fileHideTimer); const f = $('#file'); f.hidden = false; document.body.classList.add('file-open'); requestAnimationFrame(() => f.classList.add('on'));
  if (!again) unfold(card);
  if (again) return;   // a redraw of the same window: no second history entry, no refocus, no blip
  try { history.pushState({ hlFile: id }, '', location.href); } catch (e) {}   // R2-3: Back closes this window
  setTimeout(() => $('.f-x').focus(), 60);
}
/* closing by hand steps back over the window's own history entry; when a move to another part follows, setHash rewrites it */
let fileHideTimer = 0, rewinding = false;
function closeFile(rewind = true) { foldBack(); fileId = null; placeGuide(); destroyPano(); stopTour(); const f = $('#file'); f.classList.remove('on'); document.body.classList.remove('file-open'); if (rewind && history.state?.hlFile) { rewinding = true; history.back(); } wakeWorld(); fileHideTimer = setTimeout(() => (f.hidden = true), 420); lastFocus?.focus?.({ preventScroll: true }); }
let lbFocus = null;
function openLb(src, cap) {
  lbFocus = document.activeElement;
  const im = $('#lb-img');
  [im.width,im.height] = imageSizes[src] || [800,600];
  $('#lb-img').src = src; $('#lb-img').alt = cap; $('#lb-cap').textContent = cap;
  const l = $('#lb'); l.hidden = false; document.body.classList.add('lb-open'); requestAnimationFrame(() => l.classList.add('on'));
  setTimeout(() => $('[data-closelb]').focus(), 60);
}
function closeLb() { const l = $('#lb'); l.classList.remove('on'); document.body.classList.remove('lb-open'); wakeWorld(); setTimeout(() => (l.hidden = true), 420); lbFocus?.focus?.(); }

/* ---------- the compass: every part, and two places inside a part, from anywhere ---------- */
const PARTS = ['work', 'about', 'contact'];
/* which way the needle on the button points in each part */
const HEADING = { home: 0, work: 90, about: 180, contact: 270 };
function buildNav() {
  const row = (to, name, n, i) => `<li><a href="#${hashOf(to)}" data-to="${to}" style="--i:${i}"><small aria-hidden="true">0${n}</small>${esc(name)}</a></li>`;
  $('#cp-nav').innerHTML = [
    row('home', t('الرئيسية', 'Home'), 1, 0),
    row('work', nameOf('work'), 2, 1),
    `<li class="cp-arc"><a href="#archive" data-to="archive" style="--i:2"><small aria-hidden="true">${t('↖', '↗')}</small>${esc(t('أرشيف المشاريع', 'Project archive'))}<span class="cp-count">${projects.length}</span></a></li>`,
    row('journey', t('المشوار', 'Journey'), 3, 3),
    row('about', nameOf('about'), 4, 4),
    row('contact', nameOf('contact'), 5, 5)
  ].join('');
}
/* the archive: the work page with every project out, at the first one past the featured folders */
function openArchive() {
  if (!projects.length) { whenLoaded = openArchive; openProjects(); return; }
  if (sector !== 'all') pickSector('all');
  openProjects();
  showEveryProject();
  requestAnimationFrame(() => {   // after the work page has put the focus on its own title
    const rest = $('.fd-more'); if (!rest) return;
    const p = $('#projects');
    p.scrollTop += rest.getBoundingClientRect().top - $('.top').getBoundingClientRect().bottom - 24;
    $('.pj-card', rest)?.focus({ preventScroll: true });
  });
}
/* his path is a list on the About page: bring it into view and light it for a moment */
const PATH_LIT_MS = 2600;
async function showPath() {
  await go('about');
  if (current !== 'about') return;
  const scene = sceneEl('about'), path = $('.path', scene), box = path.getBoundingClientRect();
  scene.scrollTo({ top: scene.scrollTop + box.top - (innerHeight - box.height) / 2, behavior: calm ? 'auto' : 'smooth' });
  path.focus({ preventScroll: true });
  path.classList.add('lit');
  clearTimeout(showPath.timer);
  showPath.timer = setTimeout(() => path.classList.remove('lit'), PATH_LIT_MS);
}
const PLACES = { archive: openArchive, journey: showPath };
let cpFocus = null;
function openCompass() {
  cpFocus = document.activeElement;
  const c = $('#compass'); c.hidden = false;
  requestAnimationFrame(() => c.classList.add('on'));
  $('#compass-btn').setAttribute('aria-expanded', 'true');
  setTimeout(() => $('.cp-x', c).focus(), 80);
}
function closeCompass() {
  const c = $('#compass'); c.classList.remove('on'); wakeWorld();
  $('#compass-btn').setAttribute('aria-expanded', 'false');
  setTimeout(() => { if (!c.classList.contains('on')) c.hidden = true; }, 700);
  cpFocus?.focus?.();
}
// his buttons are his own, so a dialog that ends with him lets Tab go on into him
const guideComesAfter = (box, el) => box.contains(guide) && !!(el.compareDocumentPosition(guide) & Node.DOCUMENT_POSITION_FOLLOWING);
// keep Tab inside open dialogs
addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const box = ['#lb', '#file', '#compass'].map(s => $(s)).find(el => el.classList.contains('on'));
  if (!box) return;
  const f = $$('a[href],button:not([disabled]),input,[tabindex="0"]', box).filter(el => el.offsetParent !== null || el === document.activeElement);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (!box.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
  else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last && !guideComesAfter(box, last)) { e.preventDefault(); first.focus(); }
});

/* buttons lean toward the pointer */
function magnetic() {
  if (!fine || calm) return;
  $$('.cp-cta, .lang, .compass-btn, .btn.primary').forEach(el => {
    el.classList.add('mag');
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1)}px`; });
    el.addEventListener('pointerleave', () => (el.style.translate = ''));
  });
}
/* the three project cards on the home page tilt toward the pointer */
const TILT_DEG = 14;
function tiltCards() {
  if (!fine || calm) return;
  $('#hero-features').addEventListener('pointermove', e => {
    const card = e.target.closest('.hero-feature'); if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * TILT_DEG).toFixed(1)}deg`);
    card.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * TILT_DEG).toFixed(1)}deg`);
  }, { passive: true });
}
/* the menu in the header: one labelled link per part of the site */
function buildMainNav() {
  $('#main-nav').innerHTML = PARTS.map(id => `<a href="#${hashOf(id)}" data-mnav="${id}">${esc(nameOf(id))}</a>`).join('');
  syncMainNav();
}
function syncMainNav() {
  const id = document.body.classList.contains('pj-open') ? 'work' : current;
  document.body.dataset.at = id;
  $('#compass-btn').style.setProperty('--at', `${HEADING[id]}deg`);
  $$('[data-mnav], [data-to]').forEach(a => a.setAttribute('aria-current', String((a.dataset.mnav || a.dataset.to) === id)));
}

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
  if (e.target.closest('[data-work]')) { e.preventDefault(); return openProjects(); }
  const media = e.target.closest('[data-media]');
  if (media) {
    const group = media.closest('.case-media');
    $$('[data-media]', group).forEach(b => b.setAttribute('aria-pressed', String(b === media)));
    $$('[data-panel]', group).forEach(p => { p.hidden = p.dataset.panel !== media.dataset.media; });
    return;
  }
  if (e.target.closest('.skip')) { e.preventDefault(); (document.body.classList.contains('pj-open') ? $('.pj-h') : $('#world')).focus(); return; }
  const op = e.target.closest('[data-open]'); if (op) { e.preventDefault(); return openFile(op.dataset.open, false, op); }
  const lb = e.target.closest('[data-lb]'); if (lb) return openLb(lb.dataset.lb, lb.dataset.cap);
  if (e.target.closest('[data-closelb]') || e.target.id === 'lb') return closeLb();
  if (e.target.closest('[data-closefile]') || e.target.id === 'file') return closeFile();
  if (e.target.closest('[data-close]')) return closeCompass();
  const nav = e.target.closest('.cp-nav a, .cp-cta'); if (nav) { e.preventDefault(); closeCompass(); const to = (nav.dataset.to || nav.getAttribute('href').slice(1)); setTimeout(() => (PLACES[to] || go)(to), calm ? 0 : 300); return; }
  const mn = e.target.closest('[data-mnav]'); if (mn) { e.preventDefault(); return go(mn.dataset.mnav, { pt: centre(mn) }); }
  if (e.target.closest('[data-tour]')) return startTour();
  const type = e.target.closest('[data-sector]'); if (type) return pickSector(type.dataset.sector);
  if (e.target.closest('[data-map]')) return openMap();
  const area = e.target.closest('[data-area]'); if (area) return pickArea(area.dataset.area);
  if (e.target.closest('#pj-more')) return showEveryProject();
});
/* ---------- start ---------- */
// Release the first painting without waiting for optional project content or fonts.
async function showFirstPainting(firstScene) {
  const loader = $('#loader');
  if (!loader) return showTitle();
  await Promise.race([ensureScene(firstScene), new Promise(resolve => setTimeout(resolve, 160))]);
  if (calm || seenOpening()) { loader.remove(); document.body.classList.remove('loading'); }
  else openSheet(loader);
  showTitle();
}
/* The title waits for its own letters so it does not change shape in front of the visitor, but never long:
   on a weak connection it shows in the phone's own letters first. */
const LETTERS_MS = 700;
async function showTitle() {
  await Promise.race([document.fonts.load('800 1em Almarai', 'Aa'), new Promise(resolve => setTimeout(resolve, LETTERS_MS))]).catch(() => {});
  document.body.classList.add('fonts-ready');
}
/* The studio sound has a button in the header, a row in the menu and the radio in the painting: one state for the three. */
function initSound() {
  const switches = $$('[data-sound]');
  if (!window.StudioSound) { switches.forEach(b => { b.hidden = true; }); return; }   // its file did not arrive: nothing to switch
  switches.forEach(b => b.addEventListener('click', () => {
    const on = StudioSound.set(!StudioSound.isOn());
    switches.forEach(each => each.setAttribute('aria-pressed', String(on)));
  }));
}
/* A weak connection drops requests, so each file is asked for three times before giving up. */
const DATA_TRIES = 3, RETRY_MS = 1500;
async function loadJSON(url) {
  for (let tries = 1; ; tries++) {
    try {
      const answer = await fetch(url);
      if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
      return await answer.json();
    } catch (error) {
      if (tries >= DATA_TRIES) throw error;
      await new Promise(resolve => setTimeout(resolve, tries * RETRY_MS));
    }
  }
}
async function loadProjects() {
  try {
    const [list, sizes] = await Promise.all([loadJSON('data/projects.json'), loadJSON('data/image-sizes.json').catch(() => ({}))]);
    projects = list.projects || []; imageSizes = sizes;
  } catch (error) {
    whenLoaded = null;
    $('#pj-grid').innerHTML = `<p class="pj-lost" role="alert">${esc(t('المشاريع محمّلتش، النت ضعيف.', 'The projects did not load. The connection is weak.'))}<button type="button" class="pj-more" id="pj-retry">${esc(t('جرّب تاني', 'Try again'))}</button></p>`;
    $('#pj-retry').addEventListener('click', e => { e.currentTarget.disabled = true; loadProjects(); });
    return;
  }
  buildNav(); buildHeroCards(); buildFilters(); buildGrid();
  const waiting = whenLoaded;
  whenLoaded = null;
  waiting?.();
}
/* a picture's place glows until the picture is there (v3.css). load and error do not bubble, so one listener
   on the way down covers every picture on the page, now and later. */
function markPictures() {
  const arrived = e => { if (e.target.tagName === 'IMG') e.target.dataset.here = ''; };
  document.addEventListener('load', arrived, true);
  document.addEventListener('error', arrived, true);
  $$('img').forEach(img => { if (img.complete && img.currentSrc) img.dataset.here = ''; });
}
/* once per visit: a pen line down the sheet, then the paper parts and the studio is behind it.
   The scene is already live underneath, so nobody waits for this. */
const OPENING_MS = 1250, SETTLE_MS = 2600;
function seenOpening() {
  try { if (sessionStorage.getItem('hl-open')) return true; sessionStorage.setItem('hl-open', '1'); } catch (e) {}
  return false;
}
function openSheet(loader) {
  splitGiant();
  document.body.classList.add('opening'); document.body.classList.remove('loading');
  loader.classList.add('parting');
  if (current === 'home') window.StudioLayers?.draw($('.cam', sceneEl('home')), () => layout('home'));
  setTimeout(() => loader.remove(), OPENING_MS);
  setTimeout(() => document.body.classList.remove('opening'), SETTLE_MS);
}
async function start() {
  const firstHash = sceneForHash(location.hash.slice(1));
  const firstScene = SCENES.includes(firstHash) ? firstHash : 'home';
  markPictures();
  showFirstPainting(firstScene);
  /* let the page paint once before the rest of the setup. A tab opened behind another never paints, so there is a limit */
  await new Promise(resolve => { requestAnimationFrame(() => setTimeout(resolve)); setTimeout(resolve, 250); });
  SCENES.forEach(k => (camEl[k] = $('.cam', sceneEl(k))));
  $('#compass-btn').addEventListener('click', openCompass);
  initSound();
  const flipLanguage = () => { EN = !EN; applyLang(); };
  $('#lang').addEventListener('click', flipLanguage);
  initContactSheet();
  let stackRaf = 0;
  const restack = () => { stackRaf ||= requestAnimationFrame(() => { stackRaf = 0; stackFolders(); }); };
  $('#projects').addEventListener('scroll', () => { noteWorkEdges(); restack(); }, { passive: true });
  addEventListener('resize', () => { noteWorkEdges(); restack(); });
  addEventListener('keydown', e => { tabbing = e.key === 'Tab'; }, true);
  ['pointerdown', 'wheel'].forEach(type => addEventListener(type, () => { tabbing = false; }, { capture: true, passive: true }));
  $('#pj-grid').addEventListener('focusin', e => { const card = e.target.closest('.fd'); if (card) uncoverFolder(card); });
  $('.brand').addEventListener('click', e => {
    e.preventDefault();
    /* R3: his name always lands on the home page, from a scene, from the work list, from an open window,
       and in both languages. */
    if (overlayOpen()) closeWindows();
    homePushT = 0;
    go('home', { pt: centre($('.brand-face')) });
    if (current !== 'home') return;
    homeTarget = homeP = 1; homeUI(); Tick.add(camJob);
  });
  addEventListener('hashchange', () => route());
addEventListener('popstate', () => {
  const ownStep = rewinding; rewinding = false;
  if (ownStep && fileId) return history[history.state?.hlFile ? 'replaceState' : 'pushState']({ hlFile: fileId }, '', location.href);   // a second file was opened before the first one's step back landed
  if ($('#lb').classList.contains('on')) {
    if (fileId) history.pushState({ hlFile: fileId }, '', location.href);   // the picture closes, its project file stays
    return closeLb();
  }
  if ($('#file').classList.contains('on')) return closeFile();
  if ($('#compass').classList.contains('on')) return closeCompass();
  route();
});

  splitName(); splitGiant();
  buildBulbs(); buildNav(); buildMainNav();
  loadProjects();   // everything above and below works without waiting for it
  markInput();
  magnetic(); tiltCards(); Dust.init();
  if (fine && !calm && window.StudioLayers) addEventListener('pointermove', () => StudioLayers.load(camEl.home, () => layout('home')), { once: true, passive: true });
  $$('.page > *').forEach((n, i) => { n.classList.add('ln'); n.style.setProperty('--i', i); });
  layoutAll();
  homeUI(); Tick.add(camJob);

  await route(true);
  const soon = window.requestIdleCallback || (run => setTimeout(run, 1200));
  const invite = () => soon(inviteGuide, { timeout: 3000 });   // a busy phone may never be quiet
  if (document.readyState === 'complete') invite(); else addEventListener('load', invite, { once: true });
}
let routeLater = 0;
async function route(first) {
  clearTimeout(routeLater);
  if (busy) { routeLater = setTimeout(route, 120); return; }   // Back pressed mid-move: follow the address once it settles
  const h = sceneForHash(location.hash.slice(1)) || 'home';
  if (!first) closeWindows();
  if (h === 'work') return openProjects();
  if (SCENES.includes(h) && (h !== current || $('#projects').classList.contains('on'))) return go(h, { noHash: true, instant: true });
}
start();
})();
