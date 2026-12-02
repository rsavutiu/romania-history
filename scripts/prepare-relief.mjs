// Makes the shaded relief in the map's own projection from "Terrain Tiles" elevation PNGs
// (https://registry.opendata.aws/terrain-tiles/, Terrarium encoding). Two levels:
//   data/geo/relief.jpg          the whole area, from zoom 7, for the zoomed-out map
//   data/geo/sea.jpg             depths of the seas, from the same zoom-7 tiles, drawn under the land
//   data/geo/relief/<col>-<row>.jpg   sharp pieces of the main area, from zoom 10, shown when zoomed in
//   node scripts/prepare-relief.mjs <folder for the raw tiles> [--count] [--coarse]   (--coarse: only relief.jpg and sea.jpg)
// Downloads the missing raw tiles (they are not committed) and needs ffmpeg. --count only says how many are needed.
import fs from "node:fs";
import path from "node:path";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import { geoConicConformal } from "d3-geo";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const dir = process.argv[2];
if (!dir) throw new Error("give a folder for the raw tiles");
fs.mkdirSync(dir, { recursive: true });
const run = promisify(execFile), TILE = 256;

/* The same projection as scripts/build.mjs. */
const proj = geoConicConformal().parallels([43, 48]).rotate([-25, 0]);
proj.fitExtent([[0, 0], [1000, 700]], { type: "Feature", geometry: { type: "MultiPoint", coordinates: [[18.6, 42.1], [31.6, 42.1], [18.6, 49.3], [31.6, 49.3], [25, 49.5]] } });
const mercX = (lon, n) => (lon + 180) / 360 * n, mercY = (lat, n) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n;
/* Metres on the ground covered by one map unit. */
const METRES = 4 * 111320 * Math.cos(46 * Math.PI / 180) / Math.hypot(...proj([27, 46]).map((v, k) => v - proj([23, 46])[k]));

const BASE = { x: -150, y: -100, w: 1300, h: 900, s: 1.6, z: 7 };
/* Sharp pieces: SIZE map units square at S pixels per unit. */
const SIZE = 125, S = 8, COLS = 8, ROWS = 6, DETAIL_Z = 10;

/* Which raw tiles does a rectangle of the map need at a zoom level? */
function needed(x0, y0, x1, y1, z) {
  const n = 2 ** z, set = new Set(), step = 2;
  for (let y = y0 - step; y <= y1 + step; y += step) for (let x = x0 - step; x <= x1 + step; x += step) {
    const [lon, lat] = proj.invert([x, y]), px = mercX(lon, n), py = mercY(lat, n);
    for (const dx of [-.02, .02]) for (const dy of [-.02, .02]) set.add(`${Math.floor(px + dx)}-${Math.floor(py + dy)}`);
  }
  return set;
}
const baseTiles = needed(BASE.x, BASE.y, BASE.x + BASE.w, BASE.y + BASE.h, BASE.z);
const detailTiles = needed(0, 0, COLS * SIZE, 700, DETAIL_Z);
console.log(`raw tiles needed: ${baseTiles.size} at zoom ${BASE.z}, ${detailTiles.size} at zoom ${DETAIL_Z}`);
if (process.argv.includes("--count")) process.exit(0);

async function download(z, keys) {
  const queue = [...keys].filter(k => !fs.existsSync(path.join(dir, `${z}-${k}.png`)));
  let done = 0;
  const worker = async () => {
    for (let k; (k = queue.pop()); ) {
      const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${k.replace("-", "/")}.png`;
      let r;
      for (let a = 0; a < 4; a++) {
        r = await fetch(url, { headers: { "User-Agent": "history-map-research/1.0" } }).catch(() => null);
        if (r?.ok) break;
        await new Promise(s => setTimeout(s, 2000 * (a + 1)));
      }
      if (!r?.ok) throw new Error(`${url}: ${r?.status}`);
      fs.writeFileSync(path.join(dir, `${z}-${k}.png.part`), Buffer.from(await r.arrayBuffer()));
      fs.renameSync(path.join(dir, `${z}-${k}.png.part`), path.join(dir, `${z}-${k}.png`));
      if (++done % 200 === 0) console.log(`  downloaded ${done}`);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}

/* Heights of a set of tiles, with bilinear sampling in tile-pixel coordinates. */
async function load(z, keys) {
  const tiles = new Map(), queue = [...keys];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let k; (k = queue.pop()); ) {
      const { stdout } = await run("ffmpeg", ["-v", "error", "-i", path.join(dir, `${z}-${k}.png`), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 24, encoding: "buffer" });
      if (stdout.length !== TILE * TILE * 3) throw new Error("unexpected tile " + k);
      const h = new Float32Array(TILE * TILE);
      for (let i = 0; i < h.length; i++) h[i] = stdout[i * 3] * 256 + stdout[i * 3 + 1] + stdout[i * 3 + 2] / 256 - 32768;
      tiles.set(k, h);
    }
  }));
  const at = (i, j) => { const t = tiles.get(`${Math.floor(i / TILE)}-${Math.floor(j / TILE)}`); return t ? t[(j % TILE) * TILE + (i % TILE)] : NaN; };
  const n = 2 ** z;
  return (mx, my) => {
    const [lon, lat] = proj.invert([mx, my]), x = mercX(lon, n) * TILE - .5, y = mercY(lat, n) * TILE - .5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
    return at(i, j) * (1 - a) * (1 - b) + at(i + 1, j) * a * (1 - b) + at(i, j + 1) * (1 - a) * b + at(i + 1, j + 1) * a * b;
  };
}

/* Natural height colours, a little muted so that markers and outlines stay readable: green plains, yellowing hills,
   brown mountains, grey rock above the tree line. LAND is the colour of land beyond the pictures, the same as the lowest step. */
const RAMP = [[0, [163, 190, 128]], [90, [172, 197, 134]], [200, [196, 205, 146]], [380, [214, 203, 148]], [650, [206, 182, 128]], [1000, [184, 154, 106]], [1500, [158, 132, 98]], [1900, [150, 136, 118]], [2300, [186, 180, 172]], [2600, [214, 210, 204]]];
export const LAND = RAMP[0][1];
/* Depths: the shallow shelf light, the deep basin dark. */
const DEEP = [[0, [92, 160, 168]], [30, [70, 140, 154]], [120, [48, 112, 134]], [400, [33, 88, 114]], [1200, [24, 68, 96]], [2200, [18, 54, 82]]];
const ramp = (R, h) => { for (let r = 1; r < R.length; r++) if (h <= R[r][0]) { const [h0, a] = R[r - 1], [h1, b] = R[r], t = (h - h0) / (h1 - h0); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } return R.at(-1)[1]; };
const tint = h => ramp(RAMP, Math.max(0, h));
/* Light from the north-west, helped by two side lights so that ridges running with the main light still show. */
const LIGHTS = [[315, .6], [270, .2], [360, .2]].map(([az, w]) => { const a = az * Math.PI / 180, alt = 45 * Math.PI / 180; return [Math.sin(a) * Math.cos(alt), -Math.cos(a) * Math.cos(alt), Math.sin(alt), w]; });
const FLAT = Math.sin(45 * Math.PI / 180);

/* Renders a rectangle of the map as RGB pixels, `s` pixels per map unit. `exag` multiplies the true slopes. */
function render(sample, x0, y0, ow, oh, s, exag, fade, sea) {
  const W = ow + 2, H = oh + 2, height = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const h = sample(x0 + (i - .5) / s, y0 + (j - .5) / s); height[j * W + i] = sea ? Math.min(0, h) : Math.max(0, h); }
  const out = Buffer.alloc(ow * oh * 3), step = METRES / s, base = sea ? DEEP[0][1] : LAND;
  for (let i = 0; i < ow * oh; i++) out.set(base, i * 3);
  for (let j = 0; j < oh; j++) for (let i = 0; i < ow; i++) {
    const k = (j + 1) * W + i + 1, h = height[k];
    if (Number.isNaN(h)) continue;
    const v = o => Number.isNaN(height[k + o]) ? h : height[k + o];
    /* Horn's 3 x 3 slope, which is smoother than differences of two neighbours. */
    const gx = (v(-W + 1) + 2 * v(1) + v(W + 1) - v(-W - 1) - 2 * v(-1) - v(W - 1)) / (8 * step) * exag;
    const gy = (v(W - 1) + 2 * v(W) + v(W + 1) - v(-W - 1) - 2 * v(-W) - v(-W + 1)) / (8 * step) * exag;
    const len = Math.hypot(gx, gy, 1);
    let lit = 0;
    for (const [lx, ly, lz, w] of LIGHTS) lit += w * Math.max(0, (-gx * lx - gy * ly + lz) / len);
    const shade = sea ? Math.min(1.1, Math.max(.8, 1 + (lit - FLAT) * .5)) : Math.min(1.12, Math.max(.5, 1 + (lit - FLAT) * .8));
    const t = sea ? ramp(DEEP, -h) : tint(h), f = fade ? fade(x0 + i / s, y0 + j / s) : 1;
    for (let c = 0; c < 3; c++) out[(j * ow + i) * 3 + c] = Math.min(255, Math.round(base[c] + (t[c] * shade - base[c]) * f));
  }
  return out;
}
const jpeg = (rgb, w, h, file, q) => execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${w}x${h}`, "-i", "-", "-q:v", String(q), file], { input: rgb });

await download(BASE.z, baseTiles);
await download(DETAIL_Z, detailTiles);
const raw = fs.readdirSync(dir).filter(f => f.endsWith(".png"));
console.log(`raw tiles on disk: ${raw.length}, ${(raw.reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0) / 1048576).toFixed(0)} MB`);

const coarse = await load(BASE.z, baseTiles);
const ow = Math.round(BASE.w * BASE.s), oh = Math.round(BASE.h * BASE.s);
/* The coarse picture fades out towards its own edge. */
const edge = (x, y) => Math.max(0, Math.min(1, Math.min(x - BASE.x, y - BASE.y, BASE.x + BASE.w - x, BASE.y + BASE.h - y) / 90));
jpeg(render(coarse, BASE.x, BASE.y, ow, oh, BASE.s, 3.2, edge), ow, oh, path.join(root, "data", "geo", "relief.jpg"), 4);
/* Heights on a plain longitude/latitude grid (metres, Int16; -32768 = no data), for scripts/territories.mjs, which
   traces mountain borders along the crests. */
const G = { lon0: 18, lat0: 42, step: .02, cols: 701, rows: 401 };
const hb = Buffer.alloc(G.cols * G.rows * 2);
for (let r = 0; r < G.rows; r++) for (let c = 0; c < G.cols; c++) {
  const h = coarse(...proj([G.lon0 + c * G.step, G.lat0 + r * G.step]));
  hb.writeInt16LE(Number.isNaN(h) ? -32768 : Math.max(-32000, Math.min(32000, Math.round(h))), (r * G.cols + c) * 2);
}
fs.writeFileSync(path.join(root, "data", "geo", "heights.bin"), hb);
fs.writeFileSync(path.join(root, "data", "geo", "heights.json"), JSON.stringify(G));
/* The sea floor, at a lower resolution: it is seen through water and needs no sharpness. */
const sw = Math.round(BASE.w), sh = Math.round(BASE.h);
jpeg(render(coarse, BASE.x, BASE.y, sw, sh, 1, 6, edge, true), sw, sh, path.join(root, "data", "geo", "sea.jpg"), 5);
if (process.argv.includes("--coarse")) process.exit(0);

const fine = await load(DETAIL_Z, detailTiles);
const out = path.join(root, "data", "geo", "relief");
fs.mkdirSync(out, { recursive: true });
/* Each piece is a pixel or two larger than its square, so no hairline shows between neighbours. */
const PAD = 2 / S, PX = SIZE * S + 4;
let bytes = 0;
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const file = path.join(out, `${c}-${r}.jpg`);
  jpeg(render(fine, c * SIZE - PAD, r * SIZE - PAD, PX, PX, S, 1.9), PX, PX, file, 5);
  bytes += fs.statSync(file).size;
}
fs.writeFileSync(path.join(root, "data", "geo", "relief.json"), JSON.stringify({ x: BASE.x, y: BASE.y, w: BASE.w, h: BASE.h, land: LAND, sea: DEEP[0][1], detail: { size: SIZE, pad: PAD, cols: COLS, rows: ROWS } }));
console.log(`wrote relief.jpg and ${COLS * ROWS} sharp pieces, ${(bytes / 1048576).toFixed(1)} MB`);
