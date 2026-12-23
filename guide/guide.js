// The cartoon architect: he knows which page he is on, asks three questions, and writes the WhatsApp message.
// He is a block in the page with a place of its own, so he never covers anything.
// One file with no libraries, used by the studio, the home walk and the portfolio (which keeps a copy of this folder).
//   <site-guide lang="ar" page="projects"></site-guide>   on a project: project="its title" status="built" project-id="..."
import { lines, words } from "./lines.js?v=1";

const HERE = new URL(".", import.meta.url).href;
const VERSION = "1";
const PHONE = "201096978258";
const STORE = "lds-guide";
const RETURN_AFTER = 30 * 60 * 1000;
const STEPS = ["type", "area", "when"];
const LOOKS = ["wink", "wow", "think", "glance"];
const EYES = [[193, 224, 55, 37, 226.7, 243.7], [320, 228, 55, 36, 345, 246.7]];
const REACH = { x: 10, y: 6 };

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const read = (area, key) => { try { return JSON.parse(area.getItem(key)) ?? {}; } catch { return {}; } };
const write = (area, key, value) => { try { area.setItem(key, JSON.stringify(value)); } catch { /* private window: he only forgets */ } };
const track = (name, params = {}) => { window.gtag?.("event", name, params); window.clarity?.("event", name); };
const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };

const eye = ([x, y, w, h, cx, cy]) => `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" fill="url(#white)"/>
<g class="pupil"><g transform="translate(${cx} ${cy})"><circle r="16.5" fill="url(#iris)"/><circle cx="6" cy="-6" r="4" fill="#fff"/></g></g>
<path class="lid" d="M${x - 8} ${y - 60}h${w + 16}v52q${-(w + 16) / 2} 10 ${-(w + 16)} 0z" fill="url(#skin)" stroke="#1d120d" stroke-width="4"/>`;

const FACE = `<svg viewBox="0 0 600 600" aria-hidden="true"><defs>
<radialGradient id="iris"><stop offset=".46" stop-color="#160d09"/><stop offset=".6" stop-color="#5b2c14"/><stop offset=".86" stop-color="#6d3518"/><stop offset="1" stop-color="#20100a"/></radialGradient>
<linearGradient id="white" x2="0" y2="1"><stop stop-color="#b9b0aa"/><stop offset=".45" stop-color="#efe9e4"/></linearGradient>
<linearGradient id="skin" x2="0" y2="1"><stop stop-color="#a86238"/><stop offset="1" stop-color="#c27c4e"/></linearGradient></defs>
${EYES.map(eye).join("")}<image href="${HERE}face/face.webp?v=${VERSION}" width="600" height="600"/></svg>`;

const SOUND = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path class="wave" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;

const STYLE = `
:host{container-type:inline-size;--paper:#fffdf8;--ink:#1b202c;--soft:#525866;--line:#ddd7c6;--orange:#ff8f3a;--navy:#22365f;display:block;max-width:44rem;color:var(--ink);font-size:15px;line-height:1.65;text-align:start;text-shadow:none}
:host([hidden]){display:none}@media print{:host{display:none!important}}
*{box-sizing:border-box;margin:0}button,a{font:inherit;color:inherit;cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent}
:focus-visible{outline:3px solid var(--orange);outline-offset:2px}
.card{display:flex;align-items:flex-start;gap:14px;padding:14px 16px;border-radius:20px;background:var(--paper);border:1px solid var(--line)}
.me{flex:none;position:relative;width:84px;height:96px;cursor:pointer}
.me::before{content:"";position:absolute;inset:auto 0 0;height:84px;border-radius:50%;background:linear-gradient(160deg,#ffbd63,#ff8f3a)}
.head{position:absolute;inset:0;overflow:hidden;border-radius:0 0 42px 42px}
.head>*{position:absolute;inset:auto auto -4px 50%;width:104px;height:104px;max-width:none;margin-left:-52px;display:block}
.head img{opacity:0}.head[data-look] img[data-on]{opacity:1}.head[data-look] svg{opacity:0}
.lid{transition:transform .07s ease-in}.head[data-shut] .lid{transform:translateY(46px)}
.pupil{transition:transform .12s ease-out}
.talking .head{animation:talk .42s ease-in-out infinite alternate;transform-origin:50% 100%}
@keyframes talk{from{transform:rotate(-1.5deg)}to{transform:rotate(1.5deg) scaleY(1.025)}}
.body{flex:1;min-width:0}
.top{display:flex;align-items:flex-start;gap:8px}.top>div{flex:1;min-width:0}
.about{font-size:13px;color:var(--soft)}.about:empty{display:none}
.text{text-wrap:pretty}.text:focus{outline:0}
.sound{flex:none;display:grid;place-items:center;width:44px;height:44px;margin:-4px 0;padding:0;border:1px solid var(--line);border-radius:50%;background:#fff;color:var(--navy)}.sound:hover{border-color:var(--orange)}.sound[aria-pressed=true]{background:var(--orange);color:var(--ink)}
.row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.row:empty{display:none}
.chip,.go,.link{min-height:44px;padding:0 16px;border-radius:99px;display:inline-flex;align-items:center;justify-content:center}
.chip{border:1px solid var(--line);background:#fff}.chip:hover,.chip[aria-pressed=true]{border-color:var(--orange);background:#fff1e2}
.go{border:0;background:var(--orange);color:var(--ink);font-weight:600}.go:hover{background:#ffa055}
.link{border:0;background:none;padding:0 6px;color:var(--soft);text-decoration:underline;text-underline-offset:4px;text-align:start}
.note{margin-top:10px;padding:10px 12px;border-radius:12px;background:#efebe1;font-size:13.5px;white-space:pre-line;overflow-wrap:anywhere}
:host([page=walk]){max-width:none}:host([page=walk]) .card{max-width:60rem;min-height:92px;margin:auto;padding:8px 16px;border:0;border-radius:0;background:none}
:host([page=walk]) .note{max-height:20dvh;overflow:auto}
@media(max-width:480px){.card{gap:10px;padding:12px}.me{width:64px;height:74px}.me::before{height:64px}.head{border-radius:0 0 32px 32px}.head>*{width:80px;height:80px;margin-left:-40px}:host([page=walk]) .card{min-height:112px;padding:8px 12px;font-size:14px;line-height:1.55}}
@container(max-width:320px){.card{flex-direction:column;gap:6px}.me{width:56px;height:64px}.me::before{height:56px}.head>*{width:70px;height:70px;margin-left:-35px}.body{width:100%}}
@media(max-height:480px){:host([page=walk]) .card{min-height:72px;padding-block:4px}:host([page=walk]) .me{width:56px;height:64px}:host([page=walk]) .me::before{height:56px}:host([page=walk]) .head>*{width:70px;height:70px;margin-left:-35px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;

class SiteGuide extends HTMLElement {
  static observedAttributes = ["lang", "page", "project"];
  #memory = read(localStorage, STORE);
  #returning = Date.now() - (this.#memory.last ?? Infinity) > RETURN_AFTER;
  #timers = {};
  #key = "hello";
  #busy = false; // a question or the finished message is up
  #audio = null;
  #aloud = false; // the walk keeps reading room by room after one press
  #room = null;
  #off = new AbortController();

  get #ar() { return this.getAttribute("lang") !== "en"; }
  get #w() { return words[this.#ar ? "ar" : "en"]; }
  get #walk() { return this.getAttribute("page") === "walk"; }

  connectedCallback() {
    if (!this.shadowRoot) this.#build();
    this.#off = new AbortController();
    const on = { signal: this.#off.signal, passive: true };
    for (const type of ["pointermove", "pointerdown"]) addEventListener(type, (event) => this.#look(event), on);
    document.addEventListener("visibilitychange", () => document.hidden && this.#hush(), on);
    this.#remember({});
    this.#blink();
    this.#arrive();
  }

  disconnectedCallback() {
    this.#off.abort();
    this.#hush();
    this.sight?.disconnect();
    Object.values(this.#timers).forEach(clearTimeout);
  }

  attributeChangedCallback(_name, before, after) {
    if (this.shadowRoot && this.isConnected && before !== after) this.#arrive();
  }

  #later(name, wait, act) { clearTimeout(this.#timers[name]); this.#timers = { ...this.#timers, [name]: setTimeout(act, wait) }; }
  #remember(changes) { this.#memory = { ...read(localStorage, STORE), last: Date.now(), ...changes }; write(localStorage, STORE, this.#memory); }

  #build() {
    this.me = make("div", { className: "me", innerHTML: `<span class="head">${FACE}</span>`, onclick: () => this.sound.click() });
    this.head = this.me.firstElementChild;
    this.pupils = [...this.head.querySelectorAll(".pupil")];
    this.sound = make("button", { type: "button", className: "sound", innerHTML: SOUND, onclick: () => this.#toggle() });
    this.about = make("p", { className: "about" });
    this.text = make("p", { className: "text", tabIndex: -1 });
    this.row = make("div", { className: "row" });
    const body = make("div", { className: "body" }, make("div", { className: "top" }, make("div", {}, this.about, this.text), this.sound), this.row);
    this.card = make("div", { className: "card" }, this.me, body);
    this.card.setAttribute("role", "group");
    this.attachShadow({ mode: "open" }).append(make("style", { textContent: STYLE }), this.card);
    // the pages have keyboard shortcuts of their own, and his buttons are not part of them
    this.addEventListener("keydown", (event) => { if (!["Tab", "Escape"].includes(event.key)) event.stopPropagation(); });
  }

  /** A new page, project or language. */
  #arrive() {
    const project = this.getAttribute("project");
    this.card.dir = this.#ar ? "rtl" : "ltr";
    this.card.lang = this.#ar ? "ar" : "en";
    this.card.setAttribute("aria-label", this.#w.group);
    this.#busy = false;
    if (this.#walk) return this.#say(this.#roomLine());
    if (project) this.#remember({ seen: { title: project, id: this.getAttribute("project-id"), url: location.pathname + location.search + location.hash } });
    this.#say(this.#lineFor());
    this.#whenSeen();
  }

  #lineFor() {
    const page = this.getAttribute("page") ?? "";
    if (this.#returning && !read(sessionStorage, STORE).greeted) return "back";
    if (this.hasAttribute("project")) return "project";
    return page in lines ? page : "hello";
  }
  #roomLine() { return this.#room in lines ? this.#room : "walk"; }

  /** The first time he comes into view he reacts, and only then does a returning visitor count as greeted. */
  #whenSeen() {
    this.sight?.disconnect();
    this.sight = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      this.sight.disconnect();
      if (this.#key === "back") write(sessionStorage, STORE, { greeted: true });
      this.#later("greet", 600, () => this.#show(this.#key === "estimator" ? "think" : "wink", 1300));
    }, { threshold: 0.6 });
    this.sight.observe(this);
  }

  /** Shows a line with what can be done next. */
  #say(key) {
    const w = this.#w, { answers = {}, seen } = this.#memory;
    const project = this.getAttribute("project"), status = w.status[this.getAttribute("status")];
    this.#busy = false;
    this.#put(key, key === "project" && project ? [project, status].filter(Boolean).join(w.comma) : w.name);
    if (this.#walk && key !== "end") return;
    const label = STEPS.some((step) => answers[step]) ? w.resume : key === "end" ? w.yes : w.start;
    this.row.append(this.#button("go", label, () => { track("guide_open", { page: this.getAttribute("page") ?? "" }); this.#ask(); }));
    if (key === "back" && seen && seen.title !== project) this.row.append(this.#lastProject(seen));
  }

  #button(className, textContent, onclick) { return make("button", { type: "button", className, textContent, onclick }); }

  /** A link to the project seen last. A page that opens projects in place listens for "guide-open" and does it itself. */
  #lastProject({ title, url, id }) {
    const onclick = (event) => { if (!this.dispatchEvent(new CustomEvent("guide-open", { detail: id, cancelable: true }))) event.preventDefault(); };
    return make("a", { className: "link", href: url, textContent: `${this.#w.last} ${title}`, onclick });
  }

  #put(key, about) {
    this.#hush();
    this.#key = key;
    this.about.textContent = about;
    this.text.textContent = lines[key][this.#ar ? 0 : 1];
    this.card.querySelector(".note")?.remove();
    this.row.replaceChildren();
    this.#label();
    if (this.#walk && this.#aloud) this.#speak();
  }

  /** Asks the next question that has no answer, or shows the finished message. */
  #ask(step = STEPS.find((name) => !this.#memory.answers?.[name])) {
    if (!step) return this.#finish();
    const w = this.#w, index = STEPS.indexOf(step), chosen = this.#memory.answers?.[step];
    this.#busy = true;
    this.#put(step, w.count(index + 1, STEPS.length));
    w.choices[step].forEach((label, at) => {
      const chip = this.#button("chip", label, () => this.#answer(step, at + 1));
      chip.setAttribute("aria-pressed", String(chosen === at + 1));
      this.row.append(chip);
    });
    if (index) this.row.append(this.#button("link", w.back, () => this.#ask(STEPS[index - 1])));
    this.#addSkip();
    this.text.focus({ preventScroll: true });
  }

  /** In the walk the questions can be put away, and the picture gets its room back. */
  #addSkip() { if (this.#walk) this.row.append(this.#button("link", this.#w.skip, () => { this.#say(this.#roomLine()); document.querySelector("canvas")?.focus(); })); }

  #answer(step, value) {
    this.#remember({ answers: { ...this.#memory.answers, [step]: value } });
    track("guide_answer", { step, value });
    if (step === "area" && value === words.ar.choices.area.length) this.#show("wow", 1300);
    this.#ask(STEPS[STEPS.indexOf(step) + 1]);
  }

  #message() {
    const w = this.#w, { answers, seen } = this.#memory, picked = (step) => w.choices[step][answers[step] - 1];
    const from = this.#walk ? w.fromWalk : seen ? `${w.fromProject} ${seen.title}` : "";
    return [w.greet, "", ...STEPS.map((step) => `• ${w.labels[step]}: ${picked(step)}`), ...(from ? [`• ${from}`] : []), "", w.ending].join("\n");
  }

  #finish() {
    const w = this.#w, message = this.#message();
    this.#busy = true;
    this.#put("done", w.name);
    this.#show("wink", 1800);
    this.row.before(make("p", { className: "note", textContent: message }));
    this.row.append(
      make("a", { className: "go", href: `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`, target: "_blank", rel: "noopener noreferrer", textContent: w.send, onclick: () => track("guide_whatsapp", { page: this.getAttribute("page") ?? "" }) }),
      this.#button("link", w.change, () => this.#ask(STEPS[0])),
    );
    this.#addSkip();
    this.text.focus({ preventScroll: true });
  }

  // ---- the walk calls these
  /** A room was entered: he says what is in it, unless he is in the middle of a question. */
  room(name) { this.#room = name; if (!this.#busy) this.#say(this.#roomLine()); }
  /** Most of the home was seen: would you like one? */
  end() { if (this.#busy) return; this.#say("end"); this.#show("wink", 1600); }

  // ---- voice: only after a press
  #toggle() {
    this.#aloud = !this.#audio;
    if (this.#audio) this.#hush(); else this.#speak();
  }
  #speak() {
    // one player for every line: a phone lets it go on speaking after the first press
    this.player ??= new Audio();
    const audio = this.player, key = this.#key, ended = () => { if (this.#audio && this.#key === key) this.#hush(); };
    audio.src = `${HERE}voice/${this.#ar ? "ar" : "en"}/${key}.mp3?v=${VERSION}`;
    this.#audio = audio;
    audio.onended = ended;
    audio.onerror = ended;
    audio.play().catch(ended);
    this.#label();
  }
  #hush() { if (!this.#audio) return; this.#audio.pause(); this.#audio = null; this.#label(); }
  #label() {
    const on = !!this.#audio, label = on ? this.#w.stop : this.#w.listen;
    this.sound.setAttribute("aria-pressed", String(on));
    this.sound.setAttribute("aria-label", label);
    this.sound.title = label;
    this.me.classList.toggle("talking", on);
  }

  // ---- face
  #preload() {
    if (this.loaded) return;
    this.loaded = true;
    for (const look of LOOKS) { const img = make("img", { alt: "", src: `${HERE}face/${look}.webp?v=${VERSION}` }); img.dataset.look = look; this.head.append(img); }
  }
  async #show(look, time) {
    this.#preload();
    const img = this.head.querySelector(`img[data-look=${look}]`);
    try { await img.decode(); } catch { return; }
    this.head.querySelectorAll("img").forEach((other) => other.toggleAttribute("data-on", other === img));
    this.head.dataset.look = look;
    this.#later("look", time, () => delete this.head.dataset.look);
  }
  #look(event) {
    if (calm.matches || this.frame ) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      const box = this.me.getBoundingClientRect(), dx = event.clientX - (box.left + box.width / 2), dy = event.clientY - (box.top + box.height * 0.4);
      const far = Math.hypot(dx, dy) || 1, pull = Math.min(1, far / 160);
      this.#aim((dx / far) * pull * REACH.x, (dy / far) * pull * REACH.y);
      this.#later("rest", 4000, () => this.#aim(0, 0));
    });
  }
  #aim(x, y) { for (const pupil of this.pupils) pupil.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  #blink() {
    this.#later("blink", 2400 + Math.random() * 3600, () => {
      if (!calm.matches && !document.hidden) { this.head.dataset.shut = ""; setTimeout(() => delete this.head.dataset.shut, 130); }
      this.#blink();
    });
  }
}
if (!customElements.get("site-guide")) customElements.define("site-guide", SiteGuide);
