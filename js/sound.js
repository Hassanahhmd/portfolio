/* The studio sound: a quiet room, a slow warm chord and a pen on paper now and then.
   Everything is synthesised here, so there is no audio file to download, and nothing plays until it is asked for. */
window.StudioSound = (() => {
  const VOLUME = 0.9, FADE_IN_S = 0.4, FADE_OUT_S = 0.25;
  const CHORD_HZ = [146.8, 220, 277.2];
  const REST_AFTER_MS = 1500;   // the fade is over by then
  let ctx = null, master = null, on = false, penTimer = 0, restTimer = 0;

  function noise(seconds, shape) {
    const length = Math.round(ctx.sampleRate * seconds), buffer = ctx.createBuffer(1, length, ctx.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = shape(Math.random() * 2 - 1, i, length);
    const source = ctx.createBufferSource(); source.buffer = buffer;
    return source;
  }
  function filter(type, hz) { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; return f; }
  function gain(value) { const g = ctx.createGain(); g.gain.value = value; return g; }

  function startRoom() {
    let last = 0;
    const room = noise(4, white => { last = (last + 0.02 * white) / 1.02; return last * 3.2; });
    room.loop = true;
    room.connect(filter('lowpass', 700)).connect(gain(0.32)).connect(master);
    room.start();
  }
  function startChord() {
    const pad = gain(0.05), breath = ctx.createOscillator(), depth = gain(0.03);
    breath.frequency.value = 0.07;
    breath.connect(depth).connect(pad.gain); breath.start();
    pad.connect(master);
    CHORD_HZ.forEach((hz, i) => {
      const note = ctx.createOscillator();
      note.type = i ? 'sine' : 'triangle'; note.frequency.value = hz; note.detune.value = (i - 1) * 6;
      note.connect(pad); note.start();
    });
  }
  function penStroke() {
    const stroke = noise(0.45, (white, i, n) => white * Math.sin(Math.PI * i / n) * (0.6 + 0.4 * Math.sin(i / 300)));
    stroke.connect(filter('bandpass', 3200)).connect(gain(0.05)).connect(master);
    stroke.start();
  }
  function draw() {
    clearTimeout(penTimer);
    if (!on || document.hidden) return;
    penStroke();
    penTimer = setTimeout(draw, 2500 + Math.random() * 5000);
  }

  /* returns what is really playing: a browser without Web Audio stays off */
  function set(next) {
    if (next && !ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      ctx = new Context();
      master = gain(0); master.connect(ctx.destination);
      startRoom(); startChord();
    }
    on = next;
    if (!ctx) return on;
    clearTimeout(restTimer);
    if (on) ctx.resume(); else restTimer = setTimeout(() => ctx.suspend(), REST_AFTER_MS);   // off is off: nothing left running
    master.gain.setTargetAtTime(on ? VOLUME : 0, ctx.currentTime, on ? FADE_IN_S : FADE_OUT_S);
    draw();
    return on;
  }
  /* no sound from a tab nobody is looking at */
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !on) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
    draw();
  });
  /* a phone call or a locked screen can stop the sound for good: the next touch brings it back */
  document.addEventListener('pointerdown', () => { if (on && ctx.state !== 'running') ctx.resume(); }, { passive: true });
  return { set, isOn: () => on };
})();
