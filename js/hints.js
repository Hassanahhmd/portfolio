/* =========================================================
   hints.js · "the small signs"
   A new visitor learns what to do from a tiny movement of
   something that already lives in the scene: a pencil tip,
   a paper corner, a pin, the compass needle, lamp light.
   Each sign is a row in TABLE; the engine below reads it.

   Rules (from the brief):
   - at most 2 signs on screen; the same sign never twice in a row
   - each sign at most 3 times per visit and once per 30 s
   - a sign that taught its move is gone for good  (hint.<name>.done)
   - 6 s idle → one sign (the room's main one), then 8 s of quiet
   - after 3 successful moves → quiet (dust and lamp only) until a new room
   - second visit within 24 h → only the compass needle moves (hint.visit)
   - hidden tab → everything pauses
   - reduced motion → a still 2 px dot on the object's edge for 2 s
   - never while the camera is turning
   - ?hints=all plays every sign once, for review
   ========================================================= */
(function () {
  'use strict';

  /* ---------- storage that never throws ---------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  const qs = (s, r) => (r || document).querySelector(s);
  const qsa = (s, r) => Array.from((r || document).querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const REVIEW = params.get('hints') === 'all';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = () => matchMedia('(max-width: 759px)').matches;

  /* ---------- the table ---------- */
  // els: what moves · dur: one cycle in ms · room: where it lives (-1 = everywhere)
  // teaches: which successful move retires it for good · every/times: repeats
  const TABLE = {
    pencil:  { room: 0, els: () => qsa('#pencil, .scene--wide .ink-dot'), dur: 2400, teaches: 'turn', primary: true },
    corner:  { room: 1, els: () => qsa('.sheet .lift').slice(0, 1), dur: 900, teaches: 'flip', primary: true, alsoRoom: 2,
               elsRoom2: () => qsa('.leaf:not(.flipped):not(.leaf--last) .flip-corner').slice(0, 1) },
    pins:    { room: 1, els: () => qsa('.sheet .pin'), dur: 3200, stagger: 120, perVisitOnce: true },
    finger:  { room: -1, phoneOnly: true, dur: 1600 },
    needle:  { room: -1, els: () => qsa('.compass .needle'), dur: 450, free: true },
    lamp:    { room: 0, els: () => qsa('.scene--wide .lamp-light'), dur: 16000, teaches: 'turn', idleAfter: 4000 },
    radio:   { room: 0, els: () => qsa('.defs .radio-lamp, .defs .radio-knob'), dur: 700, teaches: 'radio', every: 12000, times: 2 },
    sticky:  { room: 2, els: () => qsa('.leaf:not(.flipped) .sticky').slice(0, 1), dur: 1700, every: 9000, times: 2, needsBook: true }
  };

  /* ---------- state ---------- */
  const S = {
    room: 0, moving: false, paused: false, bookOpen: false,
    onScreen: new Set(), lastName: null,
    count: {}, last: {}, successes: 0,
    quiet: store.get('hint.quiet') === '1',
    oneShot: false,           // after quiet, a new room may show one sign once
    lastInput: Date.now(), idleFired: false, idleQuietUntil: 0,
    secondVisit: false, timers: [], fingerShown: new Set(), fingerCount: +(store.sget('hint.finger.n') || 0),
    linesGone: new Set()
  };

  // second visit within 24 h: only the needle
  (function visit() {
    const prev = +(store.get('hint.visit') || 0), now = Date.now();
    if (prev && now - prev < 864e5 && !store.sget('hint.thisVisit')) S.secondVisit = true;
    if (prev && now - prev >= 864e5) store.set('hint.quiet', '0'), (S.quiet = false);
    if (!store.sget('hint.thisVisit')) store.set('hint.visit', String(now));
    if (S.secondVisit) store.sset('hint.second', '1');
    if (store.sget('hint.second') === '1') S.secondVisit = true;
    store.sset('hint.thisVisit', '1');
  })();

  const isDone = n => !REVIEW && store.get('hint.' + n + '.done') === '1';
  const later = (fn, ms) => { const t = setTimeout(fn, ms); S.timers.push(t); return t; };

  /* ---------- may this sign play now? ---------- */
  function allowed(name, opts) {
    const h = TABLE[name]; if (!h) return false;
    if (REVIEW && opts && opts.review) return true;
    if (S.paused || S.moving || document.hidden) return false;
    if (h.free) return true;                          // the needle is always allowed
    if (isDone(name)) return false;
    if (S.secondVisit) return false;
    if (S.quiet && !(opts && opts.oneShot && S.oneShot)) return false;
    if (h.phoneOnly !== !!phone() && h.phoneOnly) return false;
    if (phone() && !h.phoneOnly) return false;        // phones get the drawn finger only
    if (h.room !== -1 && h.room !== S.room && !(h.alsoRoom === S.room)) return false;
    if (h.needsBook && !S.bookOpen) return false;
    if (h.perVisitOnce && store.sget('hint.' + name + '.visit')) return false;
    if ((S.count[name] || 0) >= 3) return false;
    if (S.last[name] && Date.now() - S.last[name] < 30000 && !(opts && opts.repeat)) return false;
    if (S.onScreen.size >= 2) return false;
    if (S.lastName === name && S.onScreen.size && !(opts && opts.repeat)) return false;
    return true;
  }

  /* ---------- run one cycle ---------- */
  function play(name, opts) {
    opts = opts || {};
    if (!allowed(name, opts)) return false;
    const h = TABLE[name];
    let els = opts.els || (h.alsoRoom === S.room && h.elsRoom2 ? h.elsRoom2() : (h.els ? h.els() : []));
    if (!els.length) return false;
    S.count[name] = (S.count[name] || 0) + 1;
    S.last[name] = Date.now();
    S.lastName = name;
    S.onScreen.add(name);
    if (opts.oneShot) S.oneShot = false;
    if (h.perVisitOnce) store.sset('hint.' + name + '.visit', '1');

    if (reduced()) {                                  // still dot, no motion
      const el = els[0], r = el.getBoundingClientRect();
      const dot = document.createElement('i');
      dot.className = 'hint-dot';
      dot.style.left = (r.left + window.scrollX - 4) + 'px';
      dot.style.top = (r.top + window.scrollY + r.height / 2) + 'px';
      document.body.appendChild(dot);
      later(() => { dot.remove(); S.onScreen.delete(name); }, 2000);
      return true;
    }
    els.forEach((el, i) => {
      const go = () => { el.classList.remove('h-run'); void el.getBoundingClientRect(); el.classList.add('h-run'); };
      h.stagger ? later(go, i * h.stagger) : go();
    });
    later(() => { els.forEach(el => el.classList.remove('h-run')); S.onScreen.delete(name); },
      h.dur + (h.stagger ? h.stagger * els.length : 0));
    return true;
  }

  /* ---------- a sign learned its move: gone for good ---------- */
  function retire(name) {
    store.set('hint.' + name + '.done', '1');
    const h = TABLE[name];
    if (h && h.els) h.els().forEach(el => el.classList.remove('h-run'));
  }

  /* ---------- successful moves ---------- */
  // kind: turn · open-project · flip · open-book · radio · contact · archive
  function success(kind) {
    Object.keys(TABLE).forEach(n => { if (TABLE[n].teaches === kind) retire(n); });
    const line = { turn: 0, 'open-project': 1, flip: 2, stop: 3, drag: 4 }[kind];   // each room's line goes when its own move is learned
    if (line != null) hideLine(line);
    S.successes++;
    if (S.successes >= 3 && !S.quiet) { S.quiet = true; store.set('hint.quiet', '1'); }
  }

  /* the one handwritten line per room, gone after the first success there */
  function hideLine(room) {
    if (S.linesGone.has(room)) return;
    S.linesGone.add(room);
    qsa('.room-hint[data-line="' + room + '"]').forEach(el => el.classList.add('gone'));
  }

  /* ---------- rooms ---------- */
  function roomArrived(i) {
    S.room = i;
    S.idleFired = false;
    play('needle');
    if (S.quiet) S.oneShot = true;
    if (phone()) return;
    if (i === 0) later(() => play('pencil', { oneShot: true }), 1200);
    if (i === 1) later(() => play('pins', { oneShot: true }), 250);
  }

  function setMoving(v) { S.moving = v; }
  function bookOpened() {
    S.bookOpen = true;
    if (phone()) return;
    later(() => play('sticky'), 2500);
    later(() => play('sticky', { repeat: true }), 2500 + TABLE.sticky.every);
  }

  /* proximity: the pointer came within 80 px of a paper corner */
  function near(name, el) { play(name, { els: [el] }); }

  /* ---------- idle: one sign, then 8 s quiet ---------- */
  function input() { S.lastInput = Date.now(); S.idleFired = false; }
  ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev =>
    addEventListener(ev, input, { passive: true }));

  setInterval(() => {
    if (S.paused || document.hidden || S.moving || S.idleFired) return;
    const idle = Date.now() - S.lastInput;
    if (Date.now() < S.idleQuietUntil) return;
    let picked = null;
    if (S.room === 0 && idle >= TABLE.lamp.idleAfter && !isDone('lamp')) picked = 'lamp';
    else if (idle >= 6000) picked = S.room === 0 ? 'pencil' : (S.room === 1 ? 'corner' : (S.bookOpen ? 'corner' : null));
    if (picked && play(picked)) { S.idleFired = true; S.idleQuietUntil = Date.now() + 8000 + (TABLE[picked].dur || 0); }
  }, 500);

  /* radio: after 12 s, twice, 12 s apart */
  later(() => { play('radio'); later(() => play('radio', { repeat: true }), TABLE.radio.every); }, 12000);

  /* ---------- phone: the drawn finger, once per object, 2 per visit ---------- */
  function watchFingers(targets) {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting || !phone()) return;
        const t = en.target;
        if (S.fingerShown.has(t) || S.fingerCount >= 2 || S.secondVisit || isDone('finger')) return;
        later(() => {
          if (S.fingerCount >= 2 || S.onScreen.size >= 2 || document.hidden) return;
          const f = qs('.finger'); if (!f) return;
          const host = f.parentElement.getBoundingClientRect(), r = t.getBoundingClientRect();
          f.style.left = (r.left - host.left + r.width / 2 - 12) + 'px';
          f.style.top = (r.top - host.top + r.height / 2) + 'px';
          S.fingerShown.add(t); S.fingerCount++; store.sset('hint.finger.n', String(S.fingerCount));
          if (reduced()) return;
          S.onScreen.add('finger');
          f.classList.remove('h-run'); void f.offsetWidth; f.classList.add('h-run');
          later(() => { f.classList.remove('h-run'); S.onScreen.delete('finger'); }, 1600);
        }, 1000);
      });
    }, { threshold: .8 });
    targets.forEach(t => io.observe(t));
  }

  /* ---------- hidden tab: zero work ---------- */
  document.addEventListener('visibilitychange', () => {
    S.paused = document.hidden;
    document.body.classList.toggle('paused', document.hidden);
  });

  /* ---------- review mode: ?hints=all ---------- */
  function review(go) {
    const steps = [
      [0, () => play('pencil', { review: true })], [0, () => play('lamp', { review: true })], [0, () => play('radio', { review: true })],
      [1, () => play('pins', { review: true })], [1, () => play('corner', { review: true })],
      [2, () => { go('open-book'); }], [2, () => play('sticky', { review: true })],
      [2, () => play('corner', { review: true, els: qsa('.leaf:not(.flipped):not(.leaf--last) .flip-corner').slice(0, 1) })]
    ];
    let t = 1200;
    steps.forEach(([room, fn]) => {
      later(() => { if (S.room !== room) go(room); }, t);
      t += 1300;
      later(() => { S.onScreen.clear(); fn(); }, t);
      t += 2600;
    });
  }

  window.Hints = { play, success, roomArrived, setMoving, bookOpened, near, watchFingers, review, REVIEW, hideLine };
})();
