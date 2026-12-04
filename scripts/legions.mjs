// Legionary standards on the map: which legion had its base where, in which years. Rewrites the `standards` table.
//   node scripts/legions.mjs   (then npm run build)
// No flag of any of these legions survives. The page draws a red banner with the legion's number and, where a read page
// names one, its emblem. Only bases that a page dates are listed; a legion merely named at a fort gets no banner.
import { open } from "./db.mjs";

const W = t => "https://en.wikipedia.org/wiki/" + t.replaceAll(" ", "_");
const LEGIONS = {
  "I Italica": { num: "I", emblem: "boar", says: "a boar" },
  "II Adiutrix": { num: "II", emblem: "capricorn", says: "a capricorn and Pegasus" },
  "IV Flavia Felix": { num: "IV", emblem: "lion", says: "a lion" },
  "V Macedonica": { num: "V", emblem: "bull", says: "a bull, and also an eagle" },
  "VII Claudia": { num: "VII", emblem: "bull", says: "a bull" },
  "VIII Augusta": { num: "VIII", emblem: null, says: null },
  "XI Claudia": { num: "XI", emblem: "neptune", says: "Neptune, and the she-wolf with the twins" },
  "XIII Gemina": { num: "XIII", emblem: "lion", says: "a lion" },
};
// [legion, place, from, to, what to tell the reader about these years]
const BASES = [
  ["XIII Gemina", "Apulum", 106, 271, "Moved here by Trajan in 106 to garrison the new province, and stayed until it was given up."],
  ["XIII Gemina", "Ratiaria", 272, 400, "In the new Dacia south of the Danube after about 270. The year the banner stops is the map's choice; in the 400s the legion is placed in Egypt."],
  ["V Macedonica", "Oescus", 46, 62, "At Oescus from AD 6 to 62."],
  ["V Macedonica", "Oescus", 71, 101, "Back at Oescus from 71."],
  ["V Macedonica", "Troesmis", 107, 161, "Based at Troesmis after the Dacian Wars, until it left for the Parthian war."],
  ["V Macedonica", "Potaissa", 166, 271, "Based at Potaissa from 166. The page has it back at Oescus from 274; the map moves it with the withdrawal it dates to 271."],
  ["V Macedonica", "Oescus", 272, 500, "Back at Oescus after Dacia was given up (the page says from 274); the page says it stayed into the 5th century, with no exact last year."],
  ["I Italica", "Novae", 70, 430, "Based at Novae from 70; still on record on the Danube early in the 5th century."],
  ["VIII Augusta", "Novae", 46, 69, "Founded the fortress at Novae around 45 and held it until the civil war of 69."],
  ["XI Claudia", "Durostorum", 114, 400, "At Durostorum from before 114 until at least 395 – 425."],
  ["VII Claudia", "Viminacium", 58, 400, "At Viminacium from AD 58 until the 4th century."],
  ["IV Flavia Felix", "Singidunum", 86, 107, "Moved to Singidunum after the Dacian attack of 86."],
  ["IV Flavia Felix", "Bersobis", 108, 118, "Built its own fortress at Bersobis in Dacia in 108 and held it until 118 or 119."],
  ["IV Flavia Felix", "Singidunum", 119, 400, "Back at Singidunum from 118 or 119."],
  ["II Adiutrix", "Aquincum", 87, 400, "Made its base at Aquincum from 87 and returned after the Dacian Wars. The page gives no date for leaving; the banner stays while the map shows Aquincum."],
];
const SOURCES = { "I Italica": [W("Legio I Italica")], "II Adiutrix": [W("Legio II Adiutrix")], "IV Flavia Felix": [W("Legio IV Flavia Felix")],
  "V Macedonica": [W("Legio V Macedonica")], "VII Claudia": [W("Legio VII Claudia")], "VIII Augusta": [W("Legio VIII Augusta")],
  "XI Claudia": [W("Legio XI Claudia")], "XIII Gemina": [W("Legio XIII Gemina")] };
/* A base the legion's own page does not name also cites the page that does. */
const ALSO = { "XIII Gemina@Ratiaria": [W("Ratiaria")] };

const db = open();
db.exec(`CREATE TABLE IF NOT EXISTS standards (
  legion TEXT NOT NULL, numeral TEXT NOT NULL, emblem TEXT, emblem_says TEXT,
  place TEXT NOT NULL, start_year INTEGER NOT NULL, end_year INTEGER NOT NULL, note TEXT NOT NULL, source TEXT NOT NULL,
  PRIMARY KEY (legion, place, start_year))`);
db.exec("BEGIN");
db.exec("DELETE FROM standards");
const add = db.prepare("INSERT INTO standards VALUES (?,?,?,?,?,?,?,?,?)");
for (const [legion, place, from, to, note] of BASES) {
  if (!db.prepare("SELECT 1 FROM places WHERE name = ?").get(place)) throw new Error("no place " + place);
  const l = LEGIONS[legion];
  add.run(legion, l.num, l.emblem, l.says, place, from, to, note, [...SOURCES[legion], ...(ALSO[legion + "@" + place] || [])].join("\n"));
}
db.exec("COMMIT");
console.log("standards:", db.prepare("SELECT count(*) n FROM standards").get().n);
