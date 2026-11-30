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
const add = (id, kind, from, to, short, name, label, people, basis, ring) => T.push({ id, kind, from, to, short, name, label, people, basis, ring });

/* Roman provinces */
/* ----- Roman Dacia, stage by stage. A new stage starts only where a source gives a dated change. -----
   Edges shared by neighbouring stages are named once here, so that they meet exactly. */
/* The frontier forts along the north-west and east of Transylvania, west to east. */
const ARC_NORTH = ["Resculum", "Buciumi", "Porolissum", "Tihău", "Cășei", "Arcobara", "Orheiu Bistriței", "Brâncovenești", "Călugăreni", "Sărățeni"];
const ARC_EAST = ["Sărățeni", "Sânpaul (of Harghita)", "Olteni", "Angustia"];
/* The forts of the Limes Transalutanus, north to south. */
const TRANSALUTAN = ["Cumidava", "Drumul Carului", "Voinești", "Jidava", "Albota", "Săpata de Jos", "Fâlfani", "Urluieni", "Crâmpoia", "Gresia", "Roșiorii de Vede", "Băneasa", "Putineiu", "Poiana"];
/* West edge after 117: Mehadia, past Berzobis, to the Apuseni and up to the Meseș hills (south to north). */
const WEST_S = [fort("Praetorium (of Mehadia)"), [22.05, 45.2], fort("Bersobis"), [21.75, 45.75], [22.35, 45.95]];
const WEST_N = [[22.75, 46.15], [22.8, 46.6]];
/* The Southern Carpathians, west to east, between the Banat and the Olt gorge. */
const CREST = [[22.65, 45.15], [23.0, 45.36], [23.6, 45.46], [24.1, 45.55]];
/* Estimated line between the northern province and the one with Apulum, from the east to the west. */
const NORTH_SPLIT = [[24.65, 46.42], [24.2, 46.45], [23.8, 46.44], [23.3, 46.35], [22.75, 46.15]];
const OLT_DOWN = river("Olt", [24.3, 45.62], [24.85, 43.75]);

add("dacia-trajan", "roman", 107, 117, "DACIA", "Roman province of Dacia under Trajan (106 – 117)", [23.6, 46.1], "rome-dacia",
  "Banat and Transylvania. English Wikipedia puts Oltenia, Muntenia and southern Moldavia in Moesia Inferior at this stage and says most of the Banat was given up in 118; other historians draw both differently. The western edge here, out towards the Tisza, is the weakest part.",
  [river(D, [21.35, 44.85], [22.4, 44.72]), ...CREST, [24.3, 45.62], [24.9, 45.6], fort("Cumidava"), fort(...ARC_EAST.slice().reverse()), fort(...ARC_NORTH.slice().reverse()),
   ...WEST_N.slice().reverse(), [22.35, 45.95], [21.8, 46.17], [21.1, 46.2], [20.45, 46.15], [20.35, 45.65], [20.75, 45.2]]);
add("moesia-north", "roman", 107, 117, "MOESIA INFERIOR (north bank)", "Lands north of the Danube attached to Moesia Inferior (106 – 118)", [25.6, 44.5], "rome-moesia",
  "Oltenia, the Muntenian plain and southern Moldavia, as English Wikipedia describes them; given up or reorganised under Hadrian. The northern edge follows the Carpathian foothills and reaches the fort at Poiana (Piroboridava); it is an estimate.",
  [river(D, [22.4, 44.72], [28.0, 45.32]), river("Siret", [27.95, 45.45], [27.35, 45.95]), fort("Piroboridava"), [26.75, 45.8], fort("Angustia"), fort("Cumidava"), [24.9, 45.6], [24.3, 45.62], ...CREST.slice().reverse()]);
add("dacia-superior", "roman", 118, 123, "DACIA SUPERIOR", "Dacia Superior (c. 118 – c. 123)", [23.6, 46.4], "rome-dacia",
  "Trajan's province, renamed and cut back: most of the Banat was given up. Drawn through the surveyed frontier forts; the western and southern edges are estimates.",
  [...WEST_S, ...WEST_N, fort(...ARC_NORTH), fort(...ARC_EAST), fort("Cumidava"), [24.9, 45.6], [24.3, 45.62], ...CREST.slice().reverse()]);
add("dacia-inferior", "roman", 118, 157, "DACIA INFERIOR", "Dacia Inferior (c. 118 – c. 158)", [23.65, 44.45], "rome-dacia",
  "Made from what Rome kept of the Moesian lands north of the Danube; drawn as Oltenia, with the Olt as its eastern edge (the Limes Alutanus). How far it reached beyond is not settled.",
  [fort("Praetorium (of Mehadia)"), ...CREST, [24.3, 45.62], OLT_DOWN, river(D, [24.85, 43.72], [22.4, 44.72])]);
add("dacia-porolissensis", "roman", 124, 271, "DACIA POROLISSENSIS", "Dacia Porolissensis, the northern province (c. 123 – 271)", [23.75, 46.9], "rome-dacia",
  "Created by 123 from the north of Dacia Superior. The northern frontier follows its forts; the southern line, towards the province of Apulum, is only an estimate. From about 166 the three Dacian provinces shared one senior governor (the Three Dacias).",
  [fort(...ARC_NORTH), ...NORTH_SPLIT, [22.8, 46.6]]);
const UPPER_RING = [...WEST_S, WEST_N[0], ...NORTH_SPLIT.slice(0, -1).reverse(), fort(...ARC_EAST), fort("Cumidava"), [24.9, 45.6], [24.3, 45.62], ...CREST.slice().reverse()];
add("dacia-superior-late", "roman", 124, 157, "DACIA SUPERIOR", "Dacia Superior (c. 123 – c. 158)", [23.5, 45.9], "rome-dacia",
  "What was left of Dacia Superior once the northern province was split off. The line between the two is an estimate.", UPPER_RING);
add("dacia-apulensis", "roman", 158, 271, "DACIA APULENSIS", "Dacia Apulensis, around Apulum (c. 158 – 271)", [23.5, 45.9], "rome-dacia",
  "Dacia Superior under a new name from about 158: southern Transylvania and the Banat that Rome held. Its line with the northern province is an estimate.", UPPER_RING);
add("dacia-malvensis", "roman", 158, 199, "DACIA MALVENSIS", "Dacia Malvensis, in Oltenia (c. 158 – c. 200)", [23.65, 44.45], "rome-dacia",
  "Dacia Inferior under a new name. Drawn as Oltenia with the Olt frontier.",
  [fort("Praetorium (of Mehadia)"), ...CREST, [24.3, 45.62], OLT_DOWN, river(D, [24.85, 43.72], [22.4, 44.72])]);
add("dacia-malvensis-severan", "roman", 200, 245, "DACIA MALVENSIS", "Dacia Malvensis with the strip east of the Olt (c. 200 – c. 245)", [23.65, 44.45], "rome-dacia",
  "The frontier moved about 14 km east of the Olt to the Limes Transalutanus. English Wikipedia credits Septimius Severus; the Romanian article says work began in 107. The ruler uses the Severan date. Assigning the strip to this province is a convenience of the drawing.",
  [fort("Praetorium (of Mehadia)"), ...CREST, [24.3, 45.62], [24.9, 45.6], fort(...TRANSALUTAN), river(D, [24.97, 43.72], [22.4, 44.72])]);
add("dacia-malvensis-late", "roman", 246, 271, "DACIA MALVENSIS", "Dacia Malvensis after the strip east of the Olt was lost (c. 246 – 271)", [23.65, 44.45], "rome-dacia",
  "The Limes Transalutanus was probably given up under Philip the Arab, after Carpic attacks; the Romanian article says Roman troops later returned along part of it. Literary sources say Dacia was already lost under Gallienus (253 – 268), while the army and administration are usually withdrawn in 271 – 275.",
  [fort("Praetorium (of Mehadia)"), ...CREST, [24.3, 45.62], OLT_DOWN, river(D, [24.85, 43.72], [22.4, 44.72])]);
add("aureliana", "roman", 271, 285, "DACIA AURELIANA", "Dacia Aureliana, the new Dacia south of the Danube (271/275 – c. 285)", [23.1, 43.45], "rome-late",
  "Aurelian's replacement province, with its capital at Serdica. It ran along the Danube from about Orșova to the mouth of the Iskăr and south towards Scupi and Pautalia; the inland edges are estimates. Later split into Dacia Ripensis and Dacia Mediterranea.",
  [river(D, [22.45, 44.72], [24.46, 43.74]), [24.2, 43.2], [23.75, 42.55], [22.75, 42.15], [21.45, 41.98], [21.3, 42.5], [21.8, 43.4], [22.05, 44.2]]);
add("constantine", "roman", 328, 367, "ROMAN FOOTHOLD?", "Constantine's foothold north of the Danube (328 – c. 367); its extent is not known", [24.1, 44.1], "rome-late",
  "Constantine had bridged the Danube at Sucidava by 328, repaired the road to Romula and, in 336, beat the Goths north of the river and took the title Dacicus Maximus, which some scholars read as a partial reconquest. The bridge was gone by Valens's war of 367. No source read for this map says how far Roman control reached. Stopping it at the northern Brazda lui Novac is an assumption made for the drawing.",
  [river(D, [22.7, 44.55], [26.6, 44.07]), [26.5, 44.4], [26.02, 44.94], [24.767, 44.483], [22.75, 44.65]]);
/* The land Rome held after the first war. */
const HELD_102 = [[21.7, 45.4], [22.0, 45.7], [22.6, 45.75], [23.15, 45.72], [23.35, 45.45], [24.0, 45.4], [24.5, 45.2], [25.4, 45.05], [26.45, 45.22], [26.9, 45.65]];
add("rome-102", "roman", 102, 106, "HELD BY ROME", "Land held by Rome under the peace of 102 (102 – 106)", [23.5, 44.7], "rome-moesia",
  "The peace of 102 left Rome the eastern Banat, Oltenia, the Hațeg basin and part of the Muntenian plain, with forts as far as Buridava and Piroboridava. Only those names are sourced; the line joining them is an estimate. A garrison also stayed near Sarmizegetusa Regia, not shown as territory.",
  [river(D, [21.35, 44.85], [28.0, 45.32]), river("Siret", [27.95, 45.45], [27.35, 45.95]), fort("Piroboridava"), ...HELD_102.slice().reverse(), [21.55, 45.0]]);

add("moesia-early", "roman", 46, 85, "MOESIA", "Roman province of Moesia, before Domitian divided it (46 – c. 86)", [24.3, 43.35], "rome-moesia",
  "One province along the lower Danube until Domitian split it into an Upper and a Lower Moesia during the Dacian war of the 80s. The Danube and the coast are its edges here; the western and southern limits are approximate, and the date from which it held all of the Dobruja is simplified.",
  [river(D, [20.45, 44.83], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [27.9, 42.95]),
   [26.6, 42.8], [25.0, 42.75], [23.55, 43.15], [22.6, 42.5], [21.4, 42.1], [20.5, 42.6], [19.6, 43.9], [19.4, 44.9]]);
add("moesia", "roman", 86, 290, "MOESIA INFERIOR", "Roman province of Moesia Inferior", [26.1, 43.4], "rome-moesia",
  "North and east: the Danube and the coast. West and south limits are approximate.",
  [river(D, [23.5, 43.83], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.58, 43.74]), coast("Bulgaria", [28.58, 43.74], [27.9, 42.95]),
   [26.6, 42.8], [25.0, 42.75], [24.1, 42.8], [23.55, 43.15]]);
add("moesia-sup", "roman", 86, 271, "MOESIA SUPERIOR", "Roman province of Moesia Superior", [21.6, 43.7], "rome-moesia",
  "North: the Danube. The other limits are approximate.",
  [river(D, [20.45, 44.83], [23.5, 43.83]), [23.3, 43.2], [22.6, 42.5], [21.4, 42.1], [20.5, 42.6], [19.6, 43.9], [19.4, 44.9]]);
add("pannonia", "roman", 46, 400, "PANNONIA", "Roman Pannonia", [18.7, 46.2], "rome-moesia",
  "East: the Danube. The other limits run off the map and are approximate.",
  [river(D, [19.05, 47.5], [20.4, 44.83]), river("Sava", [20.4, 44.8], [16.5, 45.4]), [16.2, 46.8], [16.9, 47.7], [18.2, 47.75]]);
add("rome-south", "roman", 271, 602, "ROMAN EMPIRE", "Roman, later East Roman, lands south of the Danube", [24.7, 43.15], "rome-late",
  "North: the Danube frontier. The southern edge is only a frame for the map.",
  [river(D, [19.9, 45.2], [27.27, 44.12]), [27.95, 43.95], coast("Bulgaria", [28.58, 43.74], [27.7, 42.45]), [26.0, 42.2], [22.5, 42.1], [20.3, 43.0], [19.4, 44.8]]);
add("scythia", "roman", 290, 602, "SCYTHIA MINOR", "Scythia Minor, late Roman province (c. 290 – 7th c.)", [28.45, 44.55], "rome-late",
  "The Danube and the sea enclose it; the southern limit is approximate.",
  [river(D, [27.27, 44.12], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.58, 43.74]), [27.95, 43.95]]);

/* Peoples */
add("getae", "people", -650, -61, "GETAE", "Lands of the Getae (approximate)", [26.0, 44.35], "getae",
  "Ancient writers place the Getae on both banks of the lower Danube; Strabo says exact limits were unknown.",
  [[23.6, 43.85], [24.2, 44.6], [25.4, 45.0], [26.5, 45.35], [27.4, 45.75], river("Siret", [27.9, 45.55], [28.0, 45.4]), river(D, [28.2, 45.4], [28.7, 45.25]), [29.1, 44.9], coast("Romania", [28.9, 44.6], [28.58, 43.74]), [27.2, 43.2], [25.2, 43.2], [23.7, 43.35]]);
add("agathyrsi", "people", -600, -401, "AGATHYRSI", "Agathyrsi, described by Herodotus (approximate; their extent is unknown)", [24.1, 46.35], "agathyrsi",
  "No ancient writer gives a boundary; the outline marks the Mureș valley region usually associated with them.",
  [[22.6, 45.9], [23.2, 46.7], [24.6, 47.1], [25.4, 46.7], [25.3, 46.1], [24.2, 45.8]]);
add("celts", "people", -380, -150, "CELTS", "Celtic settlement in Transylvania and the north-west (4th – 2nd c. BC)", [23.55, 47.05], "celts",
  "Between the Someș and Mureș and out into the north-western plain; approximate.",
  [[21.9, 47.75], [22.9, 47.85], [24.2, 47.4], [24.9, 46.9], river("Mures", [24.6, 46.5], [23.3, 45.95]), [22.9, 46.5], [22.2, 46.9], [21.6, 47.3]]);
add("scythians", "people", -400, -100, "SCYTHIANS", "'Little Scythia' by the Danube mouths (approximate)", [28.35, 44.75], "scythians",
  "Ancient writers place Scythians in Dobruja, just south of the Danube mouths; the limits are approximate.",
  [river(D, [28.0, 44.5], [28.2, 45.4]), river(D + "+Bratul Sfintu Gheorghe", [28.2, 45.4], [29.6, 44.9]), coast("Romania", [29.6, 44.85], [28.8, 44.35]), [28.2, 44.35]]);
add("bastarnae", "people", -230, 250, "BASTARNAE", "Bastarnae, north and east of the Carpathians (approximate)", [27.9, 47.75], "bastarnae",
  "Placed from the Carpathians eastwards and down towards the delta; no firm limits, and no site is securely theirs.",
  [[25.6, 48.5], river("Dniester", [26.6, 48.5], [29.6, 46.8]), [29.4, 45.9], [28.5, 45.8], river("Prut", [28.2, 46.1], [26.9, 48.2]), [26.0, 48.0]]);
add("costoboci", "people", 100, 200, "COSTOBOCI", "Costoboci, between the Carpathians and the Dniester (approximate)", [26.2, 48.45], "costoboci",
  "Ancient writers disagree; a position north or north-east of Roman Dacia is the usual view.",
  [[24.2, 48.2], [24.8, 48.85], river("Dniester", [25.4, 48.9], [28.0, 48.4]), [27.3, 47.9], [25.9, 47.75], [24.9, 47.85]]);
add("carpi", "people", 140, 318, "CARPI", "Carpi, whom Ptolemy places between the Siret and the Prut", [27.25, 46.8], "carpi",
  "The Siret and the Prut follow Ptolemy's description; the northern end is approximate.",
  [river("Siret", [26.2, 47.75], [28.0, 45.45]), river("Prut", [28.2, 45.5], [26.9, 48.1]), [26.35, 48.0]]);
add("iazyges", "people", 40, 117, "IAZYGES", "Sarmatian Iazyges on the plain between the Danube and the Tisza", [20.0, 46.55], "sarmatians",
  "The Danube and the Tisza as the sources describe; in practice they ranged beyond the Tisza too.",
  [river(D, [19.1, 47.55], [20.3, 45.2]), river("Tisa", [20.28, 45.14], [20.18, 46.26]), ...TISZA_UP.slice(5).reverse(), [20.9, 47.4], [20.5, 47.8], [19.4, 47.85]]);
add("iazyges-118", "people", 118, 375, "IAZYGES", "Sarmatian Iazyges, with most of the Banat after 118", [20.1, 46.4], "sarmatians",
  "As before, with the Banat lowland added: English Wikipedia says Hadrian conceded most of the Banat to the Iazyges in 118. Other historians dispute how much Rome gave up.",
  [river(D, [19.1, 47.55], [21.35, 44.84]), [21.4, 45.2], [21.45, 45.6], [21.7, 46.0], river("Mures", [21.5, 46.15], [20.3, 46.2]), ...TISZA_UP.slice(5).reverse(), [20.9, 47.4], [20.5, 47.8], [19.4, 47.85]]);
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

add("goths", "people", 270, 376, "GOTHS (Tervingi)", "Gothic Tervingi north of the lower Danube (approximate)", [26.7, 45.9], "goths",
  "One estimate puts them between the Carpathians, the Olt, the Danube and the Prut; other accounts reach the Dniester.",
  [river("Olt", [24.4, 44.6], [24.85, 43.75]), river(D, [24.9, 43.75], [28.05, 45.3]), river("Prut", [28.2, 45.5], [26.9, 48.1]), [26.1, 47.9], [25.7, 47.0], [26.1, 46.0], [25.4, 45.45], [24.3, 45.2]]);
add("huns", "people", 376, 454, "HUNS", "Lands under Hunnic power north of the Danube (very approximate)", [22.3, 46.9], "huns",
  "A steppe empire without fixed borders; its base on the Hungarian plain is shown with the lands along the Danube.",
  [[18.6, 47.8], [20.5, 48.6], [23.5, 48.4], [26.0, 48.3], river("Prut", [27.0, 48.0], [28.2, 45.5]), river(D, [28.05, 45.3], [19.0, 47.75])]);
add("gepids", "people", 454, 567, "GEPIDS", "Gepid kingdom (454 – 567), approximate", [22.4, 46.55], "gepids",
  "Roughly between the Tisza, the Sava and the Carpathians.",
  [[22.32, 48.13], ...TISZA_UP.slice(3), river("Tisa", [20.18, 46.26], [20.28, 45.14]), river(D, [20.5, 44.85], [22.4, 44.7]), [22.9, 45.35], [24.4, 45.55], [25.7, 45.8], [25.8, 46.7], [24.9, 47.5], [23.6, 47.9]]);
add("avars", "people", 567, 650, "AVARS", "Avar power in the Carpathian Basin (approximate)", [19.9, 46.9], "avars",
  "Centred on the middle Danube and the Tisza; very few Avar finds come from east of the Carpathians.",
  [river(D, [17.7, 47.75], [19.05, 47.5]), [18.3, 46.2], river(D, [19.4, 45.25], [22.4, 44.7]), [23.0, 45.6], [24.9, 46.1], [24.7, 47.3], [22.8, 48.0], [20.4, 48.4], [18.2, 48.2]]);
add("slavs", "people", 500, 650, "SCLAVENI", "Sclaveni north and north-east of the lower Danube (approximate)", [26.9, 46.2], "slavs",
  "Sixth-century writers place them north of the Danube and towards the Dniester, with no exact limits.",
  [river(D, [23.0, 43.95], [28.05, 45.3]), river(D, [28.2, 45.4], [28.8, 45.3]), [29.5, 45.9], river("Dniester", [29.9, 46.5], [26.5, 48.5]), [25.7, 47.8], [25.6, 46.6], [26.0, 45.75], [24.5, 45.15], [23.1, 44.85]]);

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
for (const c of ["people_id", "basis"]) if (!cols.includes(c)) db.exec(`ALTER TABLE regions ADD COLUMN ${c} TEXT`);
const place = db.prepare("SELECT lon, lat FROM places WHERE name = ?");
const round = p => [+p[0].toFixed(3), +p[1].toFixed(3)];
function expand(t) {
  const out = [];
  for (const s of t.ring) {
    if (Array.isArray(s)) out.push(s);
    else if (s.river) out.push(...riverSlice(s));
    else if (s.coast) out.push(...coastSlice(s));
    else for (const n of s.forts) { const p = place.get(n); if (!p) throw new Error(t.id + ": no fort " + n); out.push([p.lon, p.lat]); }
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
db.exec("COMMIT");
console.log("regions:", db.prepare("SELECT count(*) n FROM regions").get().n);
for (const t of T) console.log(t.id.padEnd(14), JSON.parse(db.prepare("SELECT ring_json FROM regions WHERE id=?").get(t.id).ring_json).length, "points");
