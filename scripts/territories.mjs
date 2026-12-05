// Builds region outlines from named rivers, coastlines and Roman fort positions, and writes them to the database.
//   node scripts/territories.mjs
// A ring is a list of steps: [lon, lat] (a hand-placed point), river(name, from, to), coast(country, from, to)
// or fort(name). "from" and "to" are rough points; the nearest vertex of the real line is used.
// These stay reconstructions: ancient writers rarely give limits more exact than a river or a mountain range.
import fs from "node:fs";
import path from "node:path";
import { open, root } from "./db.mjs";

const geo = f => JSON.parse(fs.readFileSync(path.join(root, "data", "geo", f), "utf8")).features;
const rivers = geo("rivers.geojson"), countries = geo("countries.geojson");
const km = (a, b) => Math.hypot((a[0] - b[0]) * Math.cos(a[1] * Math.PI / 180), a[1] - b[1]) * 111.2;
const lines = g => g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : g.type === "Polygon" ? g.coordinates : g.coordinates.flat();

const river = (name, from, to) => ({ river: name.split("+"), from, to });
const coast = (country, from, to) => ({ coast: country, from, to });
const fort = (...names) => ({ forts: names });

/* ---------- borders of Roman provinces from the Ancient World Mapping Center ---------- */
/* Lines from the AWMC's maps of the provinces c. AD 200 and after Diocletian, based on the Barrington Atlas (ODbL);
   see data/geo/awmc-borders.json. aw(set, line, from, to) is the piece of a line between the points nearest to "from"
   and "to" (projected onto the line, so a piece can start between two of its points), in that direction. */
const AW = JSON.parse(fs.readFileSync(path.join(root, "data", "geo", "awmc-borders.json"), "utf8"));
function aw(set, id, from, to) {
  const line = AW[set][id]; if (!line) throw new Error("no AWMC line " + set + " " + id);
  const proj = p => { let best = null;
    for (let i = 0; i < line.length - 1; i++) {
      const [a, b] = [line[i], line[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
      const q = [a[0] + t * dx, a[1] + t * dy], d = km(q, p);
      if (!best || d < best.d) best = { i, t, q, d };
    }
    if (best.d > 30) throw new Error(`AWMC ${set} ${id}: no point near ${p} (${best.d.toFixed(0)} km)`);
    return best; };
  const A = proj(from), B = proj(to), at = x => x.i + x.t;
  const out = [A.q];
  if (at(A) <= at(B)) { for (let i = A.i + 1; i <= B.i; i++) out.push(line[i]); }
  else { for (let i = A.i; i > B.i; i--) out.push(line[i]); }
  out.push(B.q);
  return out.map(p => Object.assign([+p[0].toFixed(3), +p[1].toFixed(3)], { fixed: true }));
}

/* ---------- mountain crests and smooth curves ---------- */
/* Heights on a longitude/latitude grid, written by scripts/prepare-relief.mjs. */
const HG = JSON.parse(fs.readFileSync(path.join(root, "data", "geo", "heights.json"), "utf8"));
const HB = fs.readFileSync(path.join(root, "data", "geo", "heights.bin"));
const height = (c, r) => c < 0 || r < 0 || c >= HG.cols || r >= HG.rows ? -32768 : HB.readInt16LE((r * HG.cols + c) * 2);
/* The cheapest way between two points when high ground is cheap: it keeps to the main ridge. Used only where a source
   names a mountain range as the limit; the result follows today's crest, which is still only an assumption about the past. */
function ridgeLeg(a, b) {
  const cell = p => [Math.round((p[0] - HG.lon0) / HG.step), Math.round((p[1] - HG.lat0) / HG.step)];
  const [ca, ra] = cell(a), [cb, rb] = cell(b), m = Math.round(.35 / HG.step);
  const c0 = Math.min(ca, cb) - m, r0 = Math.min(ra, rb) - m, W = Math.max(ca, cb) + m - c0 + 1, H = Math.max(ra, rb) + m - r0 + 1;
  const kmX = HG.step * 111.2 * Math.cos(a[1] * Math.PI / 180), kmY = HG.step * 111.2;
  const cost = (c, r) => { const h = height(c, r); return h < 0 ? 1e6 : 1 + 6 * (1 - Math.min(1, h / 2000)) ** 2; };
  const dist = new Float64Array(W * H).fill(Infinity), prev = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H);
  const id = (c, r) => (r - r0) * W + (c - c0), heap = [];
  const push = (d, i) => { heap.push([d, i]); for (let k = heap.length - 1; k > 0; ) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; for (let k = 0; ; ) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  dist[id(ca, ra)] = 0; push(0, id(ca, ra));
  while (heap.length) {
    const [d, i] = pop(); if (done[i]) continue; done[i] = 1;
    if (i === id(cb, rb)) break;
    const c = i % W + c0, r = Math.floor(i / W) + r0;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nc = c + dc, nr = r + dr; if (nc < c0 || nr < r0 || nc >= c0 + W || nr >= r0 + H) continue;
      const j = id(nc, nr), nd = d + Math.hypot(dc * kmX, dr * kmY) * (cost(c, r) + cost(nc, nr)) / 2;
      if (nd < dist[j]) { dist[j] = nd; prev[j] = i; push(nd, j); }
    }
  }
  const out = [];
  for (let i = id(cb, rb); i >= 0; i = prev[i]) out.push([HG.lon0 + (i % W + c0) * HG.step, HG.lat0 + (Math.floor(i / W) + r0) * HG.step]);
  out.reverse(); out[0] = a; out[out.length - 1] = b;
  /* The grid path zigzags from cell to cell; a running mean takes the steps out. */
  return out.map((p, i) => { if (i === 0 || i === out.length - 1) return p; const w = out.slice(Math.max(0, i - 3), i + 4); return [w.reduce((s, q) => s + q[0], 0) / w.length, w.reduce((s, q) => s + q[1], 0) / w.length]; });
}
/* A crest through hand-placed points, in order. Its points are marked fixed, so they are not smoothed again. */
/* It is resampled at an even spacing above the 2.5 km that expand() thins to, so the same line read backwards in a
   neighbouring area keeps exactly the same points. */
function evenly(line, step = 3.5) {
  const cum = [0]; for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + km(line[i - 1], line[i]));
  const n = Math.max(1, Math.round(cum.at(-1) / step)), out = [line[0]];
  for (let k = 1, j = 1; k < n; k++) {
    const d = cum.at(-1) * k / n; while (cum[j] < d) j++;
    const t = (d - cum[j - 1]) / (cum[j] - cum[j - 1] || 1); out.push([line[j - 1][0] + (line[j][0] - line[j - 1][0]) * t, line[j - 1][1] + (line[j][1] - line[j - 1][1]) * t]);
  }
  out.push(line.at(-1)); return out;
}
const ridge = (...pts) => evenly(pts.slice(1).flatMap((b, i) => ridgeLeg(pts[i], b).slice(i ? 1 : 0))).map(p => Object.assign([+p[0].toFixed(3), +p[1].toFixed(3)], { fixed: true, crest: true }));
/* A smooth curve through hand-placed points (Catmull-Rom). It passes through every point it is given, so the points
   and the places where an edge meets a river or a fort stay where they are; only the corners between them are rounded.
   The same points in reverse give the same curve, so an edge shared by two areas still meets exactly. */
function curve(p) {
  if (p.length < 3) return p;
  const at = i => i < 0 ? [2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]] : i >= p.length ? [2 * p.at(-1)[0] - p.at(-2)[0], 2 * p.at(-1)[1] - p.at(-2)[1]] : p[i];
  const out = [p[0]];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.ceil(km(b, c) / 5));
    for (let k = 1; k <= n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push(k === n ? c : [0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  return out;
}
/* Peoples, cultures and Dacian realms have no surveyed edge: their hand-placed corners are rounded off. */
const SMOOTH = new Set(["people", "culture", "dacian"]);
function rounded(ring) {
  const out = []; let run = [];
  const flush = () => { out.push(...curve(run)); run = []; };
  for (const s of ring) if (Array.isArray(s) && !s.fixed) run.push(s); else { flush(); out.push(s); }
  flush();
  return out;
}

/* Join the parts of a river into one line, always continuing from the nearest loose end. */
function chain(parts, from) {
  const left = parts.map(p => p.slice());
  let best = null;
  for (const [i, p] of left.entries()) for (const rev of [false, true]) { const d = km(rev ? p.at(-1) : p[0], from); if (!best || d < best.d) best = { i, rev, d }; }
  let out = left.splice(best.i, 1)[0]; if (best.rev) out.reverse();
  while (left.length) {
    let n = null;
    for (const [i, p] of left.entries()) for (const rev of [false, true]) { const d = km(rev ? p.at(-1) : p[0], out.at(-1)); if (!n || d < n.d) n = { i, rev, d }; }
    if (n.d > 40) break;
    const p = left.splice(n.i, 1)[0]; if (n.rev) p.reverse();
    out = out.concat(p);
  }
  return out;
}
const nearest = (line, p) => line.reduce((b, q, i) => { const d = km(q, p); return d < b.d ? { i, d } : b; }, { i: 0, d: Infinity });

function riverSlice({ river: names, from, to }) {
  const parts = rivers.filter(f => names.includes(f.properties.name)).flatMap(f => lines(f.geometry));
  if (!parts.length) throw new Error("no river " + names);
  /* A chain started at a true end of the river takes in every part, so it is the one with the most points. */
  const line = parts.flatMap(p => [p[0], p.at(-1)]).map(end => chain(parts, end)).sort((x, y) => y.length - x.length)[0];
  const a = nearest(line, from), b = nearest(line, to);
  for (const [w, hit] of [[from, a], [to, b]]) if (hit.d > 45) throw new Error(`river ${names}: no point near ${w} (closest ${hit.d.toFixed(0)} km)`);
  return a.i <= b.i ? line.slice(a.i, b.i + 1) : line.slice(b.i, a.i + 1).reverse();
}
function coastSlice({ coast: country, from, to }) {
  const f = countries.find(c => c.properties.name === country);
  if (!f) throw new Error("no country " + country);
  const ring = lines(f.geometry).sort((x, y) => y.length - x.length)[0];
  const a = nearest(ring, from).i, b = nearest(ring, to).i, n = ring.length;
  const walk = step => { const out = []; for (let i = a; ; i = (i + step + n) % n) { out.push(ring[i]); if (i === b) return out; } };
  const x = walk(1), y = walk(-1);
  return x.length <= y.length ? x : y;
}

/* ---------- the outlines ---------- */
const D = "Danube";
/* The river data holds only the Tisza below Szeged. Above it, the course is traced through riverside towns:
   Sighetu Marmației, Vásárosnamény, Tokaj, Tiszafüred, Szolnok, Csongrád, Szeged. */
const TISZA_UP = [[23.89, 47.93], [23.05, 48.1], [22.32, 48.13], [22.0, 48.2], [21.41, 48.12], [20.76, 47.62], [20.2, 47.17], [20.14, 46.71]];
const T = [];
const add = (id, kind, from, to, short, name, label, people, basis, ring) => T.push({ id, kind, from, to, short, name, label, people, ring: SMOOTH.has(kind) ? rounded(ring) : ring,
  basis: basis + (ring.some(p => p.crest) ? " Where the edge runs along the mountains it follows today's main ridge, traced from elevation data; no source gives the ancient line that exactly." : "") });

/* Roman provinces */
/* ----- Roman Dacia, stage by stage. A new stage starts only where a source gives a dated change. -----
   Edges shared by neighbouring stages are named once here, so that they meet exactly. */
/* The forts of the Limes Transalutanus, north to south. The rampart ran east of them (126 m at Putineiu), so the
   border and the wall of that name are drawn about 3 km east of the forts; both use these points. */
const TRANSALUTAN = ["Drumul Carului", "Rucăr", "Voinești", "Jidava earth fort", "Jidava", "Purcăreni", "Albota", "Fâlfani", "Urluieni", "Crâmpoia", "Gresia", "Roșiorii de Vede", "Băneasa", "Putineiu", "Poiana"];
const east = names => {
  const db = open(), p = names.map(n => { const f = db.prepare("SELECT lon, lat FROM places WHERE name = ?").get(n); if (!f) throw new Error("no fort " + n); return [f.lon, f.lat]; });
  return p.map((q, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], c = Math.cos(q[1] * Math.PI / 180);
    /* the direction of march is southward, so (-dy, dx) points east */
    const dx = (b[0] - a[0]) * c, dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, by = 3.5 / 111.2;
    let nx = -dy / len, ny = dx / len; if (nx < 0) { nx = -nx; ny = -ny; }
    return Object.assign([+(q[0] + nx * by / c).toFixed(3), +(q[1] + ny * by).toFixed(3)], { fixed: true });
  });
};
const T_LINE = east(TRANSALUTAN);
/* What was taken back after Philip the Arab: the line without the northern stretch, the road to the Bran pass. */
const RETURNED = T_LINE.slice(TRANSALUTAN.indexOf("Purcăreni"));
const DATED = " The strip east of the Olt, behind the Limes Transalutanus, is drawn from 118. Its date is disputed: the Romanian article says work began in 107 and went on in 120 – 126, and several forts are dated to the 2nd century; English Wikipedia says Septimius Severus moved the frontier there, though it also says the road and many forts date from about 106. Assigning the strip to this province is a convenience of the drawing.";
/* West edge after 117: the Barrington Atlas line (AWMC, c. AD 200), south to north: from the Danube above Lederata past
   Arcidava and Berzobis to the Mures, then round the gold mountains and the Zarand side of the Apuseni to the Meses.
   It leaves the lower Mures (Lipova, Aradul Nou, Sannicolau Mare, Cenad) outside. */
const W_DANUBE = [21.34, 44.81], W_MURES = [21.98, 46.12], W_SPLIT = [22.21, 46.26];
const WEST_LOW = aw("ad200", 31, W_DANUBE, W_MURES), WEST_ZARAND = aw("ad200", 31, W_MURES, W_SPLIT);
const WEST_S = [...WEST_LOW, ...WEST_ZARAND.slice(1)];
const WEST_N = [...aw("ad200", 31, W_SPLIT, [22.68, 46.54]), [22.8, 46.6]];
/* The Southern Carpathians, west to east, between the Banat and the Olt gorge. */
const CREST = ridge([22.65, 45.15], [23.0, 45.36], [23.6, 45.46], [24.1, 45.55], [24.3, 45.62]);
/* The Făgăraș ridge, from the Olt gorge eastwards. */
const FAGARAS = ridge([24.3, 45.62], [24.9, 45.6]);
/* The outer frontier of Roman Dacia follows the frontier forts. From the Făgăraș to the south-eastern bend it is the
   Barrington Atlas line (AWMC, c. AD 200); from the fort Angustia north and round to the Meseș hills it runs 3 km
   outside the forts. The AWMC line there lies up to about 60 km beyond them, so the Limes Porolissensis did not meet
   the province's edge. English Wikipedia describes that limes as an arc of forts from the Apuseni to the Bistrița
   mountains; the forts below are among those it lists (Samum is the fort at Cășeiu). Negreni, an outpost of Resculum down
   the Criș valley, which the Romanian article assigns to the same frontier, is taken inside. */
const FORT_DB = open();
function fixedPts(pts) { return pts.map(p => Object.assign([p[0], p[1]], { fixed: true })); }
const outside = name => {
  const p = FORT_DB.prepare("SELECT lon, lat FROM places WHERE name = ?").get(name); if (!p) throw new Error("no fort " + name);
  const mid = [23.9, 46.45], dx = (p.lon - mid[0]) * Math.cos(p.lat * Math.PI / 180), dy = p.lat - mid[1], d = Math.hypot(dx, dy), by = 3 / 111.2;
  return [+(p.lon + dx / d * by / Math.cos(p.lat * Math.PI / 180)).toFixed(3), +(p.lat + dy / d * by).toFixed(3)];
};
const EAST_FORTS = ["Angustia", "Sânpaul (of Harghita)", "Odorheiu Secuiesc (Roman fort)", "Sărățeni"].map(outside);
/* East to west. */
const NORTH_FORTS = ["Sărățeni", "Călugăreni", "Brâncovenești", "Orheiu Bistriței", "Livezile", "Arcobara", "Samum", "Tihău", "Porolissum", "Buciumi", "Negreni", "Resculum"];
const NORTH_PTS = NORTH_FORTS.map(outside);
const fixed = pts => pts.map(p => Object.assign([+p[0].toFixed(3), +p[1].toFixed(3)], { fixed: true }));
/* Between Fagaras and the bend the Atlas line passes just north of the fort of Cumidava (Rasnov), which has a stone
   fort of the 2nd century and an inscription of 222 - 235, and of the presumed fort at Brasov: there it is led south
   of both, by hand. */
const FRONT_SE = [...aw("ad200", 31, [24.78, 45.56], [25.176, 45.623]), ...fixedPts([[25.3, 45.592], [25.45, 45.585], [25.6, 45.628], [25.7, 45.672]]), ...aw("ad200", 31, [25.794, 45.682], [26.085, 45.777])];
/* One extra corner south-west of Negreni, so that the line goes round the outpost instead of cutting past it. */
const ROUND_NEGRENI = NORTH_PTS.slice(1).flatMap((p, i) => NORTH_FORTS[i + 1] === "Negreni" ? [p, [22.715, 46.925]] : [p]);
const ARC = fixed(curve([FRONT_SE.at(-1), ...EAST_FORTS, ...ROUND_NEGRENI, [22.8, 46.6]]).slice(0, -1));
const at = (line, p) => { const i = line.findIndex(q => q[0] === +p[0].toFixed(3) && q[1] === +p[1].toFixed(3)); if (i < 0) throw new Error("not on the line: " + p); return i; };
const onArc = name => at(ARC, NORTH_PTS[NORTH_FORTS.indexOf(name)]);
/* J_E is where the line between the northern and southern provinces meets the frontier: at the fort of Sărățeni. */
const J_E = ARC[onArc("Sărățeni")];
const FRONT_E = [...FRONT_SE, ...ARC.slice(1, onArc("Sărățeni") + 1)], FRONT_N = ARC.slice(onArc("Sărățeni"));
const FRONTIER = [...FRONT_E, ...FRONT_N.slice(1)];
/* The Limes Porolissensis as a work on the map: the very points of the province's edge, so the two cannot drift apart. */
const LIMES_P = ARC.slice(onArc("Brâncovenești"));
/* Estimated line between the northern province and the one with Apulum, from the east to the west. */
const NORTH_SPLIT = [J_E, [24.65, 46.42], [24.2, 46.45], [23.8, 46.44], [23.3, 46.35], [22.75, 46.28], WEST_N[0]];
const OLT_DOWN = river("Olt", [24.3, 45.62], [24.85, 43.75]);
/* The Roman eastern edge of Oltenia: the Limes Alutanus had its rampart on the east side of the Olt, with forts set
   forward of the river in the gorge. There the line is led by hand about 3 km east of those forts; below, it is the
   river. The same points are written to the wall of that name. */
const ALUTA = fixed(curve([[24.3, 45.62], [24.375, 45.535], [24.45, 45.44], [24.45, 45.365], [24.485, 45.27], [24.435, 45.19], [24.39, 45.11], [24.32, 45.02]]));
const ALUTA_DOWN = river("Olt", [24.3, 45.0], [24.85, 43.75]), ALUTA_UP = river("Olt", [24.85, 43.75], [24.3, 45.0]);

/* From the Fagaras the line runs south of Cumidava with the south-eastern frontier, then down east of the forts. */
const BEND = FRONT_SE.slice(0, FRONT_SE.findIndex(p => p[0] === 25.45) + 1);
const STRIP = [fort("Praetorium (of Mehadia)"), ...CREST, ...FAGARAS, ...BEND, ...T_LINE, river(D, [24.97, 43.72], [22.4, 44.72])];
/* Between the Mehadia road and the western line the province reaches the Danube. */
const BANAT_SOUTH = [fort("Praetorium (of Mehadia)"), river(D, [22.4, 44.72], W_DANUBE)];
add("dacia-trajan", "roman", 107, 117, "DACIA", "Roman province of Dacia under Trajan (106 – 117)", [23.6, 46.1], "rome-dacia",
  "Banat and Transylvania. English Wikipedia puts Oltenia, Muntenia and southern Moldavia in Moesia Inferior at this stage and says most of the Banat was given up in 118; other historians draw both differently. The western edge here, out towards the Tisza, is the weakest part.",
  [river(D, [21.0, 44.76], [22.4, 44.72]), ...CREST, ...FAGARAS, ...FRONTIER,
   ...WEST_N.slice().reverse(), [21.8, 46.17], [21.1, 46.2], [20.45, 46.15], [20.35, 45.65], [20.75, 45.2]]);
add("moesia-north", "roman", 107, 117, "MOESIA INFERIOR (north bank)", "Lands north of the Danube attached to Moesia Inferior (106 – 118)", [25.6, 44.5], "rome-moesia",
  "Oltenia, the Muntenian plain and southern Moldavia, as English Wikipedia describes them; given up or reorganised under Hadrian. The northern edge follows the Carpathian foothills and reaches the fort at Poiana (Piroboridava); it is an estimate, and past the south-eastern bend it is drawn along Dacia's frontier as far as the fort of Angustia, so that the two meet.",
  [river(D, [22.4, 44.72], [28.0, 45.32]), river("Siret", [27.95, 45.45], [27.35, 45.95]), [27.22, 46.015], ...ARC.slice(0, at(ARC, EAST_FORTS[0]) + 1).reverse(), ...FRONT_SE.slice().reverse(), ...FAGARAS.slice().reverse(), ...CREST.slice().reverse()]);
add("dacia-superior", "roman", 118, 123, "DACIA SUPERIOR", "Dacia Superior (c. 118 – c. 123)", [23.6, 46.4], "rome-dacia",
  "Trajan's province, renamed and cut back: most of the Banat was given up, though how much is disputed. The western edge is the Barrington Atlas line of about AD 200 (via the Ancient World Mapping Center): it takes in Arcidava, Berzobis and the gold mountains of the Apuseni, and leaves the lower Mureș outside, although there were Roman forts down that river. The northern and eastern frontier is drawn just outside the frontier forts, and in the south-east along the Barrington Atlas line (via the Ancient World Mapping Center); the southern edges are estimates.",
  [...WEST_S, ...WEST_N.slice(1), ...FRONTIER.slice().reverse(), ...FAGARAS.slice().reverse(), ...CREST.slice().reverse(), ...BANAT_SOUTH]);
add("dacia-inferior", "roman", 118, 157, "DACIA INFERIOR", "Dacia Inferior (c. 118 – c. 158)", [23.65, 44.45], "rome-dacia",
  "Made from what Rome kept of the Moesian lands north of the Danube: Oltenia and a strip beyond the Olt." + DATED,
  STRIP);
add("dacia-porolissensis", "roman", 124, 271, "DACIA POROLISSENSIS", "Dacia Porolissensis, the northern province (c. 123 – 271)", [23.75, 46.9], "rome-dacia",
  "Created by 123 from the north of Dacia Superior. The northern frontier is the Limes Porolissensis, drawn just outside its forts from Resculum to Brâncovenești and swung out to take in the outpost of Resculum at Negreni; between the forts it is an estimate. The southern line, towards the province of Apulum, is only an estimate. From about 166 the three Dacian provinces shared one senior governor (the Three Dacias).",
  [...FRONT_N, ...WEST_N.slice().reverse(), ...NORTH_SPLIT.slice(0, -1).reverse()]);
const UPPER_RING = [...WEST_S, ...NORTH_SPLIT.slice(1, -1).reverse(), ...FRONT_E.slice().reverse(), ...FAGARAS.slice().reverse(), ...CREST.slice().reverse(), ...BANAT_SOUTH];
add("dacia-superior-late", "roman", 124, 157, "DACIA SUPERIOR", "Dacia Superior (c. 123 – c. 158)", [23.5, 45.9], "rome-dacia",
  "What was left of Dacia Superior once the northern province was split off, with the western edge from the Barrington Atlas (via the Ancient World Mapping Center), which leaves the lower Mureș outside. The line between the two is an estimate.", UPPER_RING);
add("dacia-apulensis", "roman", 158, 271, "DACIA APULENSIS", "Dacia Apulensis, around Apulum (c. 158 – 271)", [23.5, 45.9], "rome-dacia",
  "Dacia Superior under a new name from about 158: southern Transylvania and the Banat that Rome held, with the western edge from the Barrington Atlas (via the Ancient World Mapping Center): the gold mountains of the Apuseni inside, the lower Mureș outside. How much of the Banat Rome held is disputed. Its line with the northern province is an estimate.", UPPER_RING);
add("dacia-malvensis", "roman", 158, 199, "DACIA MALVENSIS", "Dacia Malvensis, in Oltenia and east of the Olt (c. 158 – c. 200)", [23.65, 44.45], "rome-dacia",
  "Dacia Inferior under a new name." + DATED,
  STRIP);
add("dacia-malvensis-severan", "roman", 200, 245, "DACIA MALVENSIS", "Dacia Malvensis with the finished Limes Transalutanus (c. 200 – c. 245)", [23.65, 44.45], "rome-dacia",
  "Septimius Severus brought the line to its final size." + DATED,
  STRIP);
add("dacia-malvensis-late", "roman", 246, 247, "DACIA MALVENSIS", "Dacia Malvensis while the strip east of the Olt was lost (c. 246 – 247)", [23.65, 44.45], "rome-dacia",
  "The Limes Transalutanus was given up for a time under Philip the Arab, after Carpic attacks. The frontier is drawn on the Limes Alutanus: the Olt, and in its gorge a hand-drawn line just east of the forts there.",
  [fort("Praetorium (of Mehadia)"), ...CREST, ...ALUTA, ALUTA_DOWN, river(D, [24.85, 43.72], [22.4, 44.72])]);
add("dacia-malvensis-return", "roman", 248, 271, "DACIA MALVENSIS", "Dacia Malvensis after the return east of the Olt (c. 248 – 271)", [23.65, 44.45], "rome-dacia",
  "The articles on the Limes Transalutanus say the Romans came back to it, but gave up the road to the Bran pass from about Băiculești northward. They give no year for the return and do not say how long it lasted: both 248 and 271 are the map's choice, and the pages of the single forts do not attest the new occupation. Literary sources say Dacia was already lost under Gallienus (253 – 268).",
  [fort("Praetorium (of Mehadia)"), ...CREST, ...ALUTA, [24.6, 45.01], ...RETURNED, river(D, [24.97, 43.72], [22.4, 44.72])]);
/* The western edge of Dacia Aureliana, south to north: an estimate, shared with what was left of Moesia Superior. */
const AUR_W = [[21.45, 41.98], [21.3, 42.5], [21.8, 43.4], [22.05, 44.2]];
add("aureliana", "roman", 271, 292, "DACIA AURELIANA", "Dacia Aureliana, the new Dacia south of the Danube (271/275 – c. 285)", [23.1, 43.45], "rome-late",
  "Aurelian's replacement province, with its capital at Serdica. It ran along the Danube from about Orșova to the mouth of the Iskăr and south towards Scupi and Pautalia; the inland edges are estimates. Later split into Dacia Ripensis and Dacia Mediterranea.",
  [river(D, [22.45, 44.72], [24.46, 43.74]), [24.2, 43.2], [23.75, 42.55], [22.75, 42.15], ...aw("ad200", 79, [22.28, 41.94], [21.45, 42.0]), ...AUR_W]);
/* The two walls taken as the edge of Constantine's foothold, west to east: written once, for the outline and the walls. */
const NOVAC_N = fixedPts([[22.7, 44.65], [24.767, 44.483], [26.02, 44.94], [26.55, 45.083]]);
const LOWER_WALL = fixedPts([[28.19, 45.7], [28.4, 45.67], [28.62, 45.72], [28.95, 45.74], [29.25, 45.78], [29.55, 45.82]]);
add("constantine", "roman", 328, 367, "ROMAN FOOTHOLD?", "Constantine's foothold north of the Danube (328 – c. 367); its extent is not known", [24.1, 44.1], "rome-late",
  "Constantine had bridged the Danube at Sucidava by 328, repaired the road to Romula and, in 336, beat the Goths north of the river and took the title Dacicus Maximus, which some scholars read as a partial reconquest. The bridge was gone by Valens's war of 367. No source read for this map says how far Roman control reached. Taking two walls as its edge is an assumption made for the drawing: the northern Brazda lui Novac, which some date to 322 and others to the 1st century, and the Lower Trajan's Wall in southern Bessarabia, which some researchers think Romans built under Constantine and others give to the Goth Athanaric. The stretch joining the two, from the eastern end of the Brazda to the Prut, is an estimate.",
  [river(D, [22.7, 44.55], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [29.66, 45.22]), coast("Ukraine", [29.66, 45.22], [29.64, 45.83]),
    ...LOWER_WALL.slice().reverse(), [27.9, 45.52], [27.3, 45.3], ...NOVAC_N.slice().reverse()]);
/* The land Rome held after the first war. */
/* Rounded once here, because a Roman and a Dacian area share it: both must get the same curve. */
const HELD_102 = curve([[21.7, 45.4], [22.0, 45.7], [22.6, 45.75], [23.15, 45.72], [23.35, 45.45], [24.0, 45.4], [24.5, 45.2], [25.4, 45.05], [26.45, 45.22], [26.9, 45.65]])
  .map(p => Object.assign([+p[0].toFixed(3), +p[1].toFixed(3)], { fixed: true }));
add("rome-102", "roman", 102, 106, "HELD BY ROME", "Land held by Rome under the peace of 102 (102 – 106)", [23.5, 44.7], "rome-moesia",
  "The peace of 102 left Rome the eastern Banat, Oltenia, the Hațeg basin and part of the Muntenian plain, with forts as far as Buridava and Piroboridava. Only those names are sourced; the line joining them is an estimate. A garrison also stayed near Sarmizegetusa Regia, not shown as territory.",
  [river(D, [21.35, 44.85], [28.0, 45.32]), river("Siret", [27.95, 45.45], [27.35, 45.95]), fort("Piroboridava"), ...HELD_102.slice().reverse(), [21.55, 45.0]]);

/* ----- Provinces south of the Danube and in Pannonia. The inland borders are the Barrington Atlas lines as the
   Ancient World Mapping Center publishes them (c. AD 200, and after Diocletian); along the Danube and the coast the
   outlines follow this map's own river and coastline. Pieces shared by neighbours are named once. ----- */
const HAEMUS = ridge([23.6, 42.95], [24.6, 42.75], [25.6, 42.78], [26.6, 42.8], [27.45, 42.85]);
/* c. AD 200: Moesia Superior's border with Thracia and Moesia Inferior (south to north), Thracia's with Moesia Inferior
   (west to east), Macedonia's northern border (west to east), Dalmatia's eastern border (north to south), the Pannonian
   division (north to south), and the line between Dalmatia and Pannonia south of the Sava (west to east). */
const MS_E = aw("ad200", 80, [22.08, 42.07], [23.45, 43.83]);
/* The two AWMC lines cross a little east of where the northern one starts. All three provinces meet at that crossing:
   left to run past each other they made a small loop, which was then cut out of Moesia Inferior as a gap by Ad Montanesium. */
const TH_RAW = aw("ad200", 14, [23.14, 43.3], [27.58, 42.57]);
const crossing = (a, b, c, d) => { const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]), t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den;
  return Object.assign([+(a[0] + t * (b[0] - a[0])).toFixed(3), +(a[1] + t * (b[1] - a[1])).toFixed(3)], { fixed: true }); };
const MEET = crossing(TH_RAW[0], TH_RAW[1], AW.ad200[80][3], AW.ad200[80][4]);
const TH_N = [MEET, ...TH_RAW.slice(1)];
const MAC_N = aw("ad200", 79, [19.95, 42.0], [24.57, 40.95]);
const DAL_E = aw("ad200", 78, [20.31, 44.7], [19.59, 41.64]);
/* Ends on a corner of the Sava line, so that both Pannonias and Dalmatia meet in one point. */
const PANN = [...aw("ad200", 77, [17.94, 47.75], [17.7, 44.66]).slice(0, -1), [17.716, 44.654]];
const SAVA_S = aw("ad200", 41, [14.33, 45.46], [20.45, 44.82]);
/* Thracia's first northern line, north of the Haemus, with Nicopolis ad Istrum and Marcianopolis inside Thracia
   (an estimate; no AWMC line for it), from Moesia Superior's border to the coast. */
const THRACE_N = [[23.31, 43.55], [24.3, 43.5], [25.6, 43.5], [26.6, 43.45], [27.6, 43.45], [27.85, 43.35], [27.884, 43.031]];
const MS_E_LOW = aw("ad200", 80, [22.08, 42.07], [23.31, 43.55]), MS_E_HIGH = aw("ad200", 80, [23.31, 43.55], [23.45, 43.83]);
const MAC_W = aw("ad200", 79, [19.95, 42.0], [22.17, 42.06]), MAC_E = aw("ad200", 79, [22.17, 42.06], [24.57, 40.95]);
const DAL_EN = aw("ad200", 78, [20.31, 44.7], [19.97, 42.02]), DAL_ES = aw("ad200", 78, [19.97, 42.02], [19.59, 41.64]);
const MOESIA_S = [...MAC_W.slice().reverse(), ...DAL_EN.slice().reverse()];
const AWMC_NOTE = " Inland borders after the Barrington Atlas, as published by the Ancient World Mapping Center (ODbL); along the Danube and the coast the outline follows this map's river and coastline.";
add("moesia-early", "roman", 14, 85, "MOESIA", "Roman province of Moesia, before Domitian divided it (under Augustus – c. 86)", [24.3, 43.85], "rome-moesia",
  "Organised under Augustus, before his death in AD 14 (the ruler starts it in AD 14), and one province along the lower Danube until Domitian split it into an Upper and a Lower Moesia during the Dacian war of the 80s. Its border with Thracia first ran north of the Haemus, with Nicopolis ad Istrum and Marcianopolis on the Thracian side; that part is an estimate. The date from which it held all of the Dobruja is simplified." + AWMC_NOTE,
  [river(D, [20.45, 44.83], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [28.0, 43.05]),
   ...THRACE_N.slice().reverse(), ...MS_E_LOW.slice().reverse(), ...MOESIA_S]);
add("moesia", "roman", 86, 199, "MOESIA INFERIOR", "Roman province of Moesia Inferior (86 – late 2nd c.)", [26.1, 43.95], "rome-moesia",
  "North and east: the Danube and the coast. To the south it met Thracia on a line north of the Haemus, with Nicopolis ad Istrum and Marcianopolis on the Thracian side; that line is an estimate." + AWMC_NOTE,
  [river(D, [23.45, 43.83], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [28.0, 43.05]),
   ...THRACE_N.slice().reverse(), ...MS_E_HIGH]);
add("moesia-haemus", "roman", 200, 292, "MOESIA INFERIOR", "Roman province of Moesia Inferior, reaching the Haemus (late 2nd c. – Diocletian)", [26.1, 43.75], "rome-moesia",
  "By the end of the 2nd century the border with Thracia had moved south to the Haemus (the Balkan Mountains), so Nicopolis ad Istrum and Marcianopolis now lay in Moesia. The ruler shows the change from AD 200; the sources say only 'by the end of the 2nd century'." + AWMC_NOTE,
  [river(D, [23.45, 43.83], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [27.58, 42.57]),
   ...TH_N.slice().reverse(), ...aw("ad200", 80, MEET, [23.45, 43.83])]);
add("moesia-sup", "roman", 86, 270, "MOESIA SUPERIOR", "Roman province of Moesia Superior (86 – c. 270)", [21.6, 43.6], "rome-moesia",
  "North: the Danube. Its southern part was given to the new Dacia of Aurelian." + AWMC_NOTE,
  [river(D, [20.45, 44.83], [23.45, 43.83]), ...MS_E.slice().reverse(), ...MOESIA_S]);
add("moesia-sup-late", "roman", 271, 292, "MOESIA SUPERIOR", "What was left of Moesia Superior after Dacia Aureliana was cut from it (c. 271 - Diocletian)", [20.9, 43.3], "rome-moesia",
  "Dacia Aureliana took the east of the province; the northern part of the rest was later called Moesia Prima. The line towards Aureliana is an estimate." + AWMC_NOTE,
  [river(D, [20.45, 44.83], [22.45, 44.72]), ...AUR_W.slice().reverse(), ...aw("ad200", 79, [21.45, 42.0], [19.95, 42.0]), ...DAL_EN.slice().reverse()]);
add("thracia", "roman", 46, 199, "THRACIA", "Roman province of Thracia (AD 46 – late 2nd c.)", [25.3, 42.45], "rome-balkans",
  "Claudius annexed the Thracian client kingdom in AD 46. The new province took in the old Odrysian lands and the north-east of Macedonia; its capital was Perinthus. At first its northern border ran north of the Haemus, with Nicopolis ad Istrum and Marcianopolis inside Thracia; that line is an estimate. The southern half lies off this map." + AWMC_NOTE,
  [...THRACE_N, coast("Bulgaria", [28.0, 43.05], [27.98, 42.0]), [28.3, 41.2], [26.0, 40.6], [24.6, 40.6], ...MAC_E.slice().reverse(), ...MS_E_LOW]);
add("thracia-haemus", "roman", 200, 292, "THRACIA", "Roman province of Thracia, south of the Haemus (late 2nd c. – Diocletian)", [25.3, 42.3], "rome-balkans",
  "By the end of the 2nd century the border with Moesia Inferior had moved south to the Haemus. Diocletian later split Thrace into several small provinces." + AWMC_NOTE,
  [...TH_N, coast("Bulgaria", [27.58, 42.57], [27.98, 42.0]), [28.3, 41.2], [26.0, 40.6], [24.6, 40.6], ...MAC_E.slice().reverse(), ...aw("ad200", 80, [22.08, 42.07], MEET)]);
add("macedonia-rep", "roman", -146, 45, "MACEDONIA", "Roman province of Macedonia (146 BC – AD 45)", [22.4, 41.6], "rome-balkans",
  "Made a province after the Fourth Macedonian War, in 146 BC. Notionally its northern border ran from Lissus on the Adriatic east to the Hebrus, the border with Thrace, but these borders were only loosely defined; this outline is an estimate. Most of it lies south of this map.",
  [[19.5, 42.0], [20.6, 42.25], [21.6, 42.3], [22.356, 42.315], [22.57, 42.59], [23.4, 42.2], [24.4, 41.9], [25.6, 41.75], [26.3, 41.7], [26.3, 40.5], [19.5, 40.5]]);
add("macedonia", "roman", 46, 292, "MACEDONIA", "Roman province of Macedonia (AD 46 – Diocletian)", [22.0, 41.55], "rome-balkans",
  "After AD 46 its north-eastern part went to the new province of Thracia. Most of the province lies south of this map." + AWMC_NOTE,
  [...MAC_N, [24.6, 40.6], [24.6, 40.0], [19.5, 40.0], ...DAL_ES.filter(p => p[1] < 41.95).reverse()]);
add("dalmatia", "roman", 10, 292, "DALMATIA", "Roman province of Dalmatia (1st c. – Diocletian)", [18.3, 44.05], "rome-balkans",
  "The southern part of the old province of Illyricum, from the Adriatic coast over the Dinaric mountains towards the Sava and the Drina; it covered much of today's Croatia, Bosnia and Herzegovina, Montenegro and western Serbia. Illyricum was split into Dalmatia and Pannonia after the great revolt of AD 6 – 9, but the exact date is not clear; the ruler uses AD 10. The western part lies off this map." + AWMC_NOTE,
  [...SAVA_S, ...DAL_E, [19.4, 41.5], [17.0, 42.4], [15.4, 43.6], [14.2, 45.0]]);
add("pannonia", "roman", 46, 102, "PANNONIA", "Roman Pannonia (before 103)", [18.7, 46.2], "rome-moesia",
  "East: the Danube. Pannonia and Dalmatia were made out of Illyricum; when that happened is not clear. The western part lies off this map." + AWMC_NOTE,
  [river(D, [17.94, 47.76], [20.4, 44.83]), ...SAVA_S.slice().reverse(), [14.2, 45.6], [14.4, 47.0], [16.0, 48.15], [17.2, 48.05]]);
add("pannonia-inf", "roman", 103, 292, "PANNONIA INFERIOR", "Pannonia Inferior, Lower Pannonia (103 – Diocletian)", [18.85, 46.2], "rome-moesia",
  "Trajan divided Pannonia in 103. The lower province, with its capital at Aquincum (Budapest) and Sirmium as its great city, bordered the Iazyges across the Danube. Under the Tetrarchs it was split again, into Valeria and Pannonia Secunda." + AWMC_NOTE,
  [river(D, [17.94, 47.76], [20.4, 44.83]), ...aw("ad200", 41, [20.45, 44.82], [17.7, 44.66]), ...PANN.slice().reverse()]);
add("pannonia-sup", "roman", 103, 292, "PANNONIA SUPERIOR", "Pannonia Superior, Upper Pannonia (103 – Diocletian)", [16.9, 46.6], "rome-moesia",
  "The western half of Pannonia after Trajan's division of 103; most of it lies off this map." + AWMC_NOTE,
  [...PANN, ...aw("ad200", 41, [17.7, 44.66], [14.33, 45.46]), [14.2, 45.6], [14.4, 47.0], [16.0, 48.15], [17.2, 48.05]]);

/* ----- After Diocletian (from about 293): the smaller provinces of the Balkans and Pannonia. ----- */
/* Junctions on the Danube and the coast where the AWMC lines meet them. */
const L = (id, a, b) => aw("late", id, a, b);
const LATE_BORDERS = " Borders after the Ancient World Mapping Center's map of the provinces after Diocletian, based on the Barrington Atlas (ODbL); along the Danube and the coast the outline follows this map's river and coastline.";
const LATE_NOTE = LATE_BORDERS + " They are drawn unchanged until 602, which simplifies three centuries of changes.";
/* The line between Pannonia Secunda and Savia, starting on a corner of the Sava line so that three provinces meet in one point. */
const L94 = () => [Object.assign([17.716, 44.654], { fixed: true }), ...L(94, [17.7, 44.66], [17.94, 45.77]).slice(1)];
/* The Pannonian provinces were lost in the 5th century and pass `to`, the last year they are drawn. */
const late = (id, short, name, label, who, basis, ring, to = 602) => add(id, "roman", 293, to, short, name, label, who, basis + (to === 602 ? LATE_NOTE : LATE_BORDERS), ring);
late("scythia", "SCYTHIA", "Scythia Minor, late Roman province (c. 293 – 7th c.)", [28.45, 44.55], "rome-late",
  "Made a separate province by Diocletian, between the lower Danube and the Black Sea, in today's Dobruja; it was detached from Moesia Inferior.",
  [river(D, [27.56, 44.19], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [28.21, 43.39]), ...L(76, [28.21, 43.39], [27.56, 44.19])]);
late("moesia-2", "MOESIA II", "Moesia Secunda (c. 293 – 7th c.)", [26.0, 43.55], "rome-late",
  "The eastern part of the old Moesia Inferior, between the Danube and the Haemus.",
  [river(D, [24.34, 43.7], [27.56, 44.19]), ...L(76, [27.56, 44.19], [28.21, 43.39]), coast("Bulgaria", [28.21, 43.39], [27.82, 42.69]), [27.733, 42.715], ...L(77, [27.62, 42.776], [24.11, 43.08]), ...L(78, [24.11, 43.08], [24.34, 43.7])]);
late("dacia-rip", "DACIA RIPENSIS", "Dacia Ripensis, 'Dacia on the river bank' (after Diocletian)", [23.2, 43.85], "rome-late",
  "One of the two provinces made from Aurelian's Dacia: the strip along the Danube, with its capital at Ratiaria.",
  [river(D, [22.18, 44.48], [24.34, 43.7]), ...L(78, [24.34, 43.7], [24.11, 43.08]), ...L(88, [24.11, 43.08], [22.18, 44.48])]);
late("dacia-med", "DACIA MEDITERRANEA", "Dacia Mediterranea, 'inland Dacia' (after Diocletian)", [22.9, 42.75], "rome-late",
  "The inland half of Aurelian's Dacia, with its capital at Serdica (Sofia). When exactly it was made is uncertain.",
  [...L(88, [22.22, 43.53], [24.11, 43.08]), ...L(78, [24.11, 43.08], [22.85, 41.77]), ...L(86, [22.85, 41.77], [22.18, 42.02]), ...L(89, [22.18, 42.02], [22.22, 43.53])]);
late("moesia-1", "MOESIA I", "Moesia Prima (c. 293 – 7th c.)", [21.3, 44.0], "rome-late",
  "The northern part of the old Moesia Superior, along the Danube from the Sava to the Iron Gates, with its capital at Viminacium.",
  [river(D, [20.51, 44.83], [22.18, 44.48]), ...L(88, [22.18, 44.48], [22.22, 43.53]), ...L(89, [22.22, 43.53], [21.53, 42.99]), ...L(90, [21.53, 42.99], [20.51, 44.83])]);
late("dardania", "DARDANIA", "Dardania (c. 293 – 7th c.)", [21.2, 42.55], "rome-late",
  "Made from the south of Moesia Superior; its main centres were Scupi (Skopje), Naissus (Niš) and Ulpiana.",
  [...L(90, [20.33, 43.11], [21.53, 42.99]), ...L(89, [21.53, 42.99], [22.18, 42.02]), ...L(86, [22.18, 42.02], [20.61, 41.92]), ...L(91, [20.61, 41.92], [20.33, 43.11])]);
late("praevalitana", "PRAEVALITANA", "Praevalitana (c. 293 – 7th c.)", [19.7, 42.45], "rome-late",
  "Cut from the south-east of Dalmatia; it took in parts of today's Montenegro, Albania and Kosovo, with its capital first at Doclea, later at Scodra.",
  [...L(92, [18.71, 42.46], [20.33, 43.11]), ...L(91, [20.33, 43.11], [20.61, 41.92]), ...L(87, [20.61, 41.92], [19.56, 41.69]), [19.2, 41.9]]);
late("dalmatia-late", "DALMATIA", "Dalmatia after Diocletian (c. 293 – 7th c.)", [18.3, 44.05], "rome-late",
  "Dalmatia without its south-east, which became Praevalitana. The western part lies off this map.",
  [...L(93, [14.33, 45.46], [20.45, 44.82]), ...L(90, [20.51, 44.83], [20.33, 43.11]), ...L(92, [20.33, 43.11], [18.71, 42.46]), [17.0, 42.4], [15.4, 43.6], [14.2, 45.0]]);
late("thracia-late", "THRACIA", "Thracia, the province around Philippopolis (c. 293 – 7th c.)", [25.0, 42.4], "rome-late",
  "Under Diocletian the old Thracia was divided into several small provinces; this one kept the name.",
  [...L(77, [24.11, 43.08], [26.01, 42.95]), ...L(80, [26.01, 42.95], [25.91, 41.64]), ...L(81, [25.91, 41.64], [22.85, 41.77]), ...L(78, [22.85, 41.77], [24.11, 43.08])]);
late("haemimontus", "HAEMIMONTUS", "Haemimontus (c. 293 – 7th c.)", [26.9, 42.2], "rome-late",
  "The north-east of Thrace, south of the Haemus, with its capital at Adrianople (Edirne).",
  [...L(77, [26.01, 42.95], [27.82, 42.69]), coast("Bulgaria", [27.82, 42.69], [27.98, 42.0]), ...L(79, [28.09, 42.05], [26.07, 40.61]), ...L(80, [26.27, 40.86], [26.01, 42.95])]);
late("rhodope", "RHODOPE", "Rhodope (c. 293 – 7th c.)", [24.6, 41.35], "rome-late",
  "The Aegean coast of Thrace and the Rhodope mountains behind it; mostly south of this map.",
  [...L(81, [22.85, 41.77], [25.91, 41.64]), ...L(80, [25.91, 41.64], [26.27, 40.86]), [25.0, 40.6], ...L(78, [24.5, 40.91], [22.85, 41.77])]);
late("europa", "EUROPA", "Europa, the Thracian province by the Bosporus (c. 293 – 7th c.)", [27.6, 41.45], "rome-late",
  "The south-east tip of Thrace, from the Black Sea to the Sea of Marmara (today's European Turkey); its capital was first Arcadiopolis, then Perinthus. Mostly south of this map.",
  [...L(79, [26.07, 40.61], [28.09, 42.05]), [28.4, 41.9], [29.1, 41.2], [27.0, 40.5]]);
late("macedonia-late", "MACEDONIA", "Macedonia after Diocletian (c. 293 – 7th c.)", [21.8, 41.4], "rome-late",
  "Macedonia without the lands that went to the new provinces around it; most of it lies south of this map.",
  [...L(86, [20.61, 41.92], [22.85, 41.77]), ...L(78, [22.85, 41.77], [24.5, 40.91]), [24.6, 40.0], [20.2, 40.0], ...L(85, [20.42, 40.3], [20.61, 41.92])]);
late("pannonia-2", "PANNONIA II", "Pannonia Secunda, around Sirmium (c. 293 – 440)", [19.0, 45.2], "rome-late",
  "The south of the old Pannonia Inferior, formed in 296 between the Drava, the Danube and the Sava, with Sirmium as its capital. In 441 the Huns took Sirmium; for more than a century after that it was held by other peoples, the Ostrogoths and the Gepids among them, so the province is drawn until 440.",
  [river(D, [18.92, 45.62], [20.45, 44.83]), ...L(93, [20.45, 44.82], [17.7, 44.66]), ...L94(), ...L(95, [17.94, 45.77], [18.92, 45.62])], 440);
const CEDED = " In 433 the Western Empire gave Pannonia, or part of it, to the Huns; the accounts differ on how much (others date the cession to 425 or 431), and the map takes both Valeria and Savia out of Roman hands from 433.";
late("valeria", "VALERIA", "Valeria, the northern part of Lower Pannonia (c. 293 – 432)", [18.4, 46.8], "rome-late",
  "The north of the old Pannonia Inferior, formed in 296, with its capital at Sopianae (Pécs)." + CEDED + " Under the Huns the province went on as a unit until the Ostrogoths came.",
  [river(D, [17.94, 47.76], [18.92, 45.62]), ...L(95, [18.92, 45.62], [17.94, 45.77]), ...L(94, [17.94, 45.77], [17.94, 47.75])], 432);
late("savia", "SAVIA", "Savia, on the Sava (c. 293 – 432)", [16.8, 45.5], "rome-late",
  "The southern part of the old Pannonia Superior, along the Sava, formed in 295, with its capital at Siscia (Sisak); mostly west of this map. It is dated as a province until 433." + CEDED + " In the 490s it became part of the Ostrogothic kingdom.",
  [...L(95, [15.68, 46.26], [17.94, 45.77]), ...L94().reverse(), ...L(93, [17.7, 44.66], [14.33, 45.46]), [14.2, 46.2]], 432);
/* The east of Pannonia Secunda round Sirmium, East Roman again after the Gepid kingdom fell. Only the city is recorded:
   the area and its western edge (in ASSUMED) are estimates; the south is the old provincial line, shared with Dalmatia. */
const SIRMIUM_W = [[19.01, 44.523], [19.0, 44.95], [19.03, 45.33]];
add("sirmium-east", "roman", 568, 581, "SIRMIUM", "Sirmium, East Roman again (after 567 – 582)", [19.7, 45.0], "rome-late",
  "After the Gepid kingdom fell in 567 Sirmium was returned to the East Roman Empire, until the Avars took and destroyed the city in 582. The sources name only the city; the land drawn round it, the eastern part of the old Pannonia Secunda on both sides of the Sava, is an estimate, and so is its western edge. The ruler shows it from 568, after the Gepid area ends." + LATE_BORDERS,
  [river(D, [19.03, 45.33], [20.45, 44.83]), ...L(93, [20.45, 44.82], SIRMIUM_W[0]), ...SIRMIUM_W.slice(1, -1)]);

/* Peoples */
add("getae", "people", -650, -61, "GETAE", "Lands of the Getae (approximate)", [26.0, 44.35], "getae",
  "Ancient writers place the Getae on both banks of the lower Danube; Strabo says exact limits were unknown.",
  [[23.6, 43.85], [23.9, 44.9], [24.6, 45.25], [25.5, 45.35], [26.5, 45.55], [27.4, 45.75], river("Siret", [27.9, 45.55], [28.0, 45.4]), river(D, [28.2, 45.4], [28.7, 45.25]), [29.1, 44.9], coast("Romania", [28.9, 44.6], [28.58, 43.74]), [27.2, 43.2], [25.2, 43.2], [23.7, 43.35]]);
add("agathyrsi", "people", -700, -381, "AGATHYRSI", "Agathyrsi, described by Herodotus (approximate; their extent is unknown)", [24.1, 46.35], "agathyrsi",
  "After the Scythians pushed them off the steppe in the 8th – 7th centuries BC, the Agathyrsi settled in Transylvania; No ancient writer gives a boundary; the outline marks the Transylvanian basin.",
  [[22.4, 45.9], [22.8, 46.9], [23.8, 47.4], [25.0, 47.3], [25.8, 46.6], [25.7, 45.9], [24.4, 45.7]]);
add("celts", "people", -380, -150, "CELTS", "Celtic settlement in Transylvania and the north-west (4th – 2nd c. BC)", [23.55, 47.05], "celts",
  "Between the Someș and Mureș and out into the north-western plain; approximate.",
  [[21.9, 47.75], [22.9, 47.85], [24.2, 47.4], [24.9, 46.9], river("Mures", [24.6, 46.5], [23.3, 45.95]), [22.9, 46.5], [22.2, 46.9], [21.6, 47.3]]);
add("scythians", "people", -400, -100, "SCYTHIANS", "'Little Scythia' by the Danube mouths (approximate)", [28.35, 44.75], "scythians",
  "Ancient writers place Scythians in Dobruja, just south of the Danube mouths; the limits are approximate.",
  [river(D, [28.0, 44.5], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.8, 44.35]), [28.2, 44.35]]);
add("bastarnae", "people", -230, 250, "BASTARNAE", "Bastarnae, north and east of the Carpathians (approximate)", [27.9, 47.75], "bastarnae",
  "Placed from the Carpathians eastwards and down towards the delta; no firm limits, and no site is securely theirs.",
  [[24.8, 48.6], [25.4, 49.3], [26.8, 49.2], river("Dniester", [26.6, 48.5], [29.6, 46.8]), [29.4, 45.9], [28.5, 45.8], river("Prut", [28.2, 46.1], [26.9, 48.2]), [26.0, 48.0]]);
add("costoboci", "people", 100, 175, "COSTOBOCI", "Costoboci, between the Carpathians and the Dniester (approximate)", [26.2, 48.45], "costoboci",
  "Ancient writers disagree; a position north or north-east of Roman Dacia is the usual view. The area ends where the Vandal Astingi are said to have taken their land; the year is approximate.",
  [[24.2, 48.2], [24.8, 48.85], river("Dniester", [25.4, 48.9], [28.0, 48.4]), [27.3, 47.9], [25.9, 47.75], [24.9, 47.85]]);
add("carpi", "people", 140, 318, "CARPI", "Carpi, whom Ptolemy places between the Siret and the Prut", [27.25, 46.8], "carpi",
  "The Siret and the Prut follow Ptolemy's description; the northern end is approximate.",
  [river("Siret", [26.2, 47.75], [28.0, 45.45]), river("Prut", [28.2, 45.5], [26.9, 48.1]), [26.35, 48.0]]);
add("iazyges", "people", 40, 117, "IAZYGES", "Sarmatian Iazyges on the plain between the Danube and the Tisza", [20.0, 46.55], "sarmatians",
  "The Danube and the Tisza as the sources describe; in practice they ranged beyond the Tisza too. The Dacians north-east of the river are drawn separately. The rounded outline is an estimate.",
  [river(D, [19.1, 47.55], [20.3, 45.2]), river("Tisa", [20.28, 45.14], [20.18, 46.26]), ...TISZA_UP.slice(5).reverse(), [20.9, 47.4], [20.5, 47.8], [19.4, 47.85]]);
add("iazyges-118", "people", 118, 270, "IAZYGES", "Sarmatian Iazyges, with most of the Banat after 118", [20.1, 46.4], "sarmatians",
  "As before, with the Banat lowland added: English Wikipedia says Hadrian conceded most of the Banat to the Iazyges in 118. Other historians dispute how much Rome gave up. The edge towards Dacia is the Barrington Atlas line of about AD 200. The rounded outline is an estimate.",
  [river(D, [19.1, 47.55], W_DANUBE), ...WEST_LOW, river("Mures", W_MURES, [20.3, 46.2]), ...TISZA_UP.slice(5).reverse(), [20.9, 47.4], [20.5, 47.8], [19.4, 47.85]]);
add("iazyges-late", "people", 271, 375, "SARMATIANS (Iazyges)", "Sarmatians of the plain (271 – 375)", [20.4, 46.5], "sarmatians",
  "The Iazyges, whom later writers mostly just call Sarmatians. Eastwards the area is drawn out to, and a little past, the line of the Devil's Dykes, the ramparts round the Sarmatian plain, mostly of Constantine's reign, which run past Debrecen to Viminacium. The year this stage starts is the map's convention. The rounded outline is an estimate.",
  [river(D, [19.1, 47.55], [21.35, 44.84]), [21.9, 45.1], [22.0, 45.8], [22.1, 46.6], [22.2, 47.4], [21.7, 47.95], [20.7, 48.1], [19.6, 47.95]]);
add("roxolani", "people", 69, 260, "ROXOLANI", "Sarmatian Roxolani on the eastern Wallachian plain (approximate)", [26.7, 44.65], "sarmatians",
  "Placed on the Bărăgan steppe; only the Danube side is a real line.",
  [[25.2, 44.25], [25.8, 44.8], [26.7, 45.2], river("Siret", [27.5, 45.6], [28.0, 45.4]), river(D, [28.05, 45.3], [26.0, 43.9])]);

add("burebista", "dacian", -70, -44, "Burebista's Dacia", "Dacian state of Burebista (c. 60 – 44 BC), greatest extent as usually drawn", [24.2, 46.6], "dacians",
  "A conventional reconstruction of campaigns reaching from the middle Danube to the Black Sea cities; not a surveyed frontier.",
  [[17.9, 48.25], [19.5, 48.75], [22.4, 49.0], [24.6, 49.1], river("Dniester", [25.5, 48.9], [29.6, 46.75]), [30.4, 46.4], [29.9, 45.8], [29.7, 45.2],
   coast("Romania", [29.6, 44.9], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [27.7, 42.65]), [26.6, 43.0], [24.4, 43.45], river(D, [23.0, 43.9], [19.0, 47.75]), [17.9, 47.8]]);
add("dacians-after", "dacian", -43, 86, "Dacian kingdoms", "Dacian kingdoms after Burebista (approximate)", [24.6, 46.2], "dacians",
  "The realm split into four, later five, parts; their borders are not known. This shows the wider Dacian area.",
  [[22.32, 48.13], ...TISZA_UP.slice(3), river("Tisa", [20.18, 46.26], [20.28, 45.14]), river(D, [20.5, 44.85], [28.0, 45.3]), river("Siret", [28.0, 45.45], [26.3, 47.7]), [25.2, 47.9], [23.6, 47.95]]);
add("decebal", "dacian", 87, 101, "Decebalus' Dacia", "Kingdom of Decebalus (c. AD 87 – 101), approximate", [23.9, 46.35], "dacians",
  "Tisza, Danube and Siret are used as limits; how far Decebalus really ruled is debated.",
  [[22.32, 48.13], ...TISZA_UP.slice(3), river("Tisa", [20.18, 46.26], [20.28, 45.14]), river(D, [20.5, 44.85], [25.4, 43.65]), [25.9, 44.6], [26.5, 45.35], [27.3, 45.8], river("Siret", [27.3, 45.9], [26.3, 47.7]), [25.2, 47.9], [23.6, 47.95]]);

add("decebal-102", "dacian", 102, 106, "Decebalus' Dacia", "Kingdom of Decebalus after the peace of 102 (102 – 106), approximate", [24.2, 46.55], "dacians",
  "The kingdom without the lands Rome held after the first war. The southern line is the same estimate as Rome's; the other limits are as before 102 and are debated.",
  [[22.32, 48.13], ...TISZA_UP.slice(3), river("Tisa", [20.18, 46.26], [20.28, 45.14]), river(D, [20.5, 44.85], [21.35, 44.82]), [21.55, 45.0], ...HELD_102, fort("Piroboridava"), river("Siret", [27.3, 45.97], [26.3, 47.7]), [25.2, 47.9], [23.6, 47.95]]);

add("goths", "people", 270, 318, "GOTHS (Tervingi)", "Gothic Tervingi north of the lower Danube, beside the Carpi (approximate)", [26.4, 44.8], "goths",
  "One estimate puts them between the Carpathians, the Olt, the Danube and the Prut; other accounts reach the Dniester, and it is drawn out to there. While the Carpi are drawn between the Siret and the Prut, that strip is left to them. The rounded outline is an estimate.",
  [river("Olt", [24.4, 44.6], [24.85, 43.75]), river(D, [24.9, 43.75], [28.05, 45.3]), [28.9, 45.6], [29.5, 46.4], [29.0, 47.3], [28.0, 48.0], river("Prut", [26.9, 48.1], [28.2, 45.5]), river("Siret", [28.0, 45.45], [26.2, 47.75]), [25.7, 47.4], [25.8, 46.4], [25.3, 45.5], [24.3, 45.2]]);
add("goths-late", "people", 319, 376, "GOTHS (Tervingi)", "Gothic Tervingi north of the lower Danube (approximate)", [26.9, 45.7], "goths",
  "One estimate puts them between the Carpathians, the Olt, the Danube and the Prut; other accounts reach the Dniester, and it is drawn out to there. The Carpi are no longer drawn between the Siret and the Prut; the year of this change is the map's convention. The rounded outline is an estimate.",
  [river("Olt", [24.4, 44.6], [24.85, 43.75]), river(D, [24.9, 43.75], [28.05, 45.3]), [28.9, 45.6], [29.5, 46.4], [29.0, 47.3], [28.0, 48.0], [26.6, 48.2], [25.7, 47.4], [25.8, 46.4], [25.3, 45.5], [24.3, 45.2]]);
add("huns", "people", 376, 454, "HUNS", "Lands under Hunnic power north of the Danube (very approximate)", [22.3, 46.9], "huns",
  "A steppe empire without fixed borders; its base on the Hungarian plain is shown with the lands along the Danube.",
  [[18.6, 48.3], [20.5, 49.1], [23.5, 49.3], [26.0, 49.0], [28.6, 48.6], [33.5, 48.6], [33.5, 46.7], coast("Ukraine", [31.6, 46.6], [29.75, 45.6]), [29.7, 45.3], river(D, [28.2, 45.4], [19.0, 47.75])]);
add("gepids", "people", 454, 567, "GEPIDS", "Gepid kingdom (454 – 567), approximate", [22.4, 46.55], "gepids",
  "Roughly between the Tisza, the Sava and the Carpathians.",
  [[22.32, 48.13], ...TISZA_UP.slice(3), river("Tisa", [20.18, 46.26], [20.28, 45.14]), river(D, [20.5, 44.85], [22.4, 44.7]), ...ridge([22.9, 45.35], [24.4, 45.55], [25.7, 45.8], [25.8, 46.7]), [24.9, 47.5], [23.6, 47.9]]);
add("avars", "people", 567, 650, "AVARS", "Avar power in the Carpathian Basin (approximate)", [19.9, 46.9], "avars",
  "Centred on the middle Danube and the Tisza; very few Avar finds come from east of the Carpathians.",
  [river(D, [17.7, 47.75], [19.05, 47.5]), [18.3, 46.2], river(D, [19.4, 45.25], [22.4, 44.7]), [23.0, 45.6], [24.6, 45.6], [25.9, 46.0], [25.6, 47.3], [22.8, 48.0], [20.4, 48.4], [18.2, 48.2]]);
add("slavs", "people", 500, 650, "SCLAVENI", "Sclaveni north and north-east of the lower Danube (approximate)", [26.9, 46.2], "slavs",
  "Sixth-century writers place them north of the Danube and towards the Dniester, with no exact limits.",
  [river(D, [23.0, 43.95], [28.05, 45.3]), river(D, [28.2, 45.4], [28.8, 45.3]), [29.5, 45.9], river("Dniester", [29.9, 46.5], [26.5, 48.5]), [25.7, 47.8], [25.6, 46.6], [26.0, 45.75], [24.5, 45.15], [23.1, 44.85]]);

/* ----- More peoples around the Carpathians and the lower Danube (added for 500 and 300 BC, and the north). ----- */
add("scythia-pontic", "people", -650, -270, "SCYTHIA", "The Scythian kingdom on the steppe north of the Black Sea (7th – early 3rd c. BC)", [30.6, 47.3], "scythians",
  "Ancient writers put Scythia between the Danube and the Don; only its western end is on this map. The coast is real; the north-western edge, against the forest steppe, is an estimate. The kingdom collapsed in the early 3rd century BC under Sarmatian pressure.",
  [[29.7, 45.35], coast("Ukraine", [29.75, 45.6], [31.6, 46.6]), [33.0, 46.7], [33.0, 48.4], [30.8, 48.5], [29.4, 48.1], [28.6, 47.4], river("Prut", [28.15, 46.5], [28.2, 45.5]), [28.6, 45.3], [29.2, 45.42]]);
/* Ends the year before the Chernyakhov culture is drawn over the same steppe, so the two never lie on top of each other. */
add("sarmatia", "people", -200, 249, "SARMATIANS", "Sarmatians on the steppe north of the Black Sea (2nd c. BC – mid-3rd c. AD)", [31.0, 47.4], "sarmatians",
  "From the 2nd century BC Sarmatian groups took over the steppe of the Scythians, who were absorbed rather than driven out. Only the western end is on this map; it is drawn east of the Dniester and over the Bugeac steppe towards the Danube, which is an estimate. In the 3rd century AD the Goths broke their power here. The map stops drawing them separately after 249, when it draws the Chernyakhov culture, which included Sarmatian people, over the same land; that year is the map's convention.",
  [river("Dniester", [29.6, 46.8], [28.9, 47.95]), [30.0, 48.8], [33.0, 48.8], [33.0, 46.7], coast("Ukraine", [31.6, 46.6], [29.75, 45.6]), [29.7, 45.3], [28.9, 45.4], [28.5, 45.8], [29.4, 45.9]]);
add("neuri", "people", -550, -400, "NEURI", "Neuri, as Herodotus describes them (5th c. BC)", [28.9, 49.15], "neuri",
  "Herodotus places the Neuri north of the Scythians; modern writers put them in today's Belarus, reaching south to the upper Southern Bug, and link them with the Milograd culture. Only their southern edge comes onto this map. The outline is an estimate.",
  [[27.2, 49.6], [28.2, 49.05], [29.2, 48.95], [30.3, 49.2], [31.2, 49.9], [30.8, 51.5], [27.6, 51.5]]);
add("odrysae", "people", -470, -341, "ODRYSIAN KINGDOM", "Odrysian kingdom of Thrace at its height (c. 470 – 341 BC)", [25.4, 42.35], "odrysians",
  "Thucydides gives its reach under Sitalces (431 – 424 BC): from the Strymon and the Iskar to the Black Sea, and up to the Haemus (the Balkan Mountains); the Getae beyond, up to the Danube mouths, paid tribute and are drawn separately. It split into three after 360 and was conquered by Philip II of Macedon in 342 – 340. The southern half lies off this map.",
  [[22.9, 41.2], [23.05, 42.0], [23.35, 42.6], ...HAEMUS, [27.9, 42.72], coast("Bulgaria", [27.9, 42.7], [28.0, 42.0]), [28.4, 41.2]]);
add("odrysae-seuthes", "people", -330, -281, "SEUTHES' THRACE", "The smaller Odrysian state of Seuthes III (c. 330 – early 3rd c. BC)", [25.4, 42.6], "odrysians",
  "Seuthes III revived an Odrysian state with its capital at Seuthopolis, near Kazanlak. Its power was most likely limited to the valley between the Rhodopes and the Haemus, from the Syrmus to the upper Tonzos. The outline is that valley, roughly.",
  [[24.75, 42.62], [25.2, 42.72], [25.8, 42.74], [26.2, 42.66], [26.1, 42.45], [25.5, 42.38], [24.9, 42.42]]);
add("lysimachus", "people", -323, -281, "LYSIMACHUS", "Thrace of Lysimachus: the coasts (323 – 281 BC)", [28.2, 43.0], "lysimachus",
  "Lysimachus governed Thrace from 323 and called himself king from 306/305; he died in 281. After fighting Seuthes III he was left with the coasts of the Aegean and the Black Sea, and in 313 he put down a revolt of the Greek cities on the western Black Sea shore. The inland edge of the coastal strip is an estimate.",
  [coast("Romania", [28.75, 44.55], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [27.95, 42.0]), [27.9, 41.3], [27.3, 41.3], [27.35, 42.1], [27.45, 42.8], [27.7, 43.3], [28.05, 43.8], [28.3, 44.25], [28.45, 44.6]]);
add("triballi", "people", -430, -280, "TRIBALLI", "Triballi, between the Morava and the Iskar (5th – early 3rd c. BC)", [22.9, 43.6], "triballi",
  "Placed in northern Bulgaria around later Oescus and up to south-eastern Serbia, perhaps near the Morava. Scholars warn that the 'Triballian' area of older maps cannot really be fixed from the evidence, so this outline is very rough. The Scordisci pushed them east about 279 BC.",
  [river(D, [22.65, 44.25], [24.45, 43.72]), [24.3, 43.25], [23.6, 43.0], [22.5, 42.85], [21.9, 43.3], [21.55, 43.85], [21.95, 44.3]]);
add("scordisci", "people", -278, -150, "SCORDISCI", "Scordisci around the Sava and the Danube (from c. 279 BC)", [20.1, 44.75], "scordisci",
  "After the Celtic attack on Delphi in 279 BC part of the host is said to have settled at the meeting of the Sava and the Danube, with Singidunum (Belgrade) as its main place; their core was Srem, between the two rivers. The outline follows the wider description of their land: settlements densest in Srem, eastern Slavonia and southern Bačka, the lower Bosna and Drina, and the Great Morava valley to some way above Niš, with the Illyrian-held mountains as the southern limit. All edges except the Danube are estimates.",
  [[18.3, 45.6], [19.2, 45.72], [19.9, 45.45], river(D, [20.05, 45.2], [21.05, 44.66]), [21.3, 44.3], [21.55, 43.85], [21.95, 43.4], [21.75, 43.15], [21.2, 43.4], [20.4, 43.75], [19.45, 44.0], [18.7, 44.45], [18.2, 44.75], [17.95, 45.2]]);
add("scordisci-great", "people", -149, 13, "SCORDISCI", "Scordisci at their height (2nd – 1st c. BC)", [21.2, 43.95], "scordisci",
  "In the 2nd century BC they held much of what became Moesia Superior. The 'Lesser Scordisci' lived downstream along the Danube, around Vidin and Vratsa in today's Bulgaria; Strabo puts the line between the two groups at the Danube. Some modern accounts also place Lesser Scordisci north of the river, in Oltenia; that is not drawn here. Burebista later subdued them, and Tiberius defeated them, probably in 14 BC; after that they appear only as allies of Rome, until Moesia was organised. The outline is an estimate built on those descriptions.",
  [[18.3, 45.6], [19.2, 45.72], [19.9, 45.45], river(D, [20.05, 45.2], [24.45, 43.72]), [24.0, 43.2], [22.6, 42.5], [21.4, 42.1], [20.5, 42.6], [19.45, 43.7], [18.7, 44.45], [18.2, 44.75], [17.95, 45.2]]);
/* Where the free Dacians of the east meet the 'Great Dacians' of the north-west: from the frontier halfway between the
   forts of Samum and Arcobara, north to the edge of the hills. Written once, for both outlines, so they meet exactly. */
const DACI_JOIN_AT = Math.round((onArc("Arcobara") + onArc("Samum")) / 2);
const DACI_JOIN = fixed(curve([ARC[DACI_JOIN_AT], [23.99, 47.37], [23.95, 47.55]]));
const DACI_JOIN_NOTE = " North of the province the free Dacians of the east and the 'Great Dacians' of the north-west are drawn meeting on a line halfway between the forts of Samum and Arcobara; no source gives a border between them.";
add("dacii-liberi", "dacian", 107, 271, "FREE DACIANS", "'Free Dacians' outside the Roman province (107 – 271)", [25.75, 46.85], "dacians",
  "Dacians outside the province, called 'neighbouring Dacians' by Dio Cassius, raided it between about 120 and 272. They were most likely concentrated in the valleys and foothills of the Eastern Carpathians, between the Roman frontier in Transylvania and the Siret, where no Sarmatian rule is reported. The western edge here is simply drawn up to the frontier forts; north of Sărățeni that stretches the area west past the Eastern Carpathians. How Romanised or how hostile to Rome they were is debated." + DACI_JOIN_NOTE,
  [...ARC.slice(0, DACI_JOIN_AT + 1).reverse(), [26.25, 45.85], river("Siret", [26.95, 46.1], [26.2, 47.75]), [25.3, 47.85], [24.35, 47.55], ...DACI_JOIN.slice(1).reverse()]);
add("dacians-siret", "dacian", -43, 139, "DACIANS", "Dacians between the Siret and the Prut (after Burebista – c. 140)", [27.3, 46.95], "dacians",
  "Ptolemy names Dacian towns along the Siret, such as Zargidava, Tamasidava and Piroboridava, and Dacian hill forts stood between the Siret and the Prut, at Cotnari, Stâncești and Poiana cu Cetate. Who ruled them after Burebista is not known, and the kingdoms of Decebalus' time are usually drawn only to the Siret, so this land is shown on its own. The Prut as the eastern limit, against the Bastarnae, is an estimate. From about 140 Ptolemy puts the Carpi here.",
  [river("Siret", [26.2, 47.75], [28.0, 45.45]), river("Prut", [28.2, 45.5], [26.9, 48.1]), [26.35, 48.0]]);
/* The free Dacians outside the province, after the Romanian article's division: Getae in Muntenia, Carpi in Moldavia,
   Costoboci in the northern Carpathians and "Great Dacians" in the north-west. */
const FREE_NOTE = " The Romanian Wikipedia article divides the free Dacians into the Getae of Muntenia, the Carpi of Moldavia, the Costoboci of the northern Carpathians and the 'Great Dacians' of the north-west; the English article adds that in Muntenia a Sarmatian (Roxolani) minority probably ruled a Geto-Dacian majority, so the two areas overlap on the Bărăgan. Some of these Dacians may have been Rome's clients. The outline is an estimate.";
/* The northern edge of Muntenia: the Barrington line of Roman Dacia's frontier east of the Olt gorge, then to the Siret. */
const MUNT_N = [...FRONT_SE, [26.25, 45.85]];
const MUNT_SE = [river("Siret", [26.95, 46.1], [28.0, 45.45]), river(D, [28.0, 45.32], [24.85, 43.72])];
add("getae-muntenia", "dacian", 118, 199, "FREE GETAE", "Free Getae and Dacians of Muntenia (c. 118 – c. 200)", [25.9, 44.85], "dacians",
  "After Hadrian gave up the lands north of the lower Danube, Muntenia, with Buzău and the hills below the Carpathians, lay outside the empire, facing the Roman line east of the Olt, whose date is disputed." + FREE_NOTE,
  [...FRONT_SE.slice(FRONT_SE.findIndex(p => p[0] === 25.45)), [26.25, 45.85], ...MUNT_SE.slice(0, 1), river(D, [28.0, 45.32], [24.97, 43.72]), ...T_LINE.slice().reverse()]);
add("getae-muntenia-sev", "dacian", 200, 245, "FREE GETAE", "Free Getae and Dacians of Muntenia, beyond the Limes Transalutanus (c. 200 – c. 245)", [25.9, 44.85], "dacians",
  "While the Romans held the strip east of the Olt behind the Limes Transalutanus, the free Getae of Muntenia began at that line." + FREE_NOTE,
  [...FRONT_SE.slice(FRONT_SE.findIndex(p => p[0] === 25.45)), [26.25, 45.85], ...MUNT_SE.slice(0, 1), river(D, [28.0, 45.32], [24.97, 43.72]), ...T_LINE.slice().reverse()]);
add("getae-muntenia-late", "dacian", 246, 247, "FREE GETAE", "Free Getae and Dacians of Muntenia (c. 246 – 247)", [25.9, 44.85], "dacians",
  "With the Limes Transalutanus given up for a time, the frontier was the Olt." + FREE_NOTE,
  [...MUNT_N, ...MUNT_SE, ALUTA_UP, ...ALUTA.slice().reverse(), ...FAGARAS]);
add("getae-muntenia-return", "dacian", 248, 270, "FREE GETAE", "Free Getae and Dacians of Muntenia (c. 248 – 270)", [25.9, 44.85], "dacians",
  "The Romans came back to part of the line east of the Olt, in a year no page gives; the Goths then came to dominate these lands." + FREE_NOTE,
  [...FRONT_SE.slice(FRONT_SE.findIndex(p => p[0] === 25.45)), [26.25, 45.85], ...MUNT_SE.slice(0, 1), river(D, [28.0, 45.32], [24.97, 43.72]), ...RETURNED.slice().reverse(), [24.6, 45.01], ...ALUTA.slice().reverse(), ...FAGARAS]);
add("dacii-mari", "dacian", 107, 271, "GREAT DACIANS", "The 'Great Dacians' of the north-west, outside the province (107 – 271)", [21.6, 47.1], "dacians",
  "North-west of the province, in Crișana, Satu Mare and Zarand, between the Roman frontier on the Meseș and the Tisza." + FREE_NOTE + DACI_JOIN_NOTE,
  [[22.8, 46.6], ...ARC.slice(DACI_JOIN_AT).reverse(), ...DACI_JOIN.slice(1), [23.93, 47.72], ...TISZA_UP.slice(0, 7), river("Tisa", [20.18, 46.26], [20.28, 46.2]), river("Mures", [20.3, 46.2], W_MURES), ...WEST_ZARAND, ...WEST_N.slice(1, -1)]);

add("anartes", "people", 107, 200, "ANARTES & TAURISCI", "Anartes and Taurisci in the northern Carpathians (Ptolemy, 2nd c. AD)", [24.4, 48.05], "anartes",
  "Ptolemy places them in the northernmost part of Decebalus' former kingdom, the northern Carpathians and Bukovina; they were probably Celtic. No source gives their limits: the outline only marks that area.",
  [[23.0, 47.95], [23.9, 48.35], [25.0, 48.4], [25.9, 48.05], [25.4, 47.7], [24.3, 47.75], [23.4, 47.7]]);
add("vandals", "people", 172, 335, "VANDALS (Hasdingi)", "Hasding Vandals north of Roman Dacia (from the 170s)", [24.2, 48.45], "vandals",
  "Dio Cassius says the Hasdingi entered Dacia during the Marcomannic Wars, then took the land of the Costoboci near Dacia. Jordanes later has them holding the former province until the Goths beat them, under Constantine; their survivors moved into Pannonia. Where exactly they lived is not known; the outline is an estimate north of the province.",
  [[22.3, 48.35], [23.4, 48.95], [25.3, 49.0], [26.9, 48.65], [26.4, 48.0], [25.0, 47.95], [23.6, 47.98], [22.5, 47.95]]);
add("taifali", "people", 291, 376, "TAIFALI", "Taifali in Oltenia (c. 291 – 376)", [23.6, 44.55], "taifali",
  "From the late 3rd century the Taifali lived on the Danube with the Goths, and later held Oltenia as allies of Rome; they were still there in the 360s. Drawing them as Oltenia, between the Olt, the Danube and the mountains, follows the sources' 'Oltenia'; its limits are the rivers and the mountain crest.",
  [fort("Praetorium (of Mehadia)"), ...CREST, OLT_DOWN, river(D, [24.85, 43.72], [22.4, 44.72])]);

/* ----- North and north-east of Dacia, in today's Ukraine: archaeological cultures and the Gothic Greuthungi. ----- */
add("lipitsa", "culture", -50, 210, "Lipița culture", "Lipița culture on the upper Dniester and Prut (mid-1st c. BC – early 3rd c. AD)", [25.1, 48.75], "lipitsa",
  "A zone of related finds on the upper and middle Dniester and the upper Prut, in the Carpathians and Subcarpathians of Bukovina, Pokuttya, Galicia, Transcarpathia and Maramureș. Many scholars take it for a Dacian (northern Thracian) people with a Celtic-influenced ruling class; it is often linked with the Costoboci. Not a political border.",
  [[22.9, 47.95], [23.2, 48.45], [23.9, 49.0], [24.6, 49.45], [25.6, 49.4], [26.7, 49.0], [27.1, 48.55], [26.4, 48.2], [25.7, 47.85], [24.6, 47.6], [23.6, 47.65]]);
add("zarubintsy", "culture", -250, 100, "Zarubintsy culture", "Zarubintsy culture on the middle Dnieper (3rd c. BC – 1st c. AD)", [29.6, 49.3], "zarubintsy",
  "A zone of related finds along the upper and middle Dnieper and the Pripyat, reaching west towards the Southern Bug; most of it lies north-east of this map, around Kyiv. Possibly connected with the early Slavs. Not a political border.",
  [[28.0, 49.65], [29.0, 49.15], [30.6, 49.05], [32.2, 49.3], [33.5, 50.2], [33.5, 52.0], [27.6, 52.0], [27.4, 50.6]]);
add("kiev-culture", "culture", 200, 450, "Kiev culture", "Kiev culture on the middle and upper Dnieper (3rd – 5th c.)", [30.2, 49.3], "kiev-culture",
  "A zone of related finds in the middle and upper Dnieper basin, mostly just north of the Chernyakhov culture; widely seen as the first identifiable Slavic archaeological culture. Only its southern edge comes onto this map. Not a political border.",
  [[28.4, 49.75], [29.6, 49.4], [31.0, 49.45], [32.6, 49.7], [33.5, 50.4], [33.5, 52.2], [28.0, 52.2]]);
add("chernyakhov", "culture", 250, 400, "Chernyakhov culture", "Chernyakhov (Sântana de Mureș) culture in today's Ukraine and Moldova (3rd – 4th c.)", [29.6, 48.1], "chernyakhov",
  "A zone of related finds across today's Ukraine, Moldova and Romania, thought to mix Gothic, Geto-Dacian and Sarmatian populations; it declined with the arrival of the Huns. Drawn here for its Ukrainian and Moldovan part, from the Prut to the Dnieper; west of the Prut the Goths and Carpi are drawn instead. Drawn from 250, by when the Goths had moved into western Ukraine; that start is the map's convention. Not a political border.",
  [river("Prut", [27.0, 48.0], [28.2, 45.5]), [28.6, 45.35], [29.65, 45.35], coast("Ukraine", [29.75, 45.6], [31.6, 46.6]), [33.2, 46.7], [33.2, 49.4], [31.0, 49.3], [29.4, 49.1], [27.9, 48.6]]);
/* After the Roman withdrawal the old province must not read as empty land. */
add("dacia-left", "people", 272, 290, "FORMER DACIA", "The former Roman province after the withdrawal (c. 271 – 290)", [23.8, 46.4], "rome-late",
  "Aurelian gave up the province about 271. Who held which part in the next twenty years is not recorded, and how many of the provincials stayed is disputed. The outline only marks the land of the old province.",
  [[22.2, 47.2], [23.2, 47.7], [24.6, 47.6], [25.6, 46.9], [25.7, 46.0], [24.9, 45.4], [24.2, 44.4], [23.0, 44.2], [22.3, 44.9], [21.9, 45.6], [22.0, 46.4]]);
add("dacia-goths", "people", 291, 376, "TERVINGI · VICTOHALI", "Former Dacia, held by Tervingi, Taifali and Victohali", [23.9, 46.3], "goths",
  "From about 291 Goths moved into what had been Roman Dacia, and Eutropius, writing about 360, says the Taifali, Victohali and Tervingi were in possession of Dacia. Which of them held which part is not recorded. The Taifali are drawn separately in Oltenia; the outline is an estimate.",
  [[22.0, 47.2], [23.0, 47.7], [24.6, 47.7], [25.8, 47.0], [26.0, 46.0], [25.3, 45.4], [24.0, 45.25], [22.9, 45.2], [22.0, 45.4], [21.9, 46.3]]);
/* The Vandals across the Danube, inside Roman Pannonia: a different land from the Sarmatian plain on the east bank. */
add("vandals-pannonia", "people", 336, 405, "VANDALS", "Vandals settled in Roman Pannonia (c. 335 – 405)", [18.45, 46.75], "vandals",
  "Jordanes writes that after the Goths beat them the surviving Vandals asked to settle in Roman Pannonia, across the Danube, and stayed there some sixty years. Where in Pannonia is not known: the outline is a placeholder on the right bank of the river.",
  [river(D, [18.95, 47.35], [18.85, 46.2]), [18.1, 46.15], [17.75, 46.75], [18.0, 47.4], [18.5, 47.6]]);
add("greuthungi", "people", 290, 376, "GREUTHUNGI", "Greuthungi Goths on the steppe east of the Dniester (3rd – 4th c.)", [31.0, 46.95], "goths",
  "A Gothic people of the Pontic steppe between the Dniester and the Don; the Tervingi lived west of the Dniester, the Alans east of them. They are securely recorded only from Valens' war of 369; the date drawn here, from about 290, is a convenience. Only their western part is on this map, and the northern edge is an estimate.",
  [river("Dniester", [29.6, 46.8], [28.9, 47.95]), [30.5, 48.2], [33.2, 48.2], [33.2, 46.7], coast("Ukraine", [31.6, 46.6], [30.3, 46.1])]);

/* ----- Filling every period: archaeological cultures and peoples so that no part of the map is left blank. -----
   Most are broad zones of related finds; their outlines are rough and say so. */
/* The land of the map, for the Palaeolithic zones that spread over all of it. */
const LANDZONE = [[17.5, 50.4], [33.5, 50.4], [33.5, 46.7], coast("Ukraine", [31.6, 46.6], [29.75, 45.6]), [29.7, 45.3], coast("Romania", [29.65, 45.0], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [27.98, 42.0]), [28.2, 41.3], [17.5, 41.3]];
/* The steppe north-west of the Black Sea, for its nomad and herder cultures. */
const STEPPE = [[28.3, 45.4], [28.6, 46.6], [29.4, 47.3], [30.6, 47.8], [33.5, 48.0], [33.5, 46.7], coast("Ukraine", [31.6, 46.6], [30.3, 46.1]), [29.75, 45.5]];
/* The Great Hungarian Plain east of the Danube (the Alföld) and the Tisza lands. */
const TISZA_ZONE = [[19.8, 46.0], [19.9, 47.2], [20.6, 47.9], [21.6, 48.6], [22.6, 48.4], [22.9, 47.8], [22.4, 47.2], [21.9, 46.5], [21.4, 46.0], [20.6, 45.9]];
/* The Carpathian Basin around the middle Danube. */
const BASIN = [[17.5, 46.0], [17.7, 47.9], [19.5, 48.5], [21.4, 48.5], [22.1, 47.6], [21.5, 46.4], [20.4, 45.9], [19.0, 45.5]];
const ZONE = "A broad zone of related finds, outlined from the regions the source lists; not a political border.";
const OLD = " Drawn over today's land and coast; in the Ice Age the coast and rivers were different.";

add("aurignacian", "culture", -38000, -31001, "Aurignacian", "Aurignacian: the first culture of modern humans in Europe", [25.0, 46.4], "aurignacian",
  "An Upper Palaeolithic industry of the first modern humans in Europe, 43,000 to 26,000 years ago in most areas; it was found across Europe, so it is drawn over the whole map." + OLD, LANDZONE);
add("gravettian", "culture", -31000, -19051, "Gravettian", "Gravettian hunters (c. 33,000 – 22,000 years ago)", [25.0, 46.4], "gravettian",
  "The Upper Palaeolithic culture that followed the Aurignacian across Europe, known for its Venus figurines; drawn over the whole map." + OLD, LANDZONE);
add("epigravettian", "culture", -19050, -5501, "Epigravettian", "Epigravettian hunter-gatherers, after the last glacial maximum", [25.0, 46.4], "epigravettian",
  "After the coldest part of the last Ice Age the Gravettian was followed in the Balkans, Ukraine and Italy by the Epigravettian, which lasted into the Mesolithic. Drawn over the whole map until about 5500 BC: hunter-gatherers lived on wherever farming had not yet arrived." + OLD, LANDZONE);
add("iron-gates", "culture", -9500, -5501, "Lepenski Vir", "Iron Gates hunter-gatherers (Lepenski Vir – Schela Cladovei)", [22.2, 44.62], "iron-gates",
  "Settlements of Mesolithic hunter-gatherers in the Danube gorge of the Iron Gates, on both banks, with the first farmers coming in later. Drawn as the gorge.",
  [[21.6, 44.75], [22.2, 44.82], [22.75, 44.72], [22.8, 44.45], [22.3, 44.38], [21.7, 44.55]]);
add("karanovo", "culture", -6200, -5501, "Karanovo", "Karanovo culture, first farmers of Thrace (c. 6200 – 5500 BC)", [25.4, 42.35], "karanovo", ZONE,
  [[23.3, 42.2], [23.6, 42.6], [24.6, 42.75], [26.0, 42.85], [27.3, 42.75], [27.6, 42.3], [26.6, 41.9], [25.0, 41.85], [23.8, 41.9]]);
add("bug-dniester", "culture", -6300, -5001, "Bug–Dniester", "Bug–Dniester culture (c. 6300 – 5000 BC)", [29.2, 48.2], "bug-dniester", ZONE,
  [[27.2, 48.7], [28.6, 49.2], [30.2, 49.0], [31.0, 48.2], [30.6, 47.3], [29.6, 46.9], [28.6, 47.2], [27.6, 47.9]]);
add("dudesti", "culture", -5900, -5201, "Dudești", "Dudești culture in Wallachia (6th millennium BC)", [25.6, 44.35], "dudesti",
  ZONE + " The source gives only 'the 6th millennium BC'; the years on the ruler are a simplification.",
  [[24.2, 44.0], [24.6, 44.6], [25.6, 44.95], [26.8, 44.85], [27.3, 44.4], [26.8, 44.05], [25.6, 43.75], [24.8, 43.75]]);
add("lbk", "culture", -5500, -4501, "Linear Pottery", "Linear Pottery culture in the north (c. 5500 – 4500 BC)", [23.3, 48.6], "lbk",
  ZONE + " Drawn here for the Alföld and the eastern variants: from northern Hungary and Slovakia to western Ukraine and northern Moldavia.",
  [[18.4, 47.6], [18.6, 48.6], [20.5, 48.9], [22.5, 49.3], [24.6, 49.6], [26.5, 49.4], [27.4, 48.8], [27.3, 47.9], [26.6, 47.4], [25.8, 47.2], [25.3, 47.6], [24.2, 47.9], [22.6, 48.0], [21.4, 47.7], [20.3, 47.3], [19.3, 47.3]]);
add("vinca", "culture", -5400, -4501, "Vinča", "Vinča (Turdaș) culture (c. 5400 – 4500 BC)", [21.0, 44.5], "vinca", ZONE,
  [[19.2, 45.5], [20.6, 46.1], [22.0, 46.3], [23.3, 46.0], [23.6, 45.75], [22.9, 45.2], [22.6, 44.6], [23.0, 43.9], [22.7, 43.0], [22.2, 42.3], [21.2, 42.1], [20.2, 42.6], [19.4, 43.4], [18.9, 44.4]]);
add("tisza", "culture", -5400, -4451, "Tisza", "Tisza culture on the Alföld (c. 5400 – 4450 BC)", [21.0, 47.1], "tisza", ZONE, TISZA_ZONE);
add("iclod", "culture", -5300, -4001, "Iclod group", "Developed Neolithic of Transylvania (Cluj – Cheile Turzii – Lumea Nouă – Iclod)", [24.0, 46.6], "iclod",
  ZONE + " The survey names this cultural complex for the Developed Neolithic (c. 5500 – 4000 BC) on the eastern side of the Western Carpathians; it is drawn over central Transylvania.",
  [[22.9, 46.2], [23.2, 47.1], [24.2, 47.4], [25.3, 47.0], [25.6, 46.2], [24.8, 45.8], [23.6, 45.9]]);
add("tiszapolgar", "culture", -4500, -4001, "Tiszapolgár", "Tiszapolgár culture (c. 4500 – 4000 BC)", [21.0, 47.1], "tiszapolgar", ZONE, TISZA_ZONE);
add("varna", "culture", -4500, -4101, "Varna", "Varna culture on the Black Sea coast (c. 4500 BC)", [27.75, 43.25], "varna", ZONE,
  [[27.1, 43.0], [27.3, 43.6], [27.9, 44.0], [28.55, 43.75], [28.1, 42.95], [27.6, 42.75]]);
add("cernavoda", "culture", -4000, -3201, "Cernavodă", "Cernavodă culture on the lower Danube (c. 4000 – 3200 BC)", [27.0, 44.3], "cernavoda", ZONE,
  [[24.5, 43.6], [24.8, 44.4], [26.0, 44.8], [27.6, 45.3], [28.9, 45.3], [29.4, 44.8], [28.7, 43.9], [28.3, 43.1], [27.0, 43.0], [25.6, 43.2]]);
add("bodrogkeresztur", "culture", -4000, -3601, "Bodrogkeresztúr", "Bodrogkeresztúr culture (c. 4000 – 3600 BC)", [21.0, 47.1], "bodrogkeresztur", ZONE, TISZA_ZONE);
add("petresti", "culture", -4000, -3501, "Petrești", "Petrești culture of Transylvania (Copper Age)", [24.0, 46.4], "petresti",
  ZONE + " The survey puts its beginning at the end of the Developed Neolithic, about 4000 BC, and the end of the Neolithic and Copper Age in Romania by 3500 BC at the latest.",
  [[22.7, 46.1], [23.0, 47.1], [24.2, 47.5], [25.4, 47.0], [25.7, 46.2], [24.9, 45.75], [23.6, 45.8]]);
add("usatovo", "culture", -3650, -2741, "Usatove", "Usatove culture north-west of the Black Sea (c. 3650 – 2740 BC)", [29.6, 46.6], "usatovo", ZONE,
  [[27.8, 44.2], [28.0, 45.3], [28.2, 46.4], [28.9, 47.3], [30.0, 47.6], [31.0, 47.2], [31.5, 46.6], [30.4, 46.2], [29.8, 45.6], [29.6, 44.9], [28.8, 44.0], [28.4, 43.8]]);
add("baden", "culture", -3520, -2691, "Baden", "Baden culture in the Carpathian Basin (c. 3500 – 2700 BC)", [19.8, 47.0], "baden", ZONE,
  [[17.6, 46.0], [17.8, 47.9], [19.5, 48.6], [21.3, 48.7], [22.3, 48.2], [22.4, 47.3], [21.6, 46.3], [21.2, 45.4], [20.2, 44.9], [18.8, 45.2]]);
add("yamnaya", "culture", -3300, -2601, "Yamnaya", "Yamnaya (Pit Grave) culture of the steppe (c. 3300 – 2600 BC)", [31.4, 47.1], "yamnaya",
  ZONE + " Its core was the steppe between the Southern Bug, the Dniester and the Ural; its people also moved west towards the Danube (the Vučedol article links that culture with Yamnaya migrations), so it is drawn here from the Siret eastwards.", [[26.9, 45.6], [27.4, 46.8], [28.6, 47.6], [30.6, 47.8], [33.5, 48.0], [33.5, 46.7], coast("Ukraine", [31.6, 46.6], [30.3, 46.1]), [29.75, 45.5], [28.2, 45.3]]);
add("ezero", "culture", -3300, -2701, "Ezero", "Ezero culture of Bulgaria (c. 3300 – 2700 BC)", [25.3, 42.7], "ezero", ZONE,
  [[22.8, 42.2], [23.0, 43.3], [24.0, 43.65], [26.0, 43.6], [27.8, 43.4], [27.7, 42.3], [26.5, 41.9], [24.5, 41.8]]);
add("glina", "culture", -2600, -2001, "Glina–Schneckenberg", "Glina – Schneckenberg culture (Early Bronze Age)", [25.3, 44.6], "glina",
  ZONE + " The survey places it in the Early Bronze Age and before the Tei culture, which began about 2000 BC; its start on the ruler is approximate.",
  [[24.4, 44.0], [24.4, 45.0], [25.0, 45.6], [25.8, 45.8], [26.3, 45.5], [26.6, 44.9], [26.3, 44.1], [25.2, 43.75]]);
add("catacomb", "culture", -2500, -1951, "Catacomb", "Catacomb culture of the steppe (c. 2500 – 1950 BC)", [31.4, 47.1], "catacomb", ZONE, STEPPE);
add("babyne", "culture", -2200, -1701, "Babyne", "Babyne (Multi-cordoned Ware) culture (22nd – 18th c. BC)", [30.2, 47.6], "babyne",
  ZONE + " It reached from the Don to Moldavia.",
  [[27.0, 46.6], [27.4, 48.0], [28.6, 48.9], [30.6, 48.9], [33.5, 48.8], [33.5, 46.7], [31.5, 46.6], [30.2, 46.2], [29.2, 45.6], [28.2, 45.6]]);
add("verbicioara", "culture", -2200, -1501, "Verbicioara", "Verbicioara culture of Oltenia (Middle Bronze Age)", [23.5, 44.6], "verbicioara",
  ZONE + " The survey groups it with the Middle Bronze Age of southern Romania (c. 2200 – 1600/1500 BC).",
  [[22.4, 44.7], [22.7, 45.15], [23.6, 45.35], [24.3, 45.3], [24.45, 44.5], [24.4, 43.8], [23.5, 43.8], [22.8, 44.2]]);
add("tei", "culture", -2000, -1301, "Tei", "Tei culture of southern Romania and northern Bulgaria (c. 2000 – 14th c. BC)", [25.5, 44.2], "tei", ZONE,
  [[23.8, 43.4], [24.2, 44.4], [25.2, 45.0], [26.3, 45.2], [26.9, 44.8], [27.2, 44.2], [26.6, 43.6], [25.2, 43.3]]);
add("vatin", "culture", -2000, -1501, "Vatin", "Vatin culture of Vojvodina and the Banat (c. 2000 – 1500 BC)", [20.2, 45.0], "vatin", ZONE,
  [[18.6, 45.5], [19.6, 46.0], [21.0, 46.0], [21.8, 45.5], [22.0, 44.9], [21.5, 44.0], [20.6, 43.6], [19.6, 44.1], [18.8, 44.8]]);
add("thracians-early", "people", -2000, -651, "THRACIANS", "Thracian peoples south of the Danube (2nd millennium BC – 7th c. BC)", [25.0, 43.0], "thracians",
  "Thracians had settled in this region by the 2nd millennium BC; written sources name their tribes only later. Drawn over today's Bulgaria as a broad zone.",
  [[22.4, 43.8], [22.8, 44.2], [24.0, 43.75], [25.6, 43.65], [27.0, 44.05], [28.0, 43.9], [28.55, 43.75], [28.0, 42.9], [27.9, 42.0], [26.0, 41.6], [24.0, 41.6], [22.6, 42.1]]);
add("srubnaya", "culture", -1700, -1201, "Srubnaya", "Srubnaya (Timber-grave) culture (c. 1900 – 1200 BC)", [31.4, 47.1], "srubnaya",
  ZONE + " Its heartland was the eastern steppe; the source says it displaced the Babyne culture, which had reached Moldavia, so it is drawn on the western steppe too.", STEPPE);
add("tumulus", "culture", -1600, -1301, "Tumulus", "Tumulus culture in the Carpathian Basin (c. 1600 – 1300 BC)", [19.6, 47.2], "tumulus", ZONE, BASIN);
add("komarov", "culture", -1500, -1201, "Komarov", "Komarov culture on the middle Dniester (c. 1500 – 1200 BC)", [26.0, 48.85], "komarov", ZONE,
  [[24.4, 48.6], [24.6, 49.4], [26.0, 49.6], [27.4, 49.2], [27.6, 48.6], [26.6, 48.2], [25.4, 48.2]]);
add("noua", "culture", -1400, -1151, "Noua", "Noua culture and related groups (Late Bronze Age)", [27.4, 46.8], "noua",
  ZONE + " The Romanian article dates it to the end of the Late Bronze Age; the Tei article says Tei was followed by the Noua–Coslogeni culture. The years and the eastern reach are approximate.",
  [[23.4, 46.6], [24.4, 47.4], [25.6, 47.8], [27.0, 48.4], [28.6, 48.6], [30.6, 48.4], [33.5, 48.0], [33.5, 46.7], [31.5, 46.6], [30.3, 46.1], [29.7, 45.3], [29.2, 44.5], [28.4, 43.8], [26.6, 43.7], [24.6, 43.7], [23.6, 44.2], [24.2, 45.3], [23.6, 46.0]]);
add("lusatian", "culture", -1300, -501, "Lusatian", "Lusatian culture north of the Carpathians (1300 – 500 BC)", [20.2, 49.1], "lusatian",
  ZONE + " Most of it lay in Poland; on this map it reaches into Slovakia and western Ukraine, as the source lists them.",
  [[18.0, 48.4], [19.5, 48.6], [21.5, 48.9], [23.0, 48.6], [24.5, 48.6], [26.0, 49.0], [26.5, 50.6], [17.4, 50.6]]);
add("gava", "culture", -1200, -801, "Gáva–Holihrady", "Gáva – Holihrady culture (Late Bronze Age)", [24.5, 47.6], "gava",
  ZONE + " The source lists eastern Slovakia, western Ukraine (Transcarpathia and the Dniester basin), north-western Romania, Moldova and north-eastern Hungary, and hill forts in the Transylvanian uplands; it began in the early 12th century BC.",
  [[19.5, 48.3], [20.5, 48.8], [22.5, 49.2], [24.8, 49.6], [26.8, 49.4], [28.4, 48.8], [28.6, 47.6], [28.0, 46.6], [27.4, 46.0], [26.0, 45.9], [25.0, 45.8], [23.6, 45.9], [22.4, 46.4], [21.6, 47.2], [20.4, 47.6]]);
add("bilozerka", "culture", -1150, -901, "Bilozerka", "Bilozerka culture of the steppe (12th – 10th c. BC)", [31.4, 47.1], "bilozerka", ZONE, STEPPE);
add("chernoles", "culture", -1025, -701, "Chernoles", "Chernoles culture of the forest-steppe (c. 1025 – 700 BC)", [30.4, 48.8], "chernoles", ZONE,
  [[27.6, 48.6], [28.0, 49.4], [30.0, 49.6], [33.0, 49.4], [33.0, 48.2], [31.0, 48.0], [29.0, 48.0]]);
add("illyrians", "people", -1000, 9, "ILLYRIANS", "Illyrian peoples of the western Balkans", [19.0, 43.6], "illyrians",
  "Ancient writers called the peoples of the western Balkans Illyrians: most of today's Albania, Montenegro, Kosovo, much of Croatia and Bosnia and Herzegovina, and western and central Serbia. The name may never have been one people's own. Drawn as a broad zone until Rome's provinces.",
  [[15.5, 45.4], [17.8, 45.2], [19.2, 44.9], [20.6, 44.3], [21.0, 43.2], [20.8, 42.2], [19.8, 41.5], [18.5, 42.2], [17.0, 43.0], [15.4, 44.0]]);
add("cimmerians", "people", -900, -651, "CIMMERIANS", "Cimmerian nomads of the steppe (9th – 7th c. BC)", [31.4, 47.1], "cimmerians",
  "Iranic nomads of the Pontic–Caspian steppe, known from Assyrian records and Greek writers; the Scythians displaced them. Drawn on the western steppe; their limits are unknown.", STEPPE);
add("sigynnae", "people", -800, -401, "SIGYNNAE", "Sigynnae on the Hungarian plain (9th – 5th c. BC)", [20.3, 46.9], "sigynnae",
  "An obscure nomadic people of the Scythian cultures who settled on the Pannonian steppe in the 9th – 8th centuries BC; Herodotus says they called themselves colonists from Media. Their limits are unknown.",
  [[19.0, 45.6], [18.9, 46.8], [19.4, 47.7], [20.6, 48.1], [21.6, 47.8], [22.0, 47.2], [21.4, 46.3], [20.4, 45.8]]);
add("thracians-south", "people", -650, -471, "THRACIANS", "Thracian tribes south of the Getae (7th – 5th c. BC)", [24.8, 42.6], "thracians",
  "Before the Odrysian kingdom, the Thracians were divided into many tribes whose political history is almost unknown. Drawn over the land south and west of the Getae.",
  [[22.4, 43.8], [23.5, 43.8], [23.7, 43.35], [25.2, 43.2], [27.2, 43.2], [27.8, 42.7], [27.6, 42.0], [26.0, 41.6], [24.0, 41.6], [22.6, 42.1]]);
add("ploughmen", "people", -650, -231, "SCYTHIAN FARMERS", "Farming peoples of the forest-steppe (Herodotus' 'Scythian ploughmen')", [30.3, 48.8], "ploughmen",
  "Herodotus places farming 'Scythians' in the forest-steppe north of the nomads, between the Dniester and the Dnieper; the Chernoles culture lay where he later put his Scythian ploughmen. The outline is an estimate.",
  [[26.3, 48.4], [26.6, 49.3], [28.0, 49.5], [30.0, 49.5], [33.0, 49.3], [33.0, 48.3], [30.8, 48.3], [29.0, 47.9], [27.6, 48.2]]);
add("celts-plain", "people", -400, 20, "CELTS", "Celts in the Carpathian Basin (4th c. BC – early 1st c. AD)", [19.3, 47.4], "celts",
  "The La Tène culture of the Celts spread in the 4th century BC into the Carpathian Basin; oppida appear as far east as Hungary in the 2nd century BC, and the culture reached Slovakia and Serbia. Drawn over the middle Danube, the plain, Slovakia and the Banat; their peoples and limits changed and are not drawn one by one.",
  [[17.5, 46.0], [17.7, 47.9], [18.6, 49.3], [20.5, 49.4], [21.8, 48.8], [22.1, 47.6], [21.8, 46.4], [21.6, 45.2], [20.6, 44.8], [19.2, 45.2]]);
add("puchov", "culture", -200, 100, "Púchov", "Púchov culture of northern Slovakia (2nd c. BC – 1st c. AD)", [19.6, 49.0], "puchov",
  ZONE + " Most likely founded by the Celtic Cotini and/or the Anartes.",
  [[17.8, 48.6], [18.6, 49.4], [20.0, 49.5], [21.5, 49.3], [21.8, 48.8], [20.6, 48.5], [19.2, 48.4]]);
add("getae-late", "people", -43, 13, "GETAE & THRACIANS", "Getae and Thracians south of the Danube, after Burebista (44 BC – early 1st c. AD)", [26.0, 43.85], "getae",
  "After Burebista the lands between the Danube and the Haemus were held by Getic and Thracian rulers; Marcus Licinius Crassus campaigned here in 29 – 27 BC against the Bastarnae and, it is assumed, the Dacians, before Rome organised the province of Moesia under Augustus. The outline is an estimate.",
  [river(D, [22.5, 44.2], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [28.0, 43.05]), ...THRACE_N.slice().reverse(), [22.8, 43.6]]);
add("thrace-client", "people", -20, 45, "THRACIAN KINGDOM", "Thracian client kingdom of Rome (c. 20 BC – AD 46)", [25.3, 42.45], "odrysians",
  "The Odrysian kingdom of Thrace became a Roman client kingdom about 20 BC; Claudius annexed it in AD 46 as the province of Thracia. Drawn as the province's first extent.",
  [...THRACE_N, coast("Bulgaria", [28.0, 43.05], [27.98, 42.0]), [28.3, 41.2], [26.0, 40.6], [24.6, 40.6], [24.0, 41.3], [23.05, 42.0], [23.3, 43.0]]);
add("quadi", "people", 20, 400, "QUADI", "Quadi north of the Danube (c. AD 20 – 400)", [17.9, 48.6], "quadi",
  "A Germanic people with a kingdom centred in today's western Slovakia, north of the Roman border on the Danube, from about AD 20; they first lived near the Morava. Only their eastern edge comes onto this map.",
  [[16.6, 48.2], [16.9, 49.2], [18.2, 49.5], [19.0, 48.9], [18.9, 48.1], [17.9, 47.85], [17.0, 48.0]]);
add("cotini", "people", 101, 250, "COTINI", "Cotini in the Slovak mountains (to the mid-3rd c.)", [19.6, 49.0], "cotini",
  "A Celtic-speaking people of the mountains of today's Slovakia, recorded from Augustus to the mid-3rd century, subject to the Quadi and known as ironworkers.",
  [[17.8, 48.6], [18.6, 49.4], [20.0, 49.5], [21.5, 49.3], [21.8, 48.8], [20.6, 48.5], [19.2, 48.4]]);
add("przeworsk-south", "culture", 150, 400, "Przeworsk", "Przeworsk culture south of the Vistula (towards the Tisza and Dniester)", [22.9, 48.9], "przeworsk",
  ZONE + " The source says the culture later spread south beyond the Carpathians towards the headwaters of the Tisza, and east towards the headwaters of the Dniester; it is associated with the Vandals. How far south it reached into northern Hungary is an estimate.",
  [[19.4, 48.0], [19.6, 49.0], [21.0, 49.6], [23.5, 49.9], [25.6, 49.7], [25.4, 49.0], [24.0, 48.5], [22.8, 48.2], [21.6, 47.9], [20.4, 47.8]]);
add("santana-ro", "culture", 290, 400, "Sântana de Mureș", "Sântana de Mureș culture in today's Romania (late 3rd – 4th c.)", [24.6, 46.2], "chernyakhov",
  ZONE + " The Romanian name of the Chernyakhov culture comes from a cemetery at Sântana de Mureș in Transylvania; it is drawn here over Transylvania, Wallachia and Moldavia, for a culture thought to mix Gothic, Geto-Dacian and Sarmatian populations.",
  [[22.6, 46.2], [23.0, 47.3], [24.0, 47.8], [25.6, 47.9], [27.0, 48.0], [28.2, 45.5], [28.0, 45.3], [26.0, 43.9], [24.0, 43.8], [22.5, 44.6], [22.2, 45.4], [22.0, 46.0]]);
add("gepids-early", "people", 260, 453, "GEPIDS", "Gepids in the north-east of the Carpathian Basin (3rd – 5th c.)", [23.0, 47.5], "gepids",
  "The Gepids are first mentioned in the 3rd century. In 291 the Tervingi and Taifals fought the Vandals and Gepids, and finds suggest the Gepids contested the Someș region of Transylvania with them. They then lived under the Huns. The outline is an estimate.",
  [[21.8, 47.2], [22.0, 48.0], [23.0, 48.3], [24.4, 48.0], [24.6, 47.2], [23.6, 46.6], [22.6, 46.6]]);
add("gepids-west", "people", 454, 567, "GEPIDS", "Gepid lands between the Danube and the Tisza (454 – 567)", [19.9, 45.9], "gepids",
  "The Gepid kingdom reached Sirmium between the Danube and the Sava; how far north their rule went between the Danube and the Tisza is not clear.",
  [[19.05, 45.4], [18.95, 46.6], [19.0, 47.6], [19.6, 48.3], [20.8, 48.3], [20.6, 47.4], [20.2, 46.3], [20.3, 45.4], [20.0, 44.9], [19.2, 44.95]]);
add("huns-late", "people", 455, 469, "HUNS", "Huns north of the lower Danube after Attila (454 – 469)", [27.0, 46.0], "huns",
  "After the battle of the Nedao in 454 the Huns lost much of their empire; the western Huns under Attila's son Dengizich attacked the Romans in 467 and were surrounded. After his death the Huns seem to have been absorbed by other groups such as the Bulgars. The end year and the limits are estimates.",
  [[24.4, 44.0], [24.8, 45.2], [26.0, 45.9], [26.6, 47.6], [28.6, 48.0], [30.6, 47.6], [31.5, 46.6], [30.3, 46.1], [29.6, 45.3], [28.0, 45.3], [26.0, 43.95]]);
add("bulgars", "people", 470, 602, "BULGARS", "Bulgars and Kutrigurs on the steppe (late 5th – 6th c.)", [31.4, 47.1], "bulgars",
  "The Bulgars were Turkic semi-nomadic tribes of the Pontic–Caspian steppe in the 5th – 7th centuries. In the 6th century the Kutrigurs held the steppe west of the Utigurs and warred with the Byzantine Empire; late in the century the Avars absorbed them. Only the western steppe is drawn.", STEPPE);
add("antes", "people", 500, 602, "ANTES", "Antes, Slavs of the north-western Black Sea region (6th c.)", [30.2, 48.3], "antes",
  "An early Slavic tribal polity of the 6th century on the lower Danube and in the north-western Black Sea region, today's Moldova and central Ukraine; first mentioned in 518, later allies of Byzantium. Associated with the Penkovka culture. The outline is an estimate.",
  [[27.8, 48.4], [29.0, 49.2], [31.0, 49.4], [33.5, 49.4], [33.5, 47.9], [30.6, 47.8], [29.4, 47.3], [28.6, 46.6], [28.3, 47.3]]);
add("korchak", "culture", 470, 602, "Prague–Korchak", "Prague – Korchak culture of the early Slavs (late 5th – 6th c.)", [25.3, 49.0], "korchak",
  ZONE + " Most of its sites date from the late 5th and early 6th century; drawn north of the Carpathians and on the upper Dniester.",
  [[20.5, 48.6], [21.5, 49.4], [24.0, 49.8], [27.0, 50.0], [28.6, 49.4], [28.0, 48.4], [26.4, 48.0], [24.8, 47.9], [23.0, 48.1], [21.6, 48.3]]);
add("lombards", "people", 547, 568, "LOMBARDS", "Lombards in Pannonia (c. 547 – 568)", [17.8, 46.6], "lombards",
  "The Lombards settled in the middle Danube region in the 5th century; King Audoin moved his people further south into Pannonia, and after defeating the Gepids in 567 Alboin led them into Italy in 568. Only the eastern edge of Pannonia is on this map.",
  [[16.0, 46.2], [16.2, 47.9], [17.9, 47.8], [18.9, 47.8], [18.95, 46.0], [18.9, 45.6], [17.5, 45.6]]);

/* ----- Second round of filling gaps. ----- */
add("lengyel", "culture", -5000, -4001, "Lengyel", "Lengyel culture on the middle Danube (c. 5000 – 4000 BC)", [17.8, 47.0], "lengyel",
  ZONE + " It was centred on the middle Danube, with its type site in Tolna county, Hungary; only its eastern part is on this map.",
  [[16.2, 46.0], [16.5, 48.6], [18.4, 48.7], [19.0, 47.8], [18.95, 46.0], [18.4, 45.7], [17.0, 45.7]]);
add("butmir", "culture", -5100, -4501, "Butmir", "Butmir culture of central Bosnia (c. 5100 – 4500 BC)", [18.3, 44.05], "butmir",
  ZONE + " It lay along the Bosna, from Sarajevo to Zavidovići.", [[17.9, 43.7], [17.9, 44.5], [18.4, 44.6], [18.7, 44.1], [18.6, 43.7], [18.2, 43.6]]);
add("vucedol", "culture", -3000, -2201, "Vučedol", "Vučedol culture (c. 3000 – 2200 BC)", [19.0, 45.3], "vucedol",
  ZONE + " It was centred in Syrmia and eastern Slavonia, and possibly spread over the Pannonian plain and the western Balkans; only the centre is drawn.",
  [[17.5, 45.0], [17.6, 46.2], [18.9, 46.6], [20.0, 46.2], [20.5, 45.2], [20.3, 44.4], [19.4, 44.0], [18.2, 44.2]]);
add("balkan-eba", "culture", -2700, -2001, "Early Bronze Age", "Early Bronze Age of the eastern Balkans (after Ezero)", [25.3, 42.8], "ezero",
  ZONE + " The Ezero article places that culture in a wider Balkan–Danubian Early Bronze Age horizon; this map has no named culture for Bulgaria between Ezero's end (about 2700 BC) and about 2000 BC, so the horizon is drawn instead.",
  [[22.8, 42.2], [23.0, 43.3], [24.0, 43.65], [26.0, 43.6], [27.8, 43.4], [27.7, 42.3], [26.5, 41.9], [24.5, 41.8]]);
add("vatya", "culture", -2000, -1401, "Vatya", "Vatya culture on the middle Danube (c. 2000 – 1400 BC)", [19.0, 46.95], "vatya",
  ZONE + " Known for fortified settlements such as Százhalombatta-Földvár on the Danube.",
  [[18.3, 46.3], [18.4, 47.7], [19.4, 47.8], [19.9, 47.3], [19.6, 46.4], [18.9, 46.1]]);
add("maros", "culture", -2200, -1501, "Mureș", "Mureș (Maros, Periam – Pecica) culture on the lower Mureș", [21.0, 46.2], "maros",
  ZONE + " A Middle and Late Bronze Age culture of northern Banat, southern Crișana and the south-east of the Great Plain, between the Vatin culture to the south and the Otomani culture to the north. The survey of the Bronze Age in Romania names it in the Middle Bronze Age (c. 2200 – 1600/1500 BC), which the ruler uses.",
  [[20.2, 45.6], [20.0, 46.5], [20.8, 46.8], [21.8, 46.6], [22.0, 46.0], [21.3, 45.6]]);
add("garla-mare", "culture", -2200, -1501, "Gârla Mare", "Gârla Mare (Žuto Brdo) culture on the Danube", [23.4, 44.05], "garla-mare",
  ZONE + " Known for its clay figurines and cremation cemeteries along the Danube; the survey of the Bronze Age in Romania names it in the Middle Bronze Age (c. 2200 – 1600/1500 BC), which the ruler uses.",
  [[22.4, 44.75], [23.0, 44.4], [24.0, 43.95], [24.6, 43.75], [24.2, 43.55], [23.0, 43.75], [22.3, 44.3]]);
add("bosut", "culture", -1000, -501, "Bosut", "Bosut culture of Vojvodina and northern Serbia (early Iron Age)", [20.2, 45.0], "bosut",
  ZONE + " It flourished in the first half of the 1st millennium BC, until the Scythians arrived, with fortified settlements on Fruška Gora, the Vršac hills and the Titel plateau; its people are thought by some to be Triballi, by others Daco-Getae.",
  [[18.9, 45.0], [19.1, 45.9], [20.4, 46.1], [21.5, 45.6], [21.5, 44.6], [20.7, 43.9], [19.6, 44.2]]);
add("getae-north", "people", -600, -71, "GETAE", "Getic hill forts of Moldavia (6th – 1st c. BC)", [27.4, 47.4], "getae",
  "North of the Danube plain the Getae built hill forts in Moldavia and on the Dniester, such as Stâncești, Cotnari and Butuceni, shown on this map. Who ruled them, and how far north they reached, is not known; the outline is an estimate.",
  [[25.8, 47.9], [27.0, 48.4], [28.3, 48.3], [29.3, 47.6], [29.0, 46.8], [28.0, 46.4], [27.2, 45.8], [26.4, 45.8], [26.0, 46.6]]);
add("dacians-early", "dacian", -300, -71, "DACIANS", "Dacians before Burebista (c. 300 – 71 BC)", [24.4, 46.3], "dacians",
  "Most Dacian fortified towns (davae) and citadels on this map date from the 2nd century BC, a few from earlier. By about 300 BC the Getae had formed a state, and Celts came into the region in the 3rd century BC; before Burebista united them, the Dacians formed several groups whose limits are not known. The outline is an estimate.",
  [[22.3, 47.6], [23.6, 47.95], [25.2, 47.9], [26.3, 47.7], [26.9, 46.2], [26.4, 45.4], [25.0, 45.2], [23.5, 45.2], [22.4, 45.6], [21.8, 46.3]]);
add("thracians-late", "people", -280, -21, "THRACIANS", "Thracian kingdoms south of the Haemus (3rd – 1st c. BC)", [24.8, 42.4], "thracians",
  "After Lysimachus and Seuthes III, Thracian kings still ruled south of the Haemus; Philip V of Macedon fought the Odrysians in the 180s BC, and a Thracian king Cotys fought for Perseus against Rome in 171 – 168 BC. Who ruled where is mostly unknown.",
  [[22.4, 43.8], [23.25, 43.82], [23.35, 43.25], [24.65, 43.2], [27.2, 43.2], [27.6, 42.75], [27.9, 42.0], [26.0, 41.6], [24.0, 41.6], [22.6, 42.1]]);
add("triballi-late", "people", -279, 13, "TRIBALLI", "Triballi between the Ciabrus and the Utus (after 279 BC)", [23.95, 43.5], "triballi",
  "Pushed east by the Scordisci about 279 BC, the Triballi went on troubling the Roman governors of Macedonia; in Ptolemy's time they held only the land between the Ciabrus (Tsibritsa) and the Utus (Vit), with Oescus as their chief town. The outline is that land, roughly.",
  [[23.25, 43.82], [24.6, 43.72], [24.65, 43.2], [23.35, 43.25]]);
add("wielbark", "culture", 230, 400, "Wielbark", "Wielbark culture expanding towards the upper Dniester (3rd – 4th c.)", [26.0, 49.4], "wielbark",
  ZONE + " A culture of today's Poland linked with the Gutones, possible ancestors of the Goths; in the first half of the 3rd century it expanded south along the Vistula and the Bug towards the upper Dniester. Only its southern edge is on this map.",
  [[24.6, 48.6], [24.0, 50.5], [27.5, 50.5], [28.0, 49.2], [27.0, 48.5], [25.6, 48.4]]);

/* ----- Background horizons: they mark that the land was settled where no named culture is drawn. ----- */
add("old-europe", "culture", -6000, -3501, "Old Europe", "Old Europe, the Neolithic and Copper Age farming world of the Danube", [22.0, 43.2], "old-europe",
  "A background zone. Archaeologists call the Neolithic and Copper Age of south-eastern Europe, centred on the lower Danube, 'Old Europe' or the Danube civilisation; at its peak, about 5000 – 3500 BC, some villages were larger than the first cities of Mesopotamia. The named cultures drawn on top of it are its local groups; the outline is rough.",
  [[17.5, 43.0], [17.5, 45.0], [17.8, 47.8], [18.4, 49.4], [21.0, 49.6], [23.5, 49.0], [26.5, 48.6], [30.0, 48.8], [31.0, 47.5], [30.3, 46.2], [29.7, 45.3], coast("Romania", [29.65, 45.0], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [27.98, 42.0]), [27.9, 41.5], [23.0, 41.0], [19.5, 41.5]]);
add("bronze-europe", "culture", -3500, -801, "Bronze Age", "Bronze Age Europe (c. 3500 – 800 BC)", [21.2, 43.0], "bronze-age",
  "A background zone. The European Bronze Age began with the Maykop culture of the North Caucasus about 3500 BC and the Aegean Bronze Age about 3200 BC and lasted until about 800 BC in central Europe; the named cultures drawn on top of it are its local groups. Where none is drawn, this map has no named culture for the place and time, not an empty land.", LANDZONE);

add("iron-europe", "culture", -800, -1, "Iron Age", "Iron Age Europe before Rome (from c. 800 BC)", [21.2, 43.0], "iron-age",
  "A background zone. Ironworking reached Europe in the late 11th century BC, probably from the Caucasus, and slowly spread north and west over the next 500 years; the period ended with the Roman conquest in much of Europe. The peoples and cultures drawn on top of it are its local groups. Where none is drawn, this map has no named people for the place and time, not an empty land.", LANDZONE);

add("iron-europe-north", "culture", 1, 602, "Iron Age", "Iron Age peoples beyond the Roman frontier (to the Migration Period)", [27.0, 49.0], "iron-age",
  "A background zone north of the Danube. Outside the lands Rome conquered, the Iron Age lasted into the early centuries AD, until Christianisation or the Migration Period. The peoples and cultures drawn on top of it are its local groups; where none is drawn, this map has no named people for the place and time.",
  [[17.5, 50.4], [33.5, 50.4], [33.5, 46.7], coast("Ukraine", [31.6, 46.6], [29.75, 45.6]), [29.7, 45.3], river(D, [28.2, 45.4], [17.94, 47.76]), [17.5, 47.8]]);

/* Prehistoric cultures: broad zones of related finds, not states. */
const Z = "A broad zone of related finds, outlined from the regions the sources list; not a political border.";
add("cris", "culture", -6000, -5300, "Starčevo–Criș", "First farmers: Starčevo–Criș culture (approximate zone)", [22.9, 45.85], "cris", Z,
  [river(D, [19.0, 45.5], [26.0, 43.9]), [25.9, 44.8], [25.6, 45.9], [25.0, 46.6], [23.9, 47.2], [22.0, 47.3], [20.2, 46.7], [19.2, 46.0]]);
add("hamangia", "culture", -5250, -4500, "Hamangia", "Hamangia culture (approximate zone)", [28.35, 44.35], "hamangia", Z,
  [river(D, [27.9, 44.15], [28.2, 45.4]), coast("Romania", [28.95, 44.75], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [28.05, 43.2]), [27.6, 43.5]]);
add("boian", "culture", -5200, -4500, "Boian", "Boian culture (approximate zone)", [26.1, 44.6], "boian", Z,
  [river(D, [23.8, 43.75], [28.0, 45.3]), [27.4, 45.55], [26.4, 45.15], [25.0, 45.0], [23.8, 44.7]]);
add("cotofeni", "culture", -3500, -2500, "Coțofeni", "Coțofeni culture (approximate zone)", [23.35, 45.9], "cotofeni", Z,
  [river(D, [21.5, 44.8], [25.6, 43.7]), [25.7, 44.7], [25.8, 45.9], [25.3, 47.0], [23.9, 47.8], [22.4, 47.5], [21.4, 46.2], [21.2, 45.3]]);
add("monteoru", "culture", -2200, -1500, "Monteoru", "Monteoru culture (approximate zone)", [26.85, 45.6], "monteoru", Z,
  [[25.8, 45.0], [26.7, 44.95], [27.4, 45.7], [27.5, 46.6], [26.7, 47.0], [26.1, 46.3], [25.9, 45.5]]);
add("wietenberg", "culture", -2100, -1500, "Wietenberg", "Wietenberg culture (approximate zone)", [24.3, 46.3], "wietenberg", Z,
  [[22.8, 45.9], [23.4, 46.9], [24.3, 47.3], [25.4, 46.8], [25.9, 45.95], [24.9, 45.75], [23.6, 45.75]]);
add("otomani", "culture", -2100, -1400, "Otomani", "Otomani culture (approximate zone)", [21.7, 47.35], "otomani", Z,
  [[20.7, 46.8], [20.8, 47.9], [22.1, 48.3], [23.1, 47.85], [22.5, 47.1], [22.1, 46.5], [21.2, 46.4]]);
add("basarabi", "culture", -850, -651, "Basarabi", "Basarabi pottery style, early Iron Age (approximate zone)", [24.1, 44.75], "basarabi", Z,
  [river(D, [20.5, 44.85], [28.0, 45.3]), [27.6, 46.6], [26.2, 46.2], [25.0, 45.6], [23.9, 46.7], [22.2, 46.3], [20.7, 45.7]]);

/* ---------- write ---------- */
const db = open();
const cols = db.prepare("PRAGMA table_info(regions)").all().map(c => c.name);
for (const c of ["people_id", "basis", "assumed_json"]) if (!cols.includes(c)) db.exec(`ALTER TABLE regions ADD COLUMN ${c} TEXT`);
const place = db.prepare("SELECT lon, lat FROM places WHERE name = ?");
/* A third element, 1, marks a point on a real line (river, coast, fort, crest): the page keeps those exact when it rounds and waves a people's area. */
const round = p => p.real ? [+p[0].toFixed(3), +p[1].toFixed(3), 1] : [+p[0].toFixed(3), +p[1].toFixed(3)];
const real = (p, kind) => kind === "people" ? Object.assign([p[0], p[1]], { real: true }) : p;
function expand(t) {
  const out = [];
  for (const s of t.ring) {
    if (Array.isArray(s)) out.push(s.fixed ? real(s, t.kind) : s);
    else if (s.river) out.push(...riverSlice(s).map(p => real(p, t.kind)));
    else if (s.coast) out.push(...coastSlice(s).map(p => real(p, t.kind)));
    else for (const n of s.forts) { const p = place.get(n); if (!p) throw new Error(t.id + ": no fort " + n); out.push(real([p.lon, p.lat], t.kind)); }
  }
  /* Drop near-duplicate vertices (river data is dense), then cut out any small loop where two pieces overlap. */
  return unloop(out.map(round).filter((p, i, a) => !i || km(p, a[i - 1]) > 2.5));
}
function unloop(p) {
  const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  for (let i = 0; i < p.length - 1; i++)
    for (let j = i + 2; j < Math.min(p.length - 1, i + 14); j++)
      if (o(p[i], p[i + 1], p[j]) * o(p[i], p[i + 1], p[j + 1]) < 0 && o(p[j], p[j + 1], p[i]) * o(p[j], p[j + 1], p[i + 1]) < 0) {
        p.splice(i + 1, j - i);
        return unloop(p);
      }
  return p;
}
const keep = db.prepare("SELECT * FROM regions WHERE id = 'cucuteni' OR id = 'gumelnita'").all();
/* people_id may name an entry that is added later; run PRAGMA foreign_key_check after loading peoples. */
db.exec("PRAGMA foreign_keys = OFF");
db.exec("BEGIN");
for (const t of T) {
  const ring = expand(t);
  db.prepare("INSERT INTO regions (id,name,short,kind,start_year,end_year,label_lon,label_lat,ring_json,people_id,basis) VALUES (?,?,?,?,?,?,?,?,?,?,?) " +
    "ON CONFLICT(id) DO UPDATE SET name=excluded.name, short=excluded.short, kind=excluded.kind, start_year=excluded.start_year, end_year=excluded.end_year, label_lon=excluded.label_lon, label_lat=excluded.label_lat, ring_json=excluded.ring_json, people_id=excluded.people_id, basis=excluded.basis")
    .run(t.id, t.name, t.short, t.kind, t.from, t.to, t.label[0], t.label[1], JSON.stringify(ring), t.people, t.basis);
}
for (const r of keep) db.prepare("UPDATE regions SET people_id = ?, basis = ? WHERE id = ?").run(r.id, Z, r.id);
db.prepare("UPDATE works SET line_json = ?, note = ? WHERE name = 'Limes Porolissensis (Meseș frontier)'").run(JSON.stringify(LIMES_P.map(p => [p[0], p[1]])),
  "The northern frontier of Dacia: more than 200 watchtowers, fortlets, palisades, ditches and forts in an arc from the Apuseni to the Bistrița mountains, not one continuous wall. Drawn just outside the main forts from Resculum to Brâncovenești, taking in the outpost at Negreni; between them the line is an estimate.");
const oltPts = expand({ id: "limes-alutanus", kind: "roman", ring: [...ALUTA.slice(), ALUTA_DOWN] });
db.prepare("UPDATE works SET line_json = ?, note = ? WHERE label = 'Limes Alutanus'").run(JSON.stringify(oltPts.map(p => [p[0], p[1]])),
  "A modern name for the fortified frontier along the Olt, Dacia’s eastern edge in the south from Hadrian’s time, with a rampart on the east side of the river. Drawn just east of the forts in the gorge and along the river below; it is not one continuous rampart.");
const trans = db.prepare("SELECT * FROM works WHERE label = 'Limes Transalutanus' AND start_year < 248").get();
db.prepare("UPDATE works SET line_json = ? WHERE label = 'Limes Transalutanus' AND start_year < 248").run(JSON.stringify([BEND.at(-1), ...T_LINE].map(p => [p[0], p[1]])));
db.prepare("UPDATE works SET start_year = 118, end_year = 245, note = ? WHERE label = 'Limes Transalutanus' AND start_year < 248").run(
  "Rampart, ditch and road with a line of forts east of the Olt, about 235 km. Its date is disputed: the Romanian article says work began in 107, English Wikipedia credits the move of the frontier to Septimius Severus. Given up for a time under Philip the Arab (244 – 249). Drawn through the forts from north to south.");
db.prepare("DELETE FROM works WHERE label = 'Limes Transalutanus' AND start_year >= 248").run();
const back = { ...trans, name: trans.name + " (after the return)", start_year: 248, end_year: 271,
  note: "The Romans came back to the line, leaving the road to the Bran pass closed from about Băiculești northward. The pages give no year for this and do not say how long it lasted.",
  line_json: JSON.stringify(RETURNED.map(p => [p[0], p[1]])) };
delete back.id;
db.prepare(`INSERT INTO works (${Object.keys(back).join(",")}) VALUES (${Object.keys(back).map(() => "?").join(",")})`).run(...Object.values(back));
/* Stretches of the empire's outer edge that rest on no source: the page draws the frontier line dashed there. Each is
   the part of an area's outline from one point to another, going the way the ring runs. Edges drawn on a river, the
   coast, an atlas line or beside forts stay solid, as do inner lines between provinces, which the heavy line never follows. */
const ASSUMED = {
  /* Its northern and eastern edges, only loosely defined; the empire's outer edge until AD 14. */
  "macedonia-rep": [[[19.5, 42.0], [26.3, 40.5]]],
  /* The two walls taken as its edge, the stretch joining them and the western end. */
  constantine: [[LOWER_WALL.at(-1), [22.7, 44.55]]],
  /* Only the names inside are sourced, not the line round them. */
  "rome-102": [[[27.35, 45.95], [21.35, 44.85]]],
  /* The foothill edge north of the Siret. */
  "moesia-north": [[[27.35, 45.95], ARC[at(ARC, EAST_FORTS[0])]]],
  /* The western edge out towards the Tisza. */
  "dacia-trajan": [[WEST_N[0], [21.0, 44.76]]],
  /* The hand-made join between the Limes Alutanus and the part of the Transalutanus taken back. */
  "dacia-malvensis-return": [[[24.32, 45.02], RETURNED[0]]],
  /* Sirmium's land after 567: only the city is recorded, so its western edge is a guess. */
  "sirmium-east": [[SIRMIUM_W[0], SIRMIUM_W.at(-1)]],
};
db.exec("UPDATE regions SET assumed_json = NULL");
for (const [id, parts] of Object.entries(ASSUMED)) {
  const ring = JSON.parse(db.prepare("SELECT ring_json FROM regions WHERE id = ?").get(id).ring_json);
  const find = q => { const i = ring.reduce((b, p, i) => km(p, q) < km(ring[b], q) ? i : b, 0); if (km(ring[i], q) > 12) throw new Error(id + ": no corner near " + [q[0], q[1]]); return i; };
  const lines = parts.map(([from, to]) => { const a = find(from), b = find(to), out = []; for (let i = a; ; i = (i + 1) % ring.length) { out.push(ring[i].slice(0, 2)); if (i === b) return out; } });
  db.prepare("UPDATE regions SET assumed_json = ? WHERE id = ?").run(JSON.stringify(lines), id);
  console.log("assumed", id, lines.map(l => l.length + " points " + JSON.stringify(l[0]) + " > " + JSON.stringify(l.at(-1))).join("; "));
}
const wall = (label, pts, note) => { if (db.prepare("UPDATE works SET line_json = ?, start_year = 328, end_year = 367, note = ? WHERE label = ?").run(JSON.stringify(pts.map(p => [p[0], p[1]])), note, label).changes !== 1) throw new Error("no wall " + label); };
wall("Brazda lui Novac (north)", NOVAC_N, "Earth rampart and ditch, also called Constantine's Wall. Often dated to 322 or to Constantine's reign, but some date it to the 1st century; its eastern end and length are disputed. Shown with Constantine’s foothold, 328 – c. 367. Very rough line.");
wall("Valul lui Traian de Jos", LOWER_WALL, "About 126 km from Vadul lui Isac on the Prut to Lake Sasyk, near Tatarbunary. Nothing shows Trajan built it. It has been dated to the 3rd century and attributed to the Goth Athanaric; more recent work gives it to the Romans under Constantine, and on that view it is shown here, 328 – c. 367, as part of the edge of his foothold. Rough line.");
db.exec("COMMIT");
console.log("regions:", db.prepare("SELECT count(*) n FROM regions").get().n);
for (const t of T) console.log(t.id.padEnd(14), JSON.parse(db.prepare("SELECT ring_json FROM regions WHERE id=?").get(t.id).ring_json).length, "points");
