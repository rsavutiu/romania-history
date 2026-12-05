// One event for every people that appears on the map, moves on it, or is drawn for the last time. Edit the lists here and run
// `node scripts/people-events.mjs` from the project folder, then build. It replaces every event that has a people_id.
import path from "node:path"; import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs"))); const db = open();
const W = t => "https://en.wikipedia.org/wiki/" + t;
const eras = db.prepare("select id,start_year s from eras order by sort").all();
const era = y => eras.filter(e => e.s <= y).at(-1).id;
const region = id => { const r = db.prepare("select * from regions where id=?").get(id); if (!r) throw new Error("region " + id); return r; };
const move = id => { const m = db.prepare("select * from moves where id=?").get(id); if (!m) throw new Error("move " + id); return m; };
db.exec("delete from events where people_id is not null");
const ins = db.prepare("insert into events (era_id,start_year,date_label,title,place,lon,lat,body,details,sources,icon,sort,view_region,people_id,move_id) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
let n = 0;
const add = (y, date, title, place, lon, lat, body, details, src, icon, sort, view, who, mv) => { ins.run(era(y), y, date, title, place, lon, lat, body, details, src, icon, sort, view, who, mv); n++; };
const CONV = "The outline is a reconstruction. The year it is first drawn is the map's own choice within what is known, not a recorded arrival.";
/* [region, date label, title, place, body, sources] */
const APPEAR = [
  ["thracians-early", "2nd millennium BC", "Thracians south of the Danube", "south of the lower Danube", "Thracian peoples had settled in the eastern Balkans by the 2nd millennium BC. Where their ancestors came from is uncertain: one theory brings them from the steppe to the north-east, and the arrow shows that theory.", [W("Thracians")]],
  ["illyrians", "c. 1000 BC", "Illyrians in the western Balkans", "western Balkans", "Ancient writers called the peoples of the western Balkans Illyrians. The name may never have been one people's own.", [W("Illyrians")]],
  ["cimmerians", "c. 900 BC", "Cimmerians on the steppe", "Pontic steppe", "Iranic nomads of the Pontic and Caspian steppe. They left no writing; Assyrian records and Greek writers tell what is known.", [W("Cimmerians")]],
  ["sigynnae", "c. 800 BC", "Sigynnae on the Hungarian plain", "Hungarian plain", "An obscure nomadic people of the Scythian cultures who settled on the Pannonian steppe in the 9th or 8th century BC.", [W("Sigynnae")]],
  ["agathyrsi", "c. 700 BC", "Agathyrsi in Transylvania", "Transylvania", "Herodotus describes the Agathyrsi; modern accounts have them move from the steppe into the eastern Carpathian lands after pressure from the Scythians.", [W("Agathyrsi")]],
  ["getae", "7th c. BC", "The lands of the Getae", "lower Danube", "Thracian-speaking Getae lived on both banks of the lower Danube. They are first recorded in 514 or 513 BC; the map draws their lands from earlier.", [W("Getae")]],
  ["ploughmen", "7th c. BC", "Farmers of the forest-steppe", "between the Dniester and the Dnieper", "Herodotus, writing later, places farming 'Scythians' north of the nomads, between the Dniester and the Dnieper.", [W("Chernoles_culture"), W("Neuri")]],
  ["neuri", "c. 550 BC", "The Neuri to the north", "upper Southern Bug", "Herodotus places the Neuri north of the Scythians. Only their southern edge comes onto this map.", [W("Neuri")]],
  ["odrysae", "c. 470 BC", "The Odrysian kingdom", "Thrace", "After the Persians withdrew from Europe in 480 and 479 BC the Odrysians built the first large Thracian state.", [W("Odrysian_kingdom")]],
  ["triballi", "c. 430 BC", "The Triballi", "between the Morava and the Iskar", "The Triballi, whom most ancient writers counted as Thracians, killed the Odrysian king Sitalces in 424 BC.", [W("Triballi")]],
  ["scythians", "c. 400 BC", "Scythians by the Danube mouths", "Dobruja", "Ancient writers place Scythians just south of the Danube mouths, in the district they called Little Scythia.", [W("Scythians")]],
  ["odrysae-seuthes", "c. 330 BC", "Seuthes III revives a Thracian state", "Seuthopolis", "About 330 BC Seuthes III revived a smaller Odrysian state around his new town of Seuthopolis, near Kazanlak.", [W("Odrysian_kingdom")]],
  ["lysimachus", "323 BC", "Lysimachus takes over Thrace", "western Black Sea coast", "Lysimachus, one of Alexander's bodyguards, became governor of Thrace in 323 BC and later called himself king.", [W("Lysimachus"), W("Odrysian_kingdom")]],
  ["thracians-late", "c. 280 BC", "Thracian kings south of the Haemus", "south of the Haemus", "After Lysimachus and Seuthes III, Thracian kings still ruled south of the Haemus.", [W("Thracians"), W("Odrysian_kingdom")]],
  ["getae-late", "44 BC", "Getic and Thracian rulers after Burebista", "south of the lower Danube", "After Burebista the lands between the Danube and the Haemus were held by Getic and Thracian rulers.", [W("Getae"), W("Burebista")]],
  ["dacians-early", "c. 300 BC", "Dacians in the Carpathian lands", "Carpathians", "The people of the Carpathian lands whom Roman writers later called Dacians. The map draws them from about this time.", [W("Dacians")]],
  ["triballi-late", "c. 279 BC", "The Triballi are pushed east", "between the Ciabrus and the Utus", "About 279 BC the Celtic Scordisci beat the Triballi and pushed them east.", [W("Triballi")]],
  ["thrace-client", "c. 20 BC", "Thrace becomes a client kingdom of Rome", "Thrace", "About 20 BC the Odrysian kingdom of Thrace became a client kingdom of Rome.", [W("Odrysian_kingdom"), W("Thracians")]],
  ["quadi", "c. AD 20", "The Quadi north of the Danube", "western Slovakia", "A Germanic people had a kingdom centred in today's western Slovakia from about AD 20.", [W("Quadi")]],
  ["costoboci", "2nd c. AD", "The Costoboci", "between the Carpathians and the Dniester", "A people placed between the Carpathians and the Dniester; ancient writers disagree about where.", [W("Costoboci")]],
  ["cotini", "AD 1st – 3rd c.", "The Cotini in the Slovak mountains", "mountains of Slovakia", "A Celtic-speaking people, subject to the Quadi and known as ironworkers. They are recorded from the time of Augustus; the map draws them from 101.", [W("Cotini")]],
  ["anartes", "2nd c. AD", "Anartes and Taurisci in the north", "northern Carpathians", "Ptolemy names the Anartes and Taurisci in the northern part of what had been Decebalus' kingdom.", [W("Free_Dacians")]],
  ["dacii-mari", "from AD 107", "Dacians outside the province", "Crișana and Satu Mare", "After the conquest, Dacians went on living outside the Roman province, among them those whom modern writers call the Great Dacians of the north-west.", [W("Free_Dacians"), "https://ro.wikipedia.org/wiki/Dacii_liberi"]],
  ["getae-muntenia", "from AD 118", "Free Getae in Muntenia", "Muntenia", "East of the Roman frontier, in Muntenia, lived Getae outside the province; a Sarmatian minority probably ruled over them.", [W("Free_Dacians"), "https://ro.wikipedia.org/wiki/Dacii_liberi"]],
  ["gepids-early", "3rd c. AD", "The Gepids appear", "north-eastern Carpathian Basin", "The Gepids are first mentioned in the 3rd century.", [W("Gepids")]],
  ["goths", "c. AD 270", "Gothic Tervingi north of the lower Danube", "north of the lower Danube", "In the later 3rd century Gothic Tervingi held lands north of the lower Danube.", [W("Thervingi")]],
  ["greuthungi", "c. AD 290", "The Greuthungi on the steppe", "east of the Dniester", "The Greuthungi were a Gothic people between the Dniester and the Don. They are securely recorded only from 369; drawing them from 290 is a convenience.", [W("Greuthungi")]],
  ["taifali", "c. AD 291", "The Taifali on the Danube", "Oltenia", "From the late 3rd century the Taifali settled on the Danube with the Goths, and from 291 were allied with the Tervingi.", [W("Taifals")]],
  ["bulgars", "late 5th c.", "Bulgars and Kutrigurs on the steppe", "western steppe", "Turkic semi-nomadic tribes of the Pontic and Caspian steppe; in the 6th century the Kutrigurs held its western part.", [W("Bulgars"), W("Kutrigurs")]],
  ["antes", "c. AD 500", "The Antes", "north-western Black Sea lands", "An early Slavic polity of the 6th century, first mentioned in 518.", [W("Antes_people")]],
];
/* An older theory of where the Thracians came from, drawn as a line of march with their first appearance. */
db.prepare("insert or replace into moves (id,people_id,label,certainty,start_year,end_year,note,sources,riders,region_id,stops_json) values (?,?,?,?,?,?,?,?,?,?,?)").run(
  "thracians-arrive", "thracians", "Thracian ancestors (one theory)", "proposed", -2000, -1900,
  "The origin of the Thracians is uncertain. It is generally proposed that they formed from a mix of the people already in the Balkans and Indo-European newcomers. One theory has their ancestors arrive from the north-east in three waves: in the late Neolithic, the early Bronze Age and about 1200 BC. The line shows only that theory; its path and years are placed by hand.",
  W("Thracians"), "", "thracians-early", JSON.stringify([[-2080, 33.6, 47.4], [-2060, 30.8, 46.6], [-2040, 28.5, 45.5], [-2020, 27.9, 44.4], [-2000, 26.1, 43.15]]));
const ARRIVAL = { "thracians-early": ["thracians-arrive", "Their origin is uncertain. It is generally proposed that a Thracian people formed from a mix of the earlier inhabitants and Indo-Europeans, from the time of the Indo-European expansion of the early Bronze Age. According to one theory their ancestors came from the north-east in three waves: in the late Neolithic, the early Bronze Age and about 1200 BC. The archaeologist Leo Klejn links the first Thracians with the multi-cordoned ware culture, pushed out of Ukraine by the Timber-grave (Srubnaya) culture. The arrow on the map shows this movement from the north-east as a theory: its path is placed by hand."] };
for (const [id, date, title, place, body, src] of APPEAR) {
  const r = region(id), [mv, more] = ARRIVAL[id] || [null, ""];
  add(r.start_year, date, title, place, r.label_lon, r.label_lat, body, [r.basis, more, CONV].filter(Boolean).join("\n\n"), src.join("\n"), "village", 5, id, r.people_id, mv);
}
/* [region, date label, title, place, body, sources]: the last year the area is on the map */
const LAST = [
  ["cimmerians", "mid-7th c. BC", "The Cimmerians leave the map", "Pontic steppe", "The Scythians displaced the Cimmerians. The map draws them on the steppe for the last time.", [W("Cimmerians"), W("Scythians")]],
  ["sigynnae", "c. 400 BC", "Last of the Sigynnae", "Hungarian plain", "Herodotus, in the 5th century BC, tells of the Sigynnae. The map stops drawing them here; that is not a record of what became of them.", [W("Sigynnae")]],
  ["neuri", "c. 400 BC", "The Neuri fade from view", "upper Southern Bug", "What is told of the Neuri here comes from Herodotus. The map stops drawing them after his century; that is not a record of their end.", [W("Neuri")]],
  ["agathyrsi", "early 4th c. BC", "Last of the Agathyrsi here", "Transylvania", "The map stops drawing the Agathyrsi in Transylvania. The year is the map's own: it is not a recorded departure.", [W("Agathyrsi")]],
  ["odrysae", "342 – 340 BC", "Philip II conquers the Odrysians", "Thrace", "After splitting into three, the Odrysian kingdom was conquered by Philip II of Macedon in 342 to 340 BC.", [W("Odrysian_kingdom")]],
  ["lysimachus", "281 BC", "Lysimachus falls", "Thrace", "Lysimachus died in battle in 281 BC, and his rule in Thrace ended with him.", [W("Lysimachus")]],
  ["odrysae-seuthes", "early 3rd c. BC", "The state of Seuthes fades", "Seuthopolis", "The small Odrysian state around Seuthopolis faded in the first half of the 3rd century BC.", [W("Odrysian_kingdom")]],
  ["scythia-pontic", "early 3rd c. BC", "The Scythian kingdom collapses", "Pontic steppe", "The Scythian kingdom of the steppe collapsed in the early 3rd century BC under Sarmatian pressure.", [W("Scythians")]],
  ["ploughmen", "3rd c. BC", "The forest-steppe farmers are no longer drawn", "between the Dniester and the Dnieper", "The map stops drawing the farming peoples of the forest-steppe. This is where the picture runs out, not a recorded end.", [W("Chernoles_culture"), W("Neuri")]],
  ["celts", "c. 150 BC", "The Celts of Transylvania fade", "Transylvania", "The map stops drawing a Celtic area in Transylvania. Whether the Celts were driven out or merged with the Dacians is debated.", [W("Celts_in_Transylvania")]],
  ["scythians", "c. 100 BC", "Little Scythia is no longer drawn", "Dobruja", "The map stops drawing Scythians in Dobruja. The name Little Scythia stayed with the district, and Rome later gave it to a province.", ["https://ro.wikipedia.org/wiki/Scythia_Minor", W("Scythians")]],
  ["getae", "c. 60 BC", "The Getae and Burebista's state", "lower Danube", "The map ends this separate area for the Getae in the time of Burebista, whose state it draws instead north of the river. The people did not disappear.", [W("Getae"), W("Burebista")]],
  ["illyrians", "early 1st c. AD", "Illyria under Roman provinces", "western Balkans", "Rome's provinces take the place of the broad Illyrian zone on the map. The Illyrian peoples did not vanish with it.", [W("Illyrians")]],
  ["triballi-late", "early 1st c. AD", "The Triballi area ends on the map", "between the Ciabrus and the Utus", "The map stops drawing a separate Triballi area as Rome organises Moesia. They did not vanish: Ptolemy, in the 2nd century, still gives them land between the Ciabrus and the Utus.", [W("Triballi")]],
  ["getae-late", "early 1st c. AD", "Rome organises Moesia over the Getae", "south of the lower Danube", "The map stops drawing the Getic and Thracian rulers between the Danube and the Haemus as Rome organises the province of Moesia under Augustus.", [W("Getae")]],
  ["scordisci-great", "early 1st c. AD", "The Scordisci as Rome's allies", "Sava and Danube", "After Tiberius' campaign, probably in 14 BC, the Scordisci appear only as allies of Rome. The map stops drawing their own area.", [W("Scordisci")]],
  ["celts-plain", "c. AD 20", "The Celtic zone on the plain fades", "middle Danube", "The map stops drawing a Celtic zone on the middle Danube. The date is the map's convention.", [W("Celts_in_Transylvania")]],
  ["thrace-client", "AD 45 – 46", "Claudius annexes Thrace", "Thrace", "In AD 46 Claudius ended the client kingdom and made Thrace a province.", [W("Thracians"), W("Odrysian_kingdom")]],
  ["anartes", "c. AD 200", "Anartes and Taurisci are no longer drawn", "northern Carpathians", "Little is known about them beyond Ptolemy. The map stops drawing them here; the year is its own, not a recorded end.", [W("Free_Dacians")]],
  ["costoboci", "c. AD 175", "The Costoboci lose their land", "between the Carpathians and the Dniester", "Soon after 170 the Vandal Astingi conquered the land of the Costoboci, and the map stops drawing them. The year is approximate, and this is not a record of the end of the people.", [W("Costoboci"), W("Hasdingi")]],
  ["cotini", "mid-3rd c.", "The Cotini drop out of the record", "mountains of Slovakia", "The Cotini are recorded until the mid-3rd century.", [W("Cotini")]],
  ["bastarnae", "mid-3rd c.", "The Bastarnae are no longer drawn", "east of the Carpathians", "The map stops drawing the Bastarnae in the middle of the 3rd century. This is its own cut-off, not a recorded end of the people.", [W("Bastarnae")]],
  ["roxolani", "c. AD 260", "The Roxolani leave the Bărăgan", "eastern Wallachian plain", "About the time the Roxolani are recorded attacking Pannonia, the map stops drawing them on the Wallachian plain.", [W("Roxolani")]],
  ["dacii-mari", "c. AD 270", "The free Dacian areas end on the map", "north of the Danube", "From here the map no longer draws separate areas for free Dacians. That is a choice about what to draw, not evidence that the Dacians vanished.", [W("Free_Dacians")]],
  ["sarmatia", "mid-3rd c.", "The Sarmatian steppe gives way", "western steppe", "In the 3rd century the Goths broke Sarmatian power on this steppe, and by 250 they had moved into western Ukraine. From 250 the map draws the Chernyakhov culture there instead, a mix that included Sarmatian people: they did not simply disappear.", [W("Sarmatians"), W("Carpi_(people)"), W("Chernyakhov_culture")]],
  ["carpi", "AD 318", "The Carpi fade out", "east of the Carpathians", "Many Carpi had been moved into the empire about AD 300; how many remained is disputed. The map stops drawing them here.", [W("Carpi_(people)")]],
  ["iazyges-late", "AD 375", "The Sarmatian plain as the Huns come", "between the Danube and the Tisza", "From 376 the map shades Hunnic power over the plain. Late 4th-century writers still name Sarmatian peoples there, the Argaragantes and Limigantes: they did not simply disappear.", [W("Iazyges"), W("Huns")]],
  ["quadi", "c. AD 400", "The Quadi leave the record", "western Slovakia", "The Quadi are prominent in Greek and Roman records until about 400.", [W("Quadi")]],
  ["huns-late", "AD 469", "The end of the western Huns", "lower Danube", "After Dengizich was killed in 469 the Huns seem to have been absorbed by other groups such as the Bulgars.", [W("Huns"), W("Dengizich")]],
];
for (const [id, date, title, place, body, src] of LAST) { const r = region(id); add(r.end_year, date, title, place, r.label_lon, r.label_lat, body, `This is the last year the area is on the map. ${r.basis}`, src.join("\n"), "village", 8, id, r.people_id, null); }
/* [move, date label, title, place, stop shown by the marker]. Moves that an older event already tells are left to it. */
const MOVES = [
  ["scythians-arrive", "c. 700 BC", "The Scythians reach the steppe", "Pontic steppe", 2],
  ["cimmerians-east", "c. 750 – 700 BC", "The Cimmerians leave the steppe", "Pontic steppe", 0],
  ["celts-east", "4th c. BC", "Celts push into the Carpathian lands", "western plain", 3],
  ["scythians-ateas", "c. 360 – 339 BC", "Ateas leads Scythians to the Danube", "lower Danube", 2],
  ["celts-greece", "280 – 279 BC", "The great Celtic expedition south", "Pannonia to Greece", 2],
  ["scordisci-back", "c. 278 BC", "The Scordisci settle by the Danube", "Singidunum", 3],
  ["bastarnae-arrive", "c. 235 – 216 BC", "The Bastarnae arrive", "east of the Carpathians", 3],
  ["iazyges-dniester", "2nd c. BC", "The Iazyges drift west", "steppe by the Dniester", 2],
  ["bastarnae-179", "179 BC", "The Bastarnae march on Dardania", "across the Balkans", 2],
  ["iazyges-plain", "1st c. AD (date disputed)", "The Iazyges move to the Tisza plain", "between the Danube and the Tisza", 5],
  ["roxolani-west", "1st c. AD", "The Roxolani move to the Danube", "Bărăgan steppe", 3],
  ["iazyges-banat", "c. 117", "The Iazyges spread into the Banat", "Banat", 1],
  ["costoboci-170", "170 or 171", "The Costoboci raid deep into the empire", "lower Danube", 3],
  ["goths-south", "by AD 250", "The Goths move south", "western Ukraine", 1],
  ["vandals-330s", "c. AD 332 – 335", "The Vandals cross into Roman Pannonia", "Pannonia", 4],
  ["huns-west", "c. AD 370", "The Huns come west", "Pontic steppe", 2],
  ["greuthungi-376", "AD 376", "The Greuthungi are refused at the Danube", "lower Danube", 2],
  ["taifali-377", "AD 377", "The Taifali cross the Danube", "Oltenia", 1],
  ["greuthungi-380", "c. AD 380", "Alatheus and Saphrax enter Pannonia", "Pannonia", 2],
  ["huns-plain", "c. AD 395 – 432", "The Huns move onto the Hungarian plain", "Hungarian plain", 4],
  ["vandals-405", "AD 405 – 406", "The Vandals leave Pannonia for the west", "Pannonia", 0],
  ["attila-443", "AD 443", "Attila strikes Ratiaria and Naissus", "Moesia", 2],
  ["attila-447", "AD 447", "Attila rides into the Balkans", "Moesia", 3],
  ["huns-east", "after AD 454", "The Huns fall back east", "north of the lower Danube", 2],
  ["dengizich-467", "AD 467 – 469", "Dengizich's last attack", "Thrace", 2],
  ["slavs-500", "c. AD 500 – 540", "Slavs move towards the Danube", "east of the Carpathians", 2],
  ["lombards-547", "AD 546 – 547", "The Lombards settle in Pannonia", "Pannonia", 2],
  ["slavs-550", "AD 550", "Sclaveni raid towards Naissus", "Moesia", 1],
  ["kutrigurs-558", "AD 558 – 559", "Zabergan's Kutrigurs ride south", "Thrace", 2],
  ["avars-558", "AD 558 – 565", "The Avars arrive from the east", "north of the lower Danube", 2],
  ["lombards-568", "AD 568", "The Lombards leave for Italy", "Pannonia", 0],
];
for (const [id, date, title, place, k] of MOVES) {
  const m = move(id), s = JSON.parse(m.stops_json)[k];
  add(m.start_year, date, title, place, s[1], s[2], m.note, m.certainty === "attested" ? "The places on the line are named in the accounts; the way between them is guessed." : "The line on the map is a modern reconstruction.", m.sources, "migration", 6, null, m.people_id, id);
}
/* The Goths' way into the former Roman Dacia: an older event tells of it, so it gets the line and no event of its own. */
db.prepare("insert or replace into moves (id,people_id,label,certainty,start_year,end_year,note,sources,riders,region_id,stops_json) values (?,?,?,?,?,?,?,?,?,?,?)").run(
  "goths-dacia-291", "goths", "Goths into the former Dacia", "proposed", 291, 295,
  "About 291 the Goths, recovered from their defeat by Aurelian, began to move into what had been Roman Dacia. Their forebears of the Tervingi came into its north-east, where the Carpi and Dacians outside Roman culture opposed them; by 295 they had beaten the Carpi and established themselves. No road is named: the line from the east over the Carpathians, its places and most of its years are placed by hand.",
  W("Roman_Dacia"), "goth,goth", "dacia-goths", JSON.stringify([[291, 28.7, 47.45], [291.4, 27.2, 47.45], [291.7, 26.2, 47.35], [291.95, 25.35, 47.25], [295, 23.9, 46.45]]));
const told = db.prepare("update events set move_id=?, view_region=?, details=?, place=? where title=?").run("goths-dacia-291", "dacia-goths",
  "They came from the east. The ancestors of the Tervingi moved into the north-east of the old province, where the Carpi and Dacians outside Roman culture opposed them; by 295 they had beaten the Carpi and established themselves there. Some of the partly Romanised population stayed and lived alongside the Goths.\n\nThe arrow on the map shows this movement from the east; its road is placed by hand.",
  "Former Roman Dacia (marker symbolic)", "Goths move into the former province");
if (told.changes !== 1) throw new Error("the event of 291 was not found");
console.log("added", n);
/* The events above were made afresh, so their flags and flames are set again. */
db.close();
await import("./event-fx.mjs");
