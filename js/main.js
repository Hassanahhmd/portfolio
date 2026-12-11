/* =========================================================
   main.js · the drawn world
   1. helpers & text (AR / EN)      2. data
   3. world: the turning prism      4. room 1: desk objects
   5. room 2: drawing board         6. overlays
   7. project file                  8. archive
   9. room 3: notebook              10. contact rooftop
   11. sound (WebAudio, no files)   12. compass menu
   13. router (#home #works ...)    14. phone layout & start
   To add a project you only edit data/projects.json.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. helpers & text ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mod = (n, m) => ((n % m) + m) % m;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFlat = () => matchMedia('(max-width: 759px)').matches;
  const H = window.Hints || { play() {}, success() {}, roomArrived() {}, setMoving() {}, bookOpened() {}, near() {}, watchFingers() {}, review() {}, hideLine() {} };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const setHash = h => { try { history.replaceState(null, '', '#' + h); } catch (e) {} };

  // English for every data-i18n key. Arabic is whatever the HTML says.
  const EN = {
    skip: 'Skip to content', lang: 'ع', langAria: 'التبديل للعربي', nav: 'Navigation', navBtn: 'Open the compass',
    mHome: 'Home', mWorks: 'Works', mAbout: 'About', mTools: 'Tools', mArchive: 'All works', mCv: 'CV', mLinkedin: 'LinkedIn', mBehance: 'Behance', mEmail: 'Email', mContact: 'Contact',
    descTurn: 'Scroll down or use the arrow keys to turn the room.',
    oPaper: 'The tracing paper: works', oRadio: 'The radio: office sound', oBox: 'The toolbox: tools', oTea: 'The tea glass: let’s talk', oBook: 'The closed notebook: about',
    hero1: 'I draw it by hand', hero2: 'and hand it over', heroSub: 'Hassan Lasheen · Architect & interior designer · Cairo',
    lPaper: 'Works', lRadio: 'Radio', lBox: 'Tools', lTea: 'Talk?', lBook: 'About',
    hint0: 'scroll down', works1: 'Selected', works2: 'works', sheetsAria: 'Eight selected projects', drawer: 'All works', hint1: 'open a sheet',
    aboutH: 'About: the work notebook', bookAria: 'Work notebook. Use the arrow keys to turn pages.', coverLbl: 'Work notebook', name: 'Hassan Lasheen', openBook: 'The work notebook, open it',
    ic1: 'If you find this notebook,', ic2: 'please return it', cairo: 'Cairo', portraitAlt: 'Hand-drawn portrait of Hassan Lasheen',
    p1line: 'An architect who likes to draw a space before building it',
    whoH: 'Who I am', who1: 'I lead architectural and interior design from the idea to handover, and I coordinate the site and follow the details myself.',
    who2: 'I studied architecture engineering at CIC in Giza from 2019 to 2024, validated by Cape Breton University in Canada. I trained on site with Orascom at Zed Park and with Redcon at Linear Park.',
    who3: 'Arabic is my mother tongue; English at work.',
    loveH: 'Things I love', pol1: 'Tea', pol2: 'Pens', pol3: 'Plans', pol4: 'Construction details', pol5: 'Travel projects',
    logH: 'Work log', s2019: 'Started architecture at CIC; first AutoCAD and Photoshop', s2021: 'Revit and 3ds Max', s2022: 'Lumion for renders and animation',
    s2023: 'Site training with Redcon at Linear Park: landscape and external finishing', s2024: 'Site training with Orascom at Zed Park: curtain walls, insulation, GRC; graduation', s2025: 'D5 Render', s2026: 'still learning',
    toolsH: 'Tools', tAutocad: 'T-square · 2019 · working drawings and details', tRevit: 'Set square · 2021 · BIM', tSketchup: 'Scale ruler · quick modelling',
    t3ds: 'Compass · 2021 · modelling and staging', tLumion: 'Small lamp · 2022 · animation and renders', tD5: 'Glass prism · 2025 · real-time rendering',
    tPs: 'Brush · 2019 · post-production and mood boards', tAi: 'Thread spool · faster concepts', toolHint: 'move closer to any tool',
    end1: 'The notebook still has empty pages', end2: 'If you have a place that needs drawing, the next page is yours.', end3: 'Show me what you have',
    backNote: 'last page', stripAria: 'Notebook pages', hint2: 'the work notebook, open it', hint2b: 'turn the page',
    foot: '© 2026 Hassan Lasheen · drawings drawn by hand · Cairo',
    zoom: 'Enlarge the image', tabsAria: 'File sections', pfNav: 'Other projects', prev: 'Previous project', next: 'Next project', closeFile: 'Close the file', closeImg: 'Close the image',
    archive: 'All works', filtersAria: 'Filter', fAll: 'All', fBuilt: 'Built', fInterior: 'Interior design', fWd: 'Working drawings', fRender: 'Renders', close: 'Close',
    ctTitle: 'Show me what you have', ctAvail: 'Open to new projects · Cairo', cEmail: 'Send an email', cWa: 'WhatsApp', cLi: 'LinkedIn', cBe: 'Behance', cCv: 'Download the CV',
    mJourney: 'Work journey', mBeyond: 'Behind the drawings',
    jour1: 'Work', jour2: 'journey', stopsAria: 'Stops along the way', stIntro: 'Each flag is a stop. Tap it to read what happened there.', hint3: 'tap any flag',
    st0t: 'First line', st0p: 'Started architecture at CIC in Giza, and opened AutoCAD and Photoshop for the first time.',
    st1t: 'First model', st1p: 'Learned Revit and 3ds Max, and started building the space before drawing it.',
    st2t: 'First light', st2p: 'Lumion for renders and animation: how a place looks in the light before it is built.',
    st3t: 'First site', st3p: 'Site training with Redcon at Linear Park: landscape and external finishing.',
    st4t: 'Facades', st4p: 'Training with Orascom at Zed Park: curtain walls, insulation and GRC. Graduated with a degree validated by Cape Breton University in Canada.',
    st5t: 'From idea to keys', st5p: 'I lead architectural and interior design from the idea to handover, with D5 for real-time renders. One of them, a neoclassical apartment, was built and handed over turnkey.',
    bey1: 'Behind the', bey2: 'drawings', beySub: 'Prints from other projects and samples on the table. Move anything, and tap a print to enlarge it.', tableAria: 'Sample table',
    smMarble: 'Marble', smOak: 'Oak', smTerrazzo: 'Terrazzo', smLinen: 'Linen', smFan: 'Colour fan', tapeAria: 'Pull the tape measure', hint4: 'drag anything',
    lbAria: 'The print, enlarged', open2: 'Open the project'
  };
  // strings built in JS
  const T = {
    ar: { rooms: ['المكتب', 'لوحة الرسم', 'الدفتر', 'المشوار', 'الترابيزة'], arrive: ['وصلت المكتب', 'وصلت لوحة الرسم: أعمال مختارة', 'وصلت الدفتر: عني', 'وصلت الموقع: مشوار الشغل', 'وصلت ترابيزة العينات: ورا الرسومات'], cm: 'سم',
      tData: 'البيانات', tIdea: 'الفكرة', tProblem: 'المشكلة', tDecisions: 'القرارات', tNumbers: 'الأرقام', tResult: 'النتيجة',
      dType: 'النوع', dPlace: 'المكان', dYear: 'السنة', dArea: 'المساحة', dStatus: 'الحالة', dClient: 'العميل', dTools: 'الأدوات', dCode: 'الكود',
      open: 'افتح المشروع', empty: 'مفيش مشاريع تحت الفلتر ده لسه.', img: 'صورة من مشروع',
      noData: 'المشاريع بتتقري من data/projects.json، والمتصفح مش بيسمح بده لما الملف يتفتح مباشرة. افتح الموقع من GitHub Pages أو شغّل python3 -m http.server جوه الفولدر.',
      radioOn: 'الراديو: اقفل صوت المكتب', radioOff: 'الراديو: شغّل صوت المكتب' },
    en: { rooms: ['Desk', 'Drawing board', 'Notebook', 'Journey', 'Sample table'], arrive: ['Arrived at the desk', 'Arrived at the drawing board: selected works', 'Arrived at the notebook: about', 'Arrived at the site: work journey', 'Arrived at the sample table: behind the drawings'], cm: 'cm',
      tData: 'Data', tIdea: 'Idea', tProblem: 'Problem', tDecisions: 'Decisions', tNumbers: 'Numbers', tResult: 'Result',
      dType: 'Type', dPlace: 'Place', dYear: 'Year', dArea: 'Area', dStatus: 'Status', dClient: 'Client', dTools: 'Tools', dCode: 'Code',
      open: 'Open the project', empty: 'No projects under this filter yet.', img: 'Image from the project',
      noData: 'Projects are read from data/projects.json, which browsers block when the file is opened directly. Open the site from GitHub Pages or run python3 -m http.server in the folder.',
      radioOn: 'The radio: turn the office sound off', radioOff: 'The radio: turn the office sound on' }
  };
  let lang = store.get('lang') === 'en' ? 'en' : 'ar';
  const t = k => T[lang][k];
  const AR = {};
  $$('[data-i18n]').forEach(el => { if (!(el.dataset.i18n in AR)) AR[el.dataset.i18n] = el.textContent; });
  $$('[data-i18n-aria]').forEach(el => { AR['aria:' + el.dataset.i18nAria] = el.getAttribute('aria-label'); });
  $$('[data-i18n-alt]').forEach(el => { AR['alt:' + el.dataset.i18nAlt] = el.getAttribute('alt'); });

  // the language switch changes the words only, never the direction or the layout
  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      el.textContent = lang === 'en' ? (EN[k] || AR[k]) : AR[k];
    });
    $$('[data-i18n-aria]').forEach(el => {
      const k = el.dataset.i18nAria;
      el.setAttribute('aria-label', lang === 'en' ? (EN[k] || AR['aria:' + k]) : AR['aria:' + k]);
    });
    $$('[data-i18n-alt]').forEach(el => {
      const k = el.dataset.i18nAlt;
      el.setAttribute('alt', lang === 'en' ? (EN[k] || AR['alt:' + k]) : AR['alt:' + k]);
    });
    if (book && !book.classList.contains('is-closed')) setLine2();
    $('#compass-room').textContent = t('rooms')[current];
    updateRadioLabel();
    cairoTime();
    if (DATA) { renderSheets(); renderArchive(); renderPrints(); if (openId) fillProject(openId); }
  }
  $('.lang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('lang', lang); applyLang(); });

  const announce = msg => { const a = $('#announce'); a.textContent = ''; setTimeout(() => { a.textContent = msg; }, 60); };

  /* ---------- 2. data ---------- */
  let DATA = null;
  const P = () => (DATA ? DATA.projects : []);
  const byId = id => P().find(p => p.id === id);
  const title = p => (lang === 'en' ? p.title_en : p.title_ar) || p.title_ar;
  const summary = p => (lang === 'en' ? p.summary_en : p.summary_ar) || p.summary_ar || '';
  const typeOf = p => (lang === 'en' ? p.type_en : p.type) || p.type;
  const photos = p => { const m = p.media || {}; return [].concat(m.after || [], m.renders || [], m.drawings || []); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- 3. world: the turning prism ---------- */
  const world = $('#world'), ring = $('#ring'), rooms = $$('.room');
  const N = rooms.length, STEP = 360 / N;
  let W = innerWidth, R = 0, angle = 0, target = 0, vel = 0, raf = 0, last = 0, current = 0, wheelT = 0, wheelAcc = 0;
  const K = 95, C = 18.5;                                   // spring from the brief

  function layout() {
    W = innerWidth; R = W / (2 * Math.tan(Math.PI / N));   // apothem of an N-sided prism
    if (isFlat()) {
      rooms.forEach(r => { r.style.transform = ''; r.removeAttribute('data-off'); r.inert = false; r.style.removeProperty('--shade'); });
      ring.style.transform = '';
      return;
    }
    rooms.forEach((r, i) => { r.style.transform = `rotateY(${i * STEP}deg) translateZ(${R}px)`; });
    render();
  }

  function render() {
    const nearest = Math.round(angle / STEP) * STEP;
    const d = Math.min(Math.abs(angle - nearest), STEP / 2) / (STEP / 2);
    const pull = W * 0.5 * Math.sin(d * Math.PI / 2);       // the camera steps back while turning
    ring.style.transform = `translateZ(${(-R - pull).toFixed(1)}px) rotateY(${(-angle).toFixed(2)}deg)`;
    rooms.forEach((r, i) => {
      const rel = mod(i * STEP - angle + 180, 360) - 180;
      r.style.setProperty('--shade', (clamp(Math.abs(rel) / 100, 0, 1) * 0.32).toFixed(3));
      if (Math.abs(rel) > STEP * 1.05) r.setAttribute('data-off', ''); else r.removeAttribute('data-off');
    });
  }

  function tick(now) {
    const dt = Math.min(0.032, (now - (last || now)) / 1000 || 0.016); last = now;
    const steps = 2, h = dt / steps;
    for (let s = 0; s < steps; s++) { vel += (K * (target - angle) - C * vel) * h; angle += vel * h; }
    render();
    if (Math.abs(target - angle) < 0.05 && Math.abs(vel) < 0.08 && !wheelT) { angle = target; render(); raf = 0; last = 0; settle(); return; }
    raf = requestAnimationFrame(tick);
  }
  function start() {
    document.body.classList.add('moving'); H.setMoving(true);
    rooms.forEach(r => { r.inert = true; });
    if (reduced()) { angle = target; render(); settle(); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function settle() {
    const i = mod(Math.round(angle / STEP), N);
    const changed = i !== current;
    current = i;
    document.body.classList.remove('moving'); H.setMoving(false);
    rooms.forEach((r, k) => { r.inert = k !== i; if (k !== i) r.setAttribute('data-off', ''); });
    $('#compass-room').textContent = t('rooms')[i];
    $('.needle').style.transform = `rotate(${i * STEP}deg)`;
    const dot = $('.compass-dot'); dot.classList.remove('on'); void dot.offsetWidth; dot.classList.add('on');
    if (changed) { announce(t('arrive')[i]); H.success('turn'); }
    if (!$('.ov.open')) setHash(rooms[i].dataset.hash);
    H.roomArrived(i);
    if (i === 1) eagerImages();
    rooms[i].classList.add('arrived');
    if (afterSettle) { const f = afterSettle; afterSettle = null; f(); }
  }
  let afterSettle = null;

  function goRoom(i, then) {
    if (isFlat()) { rooms[i].scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); current = i; if (then) setTimeout(then, 400); return; }
    const want = i * STEP;
    const k = Math.round((target - want) / 360);
    const next = want + k * 360;
    afterSettle = then || null;
    if (Math.abs(next - angle) < 0.5 && !raf) { target = angle = next; settle(); return; }
    target = next; start();
  }

  // the wheel turns the world instead of scrolling the page
  world.addEventListener('wheel', e => {
    if (isFlat() || $('.ov.open')) return;
    e.preventDefault();
    let dy = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? -e.deltaX : e.deltaY;
    if (e.deltaMode === 1) dy *= 16;
    if (reduced()) {                                      // no turning: a still change of room
      wheelAcc += dy;
      clearTimeout(wheelT);
      wheelT = setTimeout(() => { wheelT = 0; if (Math.abs(wheelAcc) > 60) goRoom(mod(current + Math.sign(wheelAcc), N)); wheelAcc = 0; }, 160);
      return;
    }
    target += clamp(dy, -140, 140) * 0.22;
    clearTimeout(wheelT);
    wheelT = setTimeout(() => { wheelT = 0; target = Math.round(target / STEP) * STEP; afterSettle = null; start(); }, 160);
    start();
  }, { passive: false });

  // touch on a tablet: swipe up or down to turn
  let ty = null;
  world.addEventListener('touchstart', e => { if (!isFlat() && !$('.ov.open') && !e.target.closest('.book')) ty = e.touches[0].clientY; }, { passive: true });
  world.addEventListener('touchmove', e => {
    if (ty == null) return;
    const y = e.touches[0].clientY; target += (ty - y) * 0.35; ty = y;
    wheelT = 1; start();
  }, { passive: true });
  world.addEventListener('touchend', () => { if (ty == null) return; ty = null; wheelT = 0; target = Math.round(target / STEP) * STEP; start(); });

  // keyboard
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (closeTop()) e.preventDefault(); return; }
    if ($('.ov.open') || isFlat()) return;
    if (e.target.closest && e.target.closest('input,textarea,select,.book,.compass-menu,.pf-tabs,.mtable,.stops')) return;
    if (['ArrowDown', 'PageDown', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); goRoom(mod(current + 1, N)); }
    if (['ArrowUp', 'PageUp', 'ArrowRight'].includes(e.key)) { e.preventDefault(); goRoom(mod(current - 1, N)); }
  });

  /* ---------- 4. room 1: desk objects ---------- */
  function act(go, ev) {
    const pt = pointOf(ev);
    if (go === 'works') goRoom(1);
    else if (go === 'about') goRoom(2);
    else if (go === 'tools') openTools();
    else if (go === 'contact') openOverlay('contact', pt);
    else if (go === 'archive') openOverlay('archive', pt);
    else if (go === 'sound') toggleSound();
  }
  function pointOf(ev) {
    if (ev && ev.clientX != null && (ev.clientX || ev.clientY)) return { x: ev.clientX, y: ev.clientY };
    const el = ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect ? ev.currentTarget : null;
    if (el) { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    return { x: innerWidth / 2, y: innerHeight / 2 };
  }
  $$('[data-go]').forEach(el => {
    el.addEventListener('click', e => { e.preventDefault(); act(el.dataset.go, e); });
    if (el.getAttribute('role') === 'button') el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(el.dataset.go, e); }
    });
  });

  // labels show up as you come near; objects lean 1px toward the pointer (hint 9)
  const wide = $('.scene--wide');
  const deskObjs = $$('.obj', wide);
  const lblFor = id => $('.lbl[data-for="' + id + '"]', wide);
  let deskRaf = 0, pmx = 0, pmy = 0;
  wide.addEventListener('pointermove', e => {
    pmx = e.clientX; pmy = e.clientY;
    if (deskRaf) return;
    deskRaf = requestAnimationFrame(() => {
      deskRaf = 0;
      deskObjs.forEach(o => {
        const r = o.getBoundingClientRect();
        const dx = clamp(pmx, r.left, r.right) - pmx, dy = clamp(pmy, r.top, r.bottom) - pmy;
        const d = Math.hypot(dx, dy);
        const l = lblFor(o.id); if (l) l.classList.toggle('on', d < 120 || document.activeElement === o);
        if (!reduced() && o.id !== 'o-paper') {
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2, len = Math.hypot(pmx - cx, pmy - cy) || 1;
          o.style.transform = d < 60 ? `translate(${((pmx - cx) / len).toFixed(2)}px,${((pmy - cy) / len).toFixed(2)}px)` : '';
        }
      });
    });
  });
  wide.addEventListener('pointerleave', () => deskObjs.forEach(o => { o.style.transform = ''; const l = lblFor(o.id); if (l && document.activeElement !== o) l.classList.remove('on'); }));
  // keyboard focus on a drawn object: show its label and a dashed outline
  $$('.obj').forEach(o => {
    o.addEventListener('focus', () => {
      const l = o.id && lblFor(o.id); if (l) l.classList.add('on');
      try {
        const b = o.getBBox(), NS = 'http://www.w3.org/2000/svg', ring = document.createElementNS(NS, 'rect');
        ring.setAttribute('class', 'focus-ring');
        ['x', 'y', 'width', 'height'].forEach((k, j) => ring.setAttribute(k, [b.x - 8, b.y - 8, b.width + 16, b.height + 16][j]));
        ring.setAttribute('rx', 8); o.appendChild(ring);
      } catch (e) {}
    });
    o.addEventListener('blur', () => { const l = o.id && lblFor(o.id); if (l) l.classList.remove('on'); $$('.focus-ring', o).forEach(r => r.remove()); });
  });

  /* ---------- 5. room 2: drawing board ---------- */
  const ROT = [-0.6, 0.4, -0.3, 0.7, 0.5, -0.5, 0.3, -0.7];
  function renderSheets() {
    const list = $('#sheets'); if (!list) return;
    const feat = P().filter(p => p.featured).slice(0, 8);
    list.innerHTML = feat.map((p, i) => {
      const img = photos(p)[0];
      return `<li class="sheet" style="--r:${ROT[i % 8]}deg;--i:${i}">
        <span class="pin" aria-hidden="true"></span>
        <a class="sheet-paper" href="#work/${esc(p.id)}" data-work="${esc(p.id)}">
          <span class="mc tl"></span><span class="mc tr"></span><span class="mc bl"></span><span class="mc br"></span>
          <span class="sheet-img">${img ? `<img src="${esc(img)}" alt="${esc(title(p))}" loading="lazy" decoding="async">` : ''}</span>
          <span class="tb"><span class="tb-no">${esc(p.number)}</span><span class="tb-name">${esc(title(p))}</span><span class="tb-note">${esc(typeOf(p))}${p.year ? ' · ' + esc(p.year) : ''}${summary(p) ? ' · ' + esc(summary(p)) : ''}</span></span>
          <span class="lift" aria-hidden="true"></span>
        </a></li>`;
    }).join('');
    $$('.sheet-paper', list).forEach(a => a.addEventListener('click', e => { e.preventDefault(); openProject(a.dataset.work, pointOf(e), a); }));
  }
  function eagerImages() { $$('#sheets img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); }

  // a paper corner lifts when the pointer comes within 80 px of it (hint 2)
  let cornerRaf = 0;
  $('#room-works').addEventListener('pointermove', e => {
    if (cornerRaf) return;
    const x = e.clientX, y = e.clientY;
    cornerRaf = requestAnimationFrame(() => {
      cornerRaf = 0;
      $$('.sheet-paper').some(a => {
        const r = a.getBoundingClientRect();
        if (Math.hypot(x - r.left, y - r.bottom) < 80) { H.near('corner', $('.lift', a)); return true; }
        return false;
      });
    });
  });

  /* ---------- 6. overlays ---------- */
  const stack = [];
  function openOverlay(name, pt, from) {
    const el = $('#ov-' + name); if (!el) return;
    if (stack.includes(el)) return;
    closeMenu();
    pt = pt || { x: innerWidth / 2, y: innerHeight / 2 };
    el.style.setProperty('--ox', pt.x + 'px'); el.style.setProperty('--oy', pt.y + 'px');
    el._return = from || document.activeElement;
    el.hidden = false; void el.offsetWidth;
    el.classList.add('open');
    stack.push(el);
    document.body.classList.add('ov-open');
    world.inert = true;
    const h = $('h2', el); if (h) { h.tabIndex = -1; setTimeout(() => h.focus({ preventScroll: true }), reduced() ? 0 : 120); }
    if (name === 'contact') H.success('contact');
    if (name === 'archive') { H.success('archive'); setHash('archive'); }
    if (name === 'contact') setHash('contact');
  }
  function closeOverlay(el) {
    el = el || stack[stack.length - 1]; if (!el) return;
    stack.splice(stack.indexOf(el), 1);
    el.classList.remove('open');
    setTimeout(() => { if (!el.classList.contains('open')) el.hidden = true; }, reduced() ? 0 : 480);
    if (!stack.length) { document.body.classList.remove('ov-open'); world.inert = false; setHash(rooms[current].dataset.hash); }
    else if (stack[stack.length - 1].id === 'ov-archive') setHash('archive');
    if (el.id === 'ov-project') openId = null;
    const r = el._return; if (r && r.focus && document.contains(r)) setTimeout(() => r.focus({ preventScroll: true }), 30);
  }
  function closeTop() {
    if (menuOpen()) { closeMenu(true); return true; }
    const mlb = $('#mt-lightbox'); if (!mlb.hidden) { closeMlb(); return true; }
    const lb = $('#pf-lightbox'); if (!lb.hidden) { lb.hidden = true; $('.pf-zoom').focus(); return true; }
    if (stack.length) { closeOverlay(); return true; }
    return false;
  }
  $$('[data-close]').forEach(b => b.addEventListener('click', () => closeOverlay(b.closest('.ov'))));
  // focus stays inside the open overlay
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !stack.length) return;
    const top = stack[stack.length - 1];
    const lb = $('#pf-lightbox');
    const scope = !lb.hidden ? lb : top;
    const f = $$('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])', scope).filter(x => x.offsetParent !== null || x === document.activeElement);
    if (!f.length) return;
    const first = f[0], lastF = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !scope.contains(document.activeElement))) { e.preventDefault(); lastF.focus(); }
    else if (!e.shiftKey && (document.activeElement === lastF || !scope.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  });

  /* ---------- 7. project file ---------- */
  let openId = null;
  function openProject(id, pt, from) {
    const p = byId(id); if (!p) return;
    fillProject(id);
    openOverlay('project', pt, from);
    setHash('work/' + id);
    H.success('open-project');
    $$('.sheet').forEach(s => s.classList.toggle('is-current', $('.sheet-paper', s).dataset.work === id));
  }
  function fillProject(id) {
    const p = byId(id); if (!p) return;
    openId = id;
    $('#pf-no').textContent = p.number;
    $('#pf-title').textContent = title(p);
    $('#pf-en').textContent = lang === 'en' ? (p.code || '') : [p.title_en, p.code].filter(Boolean).join(' · ');
    const ph = photos(p);
    const main = $('#pf-img');
    const show = (src, i) => {
      main.src = src; main.alt = title(p) + ' · ' + (i + 1);
      $$('#pf-thumbs button').forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
    };
    $('#pf-thumbs').innerHTML = ph.length > 1 ? ph.map((s, i) => `<button type="button" aria-label="${esc(t('img'))} ${i + 1}"><img src="${esc(s)}" alt="" loading="lazy"></button>`).join('') : '';
    $$('#pf-thumbs button').forEach((b, i) => b.addEventListener('click', () => show(ph[i], i)));
    if (ph.length) show(ph[0], 0);
    $('.pf-photos').hidden = !ph.length;

    // only the tabs that have something in them
    const L = k => t(k);
    const panels = [];
    const rows = [
      [L('dType'), typeOf(p)], [L('dPlace'), lang === 'en' ? p.place_en || p.place : p.place], [L('dYear'), p.year],
      [L('dArea'), p.area_m2 ? p.area_m2 + ' m²' : null], [L('dStatus'), lang === 'en' ? p.status_en || p.status : p.status],
      [L('dClient'), p.client], [L('dTools'), (p.tools || []).length ? '<span class="chips">' + p.tools.map(x => `<span>${esc(x)}</span>`).join('') + '</span>' : null],
      [L('dCode'), p.code]
    ].filter(r => r[1]);
    panels.push({ key: 'data', label: L('tData'), html: '<dl class="pf-data">' + rows.map(r => `<dt>${esc(r[0])}</dt><dd>${String(r[1]).startsWith('<span') ? r[1] : esc(r[1])}</dd>`).join('') + '</dl>' });
    const problem = lang === 'en' ? p.problem_en : p.problem_ar;
    if (problem) panels.push({ key: 'problem', label: L('tProblem'), html: `<div class="pf-idea"><p>${esc(problem)}</p></div>` });
    const idea = lang === 'en' ? p.idea_en || p.idea_ar : p.idea_ar;
    if (idea) panels.push({ key: 'idea', label: L('tIdea'), html: `<div class="pf-idea"><p>${esc(idea)}</p></div>` });
    if ((p.decisions || []).length) panels.push({ key: 'dec', label: L('tDecisions'), html: '<ol class="pf-idea">' + p.decisions.map(d => `<li><p>${esc(d.text || d)}${d.why ? ' — ' + esc(d.why) : ''}</p></li>`).join('') + '</ol>' });
    if ((p.numbers || []).length) panels.push({ key: 'num', label: L('tNumbers'), html: '<dl class="pf-data">' + p.numbers.filter(n => n.source).map(n => `<dt>${esc(n.label)}</dt><dd>${esc(n.value)} <small>(${esc(n.source)})</small></dd>`).join('') + '</dl>' });
    const result = lang === 'en' ? p.result_en : p.result_ar;
    if (result) panels.push({ key: 'res', label: L('tResult'), html: `<div class="pf-idea"><p>${esc(result)}</p></div>` });

    const tabs = $('#pf-tabs'), box = $('#pf-panels');
    tabs.innerHTML = panels.map((x, i) => `<button type="button" role="tab" id="tab-${x.key}" aria-controls="pan-${x.key}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(x.label)}</button>`).join('');
    box.innerHTML = panels.map((x, i) => `<section class="pf-panel" role="tabpanel" id="pan-${x.key}" aria-labelledby="tab-${x.key}" ${i ? 'hidden' : ''}>${x.html}</section>`).join('');
    const btns = $$('button', tabs);
    const pick = i => {
      btns.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      $$('.pf-panel', box).forEach((s, k) => { s.hidden = k !== i; });
      flipSound();
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => pick(i));
      b.addEventListener('keydown', e => {
        const dir = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;   // RTL
        if (!dir) return;
        e.preventDefault(); const n = mod(i + dir, btns.length); pick(n); btns[n].focus();
      });
    });
    const all = P(), idx = all.indexOf(p);
    $('#pf-prev').onclick = () => fillAndHash(all[mod(idx - 1, all.length)].id);
    $('#pf-next').onclick = () => fillAndHash(all[mod(idx + 1, all.length)].id);
  }
  function fillAndHash(id) { fillProject(id); setHash('work/' + id); $('#ov-project .ov-in').scrollTop = 0; flipSound(); }
  $('.pf-zoom').addEventListener('click', () => {
    const lb = $('#pf-lightbox'); $('img', lb).src = $('#pf-img').src; $('img', lb).alt = $('#pf-img').alt;
    lb.hidden = false; $('button', lb).focus();
  });
  $('[data-close-lb]').addEventListener('click', () => { $('#pf-lightbox').hidden = true; $('.pf-zoom').focus(); });
  $('#pf-lightbox').addEventListener('click', e => { if (e.target.id === 'pf-lightbox') { e.currentTarget.hidden = true; $('.pf-zoom').focus(); } });

  /* ---------- 8. archive ---------- */
  let filter = 'all';
  const FILTERS = {
    all: () => true,
    built: p => !!p.status,
    interior: p => p.category === 'interior',
    wd: p => (p.tools || []).includes('Working Drawings') || (p.tags || []).includes('مخططات تنفيذية'),
    render: p => ((p.media || {}).renders || []).length > 0
  };
  function renderArchive() {
    const list = $('#arch-list'); if (!list) return;
    const items = P().filter(FILTERS[filter]);
    list.innerHTML = items.length ? items.map((p, i) => `<li style="--i:${i}"><a href="#work/${esc(p.id)}" data-work="${esc(p.id)}">
      <span class="a-no">${esc(p.number)}</span><span class="a-nm">${esc(title(p))}</span>
      <span class="a-ln">${esc(summary(p))}</span><span class="a-mt">${esc(typeOf(p))}${p.year ? ' · ' + esc(p.year) : ''}</span>
      <span class="a-op">${esc(t('open'))}</span></a></li>`).join('') : `<li class="arch-empty">${esc(t('empty'))}</li>`;
    $$('a', list).forEach(a => a.addEventListener('click', e => { e.preventDefault(); openProject(a.dataset.work, pointOf(e), a); }));
  }
  $$('.arch-filters button').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.f;
    $$('.arch-filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    renderArchive();
  }));

  /* ---------- 9. room 3: notebook ---------- */
  const book = $('#book'), leaves = $$('.leaf', book);
  const LAST = leaves.length - 1;                         // the back cover never turns
  let flipped = 0, busy = false;
  function zOrder(top) {
    leaves.forEach((l, i) => { l.style.zIndex = i === top ? 50 : (i < flipped ? i + 1 : leaves.length - i + 10); });
  }
  zOrder(-1);
  function setLine2() {
    const line = $('.room-hint[data-line="2"]');
    if (!line || line.classList.contains('gone')) return;
    line.textContent = lang === 'en' ? EN.hint2b : 'اقلب الصفحة';
  }
  function turn(dir, done) {          // dir +1 forward (page goes to the right), -1 back
    if (busy) return;
    const i = dir > 0 ? flipped : flipped - 1;
    if (i < 0 || i >= LAST) return;
    busy = true;
    zOrder(i);
    leaves[i].style.transform = '';
    leaves[i].classList.toggle('flipped', dir > 0);
    flipped += dir;
    book.classList.toggle('is-closed', flipped === 0);
    flipSound();
    if (i === 0 && dir > 0) { H.bookOpened(); H.success('open-book'); setLine2(); }
    else if (i > 0) H.success('flip');
    if (i === 0 && dir < 0) book.classList.add('is-closed');
    setTimeout(() => { busy = false; zOrder(-1); if (done) done(); }, reduced() ? 0 : 820);
  }
  function openBookTo(n) {            // n = how many leaves are turned
    const go = () => { if (flipped < n) turn(1, () => setTimeout(go, 60)); else if (flipped > n) turn(-1, () => setTimeout(go, 60)); };
    go();
  }
  function openTools() {
    if (isFlat()) {
      goRoom(2, () => { const p = $('#nb-strip [data-tools]'); if (p) p.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); });
      return;
    }
    goRoom(2, () => openBookTo(3));
  }
  $('.cover-open').addEventListener('click', e => { e.stopPropagation(); if (flipped === 0) turn(1); });
  book.addEventListener('keydown', e => {
    if (['ArrowLeft', 'PageDown'].includes(e.key) || (e.key === 'Enter' && flipped === 0)) { e.preventDefault(); turn(1); }
    if (['ArrowRight', 'PageUp'].includes(e.key)) { e.preventDefault(); turn(-1); }
  });

  // dragging the bottom-left corner turns the page; dragging the right page's corner turns it back
  let drag = null;
  book.addEventListener('pointerdown', e => {
    if (busy || flipped === 0 && !e.target.closest('.flip-corner')) return;
    const r = book.getBoundingClientRect(), pw = r.width / 2;
    const lx = e.clientX - r.left, ly = e.clientY - r.top;
    let dir = 0;
    if (lx < 90 && ly > r.height - 90 && flipped < LAST) dir = 1;
    else if (lx > r.width - 90 && ly > r.height - 90 && flipped > 0) dir = -1;
    if (!dir) return;
    const i = dir > 0 ? flipped : flipped - 1;
    drag = { dir, i, r, pw, x0: e.clientX, moved: false, ang: dir > 0 ? 0 : 180 };
    leaves[i].classList.add('dragging'); zOrder(i);
    book.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  book.addEventListener('pointermove', e => {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x0) > 4) drag.moved = true;
    const p = clamp((e.clientX - drag.r.left) / drag.r.width, 0, 1);
    drag.ang = p * 180;
    leaves[drag.i].style.transform = `rotateY(${drag.ang.toFixed(1)}deg)`;
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    leaves[d.i].classList.remove('dragging');
    leaves[d.i].style.transform = '';
    if (!d.moved) { turn(d.dir); return; }
    const forward = d.ang > 90;
    if (d.dir > 0 && forward) turn(1);
    else if (d.dir < 0 && !forward) turn(-1);
    else zOrder(-1);
  };
  book.addEventListener('pointerup', endDrag);
  book.addEventListener('pointercancel', endDrag);

  // phone: the same pages in reading order, swiped sideways
  function buildStrip() {
    const strip = $('#nb-strip'); if (!strip || strip.childElementCount) return;
    const order = [];
    leaves.slice(0, LAST).forEach((l, i) => { if (i === 0) order.push($('.front', l)); else order.push($('.front', l)); order.push($('.back', l)); });
    order.forEach(f => {
      const c = f.cloneNode(true);
      c.removeAttribute('id'); $$('[id]', c).forEach(x => x.removeAttribute('id'));
      if (f.id === 'page-tools') c.setAttribute('data-tools', '');
      $$('[data-i18n]', c).forEach(x => { /* keep keys so the language switch reaches the copies */ });
      strip.appendChild(c);
    });
  }

  // the polaroids can be moved around their page, like loose photos (kept for this visit only)
  $$('.book .pol').forEach(pol => {
    let st = null;
    pol.addEventListener('pointerdown', e => {
      if (isFlat()) return;
      e.stopPropagation(); e.preventDefault();
      const m = (pol.style.translate || '0px 0px').split(' ').map(parseFloat);
      st = { x: e.clientX - (m[0] || 0), y: e.clientY - (m[1] || 0) };
      pol.classList.add('held'); pol.setPointerCapture(e.pointerId);
    });
    pol.addEventListener('pointermove', e => {
      if (!st) return;
      const x = clamp(e.clientX - st.x, -120, 120), y = clamp(e.clientY - st.y, -90, 90);
      pol.style.translate = `${x}px ${y}px`;
    });
    const drop = () => { if (st) { st = null; pol.classList.remove('held'); } };
    pol.addEventListener('pointerup', drop); pol.addEventListener('pointercancel', drop);
  });

  /* ---------- 9b. room 4: the site walk ---------- */
  const stopBtns = $$('.stop');
  function showStop(n, focusBoard) {
    stopBtns.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.stop === n)));
    $$('#signboard .sc').forEach(sc => {
      const on = sc.classList.contains('sc-intro') ? n < 0 : +sc.dataset.stop === n;
      sc.hidden = !on; sc.classList.toggle('in', on && !reduced());
    });
    if (n >= 0) { H.success('stop'); flipSound(); }
  }
  stopBtns.forEach((b, i) => {
    b.addEventListener('click', () => showStop(+b.dataset.stop));
    b.addEventListener('keydown', e => {   // arrows walk along the path: right is earlier, left is later
      const dir = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
      if (!dir) return;
      e.preventDefault(); e.stopPropagation();
      const n = mod(i + dir, stopBtns.length); stopBtns[n].focus(); showStop(n);
    });
  });

  /* ---------- 9c. room 5: the sample table ---------- */
  const mtable = $('#mtable');
  const PRINT_POS = [[22, 4, 4], [40, 6, -6], [58, 3, 5], [74, 5, -4], [8, 38, -3], [30, 36, 6], [52, 34, -5], [70, 38, 8]];
  function renderPrints() {
    $$('.mt-print', mtable).forEach(x => x.remove());
    const rest = P().filter(p => !p.featured && photos(p).length).slice(0, PRINT_POS.length);
    rest.forEach((p, i) => {
      const [x, y, r] = PRINT_POS[i];
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mt-item mt-print'; b.dataset.work = p.id;
      b.style.cssText = `--x:${x}%;--y:${y}%;--r:${r}deg`;
      b.innerHTML = `<img src="${esc(photos(p)[0])}" alt="" loading="lazy" decoding="async"><span class="hand">${esc(title(p))}</span>`;
      b.setAttribute('aria-label', title(p));
      mtable.insertBefore(b, mtable.firstChild);
      makeMovable(b);
    });
  }
  let topZ = 10;
  function makeMovable(el) {
    let st = null;
    el.addEventListener('pointerdown', e => {
      if (isFlat() || e.button > 0) return;
      const tb = mtable.getBoundingClientRect(), r = el.getBoundingClientRect();
      st = { x: e.clientX, y: e.clientY, dx: parseFloat(el.style.getPropertyValue('--dx')) || 0, dy: parseFloat(el.style.getPropertyValue('--dy')) || 0, moved: false,
        minX: tb.left - r.left, maxX: tb.right - r.right, minY: tb.top - r.top, maxY: tb.bottom - r.bottom };
      el.setPointerCapture(e.pointerId); el.classList.add('held'); el.style.zIndex = ++topZ;
    });
    el.addEventListener('pointermove', e => {
      if (!st) return;
      const mx = e.clientX - st.x, my = e.clientY - st.y;
      if (Math.hypot(mx, my) > 5) st.moved = true;
      el.style.setProperty('--dx', (st.dx + clamp(mx, st.minX, st.maxX)).toFixed(0) + 'px');
      el.style.setProperty('--dy', (st.dy + clamp(my, st.minY, st.maxY)).toFixed(0) + 'px');
    });
    const drop = () => {
      if (!st) return;
      const moved = st.moved; st = null; el.classList.remove('held');
      if (moved) { el._dragged = true; setTimeout(() => { el._dragged = false; }, 0); H.success('drag'); }
    };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
    el.addEventListener('keydown', e => {   // a focused piece moves with the arrow keys
      const k = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
      if (!k) return;
      e.preventDefault(); e.stopPropagation();
      el.style.setProperty('--dx', ((parseFloat(el.style.getPropertyValue('--dx')) || 0) + k[0]) + 'px');
      el.style.setProperty('--dy', ((parseFloat(el.style.getPropertyValue('--dy')) || 0) + k[1]) + 'px');
      H.success('drag');
    });
    if (el.classList.contains('mt-print')) el.addEventListener('click', () => { if (!el._dragged) openMlb(el.dataset.work, el); });
  }
  $$('.mt-sample, .mt-fan', mtable).forEach(makeMovable);

  const mlb = $('#mt-lightbox');
  function openMlb(id, from) {
    const p = byId(id); if (!p) return;
    $('img', mlb).src = photos(p)[0]; $('img', mlb).alt = title(p);
    $('.mt-lb-cap', mlb).textContent = title(p);
    mlb.dataset.work = id; mlb._return = from;
    mlb.hidden = false; world.inert = true; document.body.classList.add('ov-open');
    $('[data-close-mlb]', mlb).focus();
  }
  function closeMlb() {
    mlb.hidden = true;
    if (!stack.length) { world.inert = false; document.body.classList.remove('ov-open'); }
    if (mlb._return && document.contains(mlb._return)) mlb._return.focus({ preventScroll: true });
  }
  $('[data-close-mlb]', mlb).addEventListener('click', closeMlb);
  mlb.addEventListener('click', e => { if (e.target === mlb) closeMlb(); });
  $('.mt-lb-open', mlb).addEventListener('click', () => { const id = mlb.dataset.work, from = mlb._return; closeMlb(); openProject(id, null, from); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || mlb.hidden) return;
    const f = $$('button', mlb), i = f.indexOf(document.activeElement);
    e.preventDefault(); f[mod(i + (e.shiftKey ? -1 : 1), f.length)].focus();
  });

  // the tape measure: pull its tab out, let go and it runs back in
  const tape = $('#tape'), tab = $('.tape-tab', tape), tapeRead = $('#tape-read');
  let pull = 8, tapeSt = null, tapeRaf = 0;
  const MAXPULL = () => Math.min(640, (tape.getBoundingClientRect().left - mtable.getBoundingClientRect().left) + 40);
  function setPull(px) {
    pull = clamp(px, 8, Math.max(60, MAXPULL()));
    tape.style.setProperty('--pull', pull.toFixed(0) + 'px');
    tapeRead.textContent = Math.round((pull - 8) / 5) + ' ' + t('cm');   // 5 px on screen = 1 cm on the tape
  }
  function tapeBack() {
    tape.classList.remove('pulling');
    if (reduced()) { setPull(8); return; }
    let v = 0;
    const step = () => { v += 2.2; setPull(pull - v); if (pull > 8) tapeRaf = requestAnimationFrame(step); else { tapeRaf = 0; snapSound(); } };
    tapeRaf = requestAnimationFrame(step);
  }
  tab.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation();
    cancelAnimationFrame(tapeRaf);
    tapeSt = { x: e.clientX, p: pull }; tape.classList.add('pulling');
    tab.setPointerCapture(e.pointerId);
  });
  tab.addEventListener('pointermove', e => { if (tapeSt) setPull(tapeSt.p + (tapeSt.x - e.clientX)); });
  const tapeUp = () => { if (!tapeSt) return; const far = pull > 40; tapeSt = null; if (far) H.success('drag'); tapeBack(); };
  tab.addEventListener('pointerup', tapeUp); tab.addEventListener('pointercancel', tapeUp);
  tab.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); tape.classList.add('pulling'); setPull(pull + 25); }
    if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); setPull(pull - 25); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapeBack(); }
  });
  tab.addEventListener('blur', () => { if (pull > 8) tapeBack(); });
  setPull(8);

  /* ---------- 10. contact rooftop: a few pixels of parallax ---------- */
  const ct = $('#ov-contact');
  ct.addEventListener('pointermove', e => {
    if (reduced()) return;
    const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
    $$('.par', ct).forEach(g => { const d = +g.dataset.depth; g.style.transform = `translate(${(-nx * d).toFixed(1)}px,${(-ny * d * 0.6).toFixed(1)}px)`; });
  });

  // the time in Cairo now, so a visitor abroad knows when a reply is likely
  function cairoTime() {
    const el = $('#ct-time'); if (!el) return;
    try {
      const tm = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo' }).format(new Date());
      el.textContent = (lang === 'en' ? 'Now in Cairo ' : 'الساعة دلوقتي في القاهرة ') + tm;
    } catch (e) { el.textContent = ''; }
  }
  cairoTime(); setInterval(cairoTime, 30000);

  /* ---------- 11. sound: one room tone from the radio, made in WebAudio ---------- */
  let ac = null, master = null, soundOn = false;
  function buildAudio() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ac = new AC();
    const len = ac.sampleRate * 6, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; lastOut = (lastOut + 0.02 * w) / 1.02; d[i] = lastOut * 3.2; }  // brown noise
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
    const hum = ac.createBiquadFilter(); hum.type = 'bandpass'; hum.frequency.value = 170; hum.Q.value = 0.8;
    const humGain = ac.createGain(); humGain.gain.value = 0.35;
    const lfo = ac.createOscillator(), lfoGain = ac.createGain(); lfo.frequency.value = 0.07; lfoGain.gain.value = 0.18;
    lfo.connect(lfoGain).connect(humGain.gain);
    master = ac.createGain(); master.gain.value = 0;
    src.connect(lp).connect(master);
    src.connect(hum).connect(humGain).connect(master);
    master.connect(ac.destination);
    src.start(); lfo.start();
    return true;
  }
  function toggleSound() {
    if (reduced()) return;                                  // no sound under reduced motion
    if (!ac && !buildAudio()) return;
    soundOn = !soundOn;
    if (ac.state === 'suspended') ac.resume();
    master.gain.setTargetAtTime(soundOn ? 0.12 : 0, ac.currentTime, 0.4);
    $$('.radio-lamp').forEach(l => l.classList.toggle('on', soundOn));
    updateRadioLabel();
    H.success('radio');
  }
  function updateRadioLabel() {
    $$('[data-go=sound]').forEach(o => { o.setAttribute('aria-pressed', soundOn); o.setAttribute('aria-label', soundOn ? t('radioOn') : t('radioOff')); });
  }
  // the tone grows as the pointer nears the radio
  addEventListener('pointermove', e => {
    if (!soundOn || !ac) return;
    const r = $('#o-radio').getBoundingClientRect();
    const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
    master.gain.setTargetAtTime(0.04 + 0.12 * (1 - Math.min(d / 1100, 1)), ac.currentTime, 0.5);
  }, { passive: true });
  // a page turning: a short soft burst, only when the radio is on
  function flipSound() {
    if (!soundOn || !ac) return;
    const n = ac.sampleRate * 0.16, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = ac.createBufferSource(); s.buffer = b;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.7;
    const g = ac.createGain(); g.gain.value = 0.05;
    s.connect(f).connect(g).connect(ac.destination); s.start();
  }
  // the tape running back in: a short metal zip, only when the radio is on
  function snapSound() {
    if (!soundOn || !ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.setValueAtTime(900, ac.currentTime); o.frequency.exponentialRampToValueAtTime(140, ac.currentTime + 0.12);
    g.gain.setValueAtTime(0.025, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.14);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.15);
  }
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : soundOn && ac.resume(); });

  /* ---------- 12. compass menu ---------- */
  const cBtn = $('.compass-btn'), cMenu = $('#compass-menu');
  const menuOpen = () => !cMenu.hidden;
  function closeMenu(focusBtn) { if (cMenu.hidden) return; cMenu.hidden = true; cBtn.setAttribute('aria-expanded', 'false'); if (focusBtn) cBtn.focus(); }
  cBtn.addEventListener('click', () => {
    const open = cMenu.hidden; cMenu.hidden = !open; cBtn.setAttribute('aria-expanded', String(open));
    if (open) $('a', cMenu).focus();
  });
  document.addEventListener('click', e => { if (!e.target.closest('.compass')) closeMenu(); });
  $$('a', cMenu).forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href');
    closeMenu();
    if (h.startsWith('#')) { e.preventDefault(); route(h.slice(1), a); }
  }));
  cMenu.addEventListener('keydown', e => {
    const links = $$('a', cMenu), i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); links[mod(i + 1, links.length)].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); links[mod(i - 1, links.length)].focus(); }
  });

  /* ---------- 13. router ---------- */
  function route(h, from) {
    h = decodeURIComponent(h || '');
    const work = h.match(/^work[\/-](.+)$/);
    if (work) { if (byId(work[1])) openProject(work[1], null, from); return; }
    if (h === 'contact') { openOverlay('contact', null, from); return; }
    if (h === 'archive') { openOverlay('archive', null, from); return; }
    while (stack.length) closeOverlay();
    const ri = rooms.findIndex(r => r.dataset.hash === h);
    if (ri > 0) goRoom(ri);
    else if (h === 'works') goRoom(1);
    else if (h === 'about') goRoom(2);
    else if (h === 'tools') openTools();
    else goRoom(0);
  }
  addEventListener('hashchange', () => route(location.hash.slice(1)));

  /* ---------- 14. phone layout & start ---------- */
  function flatMode() {
    const f = isFlat();
    document.body.classList.toggle('flat', f);
    layout();
    if (f) { buildStrip(); rooms.forEach(r => { r.inert = false; r.classList.add('arrived'); }); }
    else settleRooms();
  }
  function settleRooms() { rooms.forEach((r, k) => { r.inert = k !== current; if (k !== current) r.setAttribute('data-off', ''); else r.removeAttribute('data-off'); }); }
  matchMedia('(max-width: 759px)').addEventListener('change', flatMode);
  addEventListener('resize', () => { if (!isFlat()) layout(); });

  // phone: in flat mode the compass label follows scrolling
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting && isFlat()) { current = +en.target.dataset.room; $('#compass-room').textContent = t('rooms')[current]; $('.needle').style.transform = `rotate(${current * STEP}deg)`; }
    }), { threshold: 0.5 });
    rooms.forEach(r => io.observe(r));
  }

  function boot(data) {
    DATA = data;
    if (DATA) { renderSheets(); renderArchive(); renderPrints(); }
    else { const n = $('#board-note'); n.hidden = false; n.textContent = t('noData'); }
    applyLang();
    flatMode();
    H.watchFingers($$('.scene--tall .obj'));
    const h = location.hash.slice(1);
    if (h) route(h); else { settle(); }
    if (H.REVIEW) H.review(x => { if (x === 'open-book') { if (flipped === 0) turn(1); } else goRoom(x); });
    // after the first screen is up, fetch the sheet images too
    setTimeout(eagerImages, 2500);
  }

  fetch('data/projects.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(boot)
    .catch(() => boot(null));
})();
