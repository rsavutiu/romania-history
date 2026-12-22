/* The moving and playable parts: effects on the map, chapter cards, the story mode and its "find it on the map" questions.
   Inlined into the page by the build, after sound.js, inside the same block as the rest of the page's script. */
const NS = "http://www.w3.org/2000/svg";
const layer = (id, on = svg) => { const g = document.createElementNS(NS, "g"); g.id = id; on.appendChild(g); return g; };
/* The burst where an event is reached lies on the see-through map too: its dozens of moving sparks would otherwise
   make the browser paint the whole map again on every frame for seconds. */
const walkG = layer("walk", walkSvg), fxG = layer("fx", walkSvg), quizG = layer("quizmarks");
const wide = () => matchMedia("(min-width: 700px)").matches;
/* The figures that move by themselves are redrawn about 30 times a second at most (15 on touch screens, which are
   mostly phones: each step redraws the whole map), not at all while the reader moves the map (mapLive) or has
   scrolled it away, and not during the first moments while the page is still settling. Their loops keep running and
   ask here before drawing. */
const touchScreen = matchMedia("(pointer: coarse)").matches, STEP_MS = touchScreen ? 62.5 : 31.25, FLOW_MS = touchScreen ? 250 : 62.5;
if (touchScreen) document.documentElement.classList.add("calm");
let mapSeen = true;
const ticks = {}, ambientFrom = performance.now() + 1500;
/* A figure's place is written only when it has changed: every write makes the browser restyle it. */
const put = (el, t) => { if (el._t === t) return; el._t = t; if (touchScreen) el._p = t.slice(10, -1).split(" ").map(Number); else el.setAttribute("transform", t); };
const drawNow = (loop, now) => { const slot = Math.floor(now / STEP_MS); if (mapLive || !mapSeen || now < ambientFrom || slot === ticks[loop]) return false; ticks[loop] = slot; return true; };
/* Every pixel-art step (walking frames, flags, flames, ships) changes on one beat of 125 ms, set here by script rather
   than by CSS animations: a running CSS animation makes the browser produce a frame on every refresh of the screen, 60
   a second, each paying for style, layout checks and a commit although the pictures change only 8 times a second. The
   figures' own loops likewise wake on their step (nextStep), not on every refresh. */
const BEAT = 125;
/* The loops get the time of the call, not the frame's time stamp, which can fall just before the step they waited for. */
const laterStep = (fn, ms = STEP_MS) => setTimeout(() => requestAnimationFrame(() => fn(performance.now())), ms - performance.now() % ms + 1);
/* On touch screens all loops of one step run in one frame, and what they moved is then painted once (paintFigures). */
const stepFns = new Set();
const nextStep = !touchScreen ? laterStep : (fn, ms = STEP_MS) => {
  if (ms !== STEP_MS) return laterStep(fn, ms);
  /* No animation frame is asked for: it would make the browser go through the page although nothing in it changes. */
  if (!stepFns.size) setTimeout(() => { const l = [...stepFns], now = performance.now(); stepFns.clear(); l.forEach(f => f(now)); if (!mapLive) paintFigures(now); }, ms - performance.now() % ms + 1);
  stepFns.add(fn);
};
/* Strips of eight 64-pixel frames (class "strip"), each with its own offset in frames (data-o). Raid fires stand still
   on touch screens. */
function stepStrips(n) {
  /* The walking figures' frames too, here on the beat rather than only in their loops, which rest while the map is
     zoomed or dragged: the men keep walking on the spot instead of freezing. A column that pauses (.still) stands. */
  for (const img of walkSvg.querySelectorAll("image[data-f]")) {
    if (img.closest(".still")) continue;
    const x = -(n % +img.dataset.f) * +img.dataset.w;
    if (img._x !== x) { img._x = x; img.setAttribute("x", x); }
  }
  for (const img of document.querySelectorAll("image.strip")) {
    if (touchScreen && img.closest(".raid")) continue;
    const x = -((n + (+img.dataset.o || 0)) % 8) * 64;
    if (img._x !== x) { img._x = x; img.setAttribute("x", x); }
  }
}
/* A walking figure's frame (strips of DATA.march, `frames` frames `w` wide). */
const stepSprite = (m, n) => { if (touchScreen || !m.img || !m.name) return; const s = DATA.march[m.name], x = -(n % s.frames) * s.w; if (m.img._x !== x) { m.img._x = x; m.img.setAttribute("x", x); } };
const beatOf = now => Math.floor(now / BEAT);
(function beat() {
  if (touchScreen) { if (!reduce && !document.hidden && mapSeen && (mapLive || !stepFns.size)) paintFigures(performance.now()); }
  else if (!reduce && !document.hidden) requestAnimationFrame(now => stepStrips(beatOf(now)));
  setTimeout(beat, BEAT - performance.now() % BEAT + 1);
})();
/* A line's points, sampled once: a figure walking, riding or sailing along it reads its place from this table instead
   of asking the browser (getPointAtLength) several times a frame, which was the costliest part of the animations on
   phones. A line must not change its shape after it is first used here. */
const tracks = new WeakMap();
function track(line) {
  if (tracks.has(line)) return tracks.get(line);
  const len = line.getTotalLength(), n = Math.max(2, Math.ceil(len / 1.5)), xs = new Float32Array(n + 1), ys = new Float32Array(n + 1);
  for (let i = 0; i <= n; i++) { const p = line.getPointAtLength(len * i / n); xs[i] = p.x; ys[i] = p.y; }
  const at = s => { const t = Math.max(0, Math.min(n, s / len * n)), i = Math.min(n - 1, Math.floor(t)), f = t - i; return { x: xs[i] + (xs[i + 1] - xs[i]) * f, y: ys[i] + (ys[i + 1] - ys[i]) * f }; };
  const tr = { len, at };
  tracks.set(line, tr);
  return tr;
}
const eraArt = id => WHO[{ prehistory: "hamangia", greeks: "greeks", dacia: "dacians", wars: "rome-moesia", roman: "rome-dacia", late: "goths" }[id]]?.art;

/* ---- Campaign routes draw themselves, and someone marches along each one while it is shown. ---- */
svg.querySelector("defs").insertAdjacentHTML("beforeend", DATA.routes.map((r, i) =>
  `<path id="rtm${i}" d="${r.d}"/><mask id="rvm${i}" maskUnits="userSpaceOnUse" x="-4000" y="-3000" width="9000" height="6700"><path class="rev" d="${r.d}" pathLength="1"/></mask>`).join(""));
function reveal(i) {
  const line = svg.querySelector(`path.route[data-m="${i}"]`), pen = svg.querySelector(`#rvm${i} path`);
  if (reduce || !line || !pen) return;
  line.setAttribute("mask", `url(#rvm${i})`);
  const a = pen.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 2400, delay: 350, easing: "ease-in-out", fill: "both" });
  a.onfinish = () => { line.removeAttribute("mask"); a.cancel(); };
}
/* Who marches, front to back. Sprites are strips of walking frames, data/march/<name>-east.png and -west.png. */
const COLUMN = {
  rome: ["eagle", "signifer", "guard-rider", "centurion", "cornicen", "legionary", "legionary-mail", "legionary", "legionary-mail", "auxiliary", "archer", "slinger", "club-ally", "ala", "mauri", "mauri"],
  dacia: ["draco", "tarabostes", "chieftain", "falxman", "dacian-shield", "spearman", "dacian-archer", "noble", "dacian-javelin", "dacian", "axeman", "falxman", "dacian-archer", "dacian-rider"] };
/* A route whose own label names allies brings them along at the back. */
const ALLIES = [[/Roxolani/, ["cataphract", "roxolanus", "cataphract"]]];
const columnOf = r => [...COLUMN[r.side], ...ALLIES.filter(([re]) => re.test(r.label || "")).flatMap(([, who]) => who)];
/* The newer figures fill more of their frame than the first ones, so they are drawn smaller: everyone walks at about the same height, and a rider stands as tall as a horse.
   Frames of 66 px are cut tight round a figure about 60 px tall. */
const SCALE = { 64: 40 / 64, 66: 34 / 60 };
const scale = name => SCALE[DATA.march[name].size] ?? 34 / 69;
const spriteW = name => DATA.march[name].w * scale(name);
function sprite(name) {
  const m = DATA.march[name], k = scale(name), w = m.w * k, h = m.size * k;
  return `<svg class="spr" x="${(-w / 2).toFixed(1)}" y="${(6 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" style="width:${w.toFixed(1)}px;height:${h.toFixed(1)}px" viewBox="0 0 ${m.w} ${m.size}"><image href="${m.east}" width="${m.w * m.frames}" height="${m.size}" data-f="${m.frames}" data-w="${m.w}"/></svg>`;
}
/* Close in, walkers are drawn bigger (see .wk in the template), so the gaps between them grow with them. */
const grown = k => k * walkSize();
const walking = new Map();
function walker(i) {
  const r = DATA.routes[i], line = svg.querySelector("#rtm" + i);
  const names = columnOf(r).filter(n => DATA.march[n]);
  const men = (names.length ? names : [null]).map(name => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "walker");
    g.innerHTML = `<g class="wk">${name ? sprite(name) : `<circle r="5" class="pip ${r.side}"/>`}</g>`;
    walkG.appendChild(g);
    return g._man = { g, name, side: r.side, img: g.querySelector("image"), facing: "east" };
  });
  /* Each man's distance behind the leader, in screen pixels: riders need more room than men on foot. */
  let at = 0;
  const off = men.map((m, n) => n ? (at += Math.max(30, (spriteW(men[n - 1].name || "x") + spriteW(m.name || "x")) / 2 * .8)) : 0);
  const tr = track(line);
  walking.set(i, { line, tr, len: tr.len, men, off, round: 0, last: performance.now() });
  if (walking.size === 1) requestAnimationFrame(stride);
}
function unwalk(i) { walking.get(i)?.men.forEach(m => m.g.remove()); walking.delete(i); }
/* Where a loop stands is kept as a share of its round and moved on frame by frame. Worked out from the time since the start,
   it would leap whenever zooming changes the speed or the length of the round. */
function elapsed(o, now) { const dt = Math.min(.1, Math.max(0, (now - o.last) / 1000)); o.last = now; return dt; }
/* Each man keeps his distance on screen from the one ahead, and faces the way the road goes where he is. */
function stride(now) {
  if (!walking.size) return;
  nextStep(stride);
  if (!drawNow("stride", now)) return;
  const k0 = parseFloat(svg.style.getPropertyValue("--k")) || 1, speed = 24 * Math.sqrt(k0), k = grown(k0);
  walking.forEach(w => {
    /* A couple of men when the map is far out, more as it comes closer, the whole column close in. */
    const shown = Math.min(w.men.length, view.w > 700 ? 2 : view.w > 400 ? 5 : view.w > 220 ? 9 : w.men.length);
    const period = w.len + (w.off[shown - 1] + 30) * k;
    w.round = (w.round + elapsed(w, now) * speed / period) % 1;
    const lead = w.round * period;
    w.men.forEach((m, n) => {
      const s = lead - w.off[n] * k, out = n >= shown || s < 0 || s > w.len;
      if (m.out !== out) { m.out = out; m.g.style.display = out ? "none" : ""; }
      if (out) return;
      const p = w.tr.at(s), q = w.tr.at(s + 2), back = w.tr.at(s - 2);
      put(m.g, `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); stepSprite(m, beatOf(now));
      const facing = q.x - back.x < 0 ? "west" : "east";
      if (m.img && facing !== m.facing) { m.facing = facing; m.img.setAttribute("href", DATA.march[m.name][facing]); }
    });
  });
}

/* ---- Peoples on the move: where the ruler stands decides how far along its line a people has come; the column rides that far again and again. ---- */
const moveG = document.createElementNS(NS, "g");
moveG.id = "moves"; /* The lines lie with the campaign routes, under every marker, so they never take a tap meant for an event. */
svg.insertBefore(moveG, svg.querySelector(":scope > text.seal"));
const moving = new Map();
/* The ones on the move this year are named under the map, since the camera is often looking elsewhere. */
const moveBar = document.createElement("div");
moveBar.className = "movebar"; moveBar.hidden = true;
document.querySelector(".mapbox").appendChild(moveBar);
moveBar.addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) openMove(+b.dataset.go); });
let barKey = "";
function moveList(want) {
  const key = [...want].join();
  if (key === barKey) return;
  barKey = key; moveBar.hidden = !want.size;
  moveBar.innerHTML = "<b>On the move:</b>" + [...want].map(i => `<button type="button" data-go="${i}">${esc(DATA.moves[i].label)}</button>`).join("");
  askFit();
}
let marchingOn = false, lastTick = 0;
const along = pts => pts.reduce((a, p, i) => (a.push(i ? a[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), a), []);
/* A year runs until the next one begins, so by its end the people has reached whatever is dated to it. */
function wayAt(m, len, year) {
  const t = year + .999;
  let k = 0;
  while (k + 1 < m.years.length && m.years[k + 1] <= t) k++;
  if (k + 1 === m.years.length) return len[k];
  const u = Math.max(0, (t - m.years[k]) / (m.years[k + 1] - m.years[k]));
  return len[k] + u * (len[k + 1] - len[k]);
}
/* Who travels with a people on the move, front to back, where there is more than the move's own riders to show. Decoration:
   the figures follow what the sources say these peoples fought with, but no source describes any one column. */
const CREW = {
  goths: ["goth-rider", "goth-noble", "goth", "goth-archer", "goth", "goth-archer", "goth-rider"],
  vandals: ["vandal", "vandal-foot", "vandal-foot", "vandal", "vandal-foot"],
  gepids: ["gepid", "gepid-foot", "gepid-foot", "gepid"],
  lombards: ["lombard", "lombard-foot", "lombard-foot", "lombard"],
  slavs: ["sclavene", "sclavene-javelin", "sclavene-archer", "sclavene", "sclavene-javelin", "sclavene-archer"],
  carpi: ["carpian", "carpian-archer", "carpian", "carpian-archer"],
  bastarnae: ["bastarnian-rider", "bastarnian-sword", "bastarnian", "bastarnian", "bastarnian-sword"],
  celts: ["celt-rider", "celt-chief", "celt", "celt", "celt-chief", "celt"],
  scordisci: ["scordiscan", "celt-rider", "celt-chief", "celt", "celt"],
  scythians: ["scythian-noble", "scythian", "scythian-archer", "scythian", "scythian-archer"],
  thracians: ["bronze-warrior", "bronze-warrior", "bronze-warrior"],
  huns: ["hun-noble", "hun-archer", "hun-sword", "hun", "hun-archer", "hun"],
  avars: ["avar-lancer", "avar", "avar", "avar-lancer"],
  /* "*" stands for the move's own riders. */
  sarmatians: ["cataphract", "*", "cataphract"] };
/* Everyone else: the move's own riders, with the first of them once more at the back. */
const crewOf = m => (CREW[m.who] || []).filter(n => DATA.march[n]).length ? CREW[m.who].flatMap(n => n === "*" ? m.riders : [n]) : [...m.riders, ...m.riders.slice(0, 1)];
function mover(i) {
  const m = DATA.moves[i], len = along(m.pts), d = "M" + m.pts.map(p => p.join(",")).join("L");
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "move " + m.certainty); g.dataset.mv = i;
  g.innerHTML = `<path class="ahead" d="${d}" marker-end="url(#ahead-move)"/><path class="trail" d="${d}"/><path class="flow" d="${d}"/><path class="grab" d="${d}"/>`;
  moveG.appendChild(g);
  const names = crewOf(m).filter(n => DATA.march[n]);
  const men = (names.length ? names : [null]).map(name => {
    const el = document.createElementNS(NS, "g");
    el.setAttribute("class", "walker mover"); el.dataset.mv = i;
    el.innerHTML = `<g class="wk">${name ? sprite(name) : `<g class="token">${mapFig(m.who)}</g>`}</g>`;
    return el._man = { g: el, el, name, img: name ? el.querySelector("image") : null, facing: "east" };
  });
  const tag = document.createElementNS(NS, "g");
  tag.setAttribute("class", "walker mover"); tag.dataset.mv = i;
  tag._label = m.label;
  tag.innerHTML = `<g class="wk"><text class="mlab" y="20" text-anchor="middle">${esc(m.label)}</text></g>`;
  /* The leader goes on top. */
  men.slice().reverse().forEach(x => walkG.appendChild(x.el));
  walkG.appendChild(tag);
  moving.set(i, { m, g, len, line: g.querySelector(".trail"), flow: g.querySelector(".flow"), whole: track(g.querySelector(".ahead")), men, tag, head: 0, round: 0 });
  if (!marchingOn) { marchingOn = true; lastTick = performance.now(); requestAnimationFrame(migrate); }
}
function unmove(i) { const v = moving.get(i); if (!v) return; v.g.remove(); v.tag.remove(); v.men.forEach(x => x.el.remove()); moving.delete(i); }
function movesCheck() {
  const on = $("mig").checked, want = new Set();
  if (on) DATA.moves.forEach((m, i) => { if (m.from <= Y && Y <= m.to + .999) want.add(i); });
  [...moving.keys()].forEach(i => { if (!want.has(i)) unmove(i); });
  want.forEach(i => { if (!moving.has(i)) mover(i); });
  moveList(want);
  return new Set([...want].map(i => DATA.moves[i].region).filter(Boolean));
}
function migrate(now) {
  if (!moving.size) { marchingOn = false; return; }
  nextStep(migrate);
  if (!drawNow("migrate", now)) return;
  const dt = Math.min(.1, Math.max(0, (now - lastTick) / 1000)); lastTick = now;
  const k0 = parseFloat(svg.style.getPropertyValue("--k")) || 1, k = grown(k0);
  moving.forEach(v => {
    const target = wayAt(v.m, v.len, Math.floor(Y));
    /* It closes on its goal and then stands exactly on it, so the lines below stop changing (each change repaints the map). */
    v.head = reduce || Math.abs(target - v.head) < .3 ? target : v.head + (target - v.head) * Math.min(1, dt * 2.2);
    const total = v.len.at(-1), h = Math.max(.01, v.head);
    /* The strong line and the light running along it stop where the people is. */
    if (h !== v.drawnHead) {
      v.drawnHead = h;
      const part = partOf(v, h);
      if (part !== v.part) { v.part = part; v.line.setAttribute("d", part); v.flow.setAttribute("d", part); }
    }
    const whole = v.whole;
    const at = s => whole.at(Math.max(0, Math.min(total, s)));
    /* The column sets out again from far enough back to be seen travelling, pauses where it has got to, and starts over. */
    const speed = 22 * Math.sqrt(k0), run = Math.min(h, speed * 7), rest = 2.2, trip = run / speed + rest;
    v.round = (v.round + dt / trip) % 1;
    const t = reduce ? trip : v.round * trip, lead = h - run + Math.min(run, t * speed);
    let back = 0;
    const shown = view.w > 700 ? Math.min(3, v.men.length) : v.men.length;
    v.men.forEach((x, n) => {
      if (n) back += Math.max(24, (spriteW(v.men[n - 1].name || v.men[0].name || "x") || 30) * .7);
      if (x.out !== (n >= shown)) { x.out = n >= shown; x.el.style.display = x.out ? "none" : ""; }
      if (n >= shown) return;
      const s = Math.max(0, lead - back * k), p = at(s), q = at(s + 2), r = at(s - 2);
      put(x.el, `translate(${p.x.toFixed(1)} ${(p.y - (s < back * k ? n * 7 * k : 0)).toFixed(1)})`);
      const facing = q.x - r.x < 0 ? "west" : "east";
      if (x.img && facing !== x.facing) { x.facing = facing; x.img.setAttribute("href", DATA.march[x.name][facing]); }
      if (x.still !== (t >= run / speed)) { x.still = t >= run / speed; x.el.classList.toggle("still", x.still); }
      /* Walking while on the way, standing while it pauses. */
      if (!x.still) stepSprite(x, beatOf(now));
    });
    const head = at(h);
    put(v.tag, `translate(${head.x.toFixed(1)} ${head.y.toFixed(1)})`);
  });
}
function partOf(v, h) {
  const out = [v.m.pts[0]];
  for (let i = 1; i < v.m.pts.length; i++) {
    if (v.len[i] <= h) { out.push(v.m.pts[i]); continue; }
    const u = (h - v.len[i - 1]) / (v.len[i] - v.len[i - 1]), a = v.m.pts[i - 1], b = v.m.pts[i];
    out.push([(a[0] + u * (b[0] - a[0])).toFixed(1), (a[1] + u * (b[1] - a[1])).toFixed(1)]);
    break;
  }
  return "M" + out.map(p => p.join(",")).join("L");
}

/* ---- Horsemen ride to and fro over the lands of the horse peoples, Roman Dacia and the Dacian realms (decoration, like the marchers). ---- */
const RIDE = { sarmatia: ["sarmatian", "cataphract", "roxolanus"], iazyges: ["iazyx", "cataphract"], "iazyges-118": ["iazyx", "sarmatian", "cataphract"], "iazyges-late": ["iazyx", "sarmatian"], roxolani: ["roxolanus", "cataphract"],
  huns: ["hun-noble", "hun-archer", "hun-sword"], "huns-late": ["hun-archer", "hun-sword"] };
const RIDE_WHO = { "rome-dacia": ["ala", "legionary", "mauri"], dacians: ["dacian-rider", "dacian-shield"], cimmerians: ["cimmerian"], scythians: ["scythian-noble", "scythian", "scythian-archer"],
  getae: ["getic-rider"], odrysians: ["odrysian-rider"], scordisci: ["scordiscan", "celt-chief"], celts: ["celt-rider", "celt-chief"], bastarnae: ["bastarnian-rider", "bastarnian-sword"],
  carpi: ["carpian", "carpian-archer"], goths: ["goth-rider", "goth-noble", "goth-archer"],
  vandals: ["vandal", "vandal-foot"], taifali: ["taifal"], gepids: ["gepid", "gepid-foot"], lombards: ["lombard", "lombard-foot"], slavs: ["sclavene", "sclavene-javelin"],
  avars: ["avar-lancer", "avar"], bulgars: ["kutrigur"] };
/* Roman provinces get one soldier each, of a type that turns over from one province to the next. Only provinces: the land
   left after the withdrawal from Dacia shares the late empire's colours but has no garrison. */
/* From 500 the late provinces get the armoured horse archers of Justinian's time instead of 4th-century troops. */
const PATROL = { "rome-moesia": ["legionary-mail", "auxiliary", "legionary"], "rome-balkans": ["legionary", "auxiliary"], "rome-late": ["late-legionary", "late-rider", "late-archer", "late-draco"],
  "rome-late-6": ["east-rider", "late-legionary", "east-rider", "late-archer"] };
const patrolEra = r => r?.who === "rome-late" && Y >= 500 ? "rome-late-6" : r?.who;
const patrolOf = r => r?.kind === "roman" && PATROL[patrolEra(r)] ? [PATROL[patrolEra(r)][DATA.regions.indexOf(r) % PATROL[patrolEra(r)].length]] : [];
const riders = new Map();
let riding = false;
function ridersCheck(regs) {
  riders.forEach((v, id) => { if (!regs.has(id)) { v.men.forEach(m => m.g.remove()); riders.delete(id); } });
  if (reduce) return;
  regs.forEach(id => {
    if (riders.has(id) && riders.get(id).era === patrolEra(riders.get(id).r)) return;
    riders.get(id)?.men.forEach(m => m.g.remove());
    const r = DATA.regions.find(x => x.id === id), names = (RIDE[id] || RIDE_WHO[r?.who] || patrolOf(r)).filter(n => DATA.march[n]);
    if (!names.length) { riders.delete(id); return; }
    const men = names.map((name, n) => {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "walker");
      g.innerHTML = `<g class="wk">${sprite(name)}</g>`;
      walkG.appendChild(g);
      return g._man = { g, name, img: g.querySelector("image"), facing: "east", phase: n / names.length };
    });
    /* They ride along a line under the region's name, a fifth of its width either way. */
    riders.set(id, { r, era: patrolEra(r), half: Math.max(10, Math.min(60, (r.box[2] - r.box[0]) * .2)), men, round: 0, last: performance.now() });
  });
  if (riders.size && !riding) { riding = true; requestAnimationFrame(ride); }
}
function ride(now) {
  if (!riders.size) { riding = false; return; }
  nextStep(ride);
  if (flying || !drawNow("ride", now)) return;
  const k0 = parseFloat(svg.style.getPropertyValue("--k")) || 1, speed = 9 * Math.sqrt(k0), k = grown(k0);
  riders.forEach(v => {
    v.round = (v.round + elapsed(v, now) * speed / (4 * v.half)) % 1;
    v.men.forEach((m, n) => {
      /* Out and back, each rider at his own point of the round. */
      const t = (v.round + m.phase) % 1, east = t < .5, u = east ? t * 2 : 2 - t * 2;
      const x = v.r.c[0] + (u * 2 - 1) * v.half, y = v.r.c[1] + (30 + n * 20) * k;
      put(m.g, `translate(${x.toFixed(1)} ${y.toFixed(1)})`); stepSprite(m, beatOf(now));
      const facing = east ? "east" : "west";
      if (facing !== m.facing) { m.facing = facing; m.img.setAttribute("href", DATA.march[m.name][facing]); }
    });
  });
}

/* ---- Peoples that move have no fixed border: their areas are rounded, swell out of the area they held before, draw in again before they vanish, and never lie quite still. ---- */
const FLOWING = ["cimmerians", "sigynnae", "scythia-pontic", "scythians", "agathyrsi", "sarmatia", "iazyges", "iazyges-118", "iazyges-late", "vandals-pannonia", "roxolani", "bastarnae", "celts", "celts-plain", "scordisci", "scordisci-great",
  "costoboci", "carpi", "vandals", "goths", "goths-late", "dacia-left", "dacia-goths", "taifali", "greuthungi", "huns", "huns-late", "gepids-early", "gepids", "lombards", "avars", "bulgars", "antes", "slavs", "quadi"];
const CAME_FROM = { "goths-late": "goths", "iazyges-118": "iazyges", "iazyges-late": "iazyges-118", "huns-late": "huns", scythians: "scythia-pontic", gepids: "gepids-early", "scordisci-great": "scordisci", "dacia-goths": "goths" };
/* An area that goes on into another does not draw in before it ends. The people left in Dacia stayed when the Goths came. */
const GOES_ON = new Set([...Object.values(CAME_FROM), "dacia-left"]);
const N = 320;
/* The outline as N evenly spaced points. Where it runs along a river, a coast or a crest the point is held (1) and stays exact;
   everywhere else it is softened, so that corners melt into curves. */
function softRing(d, real = "") {
  const p = d.slice(1, -1).split("L").map(t => t.split(",").map(Number));
  const q = [...p, p[0]], len = along(q), total = len.at(-1);
  let k = 1;
  let ring = Array.from({ length: N }, (_, i) => {
    const t = i / N * total; while (len[k] < t) k++;
    const u = (t - len[k - 1]) / (len[k] - len[k - 1] || 1);
    const held = real[k - 1] === "1" && real[k % p.length] === "1" ? 1 : 0;
    return [q[k - 1][0] + u * (q[k][0] - q[k - 1][0]), q[k - 1][1] + u * (q[k][1] - q[k - 1][1]), held];
  });
  for (let n = 0; n < 40; n++) ring = ring.map((c, i) => { if (c[2]) return c; const a = ring[(i + N - 1) % N], b = ring[(i + 1) % N]; return [(a[0] + 2 * c[0] + b[0]) / 4, (a[1] + 2 * c[1] + b[1]) / 4, 0]; });
  /* All outlines run the same way round, so that one can turn into another. */
  const area = ring.reduce((t, c, i) => { const b = ring[(i + 1) % N]; return t + c[0] * b[1] - b[0] * c[1]; }, 0);
  return area < 0 ? ring.reverse() : ring;
}
const curveD = ring => { const mid = i => { const a = ring[i % N], b = ring[(i + 1) % N]; return [((a[0] + b[0]) / 2).toFixed(1), ((a[1] + b[1]) / 2).toFixed(1)]; };
  return "M" + mid(N - 1) + ring.map((c, i) => `Q${c[0].toFixed(1)},${c[1].toFixed(1)} ${mid(i)}`).join("") + "Z"; };
/* Turn ring `a` so that its points pair off with the nearest ones of `b`. */
function matched(a, b) {
  let best = 0, score = Infinity;
  for (let r = 0; r < N; r++) { let t = 0; for (let i = 0; i < N; i += 5) t += (a[(i + r) % N][0] - b[i][0]) ** 2 + (a[(i + r) % N][1] - b[i][1]) ** 2; if (t < score) { score = t; best = r; } }
  return b.map((_, i) => a[(i + best) % N]);
}
const mix = (a, b, k) => a.map((c, i) => [c[0] + (b[i][0] - c[0]) * k, c[1] + (b[i][1] - c[1]) * k, b[i][2]]);
const flows = new Map();
for (const r of DATA.regions) if (FLOWING.includes(r.id)) {
  const base = softRing(r.d, r.real), els = [...svg.querySelectorAll(`path[data-r="${r.id}"].reg, path[data-r="${r.id}"].edge, #rc-${r.id} path`)];
  r.d = curveD(base); els.forEach(el => el.setAttribute("d", r.d));
  flows.set(r.id, { r, base, els, reg: els.find(el => el.matches(".reg")), cur: null, phase: flows.size * 1.7 });
}
/* How far each point of a ring lies from the nearest held one (up to 8): the waves die away towards held points. Worked out
   once per shape, not on every step. */
const rooms = new WeakMap();
function roomOf(ring) {
  if (rooms.has(ring)) return rooms.get(ring);
  const out = ring.map((c, i) => { if (c[2]) return 0; let room = 1; while (room < 8 && !ring[(i + room) % N][2] && !ring[(i + N - room) % N][2]) room++; return room; });
  rooms.set(ring, out);
  return out;
}
/* An area that follows another grows out of it. None shrinks before it goes: that would leave bare land; the fade is enough. */
flows.forEach(f => { const from = flows.get(CAME_FROM[f.r.id]); f.birth = from ? matched(from.base, f.base) : null; });
/* The same year gives the very same ring, so that a shape at rest is known to be at rest. */
function shapeAt(f, year) {
  if (f.shapeYear !== year) { f.shapeYear = year; f.shape = shapeFor(f, year); }
  return f.shape;
}
function shapeFor(f, year) {
  const r = f.r, T = Math.max(2, Math.min(8, (r.to - r.from) * .25)), smooth = k => k * k * (3 - 2 * k);
  if (f.birth && year < r.from + T) return mix(f.birth, f.base, .5 + .5 * smooth(Math.max(0, Math.min(1, (year - r.from + 1) / (T + 1)))));
  return f.base;
}
let flowTick = 0, flowing = false;
function flowStep(now) {
  /* While the map moves, and between the 15 steps a second, it only waits: finding which areas are shown is a search
     of the page. */
  if (flying || mapLive || Math.floor(now / FLOW_MS) === flowTick) { nextStep(flowStep, FLOW_MS); return; }
  const shown = mapSeen ? [...flows.values()].filter(f => f.reg.classList.contains("on")) : [];
  flows.forEach(f => { if (mapSeen && !shown.includes(f)) { f.cur = null; f.still = false; } });
  if (!shown.length) { flowing = false; return; }
  /* On touch screens the areas lie still once in shape: the loop ends, and the next change of the map starts it again (flowCheck). */
  if (touchScreen && shown.every(f => f.still && f.goal === shapeAt(f, Y))) { flowing = false; return; }
  nextStep(flowStep, FLOW_MS);
  flowTick = Math.floor(now / FLOW_MS);
  const t = now / 1000, k = Math.min(1.2, parseFloat(svg.style.getPropertyValue("--k")) || 1);
  shown.forEach(f => {
    const goal = shapeAt(f, Y);
    /* On touch screens the edge does not wave: every new outline repaints the whole map under it, terrain and all,
       which on a phone took the time the walking figures needed. It only grows into its shape and then lies still. */
    if (touchScreen && f.still && f.goal === goal) return;
    f.cur = f.cur ? mix(f.cur, goal, touchScreen ? .3 : .12) : f.birth ? mix(f.birth, goal, .3) : goal;
    if (touchScreen) {
      const near = f.cur.every((c, i) => Math.abs(c[0] - goal[i][0]) < .2 && Math.abs(c[1] - goal[i][1]) < .2);
      if (near) f.cur = goal;
      f.goal = goal; f.still = near;
      const d = curveD(f.cur);
      f.els.forEach(el => el.setAttribute("d", d));
      return;
    }
    const room = roomOf(goal);
    /* Two slow waves travel round the free parts of the edge, dying away towards a held point. */
    const wavy = f.cur.map((c, i) => {
      if (c[2]) return c;
      const a = f.cur[(i + N - 1) % N], b = f.cur[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const w = k * (room[i] - 1) / 7 * (2.6 * Math.sin(i / N * 2 * Math.PI * 7 + t * .9 + f.phase) + 1.5 * Math.sin(i / N * 2 * Math.PI * 13 - t * .6 + f.phase));
      return [c[0] + dy / l * w, c[1] - dx / l * w];
    });
    const d = curveD(wavy);
    f.els.forEach(el => el.setAttribute("d", d));
  });
}
function flowCheck() { if (!reduce && !flowing) { flowing = true; requestAnimationFrame(flowStep); } }

/* ---- What changed on the map since the last drawing: new outlines flare up, lost ones fade out. ---- */
let seenRegs = null, seenRoutes = new Set();
/* All the flares of one change restart together: the classes are taken off, the page is laid out once, then they go on.
   Laying it out once per outline (as before) stalled the page for each one. */
function flareAll(list) {
  if (!list.length) return;
  list.forEach(([el]) => el.classList.remove("fresh", "gone"));
  svg.getBoundingClientRect();
  list.forEach(([el, cls]) => el.classList.add(cls));
}
function watchMap() {
  shipsCheck();
  const regEls = [...svg.querySelectorAll("path.reg")], regs = new Set(regEls.filter(el => el.classList.contains("on")).map(el => el.dataset.r));
  /* On touch screens these animations are switched off in the style sheet, so there is nothing to restart. */
  if (seenRegs && !reduce && !touchScreen) {
    const list = [];
    regEls.forEach(el => {
      const id = el.dataset.r;
      if (regs.has(id) && !seenRegs.has(id)) { list.push([el, "fresh"]); const edge = el.previousElementSibling; if (edge?.classList.contains("edge")) list.push([edge, "fresh"]); }
      else if (!regs.has(id) && seenRegs.has(id)) list.push([el, "gone"]);
    });
    flareAll(list);
  }
  seenRegs = regs;
  voyagesCheck();
  const taken = movesCheck();
  ridersCheck(new Set([...regs].filter(id => !taken.has(id))));
  flowCheck();
  const routes = new Set([...svg.querySelectorAll("path.route.on")].map(el => +el.dataset.m));
  routes.forEach(i => { if (!seenRoutes.has(i)) { reveal(i); if (!reduce) walker(i); } });
  seenRoutes.forEach(i => { if (!routes.has(i)) unwalk(i); });
  seenRoutes = routes;
}
svg.addEventListener("animationend", ev => { if (["fresh", "gone", "drawon", "bandin"].includes(ev.animationName)) ev.target.classList.remove("fresh", "gone"); });

/* ---- A burst where an event has just been reached. ---- */
const SPARK = { battle: ["#ffd35a", "#ff7a2a", "#fff"], gold: ["#ffe27a", "#e0a62e", "#fff"], coin: ["#ffe27a", "#e0a62e", "#fff"], migration: ["#8a6a45", "#b79a70"], salt: ["#fff", "#cfe8ee"], bridge: ["#9fd6e6", "#fff"] };
function burst(v) {
  fxG.innerHTML = "";
  if (reduce) return;
  if (touchScreen) return canvasBurst(v);
  const g = document.createElementNS(NS, "g");
  g.style.cssText = `transform:translate(${v.xy[0]}px,${v.xy[1]}px) scale(var(--k));pointer-events:none`;
  fxG.appendChild(g);
  const add = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); g.appendChild(el); return el; };
  for (let i = 0; i < 3; i++) add("circle", { r: 16, class: "wave", opacity: 0 }).animate([{ transform: "scale(1)", opacity: .95 }, { transform: "scale(5)", opacity: 0 }], { duration: 1300, delay: i * 230, easing: "ease-out" });
  const colours = SPARK[v.icon];
  const sparks = touchScreen ? 12 : 26;
  if (colours) for (let i = 0; i < sparks; i++) {
    const a = i / sparks * 2 * Math.PI + Math.random() * .3, d = 40 + Math.random() * 55, fall = v.icon === "migration" ? 4 : 26;
    add("circle", { r: 1.6 + Math.random() * 2.2, fill: colours[i % colours.length], stroke: "#3a1c05", "stroke-width": .5, opacity: 0 })
      .animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d * .75}px,${Math.sin(a) * d * .75}px)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + fall}px)`, opacity: 0 }], { duration: 900 + Math.random() * 500, delay: 80, easing: "ease-out" });
  }
  /* Smoke drifts up over a battle. */
  if (v.icon === "battle") for (let i = 0; i < (touchScreen ? 4 : 9); i++) {
    const dx = (Math.random() - .5) * 18;
    add("circle", { r: 4 + Math.random() * 3, class: "smoke", opacity: 0, cx: dx, cy: -4 })
      .animate([{ transform: "translate(0,0) scale(.5)", opacity: 0 }, { opacity: .55, offset: .2 }, { transform: `translate(${dx * .8 + 6}px,-${38 + Math.random() * 24}px) scale(2.4)`, opacity: 0 }], { duration: 2600 + Math.random() * 900, delay: i * 260, easing: "ease-out" });
  }
  setTimeout(() => g.remove(), v.icon === "battle" ? 5600 : 2200);
}

/* ---- Ships sail up and down the coast from the time of the Greek cities on (decoration, like the marchers). ---- */
const shipG = layer("ships", walkSvg);
svg.querySelector("defs").insertAdjacentHTML("beforeend", `<path id="lane" d="M${DATA.lane.map(p => p.join(",")).join("L")}"/>`);
const lane = svg.querySelector("#lane"), laneLen = lane.getTotalLength();
const SHIP = `<g class="sk"><path class="wake" d="M-9 3Q-14 2-18 4M-9 4.5Q-13 6-17 6.5"/><g class="rock"><path class="hull" d="M-8 1H8L5.5 4.5H-6Z"/><line class="mast" x1="0" y1="1" x2="0" y2="-11"/><path class="sail" d="M-5.5-10Q0-7 5.5-10V-1.5Q0 0-5.5-1.5Z"/></g></g>`;
const ships = [0, .55].map(phase => { const g = document.createElementNS(NS, "g"); g.setAttribute("class", "ship"); g.innerHTML = SHIP; shipG.appendChild(g); return { g, phase }; });
/* The event markers and the writing about the events lie over everything, the walking and riding figures included:
   on the see-through layer, after its last group (the markers, then their names and the caption). */
walkSvg.append(mkG, namesG, capG);
[walkG, fxG, shipG].forEach(g => g.setAttribute("aria-hidden", "true"));
/* On touch screens these groups only keep the books: they are out of the page, and paintFigures draws what they hold. */
if (touchScreen) { walkG.remove(); shipG.remove(); }
let sailing = false;
/* The ships rest while the map is scrolled away, while the camera flies, and while the coast is out of view. */
/* The box, not the map: the map is moved by a transform on nearly every frame, and observing it made the browser work out
   its intersection on each of them (about a tenth of the main thread at rest on a phone). */
new IntersectionObserver(e => { mapSeen = e[0].isIntersecting; if (mapSeen) { shipsCheck(); flowCheck(); } }).observe(mapbox);
const laneBox = (() => { const b = lane.getBBox(); return [b.x - 20, b.y - 20, b.x + b.width + 20, b.y + b.height + 20]; })();
function sail(now) {
  const on = Y >= -650 && !reduce && !svg.classList.contains("quiz");
  shipG.style.display = on ? "" : "none";
  if (!on || !mapSeen) { sailing = false; return; }
  nextStep(sail);
  if (flying || !drawNow("sail", now) || laneBox[2] < view.x || laneBox[0] > view.x + view.w || laneBox[3] < view.y || laneBox[1] > view.y + view.w * .7) return;
  const k = parseFloat(svg.style.getPropertyValue("--k")) || 1, period = laneLen / 5 * 2000;
  ships.forEach(s => {
    /* Out along the lane and back again. */
    const t = (now / period + s.phase) % 1, there = t < .5, d = (there ? t * 2 : 2 - t * 2) * laneLen;
    const tr = track(lane), p = tr.at(d), q = tr.at(d + (there ? 2 : -2));
    const east = q.x >= p.x ? 1 : -1;
    if (touchScreen) { s.at = [p.x, p.y, east]; return; }
    s.g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(east * k).toFixed(3)} ${k.toFixed(3)})`);
  });
}
const shipsCheck = () => { if (!sailing && mapSeen && Y >= -650 && !reduce) { sailing = true; requestAnimationFrame(sail); } };

/* ---- Colonists on their way: in the years after a daughter city is founded, ships set out for it from its mother city. ---- */
const voyageG = document.createElementNS(NS, "g");
voyageG.id = "voyages";
svg.insertBefore(voyageG, svg.querySelector(":scope > text.seal"));
const voyaging = new Map();
let voyageOn = false;
function colonyShip() {
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "colonist");
  const strip = DATA.icons["ship-anim"];
  g.innerHTML = `<svg class="mkart" x="-22" y="-34" width="44" height="44" style="width:44px;height:44px" viewBox="0 0 64 64"><image class="${strip ? "strip" : ""}" href="${strip || DATA.icons.ship}" width="${strip ? 512 : 64}" height="64"/></svg>`;
  return g;
}
function voyage(i) {
  const s = DATA.voyages[i], d = curveThrough(s.pts), g = document.createElementNS(NS, "g");
  g.setAttribute("class", "voyage");
  g.innerHTML = `<path class="sealane" d="${d}" marker-end="url(#ahead-sea)"><title>${esc(`Colonists from ${s.mother} to ${s.daughter}. ${s.note}`)}</title></path>`;
  voyageG.appendChild(g);
  const line = g.querySelector("path");
  const ships = (reduce ? [.8] : [0, .5]).map(phase => { const el = touchScreen ? null : colonyShip(); if (el) g.appendChild(el); return { el, phase: phase + i * .13 }; });
  voyaging.set(i, { g, line, len: line.getTotalLength(), ships });
  if (!voyageOn) { voyageOn = true; requestAnimationFrame(row); }
}
/* A smooth line through the points. */
function curveThrough(p) {
  let d = "M" + p[0];
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c, k = 1 / 8;
    d += `C${(b[0] + (c[0] - a[0]) * k).toFixed(1)},${(b[1] + (c[1] - a[1]) * k).toFixed(1)} ${(c[0] - (e[0] - b[0]) * k).toFixed(1)},${(c[1] - (e[1] - b[1]) * k).toFixed(1)} ${c}`;
  }
  return d;
}
function voyagesCheck() {
  const on = !svg.classList.contains("quiz"), want = new Set();
  if (on) DATA.voyages.forEach((s, i) => { if (s.from <= Y && Y <= s.to + .999) want.add(i); });
  [...voyaging.keys()].forEach(i => { if (!want.has(i)) { voyaging.get(i).g.remove(); voyaging.delete(i); } });
  want.forEach(i => { if (!voyaging.has(i)) voyage(i); });
}
/* The picture of the ship faces west. One crossing takes the same time whatever its length, so the fleets keep arriving. */
function row(now) {
  if (!voyaging.size) { voyageOn = false; return; }
  nextStep(row);
  if (!drawNow("row", now)) return;
  const k = parseFloat(svg.style.getPropertyValue("--k")) || 1;
  voyaging.forEach(v => v.ships.forEach(s => {
    const t = reduce ? s.phase : (now / 16000 + s.phase) % 1, d = t * v.len;
    const tr = track(v.line), p = tr.at(d), q = tr.at(d + 6), r = tr.at(d - 6);
    const flip = q.x - r.x > 0 ? -1 : 1;
    if (touchScreen) { s.at = [p.x, p.y, flip, reduce ? 1 : Math.max(0, Math.min(1, t / .04, (1 - t) / .06))]; return; }
    s.el.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(flip * k).toFixed(3)} ${k.toFixed(3)})`);
    s.el.style.opacity = reduce ? 1 : Math.min(1, t / .04, (1 - t) / .06).toFixed(2);
  }));
}

/* ---- A battle is fought at its marker: a few men of each side face each other, lunge and fall back in the dust, and
   the sound of the fight rises, then all fades. Who is drawn follows the time, not the sources' account of the battle:
   no winner is shown. ---- */
const SIDES = (v) => v.y < -300 ? [["scythian", "scythian-archer", "scythian-noble"], ["dacian-shield", "dacian", "dacian-javelin"]]
  : v.off || v.y >= 400 && v.y < 450 ? [["legionary", "legionary-mail", "centurion"], ["late-legionary", "late-archer", "late-legionary"]]
  : v.y < 280 ? [["legionary", "legionary-mail", "centurion"], ["falxman", "dacian-shield", "dacian"]]
  : v.y < 400 ? [["late-legionary", "late-archer", "late-legionary"], ["goth", "goth-archer", "goth-noble"]]
  : [["late-legionary", "late-archer", "east-rider"], ["avar", "hun-sword", "sclavene-javelin"]];
let fight = null;
function endFight() { if (fight) { fight.g.remove(); fight = null; } }
function skirmish(v) {
  endFight();
  if (reduce) return;
  const [a, b] = SIDES(v).map(l => l.filter(n => DATA.march[n]));
  if (!a.length || !b.length) return;
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "fight"); g.setAttribute("aria-hidden", "true");
  if (!touchScreen) fxG.appendChild(g);
  const dust = touchScreen ? [] : [0, 1, 2, 3].map(n => {
    const c = document.createElementNS(NS, "circle"); c.setAttribute("class", "dust"); c.setAttribute("r", 6); c.style.opacity = 0; g.appendChild(c);
    c.animate([{ opacity: 0, transform: "scale(.4)" }, { opacity: .55, offset: .3 }, { opacity: 0, transform: "scale(2.2)" }], { duration: 1400, delay: n * 350, iterations: 4, easing: "ease-out" });
    return c;
  });
  const men = [...a.map((name, i) => ({ name, side: -1, i })), ...b.map((name, i) => ({ name, side: 1, i }))].map(m => {
    const el = document.createElementNS(NS, "g"); el.setAttribute("class", "walker");
    el.innerHTML = `<g class="wk">${sprite(m.name)}</g>`; g.appendChild(el);
    const img = el.querySelector("image"), facing = m.side < 0 ? "east" : "west"; img.setAttribute("href", DATA.march[m.name][facing]);
    return el._man = { ...m, side: m.side, g: el, img, facing };
  });
  fight = { g, men, dust, v, t0: performance.now() };
  [1300, 2600].forEach(ms => setTimeout(() => { if (fight?.v === v) Sound.play("clash", 0); }, ms));
  const tick = now => {
    if (!fight || fight.g !== g) return;
    const t = (now - fight.t0) / 1000;
    if (t > 6) { g.style.transition = "opacity .8s"; g.style.opacity = 0; fight.over = now; if (touchScreen) for (let n = 1; n < 13; n++) setTimeout(paintFigures, n * 62); setTimeout(() => { if (fight?.g === g) endFight(); }, 900); return; }
    nextStep(tick);
    if (!drawNow("fight", now)) return;
    const k0 = parseFloat(svg.style.getPropertyValue("--k")) || 1, k = grown(k0), [x, y] = v.xy, foot = y + 30 * k0;
    dust.forEach((c, n) => { c.setAttribute("cx", (x + (n - 1.5) * 9 * k).toFixed(1)); c.setAttribute("cy", (foot + 2 * k).toFixed(1)); c.style.transformOrigin = `${(x + (n - 1.5) * 9 * k).toFixed(1)}px ${(foot + 2 * k).toFixed(1)}px`; });
    men.forEach(m => {
      const lunge = Math.max(0, Math.sin(t * 5 + m.i * 1.7)) * 5;
      const mx = x + m.side * (10 + m.i * 11 - lunge) * k, my = foot + (m.i - 1) * 5 * k;
      put(m.g, `translate(${mx.toFixed(1)} ${my.toFixed(1)})`);
      stepSprite(m, beatOf(now));
    });
  };
  requestAnimationFrame(tick);
}

/* ---- Deaths and accessions of emperors, as notices with the coin, when the reader moves forward through their years. ---- */
const notices = document.createElement("div");
notices.className = "notices"; notices.setAttribute("aria-live", "polite");
document.querySelector(".mapbox").appendChild(notices);
function rulerNotice(ended, begun) {
  const list = [...ended.map(r => [r, "end"]), ...begun.map(r => [r, "begin"])].filter(([r]) => r.role !== "claimant" || r.unsure !== true).slice(0, 3);
  if (!list.length || story.phase === "quiz") return;
  list.forEach(([r, kind], n) => {
    const el = document.createElement("div");
    el.className = "notice";
    const why = kind === "end" ? (firstSentence(r.ending || "") || "His reign ends.") : (r.role === "claimant" ? "claims the throne" : r.role === "junior" ? "is made co-emperor" : "becomes emperor") + (r.half ? " in the " + r.half : "") + ".";
    el.innerHTML = `${kind === "end" && DATA.icons.mourning ? `<img class="mourn" src="${DATA.icons.mourning}" alt="">` : ""}${r.coin ? `<img src="${r.coin.src}" alt="">` : ""}<span>${kind === "end" ? "† " : ""}<b>${esc(r.n)}</b> ${kind === "end" ? "· " + esc(why) : esc(why)}</span>`;
    notices.appendChild(el);
    setTimeout(() => el.classList.add("out"), 5200 + n * 400);
    setTimeout(() => el.remove(), 6000 + n * 400);
  });
  while (notices.children.length > 3) notices.firstChild.remove();
  Sound.play(list.some(([, k]) => k === "end") ? "lament" : "horn", .05);
}

/* ---- A title card when the reader reaches another era. ---- */
let cardTimer = 0;
const eraHead = e => `${eraArt(e.id) ? `<img src="${eraArt(e.id)}" alt="">` : ""}<div><h3>${esc(e.label)}</h3><span>${esc(e.span)}</span></div>`;
function hideEraCard() { clearTimeout(cardTimer); $("eracard").hidden = true; }
function showEraCard(e) {
  const el = $("eracard");
  el.className = "eracard passing";
  el.innerHTML = `<div class="box"><div class="head">${eraHead(e)}</div><p>${esc(e.intro)}</p></div>`;
  el.hidden = false; el.getBoundingClientRect(); el.classList.add("in");
  clearTimeout(cardTimer); cardTimer = setTimeout(hideEraCard, 4600);
}

/* ---- Called when the ruler settles on an event. ---- */
const ICON_SOUND = { battle: "clash", village: "chime", ruler: "horn", gold: "gold", coin: "coin", fort: "build", citadel: "build", monument: "build", city: "build", writing: "scratch", migration: "hooves", bridge: "water", salt: "drip", cave: "drip", helmet: "march", faith: "bell", burial: "bell", camp: "chime", road: "march", figurine: "chime" };
let reached = -1, reachedEra = null, landing = 0;
function arrive(i, instant) {
  shipsCheck();
  const v = EV[i], e = eraOf(v.y), changed = reachedEra !== null && e !== reachedEra;
  reachedEra = e; Sound.setEra(e.id);
  const again = reached === i; reached = i;
  if (instant || again) return;
  if (changed) { Sound.play(e.id === "wars" ? "war" : "era"); if (!story.on) showEraCard(e); }
  if (v.wider) { clearTimeout(landing); fxG.innerHTML = ""; if (!changed) Sound.play("click"); return; }
  /* The marker drops in, the effect plays and the sound sounds when the camera lands, not before. */
  clearTimeout(landing);
  /* The map's markers are drawn only once the camera is down (render waits for the landing), so the drop waits for it. */
  const landed = fn => () => flying ? (landing = setTimeout(landed(fn), 50)) : fn();
  landing = setTimeout(landed(() => {
    Sound.play(ICON_SOUND[v.icon] || "chime", changed ? 1.5 : .05);
    if (v.fx?.some(f => f === "fire" || f.startsWith("burning"))) Sound.play("fire", changed ? 2.1 : .65);
    if (v.fx?.includes("death")) Sound.play("lament", changed ? 2.4 : .9);
    else if (v.fx?.includes("treaty")) Sound.play("peace", changed ? 2.4 : .6);
    else if (v.icon === "battle" && !changed) Sound.play("war", .4);
    burst(v);
    if (v.icon === "battle" && !v.wider) skirmish(v);
    const m = mkG.querySelector(".mk.act");
    if (m) { m.classList.remove("pop"); m.getBoundingClientRect(); m.classList.add("pop"); }
  }), Math.max(0, flightMs - 650));
  if (story.on && story.phase === "event" && story.i !== i) tell(i, false);
}

/* ---- Sound switches. ---- */
const SPEAKER = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on ? '<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
function soundOn(v) {
  const now = Sound.setOn(v);
  $("snd").innerHTML = SPEAKER(now); $("snd").setAttribute("aria-pressed", now);
  $("snd").title = $("snd").ariaLabel = now ? "Turn sound off" : "Turn sound on: music and effects";
  if (now) Sound.setEra(eraOf(Y).id);
}
$("snd").onclick = () => { soundOn(!Sound.on); Sound.play("chime", .1); };
$("music").onchange = ev => Sound.set("music", ev.target.checked);
$("sfx").onchange = ev => Sound.set("sfx", ev.target.checked);
$("snd").innerHTML = SPEAKER(false);
document.querySelector(".ctl").addEventListener("click", ev => { if (ev.target.closest("button")) Sound.play("click"); });

/* ---- Story mode: chapters, one event at a time, and two questions at the end of each chapter. ---- */
const story = { on: false, phase: "", i: 0, bar: null, score: 0, asked: 0, questions: [], era: null, askedHere: 0 };
const chapterEvents = id => EV.map((v, i) => [v, i]).filter(([v]) => v.era === id && !v.wider).map(([, i]) => i);
/* Only events whose marker is a real spot make fair questions. */
const VAGUE = /symbolic|perhaps|probably|uncertain|unknown|not (known|certain|established)|approx|somewhere|region|valley|mountains|between|along|north of|south of|east of|west of/i;
const fair = i => !EV[i].off && !VAGUE.test(EV[i].place);

function showStory(html, cls) {
  const el = $("story");
  el.className = "story " + cls; el.innerHTML = html; el.hidden = false;
  if (!reduce) el.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease-out" });
  toStage();
}
/* Bring the map and the story's text on screen together. */
const toStage = () => requestAnimationFrame(() => {
  const box = document.querySelector(".mapwrap").getBoundingClientRect();
  if (box.top < 0 || box.bottom > innerHeight) scrollBy({ top: box.height > innerHeight ? box.top - 6 : box.bottom - innerHeight + 8, behavior: reduce ? "auto" : "smooth" });
});
function overlay(html) {
  hideEraCard(); $("story").hidden = true;
  const el = $("eracard");
  el.className = "eracard choose in"; el.innerHTML = `<div class="box">${html}</div>`; el.hidden = false; el.scrollTop = 0;
  el.querySelector("button")?.focus({ preventScroll: true });
}
function endBar() { if (story.bar) { story.bar.onfinish = null; story.bar.cancel(); story.bar = null; } }
function endQuiz() { svg.classList.remove("quiz"); document.body.classList.remove("quizzing"); quizG.innerHTML = ""; }
function quitStory() {
  if (!story.on) return;
  story.on = false; story.phase = ""; endBar(); endQuiz(); hideEraCard(); $("story").hidden = true;
  document.body.classList.remove("telling"); $("storybtn").hidden = false;
  render();
}
/* Moving the map or opening a panel holds the story where it is. */
function holdStory() { if (story.on && story.phase === "event" && story.bar && story.bar.playState === "running") { story.bar.pause(); label(); } }
const label = () => { const b = $("story").querySelector('[data-st="toggle"]'); if (b) b.textContent = story.bar?.playState === "paused" ? "Resume" : "Pause"; };

function chooseChapter() {
  stop(); closePanel(); endBar(); endQuiz();
  story.on = true; story.phase = "menu"; $("storybtn").hidden = true; document.body.classList.add("telling");
  const here = eraOf(Y);
  overlay(`<div class="kicker">The story</div><h3>Where do you want to begin?</h3>
    <div class="chapters">${ERAS.map((e, n) => `<button type="button" data-st="chapter" data-era="${e.id}"${e === here ? ' class="here"' : ""}>${eraArt(e.id) ? `<img src="${eraArt(e.id)}" alt="">` : ""}<span><b>${n + 1}. ${esc(e.label)}</b><small>${esc(e.span)} · ${chapterEvents(e.id).length} events</small></span></button>`).join("")}</div>
    <div class="row"><label><input type="checkbox" id="stsound" checked> With music and sound</label><button type="button" data-st="quit">Close</button></div>`);
}
function openChapter(id) {
  const e = ERAS.find(e => e.id === id), first = chapterEvents(id)[0];
  endBar(); endQuiz(); story.phase = "chapter"; story.era = e; story.i = first;
  goTo(first);
  Sound.setEra(id); Sound.play(id === "wars" ? "roll" : "horn");
  overlay(`<div class="kicker">Chapter ${ERAS.indexOf(e) + 1} of ${ERAS.length}</div><div class="head">${eraHead(e)}</div><p>${esc(e.intro)}</p>
    <div class="row"><button type="button" class="go" data-st="begin">Begin chapter</button><button type="button" data-st="menu">Other chapters</button><button type="button" data-st="quit">Close</button></div>`);
}
function tell(i, move = true) {
  endBar(); endQuiz(); hideEraCard();
  const v = EV[i], list = chapterEvents(v.era), n = list.indexOf(i);
  story.phase = "event"; story.i = i; story.era = ERAS.find(e => e.id === v.era);
  if (move) goTo(i);
  showStory(`<div class="meter"><i></i></div>
    <div class="kicker">${esc(story.era.label)} · ${n + 1} of ${list.length}</div>
    <h3><span>${esc(v.date)}</span> ${esc(v.title)}</h3><p>${esc(v.body)}</p>
    <div class="row"><button type="button" data-st="back"${n === 0 ? " disabled" : ""}>← Back</button><button type="button" data-st="toggle">Pause</button><button type="button" class="go" data-st="next">Next →</button><button type="button" data-st="quit" aria-label="Close the story">✕</button></div>`, "telling-bar");
  /* Longer text gets longer on screen. */
  const ms = Math.min(22000, Math.max(8000, 4000 + v.body.split(/\s+/).length * 330));
  story.bar = $("story").querySelector(".meter i").animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, fill: "forwards" });
  story.bar.onfinish = onward;
}
function onward() {
  const list = chapterEvents(story.era.id);
  if (story.i < list.at(-1)) return tell(list.find(i => i > story.i));
  const pool = list.filter(fair).sort(() => Math.random() - .5);
  story.questions = pool.slice(0, 2); story.askedHere = 0;
  story.questions.length ? ask() : chapterEnd();
}
function ask() {
  endBar(); endQuiz(); stop(); closePanel(); hideEraCard();
  const i = story.questions[story.askedHere], v = EV[i];
  story.phase = "quiz"; story.q = i; document.body.classList.add("quizzing");
  /* Show the borders of the event's time, but nothing that gives the spot away. */
  cancelAnimationFrame(anim); sliding = false; Y = v.y; cur = i; svg.classList.add("quiz"); zoomTo({ ...FULL }); render();
  showStory(`<div class="kicker">Find it on the map · question ${story.askedHere + 1} of ${story.questions.length}</div>
    <h3><span>${esc(v.date)}</span> ${esc(v.title)}</h3><p><b>Where did this happen?</b> Tap the map. You can zoom in first.</p>
    <div class="row"><button type="button" data-st="skip">Skip</button><button type="button" data-st="quit" aria-label="Close the story">✕</button></div>`, "asking");
}
function answer(x, y) {
  const v = EV[story.q], km = Math.hypot(x - v.xy[0], y - v.xy[1]) * DATA.kmPerUnit;
  const [pts, word, sound] = km < 40 ? [3, "Spot on", "right"] : km < 100 ? [2, "Close", "near"] : km < 200 ? [1, "In the area", "near"] : [0, "Far off", "wrong"];
  story.score += pts; story.asked++; story.phase = "result"; document.body.classList.remove("quizzing"); Sound.play(sound);
  const mid = [(x + v.xy[0]) / 2, (y + v.xy[1]) / 2];
  quizG.innerHTML = `<line class="qline" x1="${x}" y1="${y}" x2="${v.xy[0]}" y2="${v.xy[1]}"/>
    <g ${at2([x, y])}><circle class="qguess" r="7"/><text class="qtxt" y="-12">You</text></g>
    <g ${at2(v.xy)}><circle class="qtrue" r="9"/><text class="qtxt" y="24">${esc(v.place.length > 44 ? v.place.slice(0, 42) + "…" : v.place)}</text></g>`;
  burst({ ...v, icon: pts >= 2 ? "gold" : "" });
  showStory(`<div class="kicker">${esc(word)} · about ${km < 10 ? Math.max(1, Math.round(km)) : Math.round(km / 5) * 5} km away · +${pts}</div>
    <h3>${esc(v.place)}</h3><p>${esc(v.body)}</p>
    <div class="row"><button type="button" class="go" data-st="after">Continue</button><button type="button" data-st="quit" aria-label="Close the story">✕</button></div>`, "asking");
}
function nextQuestion() { story.askedHere++; story.askedHere < story.questions.length ? ask() : chapterEnd(); }
function chapterEnd() {
  endBar(); endQuiz(); story.phase = "end"; render();
  const n = ERAS.indexOf(story.era), after = ERAS[n + 1];
  Sound.play("gold");
  overlay(`<div class="kicker">Chapter complete</div><div class="head">${eraHead(story.era)}</div>
    ${story.asked ? `<p>Map questions so far: <b>${story.score}</b> of ${story.asked * 3} points.</p>` : ""}
    <div class="row">${after ? `<button type="button" class="go" data-st="chapter" data-era="${after.id}">Next: ${esc(after.label)}</button>` : "<p>That was the last chapter.</p>"}<button type="button" data-st="menu">All chapters</button><button type="button" data-st="quit">Close</button></div>`);
}
$("storybtn").onclick = () => { story.score = story.asked = 0; chooseChapter(); };
function storyClick(ev) {
  const b = ev.target.closest("button[data-st]"); if (!b) return;
  const box = $("stsound");
  if (box && b.dataset.st === "chapter" && box.checked && !Sound.on) soundOn(true);
  Sound.play("click");
  ({ chapter: () => openChapter(b.dataset.era), begin: () => tell(story.i), menu: chooseChapter, quit: quitStory,
    back: () => { const l = chapterEvents(story.era.id); tell(l[Math.max(0, l.indexOf(story.i) - 1)]); }, next: onward, skip: nextQuestion, after: nextQuestion,
    toggle: () => { if (!story.bar) return; story.bar.playState === "paused" ? (closePanel(), story.bar.play(), goTo(story.i)) : story.bar.pause(); label(); } })[b.dataset.st]?.();
}
$("story").addEventListener("click", storyClick);
$("eracard").addEventListener("click", ev => { $("eracard").classList.contains("passing") ? hideEraCard() : storyClick(ev); });
/* While a question is open, a tap on the map is the answer and nothing else. */
svg.addEventListener("click", ev => {
  if (story.phase !== "quiz" && story.phase !== "result") return;
  ev.stopImmediatePropagation(); hideTip();
  if (story.phase !== "quiz") return;
  const m = svg.getScreenCTM(); if (!m) return;
  const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
  const here = pt.matrixTransform(m.inverse());
  answer(here.x, here.y);
}, true);
/* Using the ordinary controls leaves the story. */
document.addEventListener("click", ev => { if (ev.target.closest("#prev,#next,#play,#bprev,#bnext,#chron .ev,#gal button,#sites button,#rsites button")) quitStory(); }, true);
ruler.addEventListener("pointerdown", quitStory, true);
ruler.addEventListener("keydown", quitStory, true);
addEventListener("keydown", ev => { if (ev.key === "Escape") { quitStory(); hideEraCard(); } });

/* ---- Touch screens: everything that moves by itself (walkers, riders, ships, flags, flames, the current event's moving
   picture, the effects) is painted on two canvases, #figmap under the event markers and #topmap over them, instead of
   lying in the SVG layers. There, each of the 16 steps a second made the browser go through the whole map's drawing list
   again (style, paint, layers, commit), which kept a phone's processor about half busy with the map just standing there.
   The canvases are painted in a worker: the page only works out who stands where and sends a list, and has no frame of
   its own to draw. (Painted by the page itself, a canvas cost as much again in the commit.) ---- */
/* Runs in the worker, or in the page where a browser cannot do that: plain code without a reference to the page. */
function figurePainter(done) {
  const pics = new Map(), layers = [];
  const P = d => new Path2D(d);
  const SHIP = { wake: P("M-9 3Q-14 2-18 4M-9 4.5Q-13 6-17 6.5"), hull: P("M-8 1H8L5.5 4.5H-6Z"), sail: P("M-5.5-10Q0-7 5.5-10V-1.5Q0 0-5.5-1.5Z"), mast: P("M0 1V-11") };
  /* A picture, or nothing until it has been fetched; the list is then painted once more. */
  function pic(src, layer) {
    if (!pics.has(src)) {
      pics.set(src, null);
      fetch(src).then(r => r.blob()).then(b => createImageBitmap(b)).then(p => { pics.set(src, p); layers.forEach(l => l.last && paint(l)); }).catch(() => pics.delete(src));
    }
    return pics.get(src);
  }
  const DRAW = {
    pic(c, src, sx, sy, sw, sh, x, y, w, h, alpha, flip) {
      const p = pic(src); if (!p) return;
      c.globalAlpha = alpha;
      if (flip) { c.save(); c.translate(x * 2 + w, 0); c.scale(-1, 1); }
      c.drawImage(p, sx, sy, sw || p.width, sh || p.height, x, y, w, h);
      if (flip) c.restore();
    },
    label(c, bmp, x, y, w, h) { const p = pics.get(bmp); if (p) { c.globalAlpha = 1; c.imageSmoothingEnabled = true; c.drawImage(p, x, y, w, h); c.imageSmoothingEnabled = false; } },
    dot(c, x, y, r, fill, line, w, alpha) { c.globalAlpha = alpha; c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(); } },
    ship(c, x, y, east, k) {
      c.globalAlpha = 1; c.save(); c.translate(x, y); c.scale(east * k, k); c.lineCap = "round";
      const stroke = (col, w, path) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(path); };
      stroke("rgba(255,255,255,.55)", .9, SHIP.wake); c.fillStyle = "#5a3a1e"; c.fill(SHIP.hull); stroke("#2a1808", .6, SHIP.hull);
      stroke("#2a1808", .8, SHIP.mast); c.fillStyle = "#f1e7cf"; c.fill(SHIP.sail); stroke("#6b5a3a", .5, SHIP.sail);
      c.restore();
    } };
  function paint(l) {
    const { W, H, u, ux, uy, list } = l.last, cv = l.cv, c = l.c ||= cv.getContext("2d");
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } else { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); }
    c.setTransform(u, 0, 0, u, -ux * u, -uy * u); c.imageSmoothingEnabled = false;
    for (const [what, ...a] of list) DRAW[what](c, ...a);
  }
  return m => {
    if (m.layers) return m.layers.forEach((cv, i) => layers[i] = { cv });
    if (m.bmp) return void pics.set(m.name, m.bmp);
    m.paint.forEach((p, i) => { if (p) { layers[i].last = p; paint(layers[i]); } });
    done({ view: m.view });
  };
}
let sparksOn = null;
/* The burst at a reached event, for the canvas: rings, sparks and, over a battle, smoke, each by its own clock. */
function canvasBurst(v) {
  const colours = SPARK[v.icon], bits = [];
  for (let i = 0; i < 3; i++) bits.push({ kind: "ring", t0: i * 230, dur: 1300 });
  if (colours) for (let i = 0; i < 12; i++) {
    const a = i / 12 * 2 * Math.PI + Math.random() * .3, d = 40 + Math.random() * 55;
    bits.push({ kind: "spark", t0: 80, dur: 900 + Math.random() * 500, dx: Math.cos(a) * d, dy: Math.sin(a) * d, fall: v.icon === "migration" ? 4 : 26, r: 1.6 + Math.random() * 2.2, c: colours[i % colours.length] });
  }
  if (v.icon === "battle") for (let i = 0; i < 4; i++) bits.push({ kind: "smoke", t0: i * 260, dur: 2600 + Math.random() * 900, x: (Math.random() - .5) * 18, up: 38 + Math.random() * 24, r: 4 + Math.random() * 3 });
  const mine = sparksOn = { xy: v.xy, t0: performance.now(), bits, end: Math.max(...bits.map(b => b.t0 + b.dur)) };
  /* About 30 pictures a second while it lasts. */
  const go = () => { if (sparksOn !== mine) return; const now = performance.now(); if (now - mine.t0 > mine.end) sparksOn = null; if (!mapLive) paintFigures(now); if (sparksOn) setTimeout(go, 33); };
  go();
}
function burstList(out, k, now) {
  if (!sparksOn) return;
  const [x, y] = sparksOn.xy;
  for (const b of sparksOn.bits) {
    const t = (now - sparksOn.t0 - b.t0) / b.dur;
    if (t < 0 || t > 1) continue;
    const e = 1 - (1 - t) ** 2;
    if (b.kind === "ring") out.push(["dot", x, y, 16 * (1 + 4 * e) * k, "", "#ffcf3f", 2.5 * (1 + 4 * e) * k, .95 * (1 - e)]);
    else if (b.kind === "spark") out.push(["dot", x + b.dx * e * k, y + (b.dy * e + b.fall * Math.max(0, e - .55) / .45) * k, b.r * k, b.c, "", 0, e < .55 ? 1 : (1 - e) / .45]);
    else out.push(["dot", x + (b.x + (b.x * .8 + 6) * e) * k, y + (-4 - b.up * e) * k, b.r * (.5 + 1.9 * e) * k, "#5b5550", "", 0, .55 * (e < .2 ? e / .2 : (1 - e) / .8)]);
  }
}
/* What the nested <svg> pictures of #deeds and of the current marker hold: read once, when they change. */
let deedsRead = null, deedPics = [], deedsSince = 0, markRead = null, markPic = null, topUsed = false;
const full = src => new URL(src, document.baseURI).href;
const picOf = el => { const f = el.closest("svg"), n = a => +f.getAttribute(a); return { src: full(el.getAttribute("href")), x: n("x"), y: n("y"), w: n("width"), h: n("height"), strip: el.classList.contains("strip"), o: +el.dataset.o || 0, fades: !!el.closest(".mourn") }; };
const picItem = (p, beat, x, y, k, alpha = 1, flip = false) => ["pic", p.src, p.strip ? (beat + p.o) % 8 * 64 : 0, 0, p.strip ? 64 : 0, p.strip ? 64 : 0, x + (flip ? -p.x - p.w : p.x) * k, y + p.y * k, p.w * k, p.h * k, alpha, flip];
function manItem(out, m, k, beat, box, alpha = 1) {
  const at = m.g._p;
  if (!at || m.out || at[0] < box[0] || at[0] > box[2] || at[1] < box[1] || at[1] > box[3]) return;
  if (!m.name) { out.push(["dot", at[0], at[1], 5 * k, m.side === "dacia" ? "#8a6100" : "#b3261e", "#fff", 2 * k, alpha]); return; }
  const d = DATA.march[m.name], z = scale(m.name) * k, w = d.w * z, h = d.size * z;
  /* A column that pauses stands on the step it stopped at. */
  if (!m.still) m.frame = beat % d.frames;
  out.push(["pic", full(d[m.facing]), (m.frame || 0) * d.w, 0, d.w, d.size, at[0] - w / 2, at[1] + 6 * k - h, w, h, alpha, false]);
}
if (touchScreen) {
  figCanvas.hidden = topCanvas.hidden = false;
  /* The canvases show the view they were last painted for (painted); until the worker has painted a new one they are
     moved and scaled to fit the view of the map. */
  let painted = null, live = [0, 0, 1], send = null;
  placeFigures = (tx, ty, m) => {
    live = [tx, ty, m];
    if (!painted) return;
    const c = m * drawn.s / painted.s, x = drawn.left + tx + m * (painted.ux - drawn.ux) * drawn.s, y = drawn.top + ty + m * (painted.uy - drawn.uy) * drawn.s;
    const tf = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${c.toFixed(4)})`;
    for (const cv of [figCanvas, topCanvas]) if (cv._tf !== tf) cv.style.transform = cv._tf = tf;
  };
  const shownNow = ({ view }) => {
    if (painted && painted.key === view.key) return;
    painted = view;
    for (const cv of [figCanvas, topCanvas]) Object.assign(cv.style, { left: 0, top: 0, right: "auto", bottom: "auto", width: view.ew + "px", height: view.eh + "px" });
    placeFigures(...live);
  };
  const here = () => { const f = figurePainter(shownNow); f({ layers: [figCanvas, topCanvas] }); send = m => f(m); };
  try {
    if (location.protocol === "file:" || !window.Worker || !figCanvas.transferControlToOffscreen) throw 0;
    const w = new Worker(URL.createObjectURL(new Blob([`onmessage = (f => e => f(e.data))((${figurePainter})(m => postMessage(m)));`], { type: "text/javascript" })));
    w.onmessage = e => shownNow(e.data);
    const cvs = [figCanvas.transferControlToOffscreen(), topCanvas.transferControlToOffscreen()];
    w.postMessage({ layers: cvs }, cvs);
    send = (m, t) => w.postMessage(m, t);
  } catch { if (!send) here(); }
  /* A people's name is drawn once by the page, which has the font, and handed over as a picture. */
  const labels = new Map();
  function labelOf(text) {
    if (labels.has(text)) return labels.get(text);
    const cv = document.createElement("canvas"), c = cv.getContext("2d"), z = 3, font = '600 13px "Source Sans 3",sans-serif';
    c.font = font; const w = Math.ceil(c.measureText(text).width) + 8, h = 22, l = { name: "label:" + text, w, h };
    cv.width = w * z; cv.height = h * z; c.scale(z, z); c.font = font; c.textAlign = "center"; c.lineJoin = "round"; c.lineWidth = 3.5; c.strokeStyle = "#7a0a3d"; c.fillStyle = "#fff"; c.strokeText(text, w / 2, 16); c.fillText(text, w / 2, 16);
    labels.set(text, l);
    createImageBitmap(cv).then(bmp => send({ bmp, name: l.name }, [bmp]));
    return l;
  }
  paintFigures = (now = performance.now()) => {
    if (!boxW || !drawn.ew) return;
    const quiz = svg.classList.contains("quiz"), beat = reduce ? 0 : beatOf(now), k0 = shownK || 1, k = grown(k0), out = [];
    /* While the map is being moved the figures stay in the view they were painted for: only their steps go on. */
    const v = mapLive && painted && !flying ? painted : { key: [drawn.ux, drawn.uy, drawn.s, drawn.ew, drawn.eh].join(), ux: drawn.ux, uy: drawn.uy, s: drawn.s, ew: drawn.ew, eh: drawn.eh };
    const edge = 60 * k, box = [v.ux - edge, v.uy - edge, v.ux + v.ew / v.s + edge, v.uy + v.eh / v.s + edge];
    if (!quiz) {
      if (deedsRead !== deeds.firstChild) { deedsRead = deeds.firstChild; deedsSince = now; deedPics = [...deeds.querySelectorAll("image")].map(picOf); }
      for (const p of deedPics) { const a = p.fades && !reduce ? Math.max(0, Math.min(1, (7000 - (now - deedsSince)) / 2500)) : 1; if (a) out.push(picItem(p, beat, ...EV[cur].xy, k0, a)); }
      for (const g of walkG.children) {
        if (g._man) manItem(out, g._man, k, beat, box);
        else if (g._label && g._p) { const l = labelOf(g._label); out.push(["label", l.name, g._p[0] - l.w / 2 * k, g._p[1] + 4 * k, l.w * k, l.h * k]); }
      }
      if (sailing) for (const s of ships) if (s.at) out.push(["ship", ...s.at, k0]);
      const strip = DATA.icons["ship-anim"], hull = strip || DATA.icons.ship;
      voyaging.forEach(o => o.ships.forEach((s, n) => { if (s.at?.[3]) out.push(picItem({ src: full(hull), strip: !!strip, o: n * 4, x: -22, y: -34, w: 44, h: 44 }, beat, s.at[0], s.at[1], k0, s.at[3], s.at[2] < 0)); }));
      if (fight) fight.men.forEach(m => manItem(out, m, k, beat, box, fight.over ? Math.max(0, 1 - (now - fight.over) / 800) : 1));
    }
    burstList(out, k0, now);
    /* The current event's moving picture, over its marker's disc. Its canvas is touched only while there is one. */
    if (markRead !== mkG.firstChild) { markRead = mkG.firstChild; const el = mkG.querySelector(".mk.act image.strip"); markPic = el && picOf(el); }
    const show = markPic && !quiz;
    const layer = (most, list) => { const q = Math.min(devicePixelRatio || 1, 2, Math.sqrt(most / Math.max(1, v.ew * v.eh))); return { W: Math.max(1, Math.round(v.ew * q)), H: Math.max(1, Math.round(v.eh * q)), u: v.s * q, ux: v.ux, uy: v.uy, list }; };
    send({ view: v, paint: [layer(2.2e6, out), show || topUsed ? layer(1.2e6, show ? [picItem(markPic, beat, 0, 0, 1)] : []) : null] });
    topUsed = !!show;
  };
}
