// One-off: cuts the large public map downloads down to what the page needs, in data/geo/.
// Usage: node scripts/prepare-geo.mjs <folder with the raw files>
// Raw files (not committed): Natural Earth 10m ne_10m_admin_0_countries, ne_10m_rivers_lake_centerlines,
// ne_10m_rivers_europe, ne_10m_lakes (public domain); itinere_roads.geojson from Zenodo record 17122148
// (Itiner-e, de Soto et al. 2025, CC BY 4.0).
import fs from "node:fs";
import path from "node:path";
import { root } from "./db.mjs";

const src = process.argv[2];
if (!src) { console.error("usage: node scripts/prepare-geo.mjs <raw folder>"); process.exit(1); }
const load = f => JSON.parse(fs.readFileSync(path.join(src, f + ".geojson"), "utf8"));
const save = (f, features) => {
  const file = path.join(root, "data", "geo", f + ".geojson");
  fs.writeFileSync(file, JSON.stringify({ type: "FeatureCollection", features }));
  console.log(f, features.length, "features,", Math.round(fs.statSync(file).size / 1024), "KB");
};

const LAND = [2, 33, 44, 55];      // wide enough for Rome as well as the home map
const HOME = [14, 39.5, 35, 51.5]; // rivers, lakes
const ROADS = [6, 36.5, 33, 50];

const round = p => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];

// Douglas-Peucker in degrees.
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(), [ax, ay] = pts[a], dx = pts[b][0] - ax, dy = pts[b][1] - ay, len = dx * dx + dy * dy;
    let best = -1, far = tol * tol;
    for (let i = a + 1; i < b; i++) {
      const t = len ? Math.max(0, Math.min(1, ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / len)) : 0;
      const d = (pts[i][0] - ax - t * dx) ** 2 + (pts[i][1] - ay - t * dy) ** 2;
      if (d > far) { far = d; best = i; }
    }
    if (best > 0) { keep[best] = 1; stack.push([a, best], [best, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// Sutherland-Hodgman clip of a closed ring to a lon/lat rectangle.
function clipRing(ring, [x0, y0, x1, y1]) {
  let out = ring.slice(0, -1);
  for (const [axis, limit, sign] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) {
    const inside = p => sign * (p[axis] - limit) >= 0, input = out; out = [];
    input.forEach((p, i) => {
      const q = input[(i + input.length - 1) % input.length];
      if (inside(p) !== inside(q)) { const t = (limit - q[axis]) / (p[axis] - q[axis]); out.push([q[0] + t * (p[0] - q[0]), q[1] + t * (p[1] - q[1])]); }
      if (inside(p)) out.push(p);
    });
    if (!out.length) return null;
  }
  return out.concat([out[0]]);
}
// d3-geo reads polygons on the sphere: outer rings must run clockwise, holes the other way.
const area = r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const wind = (r, clockwise) => (area(r) < 0) === clockwise ? r : r.slice().reverse();
const polys = g => g.type === "Polygon" ? [g.coordinates] : g.coordinates;

function areas(features, box, tol, props, id) {
  return features.flatMap(f => {
    const parts = polys(f.geometry).map(rings => rings.map((r, i) => {
      const c = clipRing(r, box); if (!c) return null;
      const s = simplify(c, tol).map(round);
      return s.length >= 4 ? wind(s, i === 0) : null;
    })).filter(p => p[0]).map(p => p.filter(Boolean));
    return parts.length ? [{ type: "Feature", id: id?.(f), properties: props(f), geometry: { type: "MultiPolygon", coordinates: parts } }] : [];
  });
}

const lines = g => g.type === "LineString" ? [g.coordinates] : g.coordinates;
const touches = (parts, [x0, y0, x1, y1]) => parts.some(l => l.some(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1));

save("countries", areas(load("ne_10m_admin_0_countries").features, LAND, 0.012, f => ({ name: f.properties.NAME }), f => f.properties.ISO_N3));

// The main file has the big rivers; the Europe supplement adds tributaries.
const rivers = ["ne_10m_rivers_lake_centerlines", "ne_10m_rivers_europe"].flatMap(n => load(n).features)
  .filter(f => f.geometry && touches(lines(f.geometry), HOME))
  .map(f => ({ type: "Feature", properties: { name: f.properties.name || null },
    geometry: { type: "MultiLineString", coordinates: lines(f.geometry).map(l => simplify(l, 0.006).map(round)) } }));
save("rivers", rivers);

// Reservoirs are modern dams, so they are left out of an ancient map.
save("lakes", areas(load("ne_10m_lakes").features.filter(f => f.properties.featurecla !== "Reservoir" &&
  touches(polys(f.geometry).flat(), HOME)), HOME, 0.006, f => ({ name: f.properties.name || null })));

// Itiner-e ships in World Mercator metres (EPSG:3395); convert back to lon/lat on the WGS84 ellipsoid.
const A = 6378137, E = 0.0818191908426215;
function unproject([x, y]) {
  const t = Math.exp(-y / A);
  let lat = Math.PI / 2 - 2 * Math.atan(t);
  for (let i = 0; i < 6; i++) lat = Math.PI / 2 - 2 * Math.atan(t * ((1 - E * Math.sin(lat)) / (1 + E * Math.sin(lat))) ** (E / 2));
  return [x / A * 180 / Math.PI, lat * 180 / Math.PI];
}
const raw = load("itinere_roads");
if (!/3395/.test(JSON.stringify(raw.crs))) throw new Error("unexpected coordinate system: " + JSON.stringify(raw.crs));
const roads = raw.features.filter(f => f.geometry).flatMap(f => {
  const parts = lines(f.geometry).map(l => l.map(unproject));
  if (!touches(parts, ROADS) || /sea|river|lake/i.test(f.properties.Type || "")) return [];
  return [{ type: "Feature", properties: { name: f.properties.Name, type: f.properties.Type, certainty: f.properties.Segment_s },
    geometry: { type: "MultiLineString", coordinates: parts.map(l => simplify(l, 0.004).map(round)) } }];
});
save("roman_roads", roads);
const tally = {};
for (const f of roads) { const k = `${f.properties.type} / ${f.properties.certainty}`; tally[k] = (tally[k] || 0) + 1; }
console.log(tally);
