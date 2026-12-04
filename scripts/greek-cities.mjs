// The mother cities Miletus and Heraclea Pontica, their daughter cities in reach of the map, and the colonists' voyages
// between them. Run from the project folder: node scripts/greek-cities.mjs, then build. It updates its own places by
// name and replaces the voyages table.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));
const W = t => "https://en.wikipedia.org/wiki/" + t;

/* [name, lon, lat, first year, major, text, sources]. A year given only by century is a convention, and the text says so. */
const CITIES = [
  ["Miletus", 27.278, 37.530, -700, 1, "A city of Ionia, on the Aegean coast of Asia Minor, and one of the most active founders of colonies in the Archaic age, above all around the Sea of Marmara and the Black Sea. On this map Histria, Apollonia, Tyras, Olbia, Odessos and Tomis were its daughters. The city is older than the year from which the map shows it.", [W("Miletus"), W("Histria_(ancient_city)")]],
  ["Heraclea Pontica", 31.415, 41.285, -560, 1, "A Greek city on the coast of Bithynia, today Karadeniz Ereğli, founded from Megara about 560 – 558 BC. It later founded colonies of its own on the Black Sea, Callatis and Chersonesus among them.", [W("Heraclea_Pontica")]],
  ["Apollonia Pontica", 27.695, 42.420, -610, 0, "Today Sozopol. Colonists from Miletus founded it in the 7th century BC, at first under the name Antheia. The year from which the map shows it is a convention within that century.", [W("Sozopol")]],
  ["Tyras", 30.350, 46.200, -600, 0, "A colony of Miletus near the mouth of the river Tyras, the Dniester, founded probably about 600 BC. Today Bilhorod-Dnistrovskyi.", [W("Tyras")]],
  ["Olbia", 31.904, 46.692, -610, 0, "A colony of Miletus on the Southern Bug, founded in the 7th century BC; its harbour became one of the main Black Sea outlets for grain. The year from which the map shows it is a convention within that century.", [W("Pontic_Olbia")]],
  ["Chersonesus", 33.493, 44.611, -500, 0, "A colony of Heraclea Pontica in the south-west of Crimea, by today's Sevastopol. Accounts date its foundation to the 6th or the 5th century BC; the map shows it from 500 BC.", [W("Chersonesus")]],
];

/* The way by sea. From Miletus: past Samos, Chios and Lesbos, through the Hellespont, the Propontis and the Bosporus. */
const OUT = [[27.15, 37.50], [26.85, 37.62], [26.47, 37.66], [26.30, 38.02], [25.72, 38.28], [25.68, 38.65], [25.62, 39.40], [25.85, 39.92], [26.19, 40.02], [26.31, 40.07], [26.38, 40.12], [26.38, 40.18], [26.45, 40.20], [26.55, 40.27], [26.70, 40.40], [26.95, 40.55], [27.50, 40.75], [28.40, 40.85], [28.95, 40.97], [29.01, 41.03], [29.06, 41.09], [29.09, 41.17], [29.15, 41.28]];
/* [id, mother, daughter, year founded, line after the common stretch] */
const MILETUS = [
  ["miletus-histria", "Histria", -630, [[29.45, 42.30], [29.45, 43.60], [29.20, 44.35], [28.84, 44.53]]],
  ["miletus-apollonia", "Apollonia Pontica", -610, [[28.60, 41.80], [28.15, 42.30], [27.72, 42.43]]],
  ["miletus-olbia", "Olbia", -610, [[30.10, 43.00], [31.00, 45.20], [31.15, 46.35], [31.50, 46.60], [31.88, 46.66]]],
  ["miletus-tyras", "Tyras", -600, [[29.80, 43.00], [30.40, 45.20], [30.75, 45.95], [30.52, 46.10], [30.37, 46.19]]],
  ["miletus-odessos", "Odessos", -570, [[28.80, 42.10], [28.40, 42.80], [28.20, 43.17], [27.95, 43.19]]],
  ["miletus-tomis", "Tomis", -550, [[29.30, 42.30], [29.35, 43.50], [28.98, 44.10], [28.68, 44.17]]],
];
const HERACLEA = [
  ["heraclea-callatis", "Callatis", -550, [[31.35, 41.40], [30.30, 42.35], [29.20, 43.35], [28.62, 43.81]]],
  ["heraclea-chersonesus", "Chersonesus", -500, [[31.55, 41.45], [32.35, 42.90], [33.10, 44.00], [33.45, 44.58]]],
];
/* How long after the founding year the ships are still shown on their way. */
const SAILING = 45;
/* The events that tell of these voyages: the map frames them. */
const TOLD = { "miletus-histria": "Histria is founded", "miletus-tomis": "Tomis and Callatis", "heraclea-callatis": "Tomis and Callatis" };
const NOTE = "The accounts of the cities name the mother city. The course drawn, the ships and the years they are shown are the map's own.";
/* The last year each city is drawn: Olbia and Tyras are given as abandoned in the (late) 4th century AD, the others go on past the map's end. */
const ENDS = { Olbia: 400, Tyras: 400 };

const db = open();
db.exec(`CREATE TABLE IF NOT EXISTS voyages (
  id TEXT PRIMARY KEY, mother TEXT NOT NULL, daughter TEXT NOT NULL, start_year INTEGER NOT NULL, end_year INTEGER NOT NULL,
  event_title TEXT, note TEXT NOT NULL, line_json TEXT NOT NULL)`);
db.exec("BEGIN");
const put = db.prepare(`INSERT INTO places (name, lon, lat, start_year, end_year, major, kind, source, info, info_sources) VALUES (?,?,?,?,?,?,'greek',?,?,?)
  ON CONFLICT(name) DO UPDATE SET lon=excluded.lon, lat=excluded.lat, start_year=excluded.start_year, end_year=excluded.end_year, major=excluded.major, source=excluded.source, info=excluded.info, info_sources=excluded.info_sources`);
for (const [n, lon, lat, from, major, text, src] of CITIES) put.run(n, lon, lat, from, ENDS[n] || 602, major, "position entered by hand from the city's known site", text, src.join("\n"));
db.exec("DELETE FROM voyages");
const add = db.prepare("INSERT INTO voyages VALUES (?,?,?,?,?,?,?,?)");
for (const [id, to, y, tail] of MILETUS) add.run(id, "Miletus", to, y, y + SAILING, TOLD[id] || null, NOTE, JSON.stringify([...OUT, ...tail]));
for (const [id, to, y, line] of HERACLEA) add.run(id, "Heraclea Pontica", to, y, y + SAILING, TOLD[id] || null, NOTE, JSON.stringify([[31.40, 41.31], ...line]));
db.exec("COMMIT");
console.log("cities:", CITIES.length, "voyages:", MILETUS.length + HERACLEA.length);
db.close();
