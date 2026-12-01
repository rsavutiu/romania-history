// Makes the shaded relief in the map's own projection from "Terrain Tiles" elevation PNGs
// (https://registry.opendata.aws/terrain-tiles/, Terrarium encoding). Two levels:
//   data/geo/relief.jpg          the whole area, from zoom 7, for the zoomed-out map
//   data/geo/relief/<col>-<row>.jpg   sharp pieces of the main area, from zoom 10, shown when zoomed in
//   node scripts/prepare-relief.mjs <folder for the raw tiles> [--count]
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
      for (let i = 0; i < h.length; i++) h[i] = Math.max(0, stdout[i * 3] * 256 + stdout[i * 3 + 1] + stdout[i * 3 + 2] / 256 - 32768);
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

/* Height tints, chosen to be multiplied over the land colours: white leaves them as they are. */
const RAMP = [[0, [233, 241, 219]], [120, [245, 247, 226]], [300, [250, 243, 214]], [600, [238, 222, 183]], [1100, [217, 193, 153]], [1700, [196, 170, 139]], [2600, [214, 206, 199]]];
const tint = h => { for (let r = 1; r < RAMP.length; r++) if (h <= RAMP[r][0]) { const [h0, a] = RAMP[r - 1], [h1, b] = RAMP[r], t = (h - h0) / (h1 - h0); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } return RAMP.at(-1)[1]; };
/* Light from the north-west, helped by two side lights so that ridges running with the main light still show. */
const LIGHTS = [[315, .6], [270, .2], [360, .2]].map(([az, w]) => { const a = az * Math.PI / 180, alt = 45 * Math.PI / 180; return [Math.sin(a) * Math.cos(alt), -Math.cos(a) * Math.cos(alt), Math.sin(alt), w]; });
const FLAT = Math.sin(45 * Math.PI / 180);

/* Renders a rectangle of the map as RGB pixels, `s` pixels per map unit. `exag` multiplies the true slopes. */
function render(sample, x0, y0, ow, oh, s, exag, fade) {
  const W = ow + 2, H = oh + 2, height = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) height[j * W + i] = sample(x0 + (i - .5) / s, y0 + (j - .5) / s);
  const out = Buffer.alloc(ow * oh * 3, 255), step = METRES / s;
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
    const shade = Math.min(1.07, Math.max(.55, 1 + (lit - FLAT) * .72));
    const t = tint(h), f = fade ? fade(x0 + i / s, y0 + j / s) : 1;
    for (let c = 0; c < 3; c++) out[(j * ow + i) * 3 + c] = Math.min(255, Math.round(255 + (t[c] * shade - 255) * f));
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
fs.writeFileSync(path.join(root, "data", "geo", "relief.json"), JSON.stringify({ x: BASE.x, y: BASE.y, w: BASE.w, h: BASE.h, detail: { size: SIZE, pad: PAD, cols: COLS, rows: ROWS } }));
console.log(`wrote relief.jpg and ${COLS * ROWS} sharp pieces, ${(bytes / 1048576).toFixed(1)} MB`);
