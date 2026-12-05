// The two capitals the story keeps pointing to. Both lie outside the home view: the map shows them when an event
// pulls it back or the reader moves there. Their symbols are pictures from data/icons for the reader's eye.
// Edit here, then from the project folder: node scripts/capitals.mjs && npm run build. Safe to run again.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const wp = (...t) => t.map(x => "https://en.wikipedia.org/wiki/" + x).join("\n");

/* [name, lon, lat, from, to, how placed, text, sources] */
const CAPITALS = [
  ["Rome", 12.49, 41.89, -753, 700, "the city centre, by the Colosseum",
    "The capital of the Roman state. Romans counted its years from a legendary founding in 753 BC and celebrated its thousandth birthday in 248. What the Dacian wars won paid for Trajan’s Forum; in the 270s Aurelian began a wall of 19 km round the city. The map starts the point at the legendary date.",
    wp("Secular_Games", "Philip_the_Arab", "Trajan%27s_Forum", "Aurelian_Walls")],
  ["Constantinople", 28.97, 41.01, 330, 700, "the old city of Istanbul",
    "Constantine refounded the town of Byzantium as his capital in 330, calling it New Rome. It remained the capital of the eastern empire, which ruled Dobruja and the bridgeheads on the Danube; it is today’s Istanbul.",
    wp("Constantinople")],
];

const db = open();
const put = db.prepare(`INSERT INTO places (name, lon, lat, start_year, end_year, major, kind, source, info, info_sources) VALUES (?,?,?,?,?,1,'capital',?,?,?)
  ON CONFLICT(name) DO UPDATE SET lon=excluded.lon, lat=excluded.lat, start_year=excluded.start_year, end_year=excluded.end_year, major=1, kind='capital', source=excluded.source, info=excluded.info, info_sources=excluded.info_sources`);
db.exec("BEGIN");
for (const c of CAPITALS) put.run(...c);
db.exec("COMMIT");
console.log("capitals", CAPITALS.length);
db.close();
