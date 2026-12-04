// Roman forts and camps that the first import from Wikidata missed (it had no coordinates or no separate point for them).
// Edit here, then from the project folder: node scripts/forts.mjs && npm run build. Safe to run again.
// Texts and positions rest on the linked Wikipedia pages (read December 2026); units are in garrisons.mjs.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const ro = t => "https://ro.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_"));
const en = t => "https://en.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_"));
const MINUTE = "position from the Romanian Wikipedia infobox, given only to the minute of arc (within about 2 km)";
const SECOND = "position from the Romanian Wikipedia infobox";
const UNDATED = "The pages read give no dates for it; the map shows it for the years of Roman Dacia. The position is a rough one.";
const CAMP = "The page gives no date; as a marching camp it is shown here for the years of the Dacian Wars, which is this map’s assumption.";
/* Dacia is given up in 271 on this map (see dates.mjs). */
const DACIA = [107, 271], WARS = [101, 106];

/* [name, label or null, lon, lat, [from, to], how placed, text, sources] */
const FORTS = [
  ["Apoldu de Jos", null, 23.8167, 45.85, DACIA, MINUTE, `An auxiliary fort on the hill called Dealul Roștat at Apoldu de Jos, in Sibiu county. ${UNDATED}`, [ro("Castrul roman de la Apoldu de Jos")]],
  ["Brusturi", null, 23.2243, 47.1602, DACIA, SECOND, "A stone auxiliary fort at the spot called “La ruine” at Brusturi, in Sălaj county, on the right side of the Agrij valley, 400 m from the last houses towards Romita. The page read gives no dates for it; the map shows it for the years of Roman Dacia. The fort of Certinae at Romita is described as about 1 km from Brusturi, and the points here lie close together; their positions are not settled.", [ro("Castrul roman de la Brusturi"), ro("Castrul roman Certinae")]],
  ["Bucium (Roman fort)", "Bucium", 23.1667, 45.7333, DACIA, MINUTE, `A Roman fort of about 160 by 160 m at Piatra Grădiștii, at Bucium in Hunedoara county, used in the 2nd and 3rd centuries.`, [ro("Castrul roman de la Bucium"), en("Castra of Bucium")]],
  ["Colțești", null, 23.55, 46.4167, DACIA, MINUTE, `A stone auxiliary fort at Colțești, in Alba county. The Romanian page says the medieval castle was built over its ruins, a statement it marks as lacking a source. ${UNDATED}`, [ro("Castrul roman de la Colțești")]],
  ["Constantin Daicoviciu", null, 22.1333, 45.5333, DACIA, MINUTE, `A stone auxiliary fort at the spot called Cetate in Constantin Daicoviciu (formerly Căvăran), in Caraș-Severin county. ${UNDATED}`, [ro("Castrul roman de la Constantin Daicoviciu")]],
  ["Densuș (Roman fort)", "Densuș", 22.7883, 45.5811, DACIA, "position from Wikidata and the English Wikipedia", "A Roman fort at Densuș in Hunedoara county, by a Dacian settlement that was older than the conquest and lived on under Roman rule. The English page says that neither the date the fort was built nor the date it was given up is known; the map shows it for the years of Roman Dacia.", [en("Castra of Densuș")]],
  ["Fizești", null, 23.0833, 45.5333, WARS, MINUTE, `A small marching camp of about 70 by 45 m, with a bank of earth and a palisade, at Fizești in Hunedoara county. ${CAMP} In those years it stood in enemy country, outside any province.`, [ro("Castrul roman de la Fizești")]],
  ["Gurghiu", "Capora? (Gurghiu)", 24.85, 46.7667, DACIA, MINUTE, `An auxiliary fort at Gurghiu in Mureș county; the medieval castle of Gurghiu rose on its ruins. The Romanian page says some sources hold that its name was Capora, without naming them; hence the question mark on the map. ${UNDATED}`, [ro("Castrul roman de la Gurghiu")]],
  ["Moldova Nouă", null, 21.6667, 44.7333, DACIA, MINUTE, `A stone auxiliary fort at Moldova Nouă on the Danube, in Caraș-Severin county. ${UNDATED} It falls a few kilometres outside the province drawn on the map, which is within what so rough a position and an estimated edge can tell.`, [ro("Castrul roman de la Moldova Nouă")]],
  ["Odorheiu Secuiesc (Roman fort)", "Odorheiu Secuiesc", 25.2963, 46.3057, DACIA, "position from Wikidata and the English Wikipedia", `A stone auxiliary fort at Odorheiu Secuiesc in Harghita county, with a settlement nearby, given up in the 3rd century. The English page dates its building to the 1st century, before the province was made; the map shows it from 107.`, [ro("Castrul roman de la Odorheiu Secuiesc"), en("Castra of Odorheiu Secuiesc")]],
  ["Rucăr", null, 25.1667, 45.3833, [107, 245], MINUTE, "A fort of earth and timber at the spot called Scărișoara at Rucăr, in Argeș county, on the road to the Bran pass. The pages read give no dates for it. The map ends it in 245, because the Romanian page on the Limes Transalutanus says that road was given up when the Romans came back to the line. The position is a rough one.", [ro("Castrul roman de la Rucăr")]],
  ["Sebeș", null, 23.5667, 45.95, DACIA, MINUTE, `A stone auxiliary fort near Sebeș, in Alba county. ${UNDATED}`, [ro("Castrul roman de la Sebeș")]],
  ["Șapca Verde (Cluj)", null, 23.5, 46.8333, DACIA, MINUTE, `A stone auxiliary fort at the spot called Șapca Verde, listed under Cluj-Napoca. A bronze military diploma of the time of Hadrian was found there. ${UNDATED}`, [ro("Castrul roman de la Sapca verde")]],
  ["Vârtop (Bumbești-Jiu)", null, 23.3818, 45.1664, [102, 105], SECOND, "A fort of earth and timber of about 126 by 115 m at Vârtop, on the left bank of the Jiu at Bumbești-Jiu, guarding the entrance to the Jiu gorge. The Romanian page says it was built and used between the two Dacian Wars and then given up.", [ro("Situl arheologic din epoca romană de la Bumbești Jiu - \"Vârtop\"")]],
  ["Zalău", null, 23.0333, 47.1833, WARS, MINUTE, `A marching camp of about 366 by 187 m, with a bank of earth and a palisade, on the plateau of Dealul Lupului in the Valea Mâții quarter of Zalău. ${CAMP}`, [ro("Castrul roman de la Zalău")]],
];

const db = open();
const put = db.prepare(`INSERT INTO places (name, label, lon, lat, start_year, end_year, major, kind, source, info, info_sources) VALUES (?,?,?,?,?,?,0,'fort',?,?,?)
  ON CONFLICT(name) DO UPDATE SET label=excluded.label, lon=excluded.lon, lat=excluded.lat, start_year=excluded.start_year, end_year=excluded.end_year, source=excluded.source, info=excluded.info, info_sources=excluded.info_sources`);
db.exec("BEGIN");
for (const [name, label, lon, lat, [from, to], source, info, sources] of FORTS) put.run(name, label, lon, lat, from, to, source, info, sources.join("\n"));
db.exec("COMMIT");
console.log("forts", FORTS.length);
db.close();
