// Reads data/history.db + data/geo, projects everything to SVG coordinates,
// writes dist/index.html, and refreshes the data/history.sql backup.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { geoConicConformal, geoPath } from "d3-geo";
import { open, dump, root } from "./db.mjs";
import { FIGURES } from "../src/figures.mjs";

/* Pictures, sounds and terrain are copied beside the page into dist/files and fetched only when shown; the page itself
   carries text, map lines and code. The ?v= part changes with the file, so a changed picture is not served stale.
   `npm run build -- --single` puts them inside the page instead, as one self-contained file. */
const SINGLE = process.argv.includes("--single");
const DIST = path.join(root, "dist");
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const MIME = { ".jpg": "image/jpeg", ".png": "image/png", ".mp3": "audio/mpeg" };
const asset = rel => {
  const file = path.join(root, "data", rel), bytes = fs.readFileSync(file);
  if (SINGLE) return `data:${MIME[path.extname(rel)]};base64,` + bytes.toString("base64");
  const out = path.join(DIST, "files", rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.copyFileSync(file, out);
  return "files/" + rel.split(/[\\/]/).map(encodeURIComponent).join("/") + "?v=" + createHash("sha1").update(bytes).digest("hex").slice(0, 8);
};

const W = 1000, H = 700;
const read = f => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const countries = read("data/geo/countries.geojson").features;
const rivers = read("data/geo/rivers.geojson").features;
const lakes = read("data/geo/lakes.geojson").features;
const roads = read("data/geo/roman_roads.geojson").features;

const proj = geoConicConformal().parallels([43, 48]).rotate([-25, 0]);
proj.fitExtent([[0, 0], [W, H]], { type: "Feature", geometry: { type: "MultiPoint",
  coordinates: [[18.6, 42.1], [31.6, 42.1], [18.6, 49.3], [31.6, 49.3], [25, 49.5]] } });
const gp = geoPath(proj).digits(1);
const xy = (lon, lat) => proj([lon, lat]).map(v => Math.round(v * 10) / 10);

/* A line and a copy that runs left to right, so a name written along it is never upside down. */
const toD = pts => "M" + pts.map(p => p.join(",")).join("L");
/* A realm's name is written large along the area's long axis, as on a grand-strategy map: points sampled inside the
   outline give the axis (principal components) and, bin by bin along it, a centre line; a gentle curve through its
   first, middle and last bins carries the name. The font size fills the curve without spilling over the area's width. */
const inside = (pts, x, y) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r; } return r; };
function labelArc(pts, c, text) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const N = 48, step = Math.max(x1 - x0, y1 - y0) / N, inn = [];
  for (let x = x0 + step / 2; x < x1; x += step) for (let y = y0 + step / 2; y < y1; y += step) if (inside(pts, x, y)) inn.push([x, y]);
  const chars = Math.max(3, [...text].length), straight = fs => ({ d: `M${(c[0] - fs * chars * .5).toFixed(1)},${c[1].toFixed(1)}L${(c[0] + fs * chars * .5).toFixed(1)},${c[1].toFixed(1)}`, fs: +fs.toFixed(1) });
  if (inn.length < 12) return straight(Math.max(6, step * 1.2));
  const mx = inn.reduce((a, p) => a + p[0], 0) / inn.length, my = inn.reduce((a, p) => a + p[1], 0) / inn.length;
  let sxx = 0, syy = 0, sxy = 0; for (const [x, y] of inn) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
  let ang = .5 * Math.atan2(2 * sxy, sxx - syy);
  /* Names read left to right and never steeper than 50 degrees. */
  if (Math.cos(ang) < 0) ang += Math.PI;
  ang = Math.max(-0.87, Math.min(0.87, Math.atan2(Math.sin(ang), Math.cos(ang))));
  const ux = Math.cos(ang), uy = Math.sin(ang), proj = inn.map(([x, y]) => [(x - mx) * ux + (y - my) * uy, -(x - mx) * uy + (y - my) * ux]);
  const tmin = Math.min(...proj.map(p => p[0])), tmax = Math.max(...proj.map(p => p[0])), B = 9, bins = Array.from({ length: B }, () => []);
  for (const [t, v] of proj) bins[Math.min(B - 1, Math.floor((t - tmin) / (tmax - tmin + 1e-9) * B))].push(v);
  const mid = b => { const v = bins[b]; return v.length ? (Math.min(...v) + Math.max(...v)) / 2 : 0; }, wide = b => bins[b].length ? Math.max(...bins[b]) - Math.min(...bins[b]) + step : 0;
  const at = (b, v) => { const t = tmin + (b + .5) / B * (tmax - tmin); return [mx + t * ux - v * uy, my + t * uy + v * ux]; };
  const b0 = 1, b2 = B - 2, b1 = (B - 1) / 2, p0 = at(b0, mid(b0)), p2 = at(b2, mid(b2)), pm = at(b1, mid(b1));
  const len = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]);
  let q = [2 * pm[0] - (p0[0] + p2[0]) / 2, 2 * pm[1] - (p0[1] + p2[1]) / 2];
  /* Keep the bend gentle: at most a fifth of the length off the chord. */
  const cx = (p0[0] + p2[0]) / 2, cy = (p0[1] + p2[1]) / 2, off = Math.hypot(q[0] - cx, q[1] - cy), lim = len * .2;
  if (off > lim) q = [cx + (q[0] - cx) * lim / off, cy + (q[1] - cy) * lim / off];
  const thick = Math.min(...[2, 3, 4, 5, 6].map(wide).filter(Boolean));
  const fs = Math.max(6, Math.min(len / (chars * 1.02), thick * .42));
  const f = n => n.toFixed(1);
  return { d: `M${f(p0[0])},${f(p0[1])}Q${f(q[0])},${f(q[1])} ${f(p2[0])},${f(p2[1])}`, fs: +fs.toFixed(1) };
}

const lineOf = json => { const pts = JSON.parse(json).map(p => xy(p[0], p[1])); return { d: toD(pts), ld: toD(pts.at(-1)[0] < pts[0][0] ? pts.slice().reverse() : pts) }; };

const db = open();
const eras = db.prepare("SELECT * FROM eras ORDER BY sort").all();
const events = db.prepare("SELECT * FROM events ORDER BY start_year, sort, id").all();
const regions = db.prepare("SELECT * FROM regions").all();
const towns = db.prepare("SELECT * FROM towns").all();
const images = db.prepare("SELECT * FROM images ORDER BY event_id, sort").all();
const pic = i => ({ src: asset(path.join("img", i.file)), caption: i.caption, match: i.match,
  author: i.author, license: i.license, licenseUrl: i.license_url, source: i.source_url });
const picsFor = id => images.filter(i => i.event_id === id).map(pic);
const captions = new Map(db.prepare("SELECT id, figure_caption c FROM peoples").all().map(p => [p.id, p.c]));
const placeImages = db.prepare("SELECT * FROM place_images ORDER BY place, sort").all();
for (const v of events) if (!v.wider && !v.people_id && !images.some(i => i.event_id === v.id)) console.warn(`warning: no image for event ${v.id} "${v.title}"`);

const ro = countries.find(f => f.id === "642");
const MAJOR = /^(Tisa|Mures|Olt|Siret|Prut|Dniester|Sava|Drau|Morava|Dnipro|Southern Bug|Jiu|Argeș|Ialomi[tț]a|Someș|Crisul|Timiş|Iskar|Levi Iskar|Yantra|Vistula)/;

// Roads north of the Danube are shown only while Rome holds Dacia; the rest for as long as it holds the river.
// The ring follows the Danube roughly (from the Hungarian bend to the delta) and closes far to the north.
const NORTH = [[19.1, 47.8], [19.07, 47.5], [18.97, 46.5], [19.05, 45.55], [19.9, 45.17], [20.47, 44.85], [21.0, 44.76], [21.4, 44.79], [21.8, 44.66],
  [22.17, 44.52], [22.48, 44.73], [22.72, 44.62], [22.55, 44.35], [22.75, 44.22], [22.95, 43.99], [23.4, 43.86], [23.95, 43.77], [24.5, 43.75], [24.9, 43.72],
  [25.37, 43.63], [25.97, 43.87], [26.6, 44.07], [27.3, 44.15], [27.9, 44.35], [28.0, 44.7], [27.97, 45.22], [28.1, 45.42], [28.25, 45.43], [28.5, 45.31],
  [28.8, 45.23], [29.3, 45.44], [29.8, 45.45], [32, 46.5], [32, 49.8], [19.5, 49.8]];
const inRing = ([x, y], ring) => ring.reduce((c, [x1, y1], i) => { const [x2, y2] = ring.at(i - 1); return (y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 ? !c : c; }, false);
const roadPaths = {};
for (const f of roads) {
  const pts = f.geometry.coordinates.flat(), group = inRing(pts[pts.length >> 1], NORTH) ? "dacia" : "empire";
  const cert = f.properties.certainty.toLowerCase(), main = f.properties.type === "Main Road" ? "main" : "minor";
  const key = `${group} ${cert} ${main}`;
  roadPaths[key] = (roadPaths[key] || "") + gp(f);
}
// Optional pixel art (data/figures/<people id>.png; 112 x 168 for a person, 112 x 112 for an object), shown in place of the drawing.
// A square picture is flagged so the map card does not crop its sides.
const artSquare = id => { const f = path.join(root, "data", "figures", id + ".png"); if (!fs.existsSync(f)) return undefined; const b = fs.readFileSync(f); return b.readUInt32BE(16) === b.readUInt32BE(20) || undefined; };
const art = id => fs.existsSync(path.join(root, "data", "figures", id + ".png")) ? asset(path.join("figures", id + ".png")) : undefined;
const places = db.prepare("SELECT * FROM places ORDER BY major, name").all();
// Optional pixel-art map icons, data/icons/<event icon name>.png, plus the two marchers on campaign routes.
const iconDir = path.join(root, "data", "icons");
const icons = Object.fromEntries((fs.existsSync(iconDir) ? fs.readdirSync(iconDir) : []).filter(f => f.endsWith(".png"))
  .map(f => [f.slice(0, -4), asset(path.join("icons", f))]));
// Optional walking figures: strips of square frames (64 or 69 px), data/march/<name>-east.png and <name>-west.png.
// A strip whose width is not a whole number of squares holds riders, in 4:3 frames (128 x 96).
const marchDir = path.join(root, "data", "march");
const march = {};
for (const f of fs.existsSync(marchDir) ? fs.readdirSync(marchDir) : []) {
  const m = /^(.+)-(east|west)\.png$/.exec(f); if (!m) continue;
  const png = fs.readFileSync(path.join(marchDir, f));
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), fw = w % h ? h * 4 / 3 : h;
  (march[m[1]] ||= { size: h, w: fw, frames: w / fw })[m[2]] = asset(path.join("march", f));
}
// Pixel art of Dacian nobles and warriors for the Dacians' panel (data/dacians/<name>.png), and the Roman standard shown on provinces.
const dacianDir = path.join(root, "data", "dacians");
const dacianArt = Object.fromEntries((fs.existsSync(dacianDir) ? fs.readdirSync(dacianDir) : []).filter(f => f.endsWith(".png")).map(f => [f.slice(0, -4), asset(path.join("dacians", f))]));
const standard = fs.existsSync(path.join(root, "data", "standard.png")) ? asset("standard.png") : null;
// Legionary banners: the emblem pictures (data/legions/<emblem>.png) and who was based where (table standards).
const legionDir = path.join(root, "data", "legions");
const emblems = Object.fromEntries((fs.existsSync(legionDir) ? fs.readdirSync(legionDir) : []).filter(f => f.endsWith(".png")).map(f => [f.slice(0, -4), asset(path.join("legions", f))]));
const standards = db.prepare("SELECT * FROM standards ORDER BY place, start_year").all();
// Kilometres in one map unit, measured along the 46th parallel, for the distances in the story's map questions.
const kmPerUnit = 4 * 111.32 * Math.cos(46 * Math.PI / 180) / Math.hypot(...proj([27, 46]).map((v, k) => v - proj([23, 46])[k]));
// Recordings (data/audio, made by scripts/prepare-audio.mjs; CC BY-SA 3.0, see the LICENSE.txt there).
const audioDir = path.join(root, "data", "audio");
const audio = Object.fromEntries((fs.existsSync(audioDir) ? fs.readdirSync(audioDir) : []).filter(f => f.endsWith(".mp3")).map(f => [f.slice(0, -4), asset(path.join("audio", f))]));
// Events once told twice (data/merged-events.json): links to the removed copy lead to the one that was kept.
const merged = JSON.parse(fs.readFileSync(path.join(root, "data", "merged-events.json"), "utf8")).map(m => {
  const to = events.find(v => v.title === m.into);
  if (!to) throw new Error(`merged-events: no event "${m.into}"`);
  if (events.some(v => v.title === m.title)) console.warn(`warning: the removed copy "${m.title}" is back; it was merged into "${m.into}"`);
  return { ...m, to: to.id };
});
const data = {
  merged: Object.fromEntries(merged.map(m => [m.id, m.to])),
  W, H, audio, icons, march, kmPerUnit, dacianArt, standard, emblems,
  // Shaded relief made by scripts/prepare-relief.mjs, and the names of mountains, plains, rivers and passes.
  relief: (() => {
    const meta = read("data/geo/relief.json"), jpg = f => asset(path.join("geo", f));
    const pieces = {};
    for (let r = 0; r < meta.detail.rows; r++) for (let c = 0; c < meta.detail.cols; c++) pieces[c + "-" + r] = jpg(path.join("relief", c + "-" + r + ".jpg"));
    /* The overview's width in pixels, read from the JPEG's frame header: the page fetches the sharp pieces only where
       the screen shows more detail than that. */
    const b = fs.readFileSync(path.join(root, "data", "geo", "relief.jpg"));
    let px = 0;
    for (let i = 2; i + 8 < b.length && !px; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) px = b.readUInt16BE(i + 7);
    return { ...meta, px, src: jpg("relief.jpg"), seaSrc: jpg("sea.jpg"), pieces };
  })(),
  /* The base map as picture tiles at a few zoom levels (scripts/prepare-base.mjs); the page draws it from vectors where
     they are missing or when zoomed in past the finest level. */
  base: fs.existsSync(path.join(root, "data", "geo", "base.json")) ? (() => {
    const meta = read("data/geo/base.json");
    return { ...meta, levels: meta.levels.map((l, i) => ({ ...l, tiles: Object.fromEntries(l.tiles.map(k => [k, asset(path.join("geo", "base", `${i}-${k}.jpg`))])) })) };
  })() : null,
  geoNames: read("data/geo/names.json").map(g => ({ n: g.n, kind: g.kind, rot: g.rot || 0, xy: xy(g.lon, g.lat) })),
  land: countries.filter(f => f.id !== "642").map(gp).join(""),
  ro: gp(ro),
  /* Rivers in two widths: the main ones by name (the data has no size), then all the others. */
  rivers: rivers.filter(f => !/Danube|Bratul/.test(f.properties.name || "") && !MAJOR.test(f.properties.name || "")).map(gp).join(""),
  rivers2: rivers.filter(f => !/Danube|Bratul/.test(f.properties.name || "") && MAJOR.test(f.properties.name || "")).map(gp).join(""),
  big: rivers.filter(f => /Danube|Bratul/.test(f.properties.name || "")).map(gp).join(""),
  lakes: lakes.map(gp).join(""),
  roads: Object.entries(roadPaths).map(([cls, d]) => ({ cls, d })),
  places: places.map(p => ({ ...(standards.some(s => s.place === p.name) ? { leg: standards.filter(s => s.place === p.name).map(s => ({ n: "Legio " + s.legion, num: s.numeral, em: s.emblem, says: s.emblem_says, from: s.start_year, to: s.end_year, note: s.note, links: s.source.split("\n") })) } : {}), ...(p.units ? { units: p.units.split("\n"), us: p.units_source } : {}), n: p.label || p.name, kind: p.kind, ...(p.pleiades ? { pleiades: "https://pleiades.stoa.org/places/" + p.pleiades } : {}), from: p.start_year, to: p.end_year, major: !!p.major, xy: xy(p.lon, p.lat), ...(p.info ? { info: p.info, links: p.info_sources.split("\n"), pics: placeImages.filter(i => i.place === p.name).map(pic) } : {}) })),
  works: db.prepare("SELECT * FROM works ORDER BY name").all().map(w => ({ n: w.name, label: w.label || w.name, note: w.note, links: w.source ? w.source.split("\n") : [], from: w.start_year, to: w.end_year, ...lineOf(w.line_json) })),
  routes: db.prepare("SELECT * FROM routes ORDER BY start_year, name").all().map(r => ({ n: r.name, label: r.label, side: r.side, certainty: r.certainty, note: r.note, source: r.source,
    from: r.start_year, to: r.end_year, ...lineOf(r.line_json) })),
  /* Peoples on the move: the corners of each line and the year the people is at each. */
  moves: db.prepare("SELECT * FROM moves ORDER BY start_year, id").all().map(m => {
    const stops = JSON.parse(m.stops_json);
    return { id: m.id, who: m.people_id, label: m.label, certainty: m.certainty, from: m.start_year, to: m.end_year, note: m.note, links: m.sources.split("\n"),
      riders: m.riders ? m.riders.split(",") : [], region: m.region_id, years: stops.map(s => s[0]), pts: stops.map(s => xy(s[1], s[2])) };
  }),
  voyages: db.prepare("SELECT * FROM voyages ORDER BY start_year, id").all().map(s => ({ id: s.id, mother: s.mother, daughter: s.daughter, from: s.start_year, to: s.end_year, note: s.note,
    ev: events.find(v => v.title === s.event_title)?.id ?? null, pts: JSON.parse(s.line_json).map(p => xy(p[0], p[1])) })),
  raids: db.prepare("SELECT * FROM raids ORDER BY year").all().map(r => ({ from: r.year, to: r.end_year, n: r.label, note: r.note, xy: xy(r.lon, r.lat) })),
  labels: { sea: xy(30.2, 43.25), ro: xy(26.9, 46.3), rome: xy(12.4843, 41.8958) },
  /* A sea lane offshore along the western Black Sea coast, from the Dniester mouth past Histria, Tomis and Callatis
     to Mesembria, for the ships that sail on the map (decoration). */
  /* The empire went on to the south and west of what is drawn here: no frontier is drawn along the cut edges of the outlines there. */
  beyond: [[[5, 41.2], [40, 41.2], [40, 34], [5, 34]], [[16.9, 34], [16.9, 56], [5, 56], [5, 34]]]
    .map(ring => toD(ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length]; return Array.from({ length: 40 }, (_, k) => xy(p[0] + (q[0] - p[0]) * k / 40, p[1] + (q[1] - p[1]) * k / 40)); })) + "Z").join(""),
  lane: [[30.75, 46.05], [30.3, 45.6], [30.0, 45.15], [29.3, 44.6], [28.95, 44.15], [28.85, 43.75], [28.3, 43.15], [28.0, 42.7]].map(p => xy(...p)),
  roArea: 238397,
  eras: eras.map(e => ({ id: e.id, label: e.label, span: e.span, intro: e.intro, start: e.start_year })),
  regions: regions.map(r => {
    const pts = JSON.parse(r.ring_json).map(p => xy(p[0], p[1]));
    const real = JSON.parse(r.ring_json).map(p => p[2] ? 1 : 0);
    return { id: r.id, name: r.name, short: r.short, kind: r.kind, from: r.start_year, to: r.end_year, who: r.people_id, basis: r.basis || "", ...(real.includes(1) ? { real: real.join("") } : {}),
      ...(r.assumed_json ? { soft: JSON.parse(r.assumed_json).map(l => toD(l.map(p => xy(p[0], p[1])))).join("") } : {}),
      d: "M" + pts.map(p => p.join(",")).join("L") + "Z",
      box: [0, 1].map(k => Math.min(...pts.map(p => p[k]))).concat([0, 1].map(k => Math.max(...pts.map(p => p[k])))), c: xy(r.label_lon, r.label_lat), arc: labelArc(pts, xy(r.label_lon, r.label_lat), r.short || r.name) };
  }),
  events: events.map(v => ({ id: v.id, era: v.era_id, y: v.start_year, y2: v.end_year, date: v.date_label, details: v.details || "", sources: v.sources ? v.sources.split("\n") : [],
    title: v.title, place: v.place, body: v.body, icon: v.icon || "village", wider: !!v.wider, region: v.region_id, view: v.view_region, off: !!v.off_map, pics: picsFor(v.id), ...(v.move_id ? { move: v.move_id } : {}), ...(v.fx ? { fx: v.fx.split(" ") } : {}), ...(v.art ? { art: v.art } : {}),
    /* A change among the peoples without a photograph shows the drawing the map uses for that people. */
    ...(v.people_id && !picsFor(v.id).length ? { drawn: v.people_id, drawnNote: captions.get(v.people_id) } : {}), xy: xy(v.lon, v.lat) })),
  towns: towns.map(t => ({ n: t.name, xy: xy(t.lon, t.lat) })),
  battles: db.prepare("SELECT * FROM battles ORDER BY year, name").all().map(b => ({ ...(b.art ? { art: b.art } : {}), n: b.name, y: b.year, to: b.show_to, date: b.date_label,
    certainty: b.certainty, note: b.note, source: b.source, xy: xy(b.lon, b.lat) })),
  rulers: db.prepare("SELECT * FROM rulers ORDER BY start_year, id").all().map(r => ({ n: r.name, from: r.start_year, to: r.end_year, date: r.date_label, role: r.role, half: r.half || "", ending: r.ending,
    note: r.note || "", unsure: !!r.unsure, links: r.sources.split("\n"),
    ...(r.coin_file ? { coin: pic({ file: r.coin_file, caption: r.coin_caption, match: "direct", author: r.coin_author, license: r.coin_license, license_url: r.coin_license_url, source_url: r.coin_source_url }) } : {}) })),
  peoples: db.prepare("SELECT * FROM peoples ORDER BY sort").all().map(p => ({ id: p.id, name: p.name, kind: p.kind, dates: p.dates, year: p.year,
    about: p.about, warrior: p.warrior, caption: p.figure_caption, sources: p.sources.split("\n"), figure: FIGURES[p.id], art: art(p.id), artSquare: artSquare(p.id) })),
};

const tpl = fs.readFileSync(path.join(root, "src", "template.html"), "utf8");
/* A page of its own for every event (dist/e/<slug>.html): readable without the map, indexed by search engines, with a
   share preview of its picture, and a link that opens the map at that event. Plus sitemap.xml and robots.txt. The map's
   card links to it (events.page). Not in a single-file build. */
if (!SINGLE) {
  const siteUrl = (JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).homepage || "").replace(/\/?$/, "/");
  const h = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const slugOf = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "");
  const used = new Set(), eraName = Object.fromEntries(eras.map(e => [e.id, e.label]));
  data.events.forEach(v => { let sl = slugOf(v.title) || "event-" + v.id; if (used.has(sl)) sl += "-" + v.id; used.add(sl); v.page = "e/" + sl + ".html"; });
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  const dir = path.join(DIST, "e"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const CSS = `body{margin:0;background:#f4ead0;color:#2b1d0e;font:17px/1.55 Georgia,serif}main{max-width:720px;margin:0 auto;padding:18px 18px 40px}
a{color:#7a3a12}header{background:#0e3039;color:#f3ead2;padding:10px 18px;font:600 15px system-ui,sans-serif}header a{color:#e0a62e;text-decoration:none}
.meta{font:700 13px system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#7a4a14}h1{font-size:30px;line-height:1.2;margin:6px 0 14px}
.art{float:right;width:128px;height:128px;image-rendering:pixelated;margin:4px 0 10px 16px;border:2px solid #7a5a2a;border-radius:4px;background:#d9c695}
.open{display:inline-block;margin:6px 0 18px;padding:10px 16px;background:#7a3a12;color:#f8f0da;border-radius:6px;text-decoration:none;font:700 15px system-ui,sans-serif}
figure{margin:18px 0}figure img{max-width:100%;border-radius:4px}figcaption{font-size:14px;color:#5a4a30}small{display:block;font-size:12.5px;color:#6a5a40}
.src li{font-size:15px}nav{display:flex;justify-content:space-between;gap:12px;margin-top:24px;font:15px system-ui,sans-serif}footer{font-size:13px;color:#6a5a40;margin-top:28px;border-top:1px solid #c9b48a;padding-top:10px}`;
  const urls = [siteUrl];
  data.events.forEach((v, n) => {
    const prev = data.events[n - 1], next = data.events[n + 1], photo = v.pics.find(p => !p.drawn), icon = v.art && icons[v.art];
    const desc = v.body.length > 200 ? v.body.slice(0, 197).replace(/\s+\S*$/, "") + "…" : v.body;
    const ogImg = photo ? siteUrl + photo.src : siteUrl + "preview.jpg", url = siteUrl + v.page, mapUrl = `../#ev-${v.id}`;
    const paras = (v.details || "").split(/\n\s*\n/).filter(Boolean).map(t => `<p>${h(t)}</p>`).join("");
    const pic = photo ? `<figure><img src="../${h(photo.src)}" alt="${h(photo.caption)}" loading="lazy"><figcaption>${h(photo.caption)}<small>${photo.drawn ? "Picture made for this page" : `${h(photo.author)} · <a href="${h(photo.licenseUrl)}">${h(photo.license)}</a> · <a href="${h(photo.source)}">source</a>`}</small></figcaption></figure>` : "";
    const ld = { "@context": "https://schema.org", "@type": "Article", headline: v.title, description: desc, url, image: ogImg, isPartOf: { "@type": "WebSite", name: "Romania, before Romania", url: siteUrl } };
    fs.writeFileSync(path.join(DIST, v.page), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(v.title)} (${h(v.date)}) · Romania, before Romania</title><meta name="description" content="${h(desc)}"><link rel="canonical" href="${h(url)}">
<meta property="og:type" content="article"><meta property="og:title" content="${h(v.title)} · ${h(v.date)}"><meta property="og:description" content="${h(desc)}">
<meta property="og:url" content="${h(url)}"><meta property="og:image" content="${h(ogImg)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="../${h(icons["flag-dacia"] || "")}"><style>${CSS}</style><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\u003c")}</script></head>
<body><header><a href="../">Romania, before Romania</a> · an interactive history map, 38,000 BC – AD 602</header><main>
<div class="meta">${h(eraName[v.era] || "")} · ${h(v.date)} · ${h(v.place)}</div>${icon ? `<img class="art" src="../${h(icon)}" alt="">` : ""}<h1>${h(v.title)}</h1>
<a class="open" href="${mapUrl}">Open the map at this event</a><p>${h(v.body)}</p>${paras}${pic}
${v.sources.length ? `<h2>Read more</h2><ul class="src">${v.sources.map(u => `<li><a href="${h(u)}">${h(host(u))}</a></li>`).join("")}</ul>` : ""}
<nav>${prev ? `<a href="${h(path.basename(prev.page))}">← ${h(prev.title)}</a>` : "<span></span>"}${next ? `<a href="${h(path.basename(next.page))}">${h(next.title)} →</a>` : ""}</nav>
<footer>Text CC BY-SA 4.0, written for <a href="../">Romania, before Romania</a> from the sources linked above; pictures as credited. The event's pixel picture was made with PixelLab.</footer></main></body></html>`);
    urls.push(url);
  });
  for (const m of merged) {
    const to = path.basename(data.events.find(v => v.id === m.to).page);
    fs.writeFileSync(path.join(dir, slugOf(m.title) + ".html"), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${h(m.into)}</title><meta name="robots" content="noindex"><link rel="canonical" href="${h(siteUrl + "e/" + to)}"><meta http-equiv="refresh" content="0;url=${h(to)}"></head><body><a href="${h(to)}">${h(m.into)}</a></body></html>`);
  }
  /* A page for every place with a description (dist/p/<slug>.html), linking into the map at #site-<slug>. */
  const pdir = path.join(DIST, "p"); fs.rmSync(pdir, { recursive: true, force: true }); fs.mkdirSync(pdir, { recursive: true });
  const yr = y => y < 0 ? `${(-y).toLocaleString("en")} BC` : `AD ${y}`, KINDS = { capital: "Capital of the empire", fort: "Roman fort", fortress: "Roman legionary fortress", city: "Roman city or town", citadel: "Dacian fortified site", dava: "Dacian or Getic settlement", greek: "Greek city", neolithic: "Stone or Copper Age settlement", ancient: "Early town", find: "Famous find or excavated site", coins: "Coin hoard or mint" };
  const pused = new Set();
  data.places.forEach((p, n) => {
    if (!p.info) return;
    const row = places[n]; let sl = slugOf(row.label || row.name) || "place-" + n; if (pused.has(sl)) sl = slugOf(row.name) + "-" + n; pused.add(sl);
    p.slug = sl; p.page = "p/" + sl + ".html";
    const url = siteUrl + p.page, photo = p.pics[0], desc = p.info.length > 200 ? p.info.slice(0, 197).replace(/\s+\S*$/, "") + "…" : p.info;
    const ogImg = photo ? siteUrl + photo.src : siteUrl + "preview.jpg", when = p.from === p.to ? yr(p.from) : `${yr(p.from)} – ${yr(p.to)}`;
    const links = [...new Set([...p.links, ...(p.pleiades ? [p.pleiades] : []), ...(p.us ? [p.us] : [])])];
    const pics = p.pics.map(f => `<figure><img src="../${h(f.src)}" alt="${h(f.caption)}" loading="lazy"><figcaption>${h(f.caption)}<small>${h(f.author)} · ${f.licenseUrl ? `<a href="${h(f.licenseUrl)}">${h(f.license)}</a>` : h(f.license)} · <a href="${h(f.source)}">source</a></small></figcaption></figure>`).join("");
    const ld = { "@context": "https://schema.org", "@type": "Place", name: row.label || row.name, description: desc, url, image: ogImg, geo: { "@type": "GeoCoordinates", latitude: row.lat, longitude: row.lon }, ...(p.pleiades ? { sameAs: p.pleiades } : {}), isPartOf: { "@type": "WebSite", name: "Romania, before Romania", url: siteUrl } };
    fs.writeFileSync(path.join(DIST, p.page), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(row.label || row.name)} · Romania, before Romania</title><meta name="description" content="${h(desc)}"><link rel="canonical" href="${h(url)}">
<meta property="og:type" content="article"><meta property="og:title" content="${h(row.label || row.name)} · ${h(KINDS[p.kind] || "")}"><meta property="og:description" content="${h(desc)}">
<meta property="og:url" content="${h(url)}"><meta property="og:image" content="${h(ogImg)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="../${h(icons["flag-dacia"] || "")}"><style>${CSS}</style><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "<")}</script></head>
<body><header><a href="../">Romania, before Romania</a> · an interactive history map, 38,000 BC – AD 602</header><main>
<div class="meta">${h(KINDS[p.kind] || "")} · on the map ${h(when)}</div><h1>${h(row.label || row.name)}</h1>
<a class="open" href="../#site-${h(sl)}">Open the map at this place</a>${p.info.split(/\n\s*\n/).map(t => `<p>${h(t)}</p>`).join("")}
${p.units ? `<h2>Units named here</h2><ul>${p.units.map(u => `<li>${h(u)}</li>`).join("")}</ul>` : ""}${pics}
<p><small>Position: ${h(row.source)} (${row.lat.toFixed(4)}, ${row.lon.toFixed(4)}).</small></p>
${links.length ? `<h2>Read more</h2><ul class="src">${links.map(u => `<li><a href="${h(u)}">${h(host(u))}</a></li>`).join("")}</ul>` : ""}
<footer>Text CC BY-SA 4.0, written for <a href="../">Romania, before Romania</a> from the sources linked above; pictures as credited.</footer></main></body></html>`);
    urls.push(url);
  });
  fs.writeFileSync(path.join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${h(u)}</loc></url>`).join("\n")}\n</urlset>\n`);
  fs.writeFileSync(path.join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`);
}
/* Long texts read only when a card's details, the reader or a panel opens (about 450 KB) are a file of their own,
   fetched by the page as it starts (textsSrc); the page fills in empty values until they arrive (textFields). */
const TEXT = { events: { details: "", sources: [] }, regions: { basis: "" }, peoples: { about: "", warrior: "", sources: [] },
  rulers: { links: [], ending: "", note: "" }, moves: { note: "", links: [] }, places: { links: [] } };
if (!SINGLE) {
  const texts = {};
  for (const [list, fields] of Object.entries(TEXT)) texts[list] = data[list].map(o => {
    const t = {}; for (const f of Object.keys(fields)) if (f in o) { t[f] = o[f]; delete o[f]; } return t;
  });
  const textJson = JSON.stringify(texts), file = path.join(DIST, "files", "texts.json");
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, textJson);
  data.textsSrc = "files/texts.json?v=" + createHash("sha1").update(textJson).digest("hex").slice(0, 8);
  data.textFields = TEXT;
}
/* The Roman roads (about 490 KB of lines) are needed only when roads are shown: beside the page they are a file of their
   own, fetched then (roadsSrc). A single-file build keeps them inside. */
if (!SINGLE) {
  const roadsJson = JSON.stringify(data.roads), file = path.join(DIST, "files", "geo", "roads.json");
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, roadsJson);
  data.roadsSrc = "files/geo/roads.json?v=" + createHash("sha1").update(roadsJson).digest("hex").slice(0, 8);
  delete data.roads;
}
const json = JSON.stringify(data).replace(/</g, "\\u003c");
const out = path.join(root, "dist", "index.html");
const script = f => fs.readFileSync(path.join(root, "src", f), "utf8");
const b64 = (...f) => fs.readFileSync(path.join(root, ...f)).toString("base64");

/* The fonts, built in (SIL Open Font License, data/fonts): variable Cinzel and Source Sans 3, Latin and the Latin
   extension that carries ș, ț and ă. */
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const LATIN_EXT = "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF";
const fonts = [["Cinzel", "400 900"], ["Source Sans 3", "200 900"]].flatMap(([family, weight]) => [["latin-ext", LATIN_EXT], ["latin", LATIN]].map(([set, range]) =>
  `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${b64("data", "fonts", `${family.toLowerCase().replace(/ /g, "-")}-${set}-wght-normal.woff2`)}) format("woff2");unicode-range:${range}}`)).join("\n");

/* The shaded areas as GeoJSON, for the download link in the footer (ODbL, like the AWMC lines they partly come from),
   with a copy beside the page for hosting. */
const r5 = v => Math.round(v * 1e5) / 1e5;
const ll = pts => pts.map(p => [r5(p[0]), r5(p[1])]);
const areas = JSON.stringify({ type: "FeatureCollection", name: "Romania, before Romania: shaded areas",
  license: "Open Database License 1.0, https://opendatacommons.org/licenses/odbl/1-0/",
  attribution: "Romania, before Romania. Partly derived from the Ancient World Mapping Center's border lines after the Barrington Atlas (ODbL) and from Natural Earth rivers and coastlines (public domain). Approximate reconstructions: see each area's basis.",
  features: regions.map(r => {
    const ring = ll(JSON.parse(r.ring_json));
    if (ring[0][0] !== ring.at(-1)[0] || ring[0][1] !== ring.at(-1)[1]) ring.push(ring[0]);
    return { type: "Feature", id: r.id, properties: { name: r.name, kind: r.kind, from: r.start_year, to: r.end_year, people: r.people_id, basis: r.basis,
      ...(r.assumed_json ? { assumed_edges: JSON.parse(r.assumed_json).map(ll) } : {}) }, geometry: { type: "Polygon", coordinates: [ring] } };
  }) });
fs.writeFileSync(path.join(root, "dist", "areas.geojson"), areas);
/* The offline cache for return visits (src/sw.js); a single-file copy has no use for it. */
if (!SINGLE) fs.copyFileSync(path.join(root, "src", "sw.js"), path.join(root, "dist", "sw.js"));

/* Link previews: the picture sits beside the page; set "homepage" in package.json to the published address to give
   it the absolute address that previews need. */
const home = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).homepage || "";
const site = home && home.replace(/\/?$/, "/");
fs.copyFileSync(path.join(root, "data", "preview.jpg"), path.join(root, "dist", "preview.jpg"));
const share = [site && `<link rel="canonical" href="${site}">`, site && `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Romania, before Romania", url: site, description: "An interactive history map of the lands of today's Romania, 38,000 BC to AD 602.", inLanguage: "en" })}</script>`, site && `<meta property="og:url" content="${site}">`, `<meta property="og:image" content="${site}preview.jpg">`,
  `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`,
  `<meta property="og:image:alt" content="The map in AD 107: the new Roman province of Dacia with its forts and legions, and the Dacians outside it">`].filter(Boolean).join("\n");

fs.writeFileSync(out, tpl.replace("/*FONTS*/", () => fonts).replace("/*ICON*/", () => asset(path.join("icons", "flag-dacia.png")))
  .replace("<!--SHARE-->", () => share).replace("/*OUTLINES*/", () => SINGLE ? "data:application/geo+json;base64," + Buffer.from(areas).toString("base64") : "areas.geojson")
  .replace("/*SOUND*/", () => script("sound.js")).replace("/*SHOW*/", () => script("show.js")).replace("/*DATAJSON*/", () => json));
dump(db);
const sizeOf = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? sizeOf(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0) : 0;
console.log(`built ${path.relative(root, out)} (${(fs.statSync(out).size / 1024).toFixed(0)} KB${SINGLE ? ", one self-contained file" : `, plus ${(sizeOf(path.join(DIST, "files")) / 1048576).toFixed(1)} MB of pictures, sounds and terrain in dist/files`}, ${events.length} events); backup data/history.sql refreshed`);
