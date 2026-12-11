/* Music and sound effects: recordings from the game 0 A.D. (Wildfire Games, CC BY-SA 3.0; see data/audio/LICENSE.txt),
   fetched from beside the page (DATA.audio) only once sound is on, and sounds made in the browser with Web Audio for the small things and
   wherever a recording cannot be played. It is modern game music for each era, not a reconstruction of ancient
   music. Off until the reader turns it on. Inlined into the page by the build. */
const Sound = (() => {
  let ctx = null, out, musicBus, sfxBus, wet, noiseBuf, timer = 0, band = null, eraId = "prehistory", on = false;
  const prefs = { music: true, sfx: true };
  const hz = semi => 220 * Math.pow(2, semi / 12);
  const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* One mood per era. `root` is in semitones from A3; `drum` and `tick` are 16 steps of an eighth note (x = hit, o = soft). */
  const MOODS = {
    prehistory: { bpm: 66, root: -7, scale: [0, 3, 5, 7, 10], lead: "flute", rest: .45, drone: [-12, -5], drum: "x.......o...o...", tick: "..........o....." },
    greeks:     { bpm: 84, root: -5, scale: [0, 2, 3, 5, 7, 9, 10], lead: "pluck", rest: .22, drone: [-12], drum: "o.......o.......", tick: "....o.......o..." },
    dacia:      { bpm: 78, root: -8, scale: [0, 2, 3, 5, 7, 8, 10], lead: "horn", rest: .5, drone: [-12, -5], drum: "x.....o.x.....o.", tick: "....o.......o..." },
    wars:       { bpm: 104, root: -9, scale: [0, 1, 4, 5, 7, 8, 10], lead: "brass", rest: .3, drone: [-12], drum: "x..ox.o.x..ox.oo", tick: "..o...o...o.o.oo", bass: "x...x...x...x.x." },
    roman:      { bpm: 92, root: -7, scale: [0, 2, 4, 5, 7, 9, 10], lead: "pluck", answer: "brass", rest: .24, drone: [-12, -5], drum: "x.......x.......", tick: "..o...o...o...o.", bass: "x.......o......." },
    late:       { bpm: 60, root: -10, scale: [0, 2, 3, 5, 7, 8, 11], lead: "bell", answer: "flute", rest: .5, drone: [-12, -5, 3], drum: "x...............", tick: "................" },
  };

  /* ---- The recordings. Which track and which background belong to an era: change them here. ---- */
  const TRACKS = { prehistory: "music-prehistory", greeks: "music-greeks", dacia: "music-dacia", wars: "music-wars", roman: "music-roman", late: "music-late" };
  const BEDS = { prehistory: "bed-day", greeks: "bed-wave", dacia: "bed-day", wars: "bed-wind", roman: "bed-day", late: "bed-wind" };
  /* An effect is a list of [takes, delay in seconds, loudness]: one of the takes is picked each time. */
  const HOOF = ["hoof-1", "hoof-2", "hoof-3"], STEP = ["step-1", "step-2"], SWORD = ["sword-1", "sword-2"];
  const SAMPLED = {
    roll: [[["alarm-attack"], 0, .8]],
    horn: [[["alarm-victory"], 0, .65]],
    wrong: [[["alarm-defeat"], 0, .7]],
    clash: [[SWORD, 0, .9], [["shield-1"], .22, .8], [SWORD, .48, .65]],
    fire: [[["fire"], 0, .6]],
    hooves: [[HOOF, 0, .8], [HOOF, .55, .6]],
    march: [[STEP, 0, .8], [STEP, .3, .5]],
    build: [[["wood"], 0, .8], [["stone"], .28, .8], [["wood"], .56, .7]],
    water: [[["splash"], 0, .7]],
  };
  /* DATA.audio holds each recording's address (a file beside the page), fetched the first time it is needed. */
  const recorded = name => typeof DATA !== "undefined" && DATA.audio && DATA.audio[name];
  const fetchBytes = name => fetch(DATA.audio[name]).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)));
  /* Effects and backgrounds are short and are unpacked into memory; the music is long and is played as it is read. */
  const buffers = new Map(), loading = new Map(), players = new Map();
  function load(name) {
    if (!recorded(name)) return Promise.resolve(null);
    if (!loading.has(name)) loading.set(name, fetchBytes(name).then(buf => new Promise((ok, no) => ctx.decodeAudioData(buf, ok, no))).then(b => (buffers.set(name, b), b)).catch(() => null));
    return loading.get(name);
  }
  function player(name) {
    if (!recorded(name)) return null;
    if (!players.has(name)) {
      const el = new Audio(DATA.audio[name]);
      el.loop = true; el.preload = "auto";
      const gain = ctx.createGain(); gain.gain.value = 0;
      ctx.createMediaElementSource(el).connect(gain); gain.connect(musicBus);
      players.set(name, { el, gain });
    }
    return players.get(name);
  }
  function fade(param, to, secs) { const t = ctx.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.linearRampToValueAtTime(to, t + secs); }
  /* The background of the era (birds, water or wind), under the effects switch. */
  let bed = null;
  function setBed() {
    const want = on && prefs.sfx ? BEDS[eraId] : null;
    if (bed && bed.name === want) return;
    if (bed) { const old = bed; bed = null; fade(old.gain.gain, 0, 1.6); if (old.src) old.src.stop(ctx.currentTime + 1.7); }
    if (!want) return;
    const mine = bed = { name: want, gain: ctx.createGain(), src: null };
    mine.gain.gain.value = 0; mine.gain.connect(sfxBus);
    load(want).then(b => {
      if (!b || bed !== mine) return;
      const s = mine.src = ctx.createBufferSource(); s.buffer = b; s.loop = true;
      s.connect(mine.gain); s.start(); fade(mine.gain.gain, .35, 2.5);
    });
  }

  function init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.connect(ctx.destination);
    out = ctx.createGain(); out.gain.value = .9; out.connect(comp);
    musicBus = ctx.createGain(); musicBus.gain.value = prefs.music ? .5 : 0; musicBus.connect(out);
    sfxBus = ctx.createGain(); sfxBus.gain.value = prefs.sfx ? .65 : 0; sfxBus.connect(out);
    /* A hall made of decaying noise. */
    wet = ctx.createConvolver();
    const len = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    wet.buffer = ir;
    const wetGain = ctx.createGain(); wetGain.gain.value = .28; wet.connect(wetGain); wetGain.connect(out);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    return true;
  }

  /* An envelope into `bus`, with a share sent to the hall. */
  function env(t, peak, attack, dur, bus, send = .5) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + .02, dur));
    g.connect(bus);
    if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(wet); }
    return g;
  }
  function osc(type, f, t, dur, dest, detune = 0) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(t + dur + .05); return o;
  }
  const filter = (type, f, q, dest) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(dest); return b; };
  function noise(t, dur, type, f, q, peak, bus, attack = .005, sweepTo, send = .25) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const b = filter(type, f, q, env(t, peak, attack, dur, bus, send));
    if (sweepTo) b.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    s.connect(b); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  function drum(t, peak, f, bus) {
    const o = osc("sine", f, t, .5, env(t, peak, .004, .45, bus, .35));
    o.frequency.exponentialRampToValueAtTime(f * .45, t + .22);
    noise(t, .09, "lowpass", 900, .7, peak * .35, bus);
  }
  /* A plucked string (Karplus–Strong), kept once made. */
  const strings = new Map();
  function pluck(f, t, peak, bus) {
    const key = Math.round(f);
    if (!strings.has(key)) {
      const sr = ctx.sampleRate, n = Math.floor(sr * 1.8), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), p = Math.round(sr / f);
      for (let i = 0; i < n; i++) d[i] = i <= p ? Math.random() * 2 - 1 : .498 * (d[i - p] + d[i - p - 1]);
      strings.set(key, buf);
    }
    const s = ctx.createBufferSource(); s.buffer = strings.get(key);
    s.connect(filter("lowpass", 3200, .5, env(t, peak, .003, 1.6, bus, .6))); s.start(t); s.stop(t + 1.8);
  }
  function voice(kind, f, t, dur, peak, bus) {
    if (kind === "pluck") return pluck(f, t, peak * 1.5, bus);
    if (kind === "bell") { [[1, 1], [2.76, .35], [5.4, .12]].forEach(([m, a]) => osc("sine", f * m * 2, t, 3, env(t, peak * a, .005, 3 / m, bus, .8))); return; }
    if (kind === "flute") {
      const o = osc("sine", f * 2, t, dur, env(t, peak, .12, dur, bus, .8)), lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = 5; depth.gain.value = f * .012; lfo.connect(depth); depth.connect(o.frequency); lfo.start(t); lfo.stop(t + dur);
      noise(t, dur, "bandpass", f * 4, 3, peak * .09, bus, .1);
      return;
    }
    /* horn and brass: two detuned saws behind a filter that opens as the note starts */
    const brass = kind === "brass", b = filter("lowpass", f * 1.5, 1, env(t, peak * .42, brass ? .04 : .18, dur, bus, .55));
    b.frequency.linearRampToValueAtTime(f * (brass ? 5 : 2.6), t + (brass ? .06 : .3));
    osc("sawtooth", f, t, dur, b, -6); osc("sawtooth", f, t, dur, b, 6);
  }

  /* The era's recording; if it cannot be played, the page makes its own music. */
  function startBand() {
    const p = player(TRACKS[eraId]);
    if (!p) return startSynth();
    const mine = band = { player: p };
    clearTimeout(p.rest);
    p.el.play().then(() => { if (band === mine) fade(p.gain.gain, 1, 2.5); })
      .catch(err => { if (band === mine && err.name !== "AbortError") { band = null; startSynth(); } });
  }
  /* Music made here: a drone, drums, and a melody built from a short phrase played A A B A. */
  function startSynth() {
    const m = MOODS[eraId] || MOODS.prehistory, t = ctx.currentTime;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 2.5); g.connect(musicBus);
    const drones = m.drone.flatMap(semi => [-4, 4].map(cents => {
      const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), v = ctx.createGain();
      o.type = "sawtooth"; o.frequency.value = hz(m.root + semi); o.detune.value = cents; lp.type = "lowpass"; lp.frequency.value = 340; v.gain.value = .05 / Math.sqrt(m.drone.length);
      o.connect(lp); lp.connect(v); v.connect(g); o.start(t); return o;
    }));
    const rnd = seeded([...eraId].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
    const phrase = () => { let at = 2; return Array.from({ length: 16 }, (_, i) => { if (i % 8 && rnd() < m.rest) return null; at = Math.max(0, Math.min(9, at + Math.round(rnd() * 4 - 2))); return i === 15 ? 0 : at; }); };
    const A = phrase(), B = phrase();
    band = { g, drones, m, step: 0, next: t + .15, song: [A, A, B, A] };
  }
  function stopBand() {
    if (!band) return;
    const old = band, t = ctx.currentTime; band = null;
    if (old.player) {
      const p = old.player;
      fade(p.gain.gain, 0, 1.6); p.rest = setTimeout(() => p.el.pause(), 1750);
      return;
    }
    old.g.gain.cancelScheduledValues(t); old.g.gain.setValueAtTime(old.g.gain.value, t); old.g.gain.linearRampToValueAtTime(0.0001, t + 1.6);
    old.drones.forEach(o => o.stop(t + 1.7));
    setTimeout(() => old.g.disconnect(), 2200);
  }
  function schedule() {
    if (!band || band.player || ctx.state !== "running") return;
    const b = band, m = b.m, eighth = 30 / m.bpm;
    if (b.next < ctx.currentTime) b.next = ctx.currentTime + .05;
    while (b.next < ctx.currentTime + .4) {
      const s = b.step % 16, bar = Math.floor(b.step / 16), part = bar % 4, t = b.next;
      if (m.drum[s] !== ".") drum(t, m.drum[s] === "x" ? .5 : .24, 92, b.g);
      if (m.tick[s] !== ".") noise(t, .07, "highpass", 5200, .8, .07, b.g);
      if (m.bass && m.bass[s] !== ".") voice("horn", hz(m.root - 12), t, eighth * 1.7, m.bass[s] === "x" ? .3 : .18, b.g);
      /* Every fourth time round, the melody rests for two bars and only the drone and drums carry on. */
      const note = b.song[part][s];
      if (note !== null && !(Math.floor(bar / 8) % 4 === 3 && bar % 8 < 2)) {
        const kind = m.answer && Math.floor(bar / 4) % 2 ? m.answer : m.lead, len = b.song[part][s + 1] === null ? eighth * 2.6 : eighth * 1.3;
        voice(kind, hz(m.root + m.scale[note % m.scale.length] + 12 * Math.floor(note / m.scale.length)), t, kind === "pluck" ? 1.4 : len, .16, b.g);
      }
      b.next += eighth; b.step++;
    }
  }

  /* Effects. Each takes the start time. */
  const FX = {
    click: t => noise(t, .04, "bandpass", 2400, 2, .25, sfxBus, .002, 0, 0),
    whoosh: t => noise(t, .7, "bandpass", 300, 1.2, .3, sfxBus, .3, 1700),
    horn: t => [[0, -5, .5], [.42, -5, .25], [.66, 2, 1.3]].forEach(([d, n, l]) => voice("brass", hz(n), t + d, l, .5, sfxBus)),
    roll: t => { for (let i = 0; i < 12; i++) drum(t + i * .055, .12 + i * .03, 110, sfxBus); drum(t + .72, .8, 70, sfxBus); },
    clash: t => [0, .19, .45].forEach((d, k) => {
      noise(t + d, .12, "highpass", 3000, .7, .5 - k * .1, sfxBus);
      [1, 1.47, 2.09, 2.93].forEach((r, i) => osc("square", (520 + k * 70) * r, t + d, .5, filter("highpass", 900, .5, env(t + d, .09 / (i + 1), .002, .45, sfxBus, .5))));
    }),
    coin: t => [0, .09].forEach((d, i) => [1976, 2637, 3951].forEach(f => osc("sine", f * (1 + i * .06), t + d, .6, env(t + d, .12, .002, .5, sfxBus, .4)))),
    gold: t => [0, 4, 7, 12, 16, 19].forEach((n, i) => voice("bell", hz(n), t + i * .07, 1, .14, sfxBus)),
    build: t => [0, .26, .52].forEach(d => { noise(t + d, .09, "bandpass", 1700, 4, .6, sfxBus); drum(t + d, .25, 170, sfxBus); }),
    hooves: t => { for (let i = 0; i < 12; i++) noise(t + i * .13 + (i % 3) * .035, .06, "bandpass", 620 + (i % 3) * 180, 5, .55 - Math.abs(i - 6) * .05, sfxBus); },
    march: t => { for (let i = 0; i < 8; i++) { noise(t + i * .27, .13, "lowpass", 700, .8, .4, sfxBus); noise(t + i * .27 + .05, .07, "highpass", 4200, 1, .08, sfxBus); } },
    fire: t => { noise(t, 1.8, "lowpass", 900, .6, .28, sfxBus, .3); for (let i = 0; i < 26; i++) noise(t + Math.random() * 1.7, .02, "highpass", 2600, 1, .18 + Math.random() * .3, sfxBus, .001); },
    water: t => { for (let i = 0; i < 14; i++) { const d = Math.random() * 1.1, o = osc("sine", 500 + Math.random() * 700, t + d, .12, env(t + d, .08, .01, .12, sfxBus, .5)); o.frequency.exponentialRampToValueAtTime(1500, t + d + .1); } noise(t, 1.3, "bandpass", 700, .8, .12, sfxBus, .3); },
    scratch: t => [0, .17, .3, .52, .66].forEach(d => noise(t + d, .1, "bandpass", 3400, 3, .22, sfxBus, .02)),
    bell: t => voice("bell", hz(-12), t, 3, .45, sfxBus),
    drip: t => [0, .5].forEach((d, i) => { const o = osc("sine", 900 - i * 250, t + d, .2, env(t + d, .3, .004, .2, sfxBus, 1)); o.frequency.exponentialRampToValueAtTime(1700 - i * 400, t + d + .08); }),
    chime: t => [7, 12].forEach((n, i) => pluck(hz(n), t + i * .12, .35, sfxBus)),
    border: t => { drum(t, .7, 62, sfxBus); noise(t, 1.1, "lowpass", 160, .7, .45, sfxBus, .25); voice("bell", hz(-5), t + .25, 2, .14, sfxBus); },
    right: t => [0, 4, 7, 12].forEach((n, i) => pluck(hz(n), t + i * .09, .6, sfxBus)),
    near: t => [0, 7].forEach((n, i) => pluck(hz(n), t + i * .12, .5, sfxBus)),
    wrong: t => [-9, -12].forEach((n, i) => voice("horn", hz(n), t + i * .22, .4, .4, sfxBus)),
    /* Stingers, as in strategy games: a short phrase of brass, horns and drums for a war, a death, a peace or a new era.
       The era's music steps back while one plays (duck). Made here, not taken from any game. */
    war: t => { duck(t, 3.2); for (let i = 0; i < 10; i++) drum(t + i * .06, .1 + i * .035, 82, sfxBus); drum(t + .62, .9, 55, sfxBus);
      [[0, [-17, -10, -5], .5], [.62, [-17, -9, -5], .45], [1.05, [-19, -12, -7, 0], 1.9]].forEach(([d, ch, l]) => ch.forEach(n => voice("brass", hz(n), t + .1 + d, l, .3, sfxBus))); drum(t + 1.15, .8, 50, sfxBus); },
    lament: t => { duck(t, 4.5); [[0, [-12, -5, 0, 3]], [1.6, [-14, -7, -2, 3]], [3.0, [-12, -5, 0, 3]]].forEach(([d, ch], k) => ch.forEach(n => voice("horn", hz(n), t + d, k === 2 ? 2.6 : 1.7, .26, sfxBus)));
      voice("bell", hz(-12), t + .05, 3, .3, sfxBus); voice("bell", hz(-12), t + 3, 3, .22, sfxBus); },
    peace: t => { duck(t, 3.5); [-12, -5, 0, 4, 7].forEach((n, i) => voice("horn", hz(n), t + i * .05, 3, .2, sfxBus)); [0, 4, 7, 12, 16].forEach((n, i) => pluck(hz(n), t + .2 + i * .16, .5, sfxBus)); voice("bell", hz(12), t + 1.1, 2, .1, sfxBus); },
    era: t => { duck(t, 4); drum(t, .9, 58, sfxBus); [[0, [-12, -5, 0], .55], [.5, [-10, -3, 2], .5], [1.0, [-12, -5, 0, 4, 7], 2.6]].forEach(([d, ch, l]) => ch.forEach(n => voice("brass", hz(n), t + d, l, .26, sfxBus)));
      drum(t + 1, .8, 52, sfxBus); voice("bell", hz(7), t + 1.05, 2.5, .12, sfxBus); },
  };
  /* The era's music (recording or the page's own) steps back under a stinger and comes back. */
  function duck(t, secs) { const g = musicBus.gain, was = prefs.music ? .5 : 0; if (!was) return; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.15, t + .25); g.setValueAtTime(.15, t + secs); g.linearRampToValueAtTime(was, t + secs + 1.8); }

  const running = () => on && ctx && ctx.state === "running";
  function play(name, delay = 0) {
    if (!running() || !prefs.sfx) return;
    const t = ctx.currentTime + .02 + delay, parts = SAMPLED[name]?.map(([takes, at, loud]) => [buffers.get(takes[Math.random() * takes.length | 0]), at, loud]);
    if (!parts || parts.some(p => !p[0])) { if (FX[name]) FX[name](t); return; }
    parts.forEach(([buffer, at, loud]) => {
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buffer; g.gain.value = loud; s.connect(g); g.connect(sfxBus); s.start(t + at);
    });
  }
  function setEra(id) {
    if (!MOODS[id] || id === eraId) return;
    eraId = id;
    if (band) { stopBand(); startBand(); }
    if (ctx && on) setBed();
  }
  /* Must be called from a click or key press the first time: browsers do not allow sound before that. */
  function setOn(v) {
    if (v && !ctx && !init()) return false;
    on = v;
    if (!ctx) return on;
    if (on) {
      ctx.resume();
      /* While the click still counts, every effect is unpacked and every track is touched once, silently: some
         phones let a recording start later only if it was started by a tap before. */
      Object.values(SAMPLED).flat().forEach(([takes]) => takes.forEach(load));
      Object.values(TRACKS).forEach(n => { const p = player(n); if (p && TRACKS[eraId] !== n) p.el.play().then(() => { if (band?.player !== p) p.el.pause(); }).catch(() => {}); });
      if (!band) startBand();
      setBed();
      timer ||= setInterval(schedule, 120);
    } else {
      stopBand(); setBed(); clearInterval(timer); timer = 0;
      setTimeout(() => { if (!on) ctx.suspend(); }, 1900);
    }
    return on;
  }
  function set(key, v) {
    prefs[key] = v;
    if (!ctx) return;
    (key === "music" ? musicBus : sfxBus).gain.setTargetAtTime(v ? (key === "music" ? .5 : .65) : 0, ctx.currentTime, .1);
    if (key === "sfx") setBed();
  }
  document.addEventListener("visibilitychange", () => {
    if (!ctx || !on) return;
    if (document.hidden) { ctx.suspend(); players.forEach(p => p.el.pause()); }
    else { ctx.resume(); band?.player?.el.play().catch(() => {}); }
  });
  return { play, setEra, setOn, set, get on() { return on; }, get state() { return ctx ? ctx.state : "none"; }, get era() { return eraId; },
    get playing() { return [...players].filter(([, p]) => !p.el.paused).map(([n, p]) => n + " " + p.el.currentTime.toFixed(1) + "s gain " + p.gain.gain.value.toFixed(2)); },
    get background() { return bed && bed.src ? bed.name : null; }, get unpacked() { return [...buffers.keys()]; } };
})();

/* For checking from the browser console: fetches and unpacks every recording and reports its length, without needing a click. */
window.soundCheck = async function () {
  const out = {};
  for (const [name, url] of Object.entries(DATA.audio || {})) {
    try { const c = new OfflineAudioContext(1, 1, 44100); out[name] = +(await c.decodeAudioData(await (await fetch(url)).arrayBuffer())).duration.toFixed(2); }
    catch (e) { out[name] = "failed: " + e.message; }
  }
  return { recordings: out, state: Sound.state, era: Sound.era, playing: Sound.playing, background: Sound.background, unpacked: Sound.unpacked.length };
};
