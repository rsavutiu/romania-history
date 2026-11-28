// Reads data/history.db + data/geo, projects everything to SVG coordinates,
// writes dist/index.html, and refreshes the data/history.sql backup.
import fs from "node:fs";
import path from "node:path";
import { geoConicConformal, geoPath } from "d3-geo";
import { open, dump, root } from "./db.mjs";

const W = 1000, H = 700;
const read = f => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const countries = read("data/geo/countries.geojson").features;
const rivers = read("data/geo/rivers.geojson").features;

const proj = geoConicConformal().parallels([43, 48]).rotate([-25, 0]);
proj.fitExtent([[0, 0], [W, H]], { type: "Feature", geometry: { type: "MultiPoint",
  coordinates: [[18.6, 42.1], [31.6, 42.1], [18.6, 49.3], [31.6, 49.3], [25, 49.5]] } });
const gp = geoPath(proj).digits(1);
const xy = (lon, lat) => proj([lon, lat]).map(v => Math.round(v * 10) / 10);

const db = open();
const eras = db.prepare("SELECT * FROM eras ORDER BY sort").all();
const events = db.prepare("SELECT * FROM events ORDER BY start_year, sort, id").all();
const regions = db.prepare("SELECT * FROM regions").all();
const towns = db.prepare("SELECT * FROM towns").all();
const images = db.prepare("SELECT * FROM images ORDER BY event_id, sort").all();
const inline = f => `data:image/${f.endsWith(".png") ? "png" : "jpeg"};base64,` + fs.readFileSync(path.join(root, "data", "img", f)).toString("base64");
const picsFor = id => images.filter(i => i.event_id === id).map(i => ({ src: inline(i.file), caption: i.caption, match: i.match,
  author: i.author, license: i.license, licenseUrl: i.license_url, source: i.source_url }));
for (const v of events) if (!images.some(i => i.event_id === v.id)) console.warn(`warning: no image for event ${v.id} "${v.title}"`);

const ro = countries.find(f => f.id === "642");
const data = {
  W, H,
  land: countries.filter(f => f.id !== "642").map(gp).join(""),
  ro: gp(ro),
  rivers: rivers.filter(f => !/Danube|Bratul/.test(f.properties.name || "")).map(gp).join(""),
  big: rivers.filter(f => /Danube|Bratul/.test(f.properties.name || "")).map(gp).join(""),
  labels: { sea: xy(30.2, 43.25), ro: xy(26.9, 46.3) },
  roArea: 238397,
  eras: eras.map(e => ({ id: e.id, label: e.label, span: e.span, intro: e.intro, start: e.start_year })),
  regions: regions.map(r => {
    const pts = JSON.parse(r.ring_json).map(p => xy(p[0], p[1]));
    return { id: r.id, name: r.name, short: r.short, kind: r.kind, from: r.start_year, to: r.end_year,
      d: "M" + pts.map(p => p.join(",")).join("L") + "Z",
      box: [0, 1].map(k => Math.min(...pts.map(p => p[k]))).concat([0, 1].map(k => Math.max(...pts.map(p => p[k])))), c: xy(r.label_lon, r.label_lat) };
  }),
  events: events.map(v => ({ id: v.id, era: v.era_id, y: v.start_year, y2: v.end_year, date: v.date_label,
    title: v.title, place: v.place, body: v.body, region: v.region_id, view: v.view_region, off: !!v.off_map, pics: picsFor(v.id), xy: xy(v.lon, v.lat) })),
  towns: towns.map(t => ({ n: t.name, xy: xy(t.lon, t.lat) })),
};

const tpl = fs.readFileSync(path.join(root, "src", "template.html"), "utf8");
const json = JSON.stringify(data).replace(/</g, "\\u003c");
fs.mkdirSync(path.join(root, "dist"), { recursive: true });
const out = path.join(root, "dist", "index.html");
fs.writeFileSync(out, tpl.replace("/*DATA*/", () => "const DATA=" + json + ";"));
dump(db);
console.log(`built ${path.relative(root, out)} (${(fs.statSync(out).size / 1024).toFixed(0)} KB, ${events.length} events); backup data/history.sql refreshed`);
