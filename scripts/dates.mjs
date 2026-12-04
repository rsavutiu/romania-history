// Corrections to the dates and positions of places, most of them first imported from Wikidata with the blanket years
// 107 - 275. Run after forts.mjs, then the build:  node scripts/dates.mjs && npm run build. Safe to run again.
// The reasons rest on the Wikipedia pages each point cites (read December 2026); the texts are in site-info.mjs.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

/* The one rule for Aurelian's withdrawal, usually put in 271 - 275: the map takes the traditional 271, for the
   provinces and for their forts and towns alike. A place goes on longer only where its own page says so. */
const WITHDRAWAL = 271;

/* [name, from or null (keep), to or null (keep), why] */
const YEARS = [
  /* Held only under Trajan: the lands north of the lower Danube were given up at the start of Hadrian's reign. */
  ["Drajna de Sus", null, 117, "latest coins 116 - 117"],
  ["Pietroasele", null, 117, "given up early under Hadrian (used again later; see its text)"],
  ["Piroboridava", null, 117, "outside the province from 118; no page gives a later Roman phase"],
  ["Ploiești", null, 117, "built and given up in the 2nd century; outside the province from 118"],
  ["Sfârleanca", null, 117, "no date given; outside the province from 118"],
  ["Târgșoru Vechi", null, 117, "no date given; outside the province from 118"],
  ["Centum Putei", null, 117, "Romanian infobox: until 118, the year the Banat was cut back"],
  /* War camps: no page gives them a life after the conquest. */
  ["Chitid", 101, 106, "marching camp, 101/102 - 106?"],
  ["Târsa", 101, 106, "temporary camp of the Dacian Wars"],
  ["Jigorul Mare", 101, 106, "marching camp of the Dacian Wars"],
  ["Bumbești-Jiu", 101, 106, "marching camp of the time of the wars"],
  ["Ighiu", 101, 106, "features of a marching camp, date uncertain"],
  /* The line east of the Olt. */
  /* South of the stretch given up for good, each fort keeps its page's own years; the line was lost for 246 - 247. */
  ["Albota", 162, WITHDRAWAL, "built after 161"],
  ["Albești", 201, WITHDRAWAL, "a fort of the 3rd century"],
  ["Putineiu", 150, 250, "occupied from the middle of the 2nd to the middle of the 3rd century"],
  ["Roșiorii de Vede", 150, 250, "occupied from the middle of the 2nd to the middle of the 3rd century"],
  ...["Băneasa", "Crâmpoia", "Fâlfani", "Gresia", "Izbășești", "Poiana", "Purcăreni", "Salcia", "Săpata de Jos", "Săpata de Jos (1)", "Urluieni"].map(n => [n, null, WITHDRAWAL, "on the line east of the Olt"]),
  ["Rucăr", null, 245, "northern stretch, not taken back"],
  ["Jidava", 190, 245, "stone fort of 190 - 211, burned 244 - 246, on the northern stretch that was not taken back"],
  ["Jidava earth fort", null, 245, "northern stretch, not taken back"],
  ["Voinești", null, 245, "northern stretch, not taken back"],
  ["Drumul Carului", null, 245, "northern stretch, not taken back; given up around 250"],
  /* The west. */
  ["Aradul Nou", null, 199, "given up in the 2nd century"],
  ["Cenad", null, 210, "Morisena: the fort probably lasted until the early 3rd century"],
  /* Places a page keeps in use after the withdrawal. "4th century" is given the earliest year it allows. */
  ["Bulci", null, 300, "2nd to 4th century"],
  ["Duleu - Odăi", null, 300, "built in the 2nd century, given up in the 4th"],
  ["Tirighina-Bărboși", null, 300, "late 3rd century or 4th: the pages disagree"],
  ["Dierna", null, 383, "coins of Gratian, 375 - 383"],
  ["Hinova", 280, 420, "built in the 3rd or 4th century, left early in the 5th; the years are the map's choice"],
  ["Drobeta", null, 602, "used into the early 7th century; probably destroyed about 600"],
  ["Carsium", null, 602, "later phases run to the 6th century"],
  /* Never finished: ordered in 373. */
  ["Göd-Bócsaújtelep", 373, 375, "begun under Valentinian I and never garrisoned"],
];

const db = open();
db.exec("BEGIN");
const gone = db.prepare("UPDATE places SET end_year = ? WHERE end_year = 275").run(WITHDRAWAL).changes;
const set = db.prepare("UPDATE places SET start_year = coalesce(?, start_year), end_year = coalesce(?, end_year) WHERE name = ?");
for (const [name, from, to] of YEARS) if (set.run(from, to, name).changes !== 1) throw new Error("no place " + name);

/* Largiana stood about 7 km off: both the English and the Romanian page put it at Românași. */
db.prepare("UPDATE places SET lon = 23.1752, lat = 47.0993, source = 'position from the Romanian Wikipedia infobox' WHERE name = 'Largiana'").run();
/* "Cășei" was a second point for the fort Samum at Cășeiu (Wikidata Q42844616), placed some 65 km to the south. */
db.prepare("DELETE FROM places WHERE name = 'Cășei' AND source_id = 'Q42844616'").run();

/* The legion's banner follows the same withdrawal year (its page has it back at Oescus from 274): see legions.mjs. */
db.prepare("UPDATE events SET body = ? WHERE title = 'The Limes Transalutanus'").run(
  "A second line of forts and earthworks runs east of the Olt river across the Wallachian plain. Septimius Severus is often credited with it around AD 200, but several of its forts are dated to the 2nd century. It was probably given up under Philip the Arab, and partly taken back.");
/* Dierna has no entry in site-info.mjs, so its note is added here, once. */
const NOTE = "North of the Danube, it is drawn outside the provinces once Dacia is given up.";
db.prepare("UPDATE places SET info = info || char(10, 10) || ? WHERE name = 'Dierna' AND instr(info, ?) = 0").run(NOTE, NOTE);
/* The long text of the same event described the map's older drawing. */
const ev = db.prepare("SELECT details FROM events WHERE title = 'The Limes Transalutanus'").get();
const paras = ev.details.split("\n\n");
paras[paras.length - 1] = "An English account of the province says Septimius Severus moved the eastern frontier about 14 km beyond the Olt and completed the line, with 14 forts over some 225 km from Poiana on the Danube northwards. The map follows the earlier dating and holds the strip from 118; it gives it up in 246, and from 248, a year of its own choosing, shows the Romans back on the line without the northern road to the Bran pass.";
db.prepare("UPDATE events SET details = ?, date_label = 'date debated, 2nd century to c. AD 200' WHERE title = 'The Limes Transalutanus'").run(paras.join("\n\n"));
db.exec("COMMIT");
console.log("withdrawal year applied to", gone, "places; own years", YEARS.length);
db.close();
