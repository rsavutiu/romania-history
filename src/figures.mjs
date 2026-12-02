// Original drawings, one per entry in the `peoples` table, in a 100 x 150 box. They are illustrations, not portraits:
// each entry's figure_caption says which parts follow evidence and which (colours above all) are invented.
// build.mjs puts them in the page as <symbol id="fig-<people id>">.

const INK = "#24140a", SKIN = "#d9a878", IRON = "#aab4ba", IRON_D = "#6f7c85", BRONZE = "#c08a3e", GOLD = "#e0b13c", WOOD = "#8a5a2b", LEATHER = "#6b4423";
const s = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" ${extra}/>`;
const line = (d, color = INK, w = 1.1, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const circ = (x, y, r, fill, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1" ${extra}/>`;
const ground = `<ellipse cx="50" cy="143" rx="32" ry="4.5" fill="#000" opacity=".22"/>`;

/* ---------- the body ---------- */
function legs({ trousers, boots = LEATHER, greaves = null, bare = false }) {
  const leg = bare ? SKIN : trousers;
  return s("M39 88 L48 88 L47 134 L40 134 Z", leg) + s("M52 88 L61 88 L60 134 L53 134 Z", leg) +
    s("M39 133 L47.5 133 L48 140 L34 140 Q35 135 39 133 Z", boots) + s("M52.5 133 L61 133 Q65 135 66 140 L52 140 Z", boots) +
    (greaves ? s("M39.5 109 L47.5 109 L47 133 L40.5 133 Z", greaves) + s("M52.5 109 L60.5 109 L59.5 133 L53 133 Z", greaves) + line("M43.5 111 V131 M56.5 111 V131", INK, .6) : "");
}
const tunic = (color, hem = 101, belt = LEATHER) => s(`M37 47 Q50 42 63 47 L67 ${hem} Q50 ${hem + 5} 33 ${hem} Z`, color) + s("M37.5 74 L62.5 74 L63 79 L37 79 Z", belt);
const arms = (color) =>
  s("M38 48 Q29 52 27 66 L25 79 L31 80 L35 67 L40 57 Z", color) + s("M62 48 Q71 52 73 66 L75 79 L69 80 L65 67 L60 57 Z", color) +
  circ(28, 82, 3.6, SKIN) + circ(72, 82, 3.6, SKIN);
const face = (beard = null, moustache = null) =>
  s("M45 38 L55 38 L55 47 L45 47 Z", SKIN) + circ(50, 31, 9.5, SKIN) + circ(46.6, 30, .9, INK) + circ(53.4, 30, .9, INK) +
  line("M50 31 L49 34.5 L50.8 34.8", INK, .7) +
  (beard ? s("M41.5 33 Q42 46 50 47.5 Q58 46 58.5 33 Q55 39 50 38 Q45 39 41.5 33 Z", beard) : "") +
  (moustache ? line("M44 38.5 Q47 35.5 50 37 Q53 35.5 56 38.5", moustache, 2.2) : "");
const hair = (color, long = false) => s(long ? "M40.5 31 Q39 19 50 19.5 Q61 19 59.5 31 L62 47 L57 46 L57.5 29 Q50 23 42.5 29 L43 46 L38 47 Z" : "M40.8 29 Q40 20 50 20.5 Q60 20 59.2 29 Q54 23.5 50 24.5 Q45 23.5 40.8 29 Z", color);
const cloak = (color, brooch = GOLD) => s("M37 47 Q22 70 24 117 L39 111 L40 55 L60 55 L61 111 L76 117 Q78 70 63 47 Q50 41 37 47 Z", color) + circ(61, 49.5, 2.4, brooch);

/* ---------- armour ---------- */
function scales(top = 48, bottom = 92, fill = IRON) {
  let out = s(`M37.5 ${top} Q50 ${top - 5} 62.5 ${top} L65.5 ${bottom} Q50 ${bottom + 4} 34.5 ${bottom} Z`, fill);
  for (let y = top + 5, row = 0; y < bottom; y += 5, row++)
    for (let x = 38 + (row % 2) * 2.5; x < 63; x += 5) out += line(`M${x - 2.4} ${y - 2} Q${x} ${y + 2.2} ${x + 2.4} ${y - 2}`, INK, .5);
  return out + s("M37 74 L63 74 L63.5 79 L36.5 79 Z", LEATHER);
}
function mail() {
  let out = s("M37 47 Q50 42 63 47 L66 94 Q50 98 34 94 Z", IRON_D);
  for (let y = 52; y < 94; y += 3.4) out += line(`M38 ${y} H62`, "#cfd8dd", 1.5, 'stroke-dasharray="0.4 2.4"');
  return out + s("M37.5 74 L62.5 74 L63 79 L37 79 Z", LEATHER);
}
function bands() {
  let out = s("M36 47 Q50 42 64 47 L63 78 L37 78 Z", IRON);
  for (let y = 56; y < 78; y += 4.4) out += line(`M37 ${y} H63`, INK, .8);
  out += line("M50 45 V78", INK, .8) + s("M36 47 Q30 49 29 59 L37 57 Z", IRON) + s("M64 47 Q70 49 71 59 L63 57 Z", IRON) + line("M31 53 L38 51 M69 53 L62 51", INK, .7);
  for (let x = 39; x <= 61; x += 5.5) out += s(`M${x - 2} 79 H${x + 2} L${x + 1.4} 93 H${x - 1.4} Z`, LEATHER);
  return out + s("M36.5 75 L63.5 75 L63.5 80 L36.5 80 Z", BRONZE);
}
function lamellar() {
  let out = s("M36.5 47 Q50 42 63.5 47 L68 106 Q50 110 32 106 Z", IRON_D);
  for (let y = 52; y < 106; y += 7) for (let x = 36; x < 64; x += 4.6) out += `<rect x="${x}" y="${y}" width="3.8" height="6.2" rx="1.6" fill="${IRON}" stroke="${INK}" stroke-width=".5"/>`;
  return out + s("M36 74 L64 74 L64.5 80 L35.5 80 Z", LEATHER) + circ(42, 77, 2, GOLD) + circ(50, 77, 2, GOLD) + circ(58, 77, 2, GOLD) + s("M56 80 L60 80 L62 96 L58 96 Z", LEATHER) + circ(60, 96, 1.8, GOLD);
}

/* ---------- headgear ---------- */
const feltCap = c => s("M40.5 27 Q40 12 51 12.5 Q61 13 59.5 27 Q50 22 40.5 27 Z", c);
const pointedCap = c => s("M40 31 Q39 18 47 14 Q55 5 64 8 Q56 12 59 20 Q62 25 60 31 L57 42 L56.5 27 Q50 22.5 43.5 27 L43 42 L40 31 Z", c);
const conical = (c = IRON) => s("M40 28 Q41 16 50 8 Q59 16 60 28 Q50 24 40 28 Z", c) + line("M50 8 V25 M45 12 L44 26 M55 12 L56 26", INK, .7) + s("M40 27.5 Q50 23 60 27.5 L60 30 Q50 26 40 30 Z", BRONZE) + circ(50, 7.5, 1.5, BRONZE);
const legionHelmet = () => s("M39.5 30 Q39 16 50 16 Q61 16 60.5 30 Q50 25 39.5 30 Z", IRON) + line("M44 18 Q50 22 56 18 M50 16 V25", IRON_D, 2) + s("M40 29 L44 30 L44.5 40 L41 38 Z", IRON) + s("M60 29 L56 30 L55.5 40 L59 38 Z", IRON) + line("M39.5 28.5 Q50 24 60.5 28.5", BRONZE, 2);
const auxHelmet = () => s("M40 29 Q40 17 50 17 Q60 17 60 29 Q50 25 40 29 Z", BRONZE) + s("M40.5 28 L44 29 L44.5 39 L41.5 37 Z", BRONZE) + s("M59.5 28 L56 29 L55.5 39 L58.5 37 Z", BRONZE) + circ(50, 16.5, 1.8, BRONZE);
const eyeHelmet = () => s("M39.5 33 Q38 12 50 5 Q62 12 60.5 33 L57 31 Q57 26 50 26.5 Q43 26 43 31 Z", GOLD) +
  s("M43.5 21 Q46.5 17.5 49 21 Q46.5 23.5 43.5 21 Z", "#fff1c4") + s("M51 21 Q53.5 17.5 56.5 21 Q53.5 23.5 51 21 Z", "#fff1c4") + circ(46.3, 21, 1, INK) + circ(53.7, 21, 1, INK) +
  line("M43 18 Q46.5 14.5 49.5 18 M50.5 18 Q53.5 14.5 57 18", INK, .8) + line("M44 11 h2 M49 9 h2 M54 11 h2 M42 25 h16", "#8a6410", 1.2);
const birdHelmet = () => s("M40 29 Q40 17 50 17 Q60 17 60 29 Q50 25 40 29 Z", IRON_D) + s("M40.5 28 L44 29 L45 40 L41.5 37 Z", IRON_D) + s("M59.5 28 L56 29 L55 40 L58.5 37 Z", IRON_D) +
  s("M48 17 L52 17 L51.5 13 L48.5 13 Z", BRONZE) + s("M44 13 Q50 8 57 11 L63 8 L60.5 13.5 Q56 15 50 14.5 Z", BRONZE) + s("M50 11 Q42 1 31 3 Q39 7 45 13 Z", BRONZE) + s("M52 11 Q60 0 73 2 Q64 7 56 12.5 Z", BRONZE) + circ(59.5, 11.2, .7, INK);
const ridgeCap = () => s("M40 28 Q41 17 50 17 Q59 17 60 28 Q50 24 40 28 Z", IRON) + line("M50 17 V25", INK, 1.4) + s("M40 27 L44 29 L43 38 L40 35 Z", IRON) + s("M60 27 L56 29 L57 38 L60 35 Z", IRON);

/* ---------- shields ---------- */
const ovalShield = (c, boss = IRON, cx = 25, cy = 82) => `<ellipse cx="${cx}" cy="${cy}" rx="13" ry="24" fill="${c}" stroke="${INK}" stroke-width="1.2"/>` + line(`M${cx} ${cy - 22} V${cy + 22}`, INK, .8) + circ(cx, cy, 4.2, boss);
const roundShield = (c, r = 17, boss = IRON, cx = 26, cy = 82) => circ(cx, cy, r, c) + circ(cx, cy, r - 3, "none") + circ(cx, cy, 4.5, boss);
const scutum = () => s("M10 58 Q23 53 36 58 L36 112 Q23 117 10 112 Z", "#9b2218") + line("M23 62 V108 M14 85 H32", GOLD, 1.6) + s("M18 80 H28 V90 H18 Z", BRONZE) + circ(23, 85, 3.4, IRON) +
  line("M17 70 Q23 76 29 70 M17 100 Q23 94 29 100", GOLD, 1.4);

/* ---------- weapons (held in the right hand, near x = 72) ---------- */
const spear = (x = 74, top = 6, blade = IRON) => line(`M${x} ${top + 12} L${x} 138`, WOOD, 2.6) + s(`M${x} ${top} Q${x + 4.5} ${top + 8} ${x + 1.4} ${top + 14} H${x - 1.4} Q${x - 4.5} ${top + 8} ${x} ${top} Z`, blade);
const javelins = () => spear(73, 18) + line("M79 26 L68 136", WOOD, 1.8) + s("M80.5 18 L82 28 L78 27 Z", IRON);
const contus = () => line("M88 6 L52 132", WOOD, 2.6) + s("M91.5 -2 L90.5 10 L86 8 Z", IRON) + line("M84 20 L92 24", "#a8321f", 3);
const falxBig = () => line("M64 112 L78 62", WOOD, 3.4) + s("M77 65 Q86 40 78 24 Q74 16 66 15 Q80 8 87 22 Q96 40 81 66 Z", IRON) + line("M78 55 Q85 40 79 27", "#e9f0f3", .8);
const sword = (x = 73, len = 40) => s(`M${x - 2} 84 L${x + 2} 84 L${x + 1.4} ${84 + len} L${x} ${88 + len} L${x - 1.4} ${84 + len} Z`, IRON) + line(`M${x - 5} 83.5 H${x + 5}`, BRONZE, 2.6) + line(`M${x} 77 V83`, LEATHER, 2.6) + circ(x, 75.5, 2, BRONZE);
const shortSword = () => s("M70.5 85 L75.5 85 L74 104 L73 108 L72 104 Z", IRON) + line("M68 84.5 H78", BRONZE, 2.4) + line("M73 78 V84", WOOD, 2.8);
const compositeBow = (x = 76, top = 36, bottom = 118) => line(`M${x - 3} ${top} Q${x + 3} ${top + 2} ${x} ${top + 8} Q${x + 17} ${(top + bottom) / 2 - 12} ${x - 3} ${(top + bottom) / 2} Q${x + 15} ${(top + bottom) / 2 + 14} ${x} ${bottom - 8} Q${x + 3} ${bottom - 2} ${x - 3} ${bottom}`, WOOD, 2.8) + line(`M${x - 3} ${top} L${x - 3} ${bottom}`, "#efe8d4", .8);
const quiver = (x = 34, c = LEATHER) => s(`M${x} 74 L${x + 7} 78 L${x - 5} 112 L${x - 11} 108 Z`, c) + line(`M${x + 2} 74 L${x + 6} 63 M${x + 4} 76 L${x + 11} 66`, WOOD, 1.2) + s(`M${x + 6} 63 l3 -4 -1 6 Z`, "#d8d2c0") + s(`M${x + 11} 66 l4 -3 -2 6 Z`, "#d8d2c0");
const draco = () => line("M20 8 V116", WOOD, 2.6) + s("M20 14 Q28 2 40 6 L36 10 L42 12 Q34 20 20 22 Z", BRONZE) + line("M33 7.5 l4 -1 M34 11.5 l5 .5", INK, .8) + circ(29, 11, 1.3, INK) +
  `<g class="tail">` + s("M20 14 Q8 10 3 18 Q10 19 6 27 Q13 26 12 34 Q18 28 20 22 Z", "#a8321f") + line("M18 17 Q11 18 9 24 M19 20 Q15 23 15 29", "#e0a62e", 1) + `</g>`;
const axeWeapon = () => line("M74 60 V126", WOOD, 2.8) + s("M74 60 Q90 54 88 74 Q82 66 74 70 Z", IRON);

/* ---------- the figures ---------- */
const warrior = parts => ground + parts.join("");
const emblem = parts => `<ellipse cx="50" cy="128" rx="38" ry="6" fill="#000" opacity=".22"/>` + parts.join("");
const pot = (fill, deco) => s("M30 52 H70 L66 60 Q86 74 80 98 Q74 120 62 126 H38 Q26 120 20 98 Q14 74 34 60 Z", fill) + s("M28 48 H72 V54 H28 Z", fill) + deco;


/* ---------- simple emblems for the cultures and peoples that fill every period ---------- */
const MARK = {
  flint: c => emblem([s("M50 22 Q66 40 64 78 Q60 112 50 128 Q40 112 36 78 Q34 40 50 22 Z", c), line("M50 30 L46 60 M54 46 L50 90 M44 80 L50 118", "#00000055", 1.2)]),
  venus: c => emblem([circ(50, 34, 9, c), s("M40 48 Q30 70 34 88 Q30 104 40 118 H60 Q70 104 66 88 Q70 70 60 48 Z", c), line("M38 72 Q50 80 62 72", "#00000055", 1.4)]),
  pot: c => emblem([pot(c, line("M26 80 H74 M24 92 H76", "#00000040", 1.4))]),
  painted: c => emblem([pot(c, line("M26 76 q8 -10 16 0 t16 0 t16 0 M24 96 q9 10 18 0 t18 0 t18 0", "#5a2410", 2.2))]),
  cup: c => emblem([s("M30 60 H70 L64 110 Q50 118 36 110 Z", c), line("M70 66 Q90 70 84 92 Q80 102 66 100", c, 5)]),
  kurgan: c => emblem([s("M8 122 Q50 50 92 122 Z", c), s("M44 90 H56 V122 H44 Z", "#3a2a18")]),
  horse: c => emblem([s("M28 118 L34 78 Q30 56 44 38 L46 26 L52 36 Q70 38 76 56 L72 62 Q64 58 58 62 Q62 80 58 118 Z", c), line("M40 52 Q56 56 66 54", LEATHER, 2), circ(62, 48, 1.8, INK)]),
  gold: c => emblem([circ(50, 76, 30, GOLD), circ(50, 76, 18, "none"), circ(50, 76, 6, "#8a6410")]),
  dagger: c => emblem([s("M46 20 L54 20 L56 96 L50 110 L44 96 Z", GOLD), s("M34 96 H66 V104 H34 Z", "#8a6410"), s("M46 104 H54 V126 H46 Z", WOOD)]),
  shield: c => emblem([circ(50, 76, 34, c), circ(50, 76, 28, "none"), circ(50, 76, 8, IRON)]),
  pelte: c => emblem([s("M14 60 Q50 30 86 60 Q70 76 86 100 Q50 128 14 100 Q30 76 14 60 Z", c), line("M60 20 L74 130 M68 22 L82 128", WOOD, 2.4)]),
  helmet: c => emblem([s("M24 96 Q24 40 50 36 Q76 40 76 96 L66 96 L64 74 Q50 66 36 74 L34 96 Z", BRONZE), line("M50 36 V70", "#7a531c", 2)]),
  fort: c => emblem([s("M10 120 Q50 52 90 120 Z", c), line("M16 112 Q50 64 84 112", "#00000055", 2), s("M40 74 H60 V96 H40 Z", WOOD)]),
  wheat: c => emblem([line("M50 126 V40 M38 126 Q40 80 34 48 M62 126 Q60 80 66 48", "#b08a2a", 2.4), ...[40, 52, 64, 76].map(y => s(`M50 ${y} q8 -6 6 -14 q-8 4 -6 14 Z M50 ${y} q-8 -6 -6 -14 q8 4 6 14 Z`, GOLD))]),
  iron: c => emblem([s("M30 96 Q30 72 50 70 Q70 72 70 96 Q50 106 30 96 Z", "#5a5a5a"), line("M20 50 L48 78 M28 44 L54 74", IRON, 4)]),
  urn: c => emblem([pot(c, circ(50, 84, 6, "none"))]),
  boulder: c => emblem([s("M22 118 Q16 70 40 46 Q60 34 76 52 Q90 76 80 118 Z", "#9a9488"), circ(42, 72, 5, "#4a463e"), circ(60, 72, 5, "#4a463e"), line("M40 96 Q50 104 60 96", "#4a463e", 3)]),
};
const FILL = { aurignacian: ["flint", "#b9ab90"], gravettian: ["venus", "#cdb48a"], epigravettian: ["flint", "#a89a7e"], "iron-gates": ["boulder"], karanovo: ["painted", "#c4834a"],
  "bug-dniester": ["pot", "#8a6a4a"], dudesti: ["pot", "#7a5a40"], lbk: ["painted", "#9a7a50"], vinca: ["pot", "#3a3330"], tisza: ["painted", "#a86a3a"], iclod: ["painted", "#b8743e"],
  tiszapolgar: ["pot", "#8a6040"], varna: ["gold"], cernavoda: ["pot", "#6a5040"], bodrogkeresztur: ["cup", "#8a6a48"], petresti: ["painted", "#c0623a"], usatovo: ["kurgan", "#8a7a4a"],
  baden: ["cup", "#5a4a40"], yamnaya: ["kurgan", "#9a8a52"], ezero: ["pot", "#7a5a44"], glina: ["cup", "#7a6048"], catacomb: ["kurgan", "#8a7848"], babyne: ["pot", "#6a5644"],
  verbicioara: ["pot", "#7a5a40"], tei: ["dagger"], vatin: ["cup", "#4a4038"], thracians: ["pelte", "#9a6a3a"], srubnaya: ["kurgan", "#7a6a42"], tumulus: ["kurgan", "#6a7a4a"],
  komarov: ["kurgan", "#7a8a52"], noua: ["cup", "#8a6a50"], lusatian: ["urn", "#7a6a5a"], gava: ["pot", "#2e2a28"], bilozerka: ["pot", "#7a6448"], chernoles: ["fort", "#6a7a4a"],
  illyrians: ["helmet"], cimmerians: ["horse", "#6a4a30"], sigynnae: ["horse", "#8a6a40"], ploughmen: ["wheat"], puchov: ["fort", "#6a6a58"], quadi: ["shield", "#6a4a2a"],
  cotini: ["iron"], przeworsk: ["iron"], lengyel: ["painted", "#a8603a"], butmir: ["venus", "#b8865a"], vucedol: ["painted", "#3a3330"], vatya: ["fort", "#7a6a4a"], maros: ["pot", "#7a5a40"],
  "garla-mare": ["venus", "#8a7a6a"], bosut: ["fort", "#6a6450"], wielbark: ["gold"], "old-europe": ["painted", "#b8743e"], "bronze-age": ["dagger"], "iron-age": ["iron"], bulgars: ["horse", "#5a3a26"], antes: ["pot", "#6a5040"], korchak: ["pot", "#7a6450"], lombards: ["shield", "#4a5a6a"] };
export const FIGURES = {
  dacians: warrior([draco(), cloak("#5c3b24", BRONZE), legs({ trousers: "#b79d6b" }), tunic("#7a5230", 104), arms("#7a5230"), face("#4a2f1a"), hair("#4a2f1a", true), falxBig(), circ(72, 82, 3.6, SKIN), circ(69, 96, 3.4, SKIN)]),
  getae: warrior([cloak("#7b2d20"), legs({ trousers: "#8d7350", greaves: IRON }), tunic("#c9a86a", 100), scales(48, 84, BRONZE), arms("#c9a86a"), face("#5a3a20"), hair("#5a3a20", true), eyeHelmet(), roundShield("#7a4a22", 16, BRONZE), spear()]),
  celts: warrior([cloak("#2f5a45", BRONZE), legs({ trousers: "#6c5a86", greaves: BRONZE }), tunic("#8a6a34", 100), mail(), arms("#8a6a34"), face(null, "#b4712c"), hair("#b4712c"), birdHelmet(), ovalShield("#2d4f73", BRONZE), spear()]),
  agathyrsi: warrior([quiver(33), legs({ trousers: "#7a5a8a", boots: "#4a2c16" }), tunic("#3f6a58", 102), arms("#3f6a58"), face("#6a3d1c"), hair("#6a3d1c", true), pointedCap("#8a5a2b"), compositeBow(77, 44, 112), s("M38 80 L44 80 L40 106 L36 104 Z", IRON)]),
  scythians: warrior([quiver(33, "#7a3a20"), legs({ trousers: "#9a3b2a", boots: "#4a2c16" }), tunic("#c79a45", 103), line("M50 48 V101 M36 96 H64", "#7a3a20", 2.2), arms("#c79a45"), face("#4a2f1a"), hair("#4a2f1a", true), pointedCap("#9a3b2a"), compositeBow(77, 42, 114)]),
  bastarnae: warrior([cloak("#4d5546", IRON), legs({ trousers: "#7d6a4c" }), tunic("#6d6a52", 98), arms("#6d6a52"), face("#9a6a30"), hair("#9a6a30"), circ(61.5, 24, 5, "#9a6a30"), line("M58 23 Q62 20 65 25", INK, .8), roundShield("#8a5a2b", 16), spear()]),
  sarmatians: warrior([cloak("#5a2f55"), legs({ trousers: "#5b4a36", boots: "#33200f" }), scales(47, 108, IRON), arms("#7a5a7a"), face("#3c2616"), hair("#3c2616"), conical(), contus()]),
  goths: warrior([cloak("#394f66", GOLD), legs({ trousers: "#6e5b3e" }), tunic("#8b3f2a", 102), arms("#8b3f2a"), face("#b57b34"), hair("#b57b34", true), roundShield("#c3a25a", 18), javelins()]),
  huns: warrior([quiver(33, "#3a2a1a"), legs({ trousers: "#6a5a40", boots: "#2c1b0c" }), tunic("#7a3b2a", 108), line("M44 48 L58 74 M36 102 H64", GOLD, 1.6), arms("#7a3b2a"), face(null, "#1f140b"), hair("#1f140b"), s("M40 27 Q40 17 50 17 Q60 17 60 27 Q50 23 40 27 Z", "#4a3a26"), s("M39 26 Q50 21 61 26 L61 30 Q50 26 39 30 Z", "#8a6a3a"), compositeBow(77, 28, 112), sword(37, 34)]),
  gepids: warrior([cloak("#5b1f2c", GOLD), circ(61, 49.5, 3.6, GOLD), circ(61, 49.5, 1.4, "#8b1a20"), legs({ trousers: "#56604a" }), tunic("#a78b57", 101), s("M37.5 74 L62.5 74 L63 79 L37 79 Z", LEATHER), s("M46 73 H54 V80 H46 Z", GOLD), arms("#a78b57"), face("#8a5a24", "#8a5a24"), hair("#8a5a24", true), sword(40, 38), roundShield("#6d2f1f", 17, IRON), spear()]),
  slavs: warrior([legs({ trousers: "#d3c6a0", boots: "#7a5a34" }), tunic("#e3d8b8", 100, "#8a2f22"), line("M35 97 Q50 101 65 97", "#8a2f22", 2), arms("#e3d8b8"), face("#a8742f"), hair("#a8742f"), compositeBow(30, 40, 108), roundShield("#9a6a35", 12, IRON, 27, 86), javelins()]),
  avars: warrior([quiver(32, "#2c1b0c"), legs({ trousers: "#3f4e68", boots: "#2c1b0c" }), lamellar(), arms("#6a4a30"), face(null, "#1f140b"), line("M41 30 Q37 44 39 58 M59 30 Q63 44 61 58", "#1f140b", 2.6), ridgeCap(), spear(75, 2), compositeBow(28, 66, 116)]),
  "rome-dacia": warrior([legs({ trousers: SKIN, boots: "#5a3a1c", bare: true }), tunic("#9b2a1e", 98), bands(), arms("#9b2a1e"), face(), hair("#3a2415"), legionHelmet(), scutum(), spear(75, 14), shortSword()]),
  "rome-moesia": warrior([legs({ trousers: "#7a6a4a", boots: "#5a3a1c" }), tunic("#d8cfae", 98), mail(), arms("#d8cfae"), face(), hair("#3a2415"), auxHelmet(), ovalShield("#2f6a45", BRONZE), spear()]),

  cris: emblem([pot("#b9854f", Array.from({ length: 22 }, (_, i) => circ(30 + (i % 6) * 8 + (Math.floor(i / 6) % 2) * 3, 68 + Math.floor(i / 6) * 13, 2.8, "#a56f3d")).join(""))]),
  hamangia: emblem([s("M33 104 H71 L68 114 H36 Z", "#8a5a36"), line("M39 114 V126 M65 114 V126", "#8a5a36", 6),
    s("M45 104 L40 90 Q36 70 50 60 L62 66 Q64 84 61 104 Z", "#a56b42"), s("M43 100 L28 102 L30 126 L40 126 L39 111 L53 108 Z", "#a56b42"),
    s("M41 66 L27 98 L33 100 L47 76 Z", "#b57a4d"), s("M63 68 L38 99 L33 95 L52 66 Z", "#9a6038"), s("M39 41 Q41 28 53 30 Q64 33 61 46 Q58 58 48 57 Q37 54 39 41 Z", "#a56b42"),
    s("M44 51 Q38 52 36 60 L31 76 L37 78 L47 58 Z", "#b57a4d"), line("M45 42 h4 M55 43 h4", INK, 1.8), line("M52 44 L51 50", INK, 1)]),
  boian: emblem([pot("#4a342a", line("M26 74 L36 66 L46 74 L56 66 L66 74 L76 68 M22 90 L32 82 L42 90 L52 82 L62 90 L72 82 L79 88 M24 104 L36 98 L48 106 L60 98 L74 106", "#efe6d2", 2.2) + line("M26 79 H74 M24 96 H77", "#efe6d2", 1))]),
  gumelnita: emblem([s("M6 126 Q22 92 40 88 H62 Q80 94 94 126 Z", "#9a7a4c"), line("M18 112 Q50 104 82 112 M12 119 Q50 112 88 119 M28 101 Q50 96 72 101", "#5a4326", 1.4),
    s("M36 88 V70 H64 V88 Z", "#c8a56c"), s("M31 72 L50 54 L69 72 Z", "#7a5326"), s("M46 88 V76 H54 V88 Z", "#4a3018"), line("M40 66 L50 57 L60 66", "#4a3018", .8)]),
  cucuteni: emblem([s("M43 20 Q50 14 57 20 Q58 30 54 34 L55 40 Q66 42 64 50 L56 52 L55 66 Q74 74 68 90 L57 100 L54 126 H46 L43 100 L32 90 Q26 74 45 66 L44 52 L36 50 Q34 42 45 40 L46 34 Q42 30 43 20 Z", "#c98a56"),
    circ(46.5, 24, 1.3, INK), circ(53.5, 24, 1.3, INK), line("M44 46 L56 62 M56 46 L44 62 M36 78 Q50 70 64 78 M35 84 Q50 76 65 84 M43 90 L50 101 L57 90 M50 102 V124 M46 108 H49 M51 108 H54 M46 116 H49 M51 116 H54", "#7a3a1c", 1.4)]),
  cotofeni: emblem([pot("#8f6c4c", Array.from({ length: 5 }, (_, r) => line(Array.from({ length: 9 }, (_, i) => `M${26 + i * 6} ${68 + r * 12} l4 ${r % 2 ? -6 : 6}`).join(" "), "#3f2a18", 1.3)).join(""))]),
  monteoru: emblem([line("M26 126 L50 56", WOOD, 5), s("M40 60 Q56 36 82 42 Q72 52 74 66 Q62 56 48 68 Z", BRONZE), circ(66, 102, 17, GOLD), circ(66, 102, 10, "#00000000"), circ(66, 102, 4, GOLD), line("M54 90 L78 114 M78 90 L54 114", "#8a6410", 1)]),
  otomani: emblem([s("M31 20 Q36 14 40 20 L44 92 H34 Z", BRONZE), line("M37 24 V88", "#7a531c", 1.2), s("M26 92 H52 L48 98 H30 Z", "#8a5a1c"), s("M36 98 H42 V116 H36 Z", WOOD), circ(39, 120, 5, BRONZE),
    line("M70 126 V42", WOOD, 5), s("M68 40 Q90 34 88 58 Q80 48 70 52 Z", BRONZE), s("M68 42 L56 46 L68 50 Z", BRONZE)]),
  wietenberg: emblem([line("M18 116 L40 40", WOOD, 4), s("M30 44 Q46 28 60 40 Q50 44 50 56 Q42 46 30 52 Z", BRONZE), line("M84 116 L66 44", WOOD, 4), circ(65, 40, 10, "#8d8a80"), circ(65, 40, 3, "#5a574e"),
    s("M26 92 H74 Q74 122 50 124 Q26 122 26 92 Z", "#6f4a30"), line("M34 108 q0 -9 8 -9 q7 0 7 7 q0 5 -5 5 q-4 0 -4 -4 M52 108 q0 -9 8 -9 q7 0 7 7 q0 5 -5 5 q-4 0 -4 -4", "#e8d6b0", 1.6)]),
  basarabi: emblem([pot("#5a4636", line("M26 72 H74 M22 86 H78 M23 100 H78 M30 114 H70", "#e6d9bc", 1.4) + Array.from({ length: 8 }, (_, i) => circ(30 + i * 5.8, 79, 2, "none", 'stroke="#e6d9bc"')).join("") + line(Array.from({ length: 8 }, (_, i) => `M${27 + i * 6.4} 96 l3.2 -6 3.2 6`).join(" "), "#e6d9bc", 1.4) + line(Array.from({ length: 7 }, (_, i) => `M${31 + i * 6} 103 l5 8 M${36 + i * 6} 103 l-5 8`).join(" "), "#e6d9bc", .9))]),
  greeks: emblem([circ(50, 78, 38, "#c9c4b4"), circ(50, 78, 32, "none"), s("M38 62 Q50 48 66 58 L78 54 L70 66 Q74 74 62 78 L48 76 L36 86 L40 74 Q32 70 38 62 Z", "#8d877a"), circ(65, 62, 1.8, INK),
    s("M24 94 Q38 80 58 86 Q70 90 78 82 L74 98 Q56 108 40 100 L26 104 L30 96 Z", "#a49e8f"), circ(33, 94, 1.5, INK), line("M50 76 L48 85 M58 76 L60 86", INK, 1.2)]),
  "rome-late": emblem([circ(50, 76, 40, "#7a4a1c"), circ(50, 76, 35, BRONZE), line("M50 48 V106 M31 61 L69 91 M69 61 L31 91", "#4a2a0c", 6), line("M50 50 H58 Q68 54 62 63 Q58 66 50 65", "#4a2a0c", 5)]),
  costoboci: emblem([pot("#7d6a55", line("M26 78 Q50 70 74 78 M24 86 Q50 79 76 86", "#43362a", 1.6))]),
  carpi: emblem([pot("#8a8f8c", line("M24 80 H76 M22 86 H78", "#4c504e", 1.6) + line("M24 102 q6 -8 12 0 t12 0 t12 0 t12 0", "#4c504e", 1.4))]),
  /* Peoples added for 500 and 300 BC and the north. */
  odrysians: warrior([s("M37 47 Q24 72 27 118 L39 112 L40 55 L60 55 L61 112 L73 118 Q76 72 63 47 Q50 41 37 47 Z", "#8a4a2a"), circ(61, 49.5, 2.4, BRONZE), legs({ trousers: "#c2a27a", boots: "#7a5634" }), tunic("#d8c7a0", 100, "#6b4423"), arms("#d8c7a0"), face("#4a2f1a"), hair("#4a2f1a"),
    s("M40.5 29 Q38 14 52 10 Q62 9 63 17 Q58 15 57 20 Q60 25 59.5 29 Q50 24 40.5 29 Z", "#b0612c"), line("M44 22 Q50 18 57 21", "#6a3010", .9),
    s("M12 70 Q26 58 40 70 Q34 82 40 96 Q26 108 12 96 Q18 83 12 70 Z", "#9a6a3a"), line("M17 73 Q27 66 35 73 M17 93 Q27 100 35 93", "#5a3a1a", 1.1), circ(26, 83, 3, BRONZE),
    javelins(), s("M64 88 Q66 100 60 110 L58 108 Q62 99 61 88 Z", IRON)]),
  triballi: emblem([s("M40 34 Q50 30 60 34 L58 44 Q72 50 72 72 Q72 96 60 108 L62 120 H38 L40 108 Q28 96 28 72 Q28 50 42 44 Z", GOLD), s("M58 50 Q80 46 80 66 Q80 82 66 86 L66 80 Q74 76 74 66 Q74 54 60 56 Z", GOLD),
    line("M34 64 H66 M32 80 H68", "#8a6410", 1.4), line("M36 72 q4 -5 8 0 t8 0 t8 0 t8 0", "#8a6410", 1.1), s("M35 120 H65 L63 126 H37 Z", "#b88a1c")]),
  neuri: emblem([s("M22 54 L34 24 L44 48 Q50 46 56 48 L66 24 L78 54 Q84 70 74 86 L60 112 Q50 120 40 112 L26 86 Q16 70 22 54 Z", "#7d756a"), s("M30 52 L34 34 L40 50 Z", "#5a544c"), s("M70 52 L66 34 L60 50 Z", "#5a544c"),
    s("M36 70 Q40 64 46 70 Q40 74 36 70 Z", "#e8d49a"), s("M54 70 Q60 64 64 70 Q60 74 54 70 Z", "#e8d49a"), circ(41, 70, 1.4, INK), circ(59, 70, 1.4, INK), s("M44 98 Q50 92 56 98 L52 110 H48 Z", "#2c2620"), line("M50 76 V96", "#5a544c", 1)]),
  lysimachus: emblem([circ(50, 78, 38, "#cfd0d2"), circ(50, 78, 33, "none"), s("M38 50 Q52 40 64 50 Q70 60 66 72 L68 84 Q66 92 58 94 L60 104 H42 L44 92 Q34 86 34 72 Q32 58 38 50 Z", "#a9abae"),
    s("M50 56 Q42 50 40 60 Q42 68 50 66 Q46 62 50 56 Z", "#d9dadc"), circ(58, 66, 1.6, INK), line("M40 50 Q36 44 40 40 M46 46 Q44 40 48 38 M54 46 Q56 40 60 42", "#6d6f72", 1.6)]),
  scordisci: emblem([s("M20 84 Q26 62 50 62 Q74 62 80 84 Q72 80 66 86 Q58 78 50 78 Q42 78 34 86 Q28 80 20 84 Z", "#7a4a26"), s("M30 64 Q34 54 44 56 L46 64 Z", "#6a3e1e"), s("M70 64 Q66 54 56 56 L54 64 Z", "#6a3e1e"),
    line("M36 86 L30 116 M64 86 L70 116", LEATHER, 2.4), s("M24 116 H36 L34 122 H26 Z", IRON), s("M64 116 H76 L74 122 H66 Z", IRON), line("M24 76 Q50 70 76 76", BRONZE, 1.4)]),
  vandals: emblem([s("M18 66 H82 L78 96 H22 Z", "#8a5a2b"), line("M18 76 H82 M22 86 H78 M34 66 V96 M50 66 V96 M66 66 V96", "#4a2c16", 1),
    circ(32, 106, 13, "#6b4423"), circ(32, 106, 3.5, IRON), line("M32 93 V119 M19 106 H45", "#4a2c16", 1.4), circ(68, 106, 13, "#6b4423"), circ(68, 106, 3.5, IRON), line("M68 93 V119 M55 106 H81", "#4a2c16", 1.4),
    line("M82 80 L96 72", WOOD, 2.6), s("M22 66 Q50 36 78 66 Z", "#cbb994")]),
  taifali: emblem([s("M28 118 L34 78 Q30 56 44 38 L46 26 L52 36 Q70 38 76 56 L72 62 Q64 58 58 62 Q62 80 58 118 Z", "#6a4a32"), s("M46 26 L44 36 L50 34 Z", "#4a3020"),
    line("M46 40 Q36 60 38 90", "#2c1e12", 3.2), circ(62, 48, 1.8, INK), line("M70 58 L74 62", INK, 1), line("M40 52 Q56 56 66 54", LEATHER, 2)]),
  anartes: emblem([line("M30 84 Q30 52 50 52 Q70 52 70 84", "#b8862a", 7), line("M30 84 Q30 52 50 52 Q70 52 70 84", "#7a5410", 1), circ(30, 88, 6, GOLD), circ(70, 88, 6, GOLD), circ(30, 88, 2.4, "#8a6410"), circ(70, 88, 2.4, "#8a6410")]),
  /* Cultures north of Dacia (fallbacks; PixelLab pictures in data/figures are shown instead). */
  lipitsa: emblem([pot("#5a4a3e", line("M26 80 H74 M24 92 H76", "#2e241c", 1.4))]),
  zarubintsy: emblem([line("M30 120 L46 92", WOOD, 5), s("M44 96 Q40 60 70 46 Q86 42 84 54 Q66 54 56 74 Q52 86 50 96 Z", IRON)]),
  "kiev-culture": emblem([s("M14 110 L50 62 L86 110 Z", "#9a7a3e"), s("M34 110 V92 H66 V110 Z", WOOD), s("M8 112 H92 V118 H8 Z", "#5a4326")]),
  chernyakhov: emblem([s("M18 92 Q50 40 82 92 Z", "#d9c8a0"), line(Array.from({ length: 16 }, (_, i) => "M" + (22 + i * 3.8) + " 92 V112").join(" "), "#bba77c", 2.4), circ(40, 80, 3, "none"), circ(60, 80, 3, "none")]),
  ...Object.fromEntries(Object.entries(FILL).map(([id, [m, c]]) => [id, MARK[m](c)])),
};
