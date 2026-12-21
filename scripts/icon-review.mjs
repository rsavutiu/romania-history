// Builds the icon review page: every picture of the map (event icons by era, map symbols, peoples, warriors) in one place,
// to be looked through on a phone and marked for redrawing. Run from the project folder:  npm run icon-review
// Writes build/icon-review/ (not committed): tools/icon-review/index.html and one .json of pictures for each group.
// How it is published and how the marks are read back: tools/icon-review/README.md
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const D = "data", OUT = path.join("build", "icon-review");
const db = new DatabaseSync(path.join(D, "history.db"), { readOnly: true });
const b64 = f => fs.readFileSync(f).toString("base64");
/* Width and height stand at fixed places in a PNG's header. */
const size = f => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const names = (dir, end = ".png") => fs.readdirSync(path.join(D, dir)).filter(f => f.endsWith(end)).map(f => f.slice(0, -end.length)).sort();
const nice = s => { const t = s.replace("bt-", "battle: ").replace("flag-", "flag: ").replaceAll("-", " "); return t[0].toUpperCase() + t.slice(1); };
/* The id, "<folder>--<file name>", is what a mark is saved under: keep it stable. */
function item(dir, name, title, sub = "", uses = [], { file = name, frame = false } = {}) {
  const f = path.join(D, dir, file + ".png"), [w, h] = size(f), o = { id: dir + "--" + name, title, sub, uses, w, h, img: b64(f) };
  if (frame) { const fw = h === 96 ? 128 : h; o.fw = fw; o.n = Math.floor(w / fw); }
  const anim = path.join(D, dir, name + "-anim.png");
  if (dir === "icons" && fs.existsSync(anim)) { const [W, H] = size(anim); o.anim = b64(anim); o.an = Math.floor(W / H); }
  return o;
}

const groups = {}, uses = new Map();
for (const e of db.prepare("SELECT e.art, e.title, e.date_label, e.era_id FROM events e JOIN eras r ON r.id = e.era_id WHERE e.art <> '' ORDER BY r.sort, e.start_year, e.sort").all())
  uses.set(e.art, [...(uses.get(e.art) || []), e]);
for (const [art, [first, ...rest]] of uses) (groups[first.era_id] ||= []).push(item("icons", art, first.title, first.date_label, rest.map(e => `${e.title} (${e.date_label})`)));

const battles = db.prepare("SELECT name, art FROM battles WHERE art <> ''").all();
groups.symbols = [
  ...names("icons").filter(n => !n.endsWith("-anim") && !uses.has(n)).map(n => item("icons", n, nice(n), "Map symbol", battles.filter(b => b.art === n).map(b => b.name))),
  ...names("legions").map(n => item("legions", n, nice(n) + " banner", "Legion standard")),
];
const peoples = new Map(db.prepare("SELECT id, name, dates FROM peoples").all().map(p => [p.id, p]));
groups.peoples = names("figures").map(n => item("figures", n, peoples.get(n)?.name || nice(n), peoples.get(n)?.dates || ""));
groups.warriors = [
  ...names("dacians").map(n => item("dacians", n, nice(n), "Who is who")),
  ...names("march", "-east.png").map(n => item("march", n, nice(n), "Walks on the map", [], { file: n + "-east", frame: true })),
];

fs.mkdirSync(OUT, { recursive: true });
fs.copyFileSync(path.join("tools", "icon-review", "index.html"), path.join(OUT, "index.html"));
let n = 0;
for (const [k, l] of Object.entries(groups)) { fs.writeFileSync(path.join(OUT, k + ".json"), "[\n" + l.map(x => JSON.stringify(x)).join(",\n") + "\n]"); n += l.length; }
console.log(`built ${OUT}: ${n} pictures in ${Object.keys(groups).length} groups`);
