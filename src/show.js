/* The moving and playable parts: effects on the map, chapter cards, the story mode and its "find it on the map" questions.
   Inlined into the page by the build, after sound.js, inside the same block as the rest of the page's script. */
const NS = "http://www.w3.org/2000/svg";
const layer = id => { const g = document.createElementNS(NS, "g"); g.id = id; svg.appendChild(g); return g; };
const walkG = layer("walk"), fxG = layer("fx"), quizG = layer("quizmarks");
const wide = () => matchMedia("(min-width: 700px)").matches;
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
const COLUMN = { rome: ["eagle", "centurion", "legionary", "legionary", "auxiliary", "archer"], dacia: ["draco", "tarabostes", "chieftain", "falxman", "spearman", "noble", "dacian", "axeman"] };
/* The newer figures fill more of their frame than the Roman ones, so they get a smaller box: everyone walks at about the same height. */
const box = name => DATA.march[name].size > 64 ? 34 : 40;
const walking = new Map();
function walker(i) {
  const r = DATA.routes[i], line = svg.querySelector("#rtm" + i);
  const names = COLUMN[r.side].filter(n => DATA.march[n]);
  const men = (names.length ? names : [null]).map(name => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "walker");
    g.innerHTML = `<g class="wk">${name ? `<svg class="spr" x="${-box(name) / 2}" y="${6 - box(name)}" width="${box(name)}" height="${box(name)}" viewBox="0 0 ${DATA.march[name].size} ${DATA.march[name].size}"><image href="${DATA.march[name].east}" width="${DATA.march[name].size * DATA.march[name].frames}" height="${DATA.march[name].size}" style="--f:${DATA.march[name].frames};--s:${DATA.march[name].size}px"/></svg>` : `<circle r="5" class="pip ${r.side}"/>`}</g>`;
    walkG.appendChild(g);
    return { g, name, img: g.querySelector("image"), facing: "east" };
  });
  walking.set(i, { line, len: line.getTotalLength(), men, born: performance.now() });
  if (walking.size === 1) requestAnimationFrame(stride);
}
function unwalk(i) { walking.get(i)?.men.forEach(m => m.g.remove()); walking.delete(i); }
/* Each man keeps his distance on screen from the one ahead, and faces the way the road goes where he is. */
function stride(now) {
  const k = parseFloat(svg.style.getPropertyValue("--k")) || 1, gap = 30 * k, speed = 24 * Math.sqrt(k);
  walking.forEach(w => {
    /* One man when the map is far out, the whole column close in. */
    const shown = Math.min(w.men.length, view.w > 700 ? 1 : view.w > 220 ? 3 : 8);
    const lead = (now - w.born) / 1000 * speed % (w.len + gap * shown);
    w.men.forEach((m, n) => {
      const s = lead - n * gap, out = n >= shown || s < 0 || s > w.len;
      m.g.style.display = out ? "none" : "";
      if (out) return;
      const p = w.line.getPointAtLength(s), q = w.line.getPointAtLength(Math.min(w.len, s + 2)), back = w.line.getPointAtLength(Math.max(0, s - 2));
      m.g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      const facing = q.x - back.x < 0 ? "west" : "east";
      if (m.img && facing !== m.facing) { m.facing = facing; m.img.setAttribute("href", DATA.march[m.name][facing]); }
    });
  });
  if (walking.size) requestAnimationFrame(stride);
}

/* ---- What changed on the map since the last drawing: new outlines flare up, lost ones fade out. ---- */
let seenRegs = null, seenRoutes = new Set();
function flare(el, cls) { el.classList.remove("fresh", "gone"); el.getBoundingClientRect(); el.classList.add(cls); }
function watchMap() {
  shipsCheck();
  const regs = new Set([...svg.querySelectorAll("path.reg.on")].map(el => el.dataset.r));
  if (seenRegs && !reduce) {
    svg.querySelectorAll("path.reg").forEach(el => {
      const id = el.dataset.r;
      if (regs.has(id) && !seenRegs.has(id)) { flare(el, "fresh"); const edge = el.previousElementSibling; if (edge?.classList.contains("edge")) flare(edge, "fresh"); }
      else if (!regs.has(id) && seenRegs.has(id)) flare(el, "gone");
    });
  }
  seenRegs = regs;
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
  const g = document.createElementNS(NS, "g");
  g.style.cssText = `transform:translate(${v.xy[0]}px,${v.xy[1]}px) scale(var(--k));pointer-events:none`;
  fxG.appendChild(g);
  const add = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); g.appendChild(el); return el; };
  for (let i = 0; i < 3; i++) add("circle", { r: 16, class: "wave", opacity: 0 }).animate([{ transform: "scale(1)", opacity: .95 }, { transform: "scale(5)", opacity: 0 }], { duration: 1300, delay: i * 230, easing: "ease-out" });
  const colours = SPARK[v.icon];
  if (colours) for (let i = 0; i < 26; i++) {
    const a = i / 26 * 2 * Math.PI + Math.random() * .3, d = 40 + Math.random() * 55, fall = v.icon === "migration" ? 4 : 26;
    add("circle", { r: 1.6 + Math.random() * 2.2, fill: colours[i % colours.length], stroke: "#3a1c05", "stroke-width": .5, opacity: 0 })
      .animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d * .75}px,${Math.sin(a) * d * .75}px)`, opacity: 1, offset: .55 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + fall}px)`, opacity: 0 }], { duration: 900 + Math.random() * 500, delay: 80, easing: "ease-out" });
  }
  /* Smoke drifts up over a battle. */
  if (v.icon === "battle") for (let i = 0; i < 9; i++) {
    const dx = (Math.random() - .5) * 18;
    add("circle", { r: 4 + Math.random() * 3, class: "smoke", opacity: 0, cx: dx, cy: -4 })
      .animate([{ transform: "translate(0,0) scale(.5)", opacity: 0 }, { opacity: .55, offset: .2 }, { transform: `translate(${dx * .8 + 6}px,-${38 + Math.random() * 24}px) scale(2.4)`, opacity: 0 }], { duration: 2600 + Math.random() * 900, delay: i * 260, easing: "ease-out" });
  }
  setTimeout(() => g.remove(), v.icon === "battle" ? 5600 : 2200);
}

/* ---- Ships sail up and down the coast from the time of the Greek cities on (decoration, like the marchers). ---- */
const shipG = layer("ships");
svg.querySelector("defs").insertAdjacentHTML("beforeend", `<path id="lane" d="M${DATA.lane.map(p => p.join(",")).join("L")}"/>`);
const lane = svg.querySelector("#lane"), laneLen = lane.getTotalLength();
const SHIP = `<g class="sk"><path class="wake" d="M-9 3Q-14 2-18 4M-9 4.5Q-13 6-17 6.5"/><g class="rock"><path class="hull" d="M-8 1H8L5.5 4.5H-6Z"/><line class="mast" x1="0" y1="1" x2="0" y2="-11"/><path class="sail" d="M-5.5-10Q0-7 5.5-10V-1.5Q0 0-5.5-1.5Z"/></g></g>`;
const ships = [0, .55].map(phase => { const g = document.createElementNS(NS, "g"); g.setAttribute("class", "ship"); g.innerHTML = SHIP; shipG.appendChild(g); return { g, phase }; });
let sailing = false, mapSeen = true;
/* The ships rest while the map is scrolled away, while the camera flies, and while the coast is out of view. */
new IntersectionObserver(e => { mapSeen = e[0].isIntersecting; if (mapSeen) shipsCheck(); }).observe(svg);
const laneBox = (() => { const b = lane.getBBox(); return [b.x - 20, b.y - 20, b.x + b.width + 20, b.y + b.height + 20]; })();
function sail(now) {
  const on = Y >= -650 && !reduce && !svg.classList.contains("quiz");
  shipG.style.display = on ? "" : "none";
  if (!on || !mapSeen) { sailing = false; return; }
  requestAnimationFrame(sail);
  if (flying || laneBox[2] < view.x || laneBox[0] > view.x + view.w || laneBox[3] < view.y || laneBox[1] > view.y + view.w * .7) return;
  const k = parseFloat(svg.style.getPropertyValue("--k")) || 1, period = laneLen / 5 * 2000;
  ships.forEach(s => {
    /* Out along the lane and back again. */
    const t = (now / period + s.phase) % 1, there = t < .5, d = (there ? t * 2 : 2 - t * 2) * laneLen;
    const p = lane.getPointAtLength(d), q = lane.getPointAtLength(Math.min(laneLen, Math.max(0, d + (there ? 2 : -2))));
    const east = q.x >= p.x ? 1 : -1;
    s.g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(east * k).toFixed(3)} ${k.toFixed(3)})`);
  });
}
const shipsCheck = () => { if (!sailing && mapSeen && Y >= -650 && !reduce) { sailing = true; requestAnimationFrame(sail); } };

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
  if (changed) { Sound.play(e.id === "wars" ? "roll" : "horn"); if (!story.on) showEraCard(e); }
  if (v.wider) { clearTimeout(landing); fxG.innerHTML = ""; if (!changed) Sound.play("click"); return; }
  /* The marker drops in, the effect plays and the sound sounds when the camera lands, not before. */
  clearTimeout(landing);
  landing = setTimeout(() => {
    Sound.play(ICON_SOUND[v.icon] || "chime", changed ? 1.5 : .05);
    burst(v);
    const m = mkG.querySelector(".mk.act");
    if (m) { m.classList.remove("pop"); m.getBoundingClientRect(); m.classList.add("pop"); }
  }, Math.max(0, flightMs - 650));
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
  cancelAnimationFrame(anim); Y = v.y; cur = i; svg.classList.add("quiz"); zoomTo({ ...FULL }); render();
  showStory(`<div class="kicker">Find it on the map · question ${story.askedHere + 1} of ${story.questions.length}</div>
    <h3><span>${esc(v.date)}</span> ${esc(v.title)}</h3><p><b>Where did this happen?</b> Tap the map. You can zoom in first.</p>
    <div class="row"><button type="button" data-st="skip">Skip</button><button type="button" data-st="quit" aria-label="Close the story">✕</button></div>`, "asking");
}
function answer(x, y) {
  const v = EV[story.q], km = Math.hypot(x - v.xy[0], y - v.xy[1]) * DATA.kmPerUnit;
  const [pts, word, sound] = km < 40 ? [3, "Spot on", "right"] : km < 100 ? [2, "Close", "near"] : km < 200 ? [1, "In the area", "near"] : [0, "Far off", "wrong"];
  story.score += pts; story.asked++; story.phase = "result"; document.body.classList.remove("quizzing"); Sound.play(sound);
  const mid = [(x + v.xy[0]) / 2, (y + v.xy[1]) / 2];
  zoomTo(frame(mid[0], mid[1], Math.max(280, Math.abs(x - v.xy[0]) * 1.5, Math.abs(y - v.xy[1]) * 2.1)));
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
