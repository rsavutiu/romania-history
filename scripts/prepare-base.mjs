// The base map (sea, sea floor, land, terrain, coast glow, lakes and rivers) drawn once into picture tiles at a few
// zoom levels, so that a phone moves and scales pictures instead of redrawing the coastline and every river.
// Measured on a moto g54: a full redraw of the vector map cost its graphics chip 500-900 ms, nearly all of it rebuilding
// the outlines of long stroked paths for every tile.
//
// Run after `npm run build` (it reads the projected lines from dist/index.html) whenever the geography, the terrain or
// the look of these layers changes, then build again. Needs Chrome or Edge. Writes data/geo/base/*.jpg and
// data/geo/base.json. Keep the colours and widths here in step with the style sheet (.sea, .seabed, .surf, .nbr/.ro,
// .relief, .lake, .riv, .danube).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "dist", "index.html"), "utf8");
const DATA = JSON.parse(html.match(/<script type="application\/json"[^>]*>([\s\S]*?)<\/script>/)[1]);
const R = DATA.relief, geo = path.join(root, "data", "geo"), out = path.join(geo, "base");
const fileUrl = f => pathToFileURL(path.join(geo, f)).href;

/* Levels: c is the zoom the level is drawn for, as 1 / --k (screen pixels per map unit before the page's baseK cap), so
   that line widths match the page's at that zoom; s is the picture's pixels per map unit; size the tile's side in map
   units. The page shows the level whose c is nearest the current zoom, with the coarser ones beneath it. */
const BLEED = 2;
const LEVELS = [
  { c: .3, s: .75, size: 512, x0: -2048, y0: -1280, cols: 10, rows: 6 },
  { c: .6, s: 2, size: 256, x0: R.x, y0: R.y, cols: Math.ceil(R.w / 256), rows: Math.ceil(R.h / 256) },
  { c: 1.2, s: 4, size: 256, x0: R.x, y0: R.y, cols: Math.ceil(R.w / 256), rows: Math.ceil(R.h / 256) },
  { c: 2.4, s: 8, size: 128, x0: 0, y0: 0, cols: 8, rows: 6 }
];

const pieces = [];
for (let r = 0; r < R.detail.rows; r++) for (let c = 0; c < R.detail.cols; c++) {
  const d = R.detail.size, p = R.detail.pad;
  pieces.push(`<image href="${fileUrl(`relief/${c}-${r}.jpg`)}" x="${c * d - p}" y="${r * d - p}" width="${d + 2 * p}" height="${d + 2 * p}" preserveAspectRatio="none"/>`);
}
const page = `<!DOCTYPE html><html><head><style>html,body{margin:0;background:#000}svg{display:block}</style></head><body>
<svg id="m" xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 100 100">
<rect x="-5000" y="-5000" width="11000" height="11000" fill="rgb(${R.sea})"/>
<image href="${fileUrl("sea.jpg")}" x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}" preserveAspectRatio="none"/>
<path id="surf" d="${DATA.land}${DATA.ro}" fill="none" stroke="#d6efe9" stroke-opacity=".32" stroke-linejoin="round"/>
<g fill="rgb(${R.land})"><path d="${DATA.land}"/><path d="${DATA.ro}"/></g>
<clipPath id="landclip"><path d="${DATA.land}"/><path d="${DATA.ro}"/></clipPath>
<g clip-path="url(#landclip)"><image href="${fileUrl("relief.jpg")}" x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}" preserveAspectRatio="none"/>${pieces.join("")}</g>
<path id="lake" d="${DATA.lakes}" fill="#4f93b0" stroke="#2f7fa6"/>
<path id="riv" d="${DATA.rivers}" fill="none" stroke="#3f86a8" stroke-opacity=".85" stroke-linecap="round" stroke-linejoin="round"/>
<path id="riv2" d="${DATA.rivers2}" fill="none" stroke="#3f86a8" stroke-linecap="round" stroke-linejoin="round"/>
<path id="dcase" d="${DATA.big}" fill="none" stroke="#e9f4ef" stroke-opacity=".55" stroke-linecap="round" stroke-linejoin="round"/>
<path id="dan" d="${DATA.big}" fill="none" stroke="#2f7fa6" stroke-linecap="round" stroke-linejoin="round"/>
</svg></body></html>`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "base-"));
fs.writeFileSync(path.join(tmp, "page.html"), page);

const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(f => fs.existsSync(f));
if (!chrome) throw new Error("Chrome or Edge not found");
const port = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(tmp, "profile")}`, "--allow-file-access-from-files",
  "--hide-scrollbars", "--force-device-scale-factor=1", "--disable-gpu", pathToFileURL(path.join(tmp, "page.html")).href], { stdio: "ignore" });
const wait = ms => new Promise(r => setTimeout(r, ms));
let tab;
for (let i = 0; i < 60 && !tab; i++) { await wait(250); try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === "page"); } catch {} }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); pending.delete(m.id); };
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, m => m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async e => (await send("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true })).result.value;
await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 1200, deviceScaleFactor: 1, mobile: false });
/* Every picture loaded before the first tile. */
await evalJs(`(async () => { for (let i = 0; i < 200; i++) { if (document.readyState === "complete") break; await new Promise(r => setTimeout(r, 50)); } return document.readyState; })()`);
await wait(1500);

fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const meta = { bleed: BLEED, levels: [] };
for (const [li, L] of LEVELS.entries()) {
  /* Widths in map units: the page's width in screen pixels at this level's zoom. */
  const w = px => (px / L.c).toFixed(4);
  await evalJs(`(() => { const set = (id, v) => document.getElementById(id).setAttribute("stroke-width", v);
    set("surf", ${w(4.5)}); set("lake", ${w(.5)}); set("riv", ${w(.8)}); set("riv2", ${w(1.5)}); set("dcase", ${w(4.4)}); set("dan", ${w(2.6)}); return 1; })()`);
  const tiles = [];
  for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
    const b = BLEED / L.s, x = L.x0 + c * L.size - b, y = L.y0 + r * L.size - b, u = L.size + 2 * b, px = Math.round(L.size * L.s) + 2 * BLEED;
    await evalJs(`(() => { const m = document.getElementById("m"); m.setAttribute("width", ${px}); m.setAttribute("height", ${px}); m.setAttribute("viewBox", "${x} ${y} ${u} ${u}"); return 1; })()`);
    await evalJs(`new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(1))))`);
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80, clip: { x: 0, y: 0, width: px, height: px, scale: 1 }, captureBeyondViewport: true });
    const name = `${li}-${c}-${r}.jpg`;
    fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, "base64"));
    tiles.push(c + "-" + r);
  }
  meta.levels.push({ ...L, tiles });
  console.log(`level ${li}: ${tiles.length} tiles of ${Math.round(L.size * L.s) + 2 * BLEED} px`);
}
fs.writeFileSync(path.join(geo, "base.json"), JSON.stringify(meta, null, 1) + "\n");
ws.close(); proc.kill();
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
