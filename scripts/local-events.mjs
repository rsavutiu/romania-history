// Local history for quiet years: Greek colonies on the coast, Thracians and Getae, Rome's wars on the Danube and the
// Huns, Avars and Antes. Edit here, then from the project folder: node scripts/local-events.mjs && node scripts/event-fx.mjs && npm run build.
// Safe to run again: it replaces its own rows, found by title. Every text rests on the linked pages and says nothing
// they do not say. It also removes the old one-line fillers taken from Wikipedia's year pages ("has not been checked
// against other sources"), which these entries replace.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const wp = (...t) => t.map(x => "https://en.wikipedia.org/wiki/" + x).join("\n");
const STRABO = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Strabo/7C*.html";
const PLUTARCH = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Plutarch/Lives/Antony*.html";
const THUCYDIDES = "https://en.wikisource.org/wiki/History_of_the_Peloponnesian_War/Book_2";
const EUTROPIUS = "https://www.tertullian.org/fathers/eutropius_breviarium_2_text.htm";

/* pic: [a file already used on the page, what it shows here]. Coins come with their credits from the rulers table, other
   files from the images table. match: "related" (default) or "stand-in" (captioned "Borrowed from another entry"). */
const EVENTS = [
  /* Greek colonies, 7th–6th century BC */
  { y: -620, date: "7th century BC", title: "Milesians found Apollonia on the Thracian coast", place: "Sozopol, Bulgaria", ll: [27.70, 42.42], icon: "city", src: wp("Sozopol"),
    body: "Greek colonists from Miletus found a town on the western Black Sea coast. First called Antheia, it was later renamed Apollonia; today it is Sozopol.",
    details: "The cited page gives only the century. In the 5th century BC the city set up a bronze Apollo by the sculptor Calamis, about 13 metres tall; its fate is told under 72 BC.",
    pic: ["7-1.jpg", "The ruins of Histria, another colony of Miletus on this coast; no picture of Apollonia is used here."], match: "stand-in" },
  { y: -600, date: "probably about 600 BC", title: "Milesians found Tyras by the Dniester", place: "Bilhorod-Dnistrovskyi, Ukraine", ll: [30.35, 46.20], icon: "city", src: wp("Tyras"),
    body: "Colonists from Miletus found Tyras, about 10 km from the mouth of the river then also called Tyras, now the Dniester.",
    pic: ["51-1.jpg", "The site of Histria today, another Milesian colony; no picture of Tyras is used here."], match: "stand-in" },
  { y: -590, date: "early 6th century BC", title: "Megarians found Mesembria", place: "Nesebar, Bulgaria", ll: [27.73, 42.66], icon: "city", src: wp("Nesebar"),
    body: "Dorian Greeks from Megara settle Mesembria, today's Nesebar, at the beginning of the 6th century BC.",
    details: "The name may come from a Thracian Melsambria, but the cited page calls that origin doubtful, and the story of a founder named Melsas a later reconstruction. The city joined the Athenian-led Delian League in 425–424 BC.",
    pic: ["8-1.jpg", "A terracotta Eros from Callatis or Tomis, other Greek cities of this coast; not from Mesembria."], match: "stand-in" },
  /* Persians, Thracians and Scythians, 6th–5th century BC */
  { y: -500, date: "c. 512 – 479 BC", title: "Thrace under the Persians", place: "Thrace (marked in the middle of the region)", ll: [25.6, 42.4], icon: "ruler", src: wp("Skudra"),
    body: "After Darius' campaign, Persia holds Thrace as the province of Skudra, believed to have taken in the lands now called Thrace and Macedon. Along the Black Sea coast it reached the Danube.",
    details: "The cited page dates the province from the 510s BC to 479 BC, though Persian authority in central Thrace lasted until about 465 BC. Its borders are not known exactly.",
    pic: ["9-1.jpg", "Darius I in a relief at Persepolis; his campaign brought Thrace under Persian rule."] },
  { y: -440, date: "5th century BC", title: "Herodotus names the Mureș", place: "The Mureș (marked on the river)", ll: [23.57, 46.07], icon: "writing", src: wp("Mureș_(river)"),
    body: "The Mureș first appears in writing in the Histories of Herodotus, who calls it the Maris.",
    pic: ["70-1.jpg", "The Strei, another river of Transylvania, today; not the Mureș."], match: "stand-in" },
  { y: -430, date: "c. 430 BC", title: "King Scyles and his Greek house", place: "Olbia, by the Southern Bug", ll: [31.90, 46.69], icon: "ruler", src: wp("Scyles"),
    body: "Herodotus tells of the Scythian king Scyles, who built a great house at Olbia, married a Greek wife and joined in Greek Bacchic rites. The Scythians rose against him.",
    details: "Scyles fled to the Odrysian king Sitalces. When the new Scythian king Octamasadas came after him, the two kings agreed an exchange: Scyles for Sitalces' own brother. Scyles was handed over and put to death.",
    pic: ["48-1.jpg", "The Agighiol helmet, Getic work of the next century; not tied to Scyles."], match: "stand-in" },
  { y: -429, date: "429 BC", title: "Sitalces calls up the Getae", place: "Thrace, marching on Macedonia", ll: [24.5, 42.0], icon: "battle", src: wp("Sitalces") + "\n" + THUCYDIDES,
    body: "The Odrysian king Sitalces invades Macedonia with about 150,000 men. Thucydides writes that he summoned the Getae beyond the Haemus, all mounted archers; about a third of the army was cavalry, mostly Odrysian and next Getic.",
    details: "Short of supplies, Sitalces had to withdraw. He was killed in 424 BC fighting the Triballi.",
    pic: ["47-1.jpg", "The Coțofenești helmet, Getic gold work of about this time; not tied to Sitalces."] },
  /* Getae, Celts and Rome, 3rd–1st century BC */
  { y: -200, date: "around 200 BC", title: "Zoltes and the Getae besiege Histria", place: "Histria", ll: [28.77, 44.55], icon: "battle", src: wp("Histria_(ancient_city)"),
    body: "Getae under their chief Zoltes attack Histria and call off the siege only when they are paid five talents.",
    details: "In the second half of the 3rd century BC the city was, the cited page says, in constant conflict with the Getae. In 260 BC, allied with Callatis, it had been defeated by Byzantion.",
    pic: ["84-1.jpg", "Histria's walls and main gate, from a much later age."] },
  { y: -141, date: "156 – 135 BC", title: "Rome's long war with the Scordisci", place: "South of the Danube (marked in the Scordisci's lands)", ll: [20.4, 44.6], icon: "battle", src: wp("Scordisci"),
    body: "The Scordisci, the Celts of the Sava and the Danube, beat a Roman army in 141 BC, one of many clashes between them and Rome in these decades.",
    details: "The consuls Lentulus and Marcius had defeated them in 156 BC, and Cosconius campaigned against them in Thrace in 135 BC.",
    pic: ["85-1.jpg", "Romans fighting barbarians on a sarcophagus of the 3rd century AD, much later; not the Scordisci."], match: "stand-in" },
  { y: -114, date: "114–113 BC", title: "The Scordisci rout Cato's army", place: "South of the Danube (place not recorded)", ll: [21.3, 43.6], icon: "battle", src: wp("Scordisci"),
    body: "The consul Gaius Porcius Cato fares badly against the Scordisci. In 119 BC they had killed the praetor Sextus Pompeius, and in 116 or 115 BC they beat Fabius Maximus Eburnus.",
    details: "Caecilius Metellus Caprarius triumphed over them in 113 or 112 BC, and Livius Drusus in 112 or 111 BC.",
    pic: ["50-1.jpg", "The Ciumești helmet, Celtic work found in today's Romania; not Scordiscan."] },
  { y: -110, date: "110 – 106 BC", title: "Minucius Rufus beats the Scordisci and the Bessi", place: "Roman Macedonia and Thrace", ll: [22.6, 42.4], icon: "battle", src: wp("Marcus_Minucius_Rufus_(consul_110_BC)", "Scordisci"),
    body: "As consul and then governor of Macedonia, Marcus Minucius Rufus wars on the Scordisci and the Bessi. The Senate granted him a triumph in 106 BC.",
    details: "Monuments at Europos and at Delphi, where he made a dedication to Apollo, recorded his victories of 110–106 BC.",
    pic: ["50-1.jpg", "The Ciumești helmet, Celtic work found in today's Romania; not Scordiscan."] },
  { y: -72, date: "72 BC", title: "Apollonia's giant Apollo goes to Rome", place: "Apollonia (Sozopol)", ll: [27.70, 42.42], icon: "monument", src: wp("Sozopol"),
    body: "Apollonia's bronze Apollo, about 13 metres tall, made by the sculptor Calamis in the 5th century BC, is taken to Rome and set up on the Capitol.",
    details: "Pliny wrote that it had cost 500 talents. The statue was lost in early Christian times.",
    pic: ["8-1.jpg", "A terracotta Eros from Callatis or Tomis, Greek work of this coast; not the Apollo."], match: "stand-in" },
  { y: -50, date: "c. 60 – 44 BC", title: "Decaeneus, Burebista's wizard", place: "Dacian lands (place symbolic)", ll: [23.31, 45.62], icon: "faith", src: wp("Deceneus") + "\n" + STRABO,
    body: "Strabo writes that Burebista had a wizard, Decaeneus, as his helper, and that the Getae were persuaded to cut down their vines and live without wine.",
    details: "Decaeneus was second in power only to the king. After Burebista's death he ruled a smaller area, apparently without the royal title. Jordanes, writing much later, calls him Dicineus and may have taken the story from Strabo.",
    pic: ["12-1.jpg", "The round andesite sanctuary at Sarmizegetusa Regia; not tied to Decaeneus."] },
  { y: -31, date: "31 BC", title: "Dicomes of the Getae promises Antony an army", place: "The lands of the Getae (place symbolic)", ll: [27.5, 44.3], icon: "ruler", src: wp("Dicomes") + "\n" + PLUTARCH,
    body: "Before Actium, Antony's general Canidius urges him to march into Thrace or Macedonia and fight on land, because Dicomes, king of the Getae, has promised to come with a large army. The war is decided at sea instead.",
    details: "Plutarch tells this in his life of Antony; nothing more is known of Dicomes.",
    pic: ["53-1.jpg", "A coin of Octavian, Antony's opponent at Actium; no picture of Dicomes is known."] },
  { y: -13, date: "late 1st century BC", title: "Vologaesus raises the Bessi", place: "Thrace, among the Bessi", ll: [24.3, 42.0], icon: "battle", src: wp("Bessi"),
    body: "Vologaesus leads the Bessi of Thrace in a rising and beats the Odrysian nobles Rhascyporis and Rhoemetacles. Crassus had taken the Bessi's sanctuary of Dionysus and given it to the Odrysians.",
    details: "The cited page dates the rising only to between about 15 BC and 1 BC. It cites Appian for the Bessi's surrender to Augustus.",
    pic: ["ev-augustus.jpg", "Augustus, emperor at the time, in the statue from Prima Porta."] },
  /* Rome on the Danube */
  { y: 6, date: "AD 6", title: "The Breuci march on Sirmium", place: "Sirmium", ll: [19.61, 44.97], icon: "battle", src: wp("Bellum_Batonianum"),
    body: "A great revolt breaks out in Pannonia and Dalmatia. The Breuci under Bato the Breucian march on Sirmium and are beaten near the Drava by Caecina Severus, governor of Moesia.",
    details: "Cassius Dio does not say whether Severus broke a siege or kept them from the city. Severus soon had to go back, because Dacians and Sarmatians had crossed the Danube and were ravaging Moesia. The revolt lasted until AD 9.",
    pic: ["coin-augustus.jpg", "Augustus, emperor at the time, on a coin."] },
  { y: 20, date: "AD 20", title: "Rome makes Vannius king of the Quadi", place: "North of the Danube, in today's Slovakia", ll: [17.9, 48.3], icon: "ruler", src: wp("Vannius"),
    body: "After the Hermunduri king Vibilius defeats Catualda, Vannius becomes king of the Quadi as a client of Rome, in what is now Slovakia.",
    details: "Tacitus tells the story. Vannius ruled until AD 50, when Vibilius and his own nephews Vangio and Sido overthrew him; he fled to his ships on the Danube, and the emperor Claudius gave him land in Pannonia. His realm was split between the nephews.",
    pic: ["coin-tiberius.jpg", "Tiberius, emperor at the time, on a coin."] },
  { y: 282, date: "September or October 282", title: "Probus is killed at Sirmium", place: "Sirmium", ll: [19.61, 44.97], icon: "ruler", src: wp("Probus_(emperor)") + "\n" + EUTROPIUS,
    body: "Probus kept his soldiers at work in peacetime: Eutropius writes that they planted vineyards on Mount Alma by Sirmium and Mount Aureus in Upper Moesia. In autumn 282 his own troops kill him at Sirmium.",
    details: "Eutropius says he was killed in an iron turret; other sources say the soldiers turned on him over orders to drain marshes. It happened after Carus had been proclaimed emperor.",
    pic: ["coin-probus.jpg", "Probus on a coin."] },
  /* Huns */
  { y: 422, date: "AD 422", title: "The Huns raid Thrace", place: "Thrace", ll: [26.0, 42.5], icon: "migration", src: wp("Rugila"),
    body: "Huns cross from the Danube in a major raid into Thrace that threatens even Constantinople. It ends with a treaty under which Rome pays them 350 pounds of gold a year.",
    pic: ["92-1.jpg", "A gold coin of Theodosius II, emperor at the time."] },
  { y: 433, date: "425, 431 or 433", title: "Part of Pannonia is ceded to the Huns", place: "Pannonia", ll: [17.6, 47.0], icon: "migration", src: wp("Rugila"),
    body: "Reading the historian Priscus, some scholars hold that the Roman general Aetius ceded part of Pannonia Prima to the Huns. They date it to 425, 431 or 433.",
    pic: ["29-1.jpg", "A diadem of the Hunnic period, not found in Romania."] },
  { y: 435, date: "AD 435", title: "The treaty of Margus", place: "Margus, on the Danube", ll: [21.15, 44.62], icon: "writing", src: wp("Treaty_of_Margus"),
    body: "At Margus the consul Flavius Plintha agrees a treaty with the Huns: Rome doubles its yearly payment from 350 to 700 pounds of gold, will not ally with the Huns' enemies and will return refugees from the Huns.",
    details: "The Romans broke the treaty in 440.",
    pic: ["92-1.jpg", "A gold coin of Theodosius II, emperor at the time."] },
  /* Justinian and after */
  { y: 535, date: "AD 535", title: "Justinian builds Justiniana Prima", place: "Caričin Grad, Serbia", ll: [21.67, 42.95], icon: "city", src: wp("Justiniana_Prima"),
    body: "On the site of Tauresium Justinian founds a new city, Justiniana Prima, and makes it the seat of a new archbishopric.",
    details: "Procopius says Justinian built it as a debt of gratitude to the home that fostered him. The city was abandoned around 615.",
    pic: ["ev-justinian.jpg", "Justinian in the mosaic of San Vitale in Ravenna."] },
  { y: 545, date: "AD 545", title: "The Antes become Rome's allies", place: "North of the Danube (Turris; site unknown)", ll: [27.0, 45.3], icon: "fort", src: wp("Antes_(people)"),
    body: "The Antes approach Rome and become its allies, receiving gold and a fort called Turris somewhere north of the Danube.",
    details: "Where Turris stood is not known: Tyras, Pietroasele and Dinogetia have been suggested.",
    pic: ["ev-justinian.jpg", "Justinian, emperor at the time, in the mosaic of San Vitale in Ravenna."] },
  { y: 583, date: "583 or 584", title: "The Avars take Singidunum", place: "Singidunum (Belgrade)", ll: [20.46, 44.82], icon: "battle", src: wp("Maurice%27s_Balkan_campaigns"),
    body: "A new Avar invasion opens with the capture of Singidunum after stiff resistance. Peace is bought in 584 for 100,000 solidi.",
    details: "The cited page gives 583 in one place and 584 in another.",
    pic: ["97-1.jpg", "An Avar belt mount in the Metropolitan Museum."] },
  { y: 597, date: "autumn 597 – March 598", title: "The Avars besiege Priscus at Tomis", place: "Tomis", ll: [28.66, 44.18], icon: "battle", src: wp("Maurice%27s_Balkan_campaigns"),
    body: "In autumn 597 the Avars shut up the Roman general Priscus and his army in Tomis. They lift the siege on 30 March 598.",
    pic: ["25-1.jpg", "A Roman building at Tomis, the besieged city."] },
];

/* Put back at the owner's request after they were first left out. The first two were confirmed on a second reading;
   the last three are not yet confirmed on the pages cited, say so in their text, and are being rechecked by the owner. */
const OVID = "https://www.poetryintranslation.com/PITBR/Latin/OvidExPontoBkFour.php";
const RECHECK = "To be rechecked: when last read, the cited pages did not confirm this story";
EVENTS.push(
  { y: -48, date: "48 BC", title: "Burebista's envoy Akornion goes to Pompey", place: "Dionysopolis (Balchik, Bulgaria)", ll: [28.16, 43.41], icon: "writing", src: wp("Burebista"),
    body: "An inscription from Dionysopolis, dated to 48 BC, honours Akornion as Burebista's “first and greatest friend”. Burebista sent him as his ambassador to Pompey.",
    details: "The cited page says that through Akornion Pompey gained Burebista's support in the civil war against Caesar.",
    pic: ["11-1.jpg", "A gold Koson coin of the 1st century BC; a link to Burebista is not established."] },
  { y: 12, date: "c. AD 12 – 15", title: "The Getae take Aegisos, and Vestalis wins it back", place: "Aegisos (Tulcea)", ll: [28.80, 45.18], icon: "battle", src: OVID + "\n" + wp("Tulcea"),
    body: "Ovid writes to Vestalis that the Getae had taken Aegisos from its Thracian king, and that it was won back when Vestalis came: Vitellius brought troops down the Danube, and Vestalis, wounded, led the charge.",
    details: "The Danube, Ovid says, ran dark red with Getic blood. The cited page on Tulcea dates the Getic raids to AD 12–15.",
    pic: ["13-1.jpg", "A modern statue of Ovid in Constanța; the poem is his."] },
  { y: -35, date: "35 BC", title: "Octavian takes Siscia", place: "Siscia (Sisak, Croatia)", ll: [16.37, 45.48], icon: "battle", src: wp("Sisak") + "\nhttps://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/49*.html",
    body: "In his Illyrian war Octavian besieges and takes Siscia, the town of the Segestani on the Sava, and leaves a garrison there.",
    details: RECHECK + ". The page on Sisak says only that the town was taken by Tiberius, in the reign of Augustus; Cassius Dio, book 49, has not been read for it.",
    pic: ["53-1.jpg", "A coin of Octavian, who led the war."] },
  { y: -10, date: "about 10 BC", title: "The Dacians cross the frozen Danube", place: "Pannonia, across the Danube", ll: [18.9, 46.2], icon: "migration", src: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/54*.html\n" + wp("Dacia"),
    body: "Cassius Dio writes that the Dacians crossed the Ister on the ice and carried off booty from Pannonia, so the temple of Janus, which the Senate had voted to close, stayed open.",
    details: RECHECK + " in full: Dio 54.36 was read only through a summary, and the page gives no year; it is placed here at about 10 BC.",
    pic: ["coin-augustus.jpg", "Augustus, emperor at the time, on a coin."] },
  { y: 550, date: "c. AD 550", title: "The Gepids ferry raiders over the Danube", place: "The Danube by the Gepid lands", ll: [21.0, 44.8], icon: "migration", src: wp("Gepids"),
    body: "The Gepid king Thurisind is said to have allied with the Kutrigurs and the Sclaveni and ferried them across the Danube to raid Roman Illyricum and Moesia.",
    details: RECHECK + ": it was read only in a summary of the cited page. Procopius is the usual source; the story that the Gepids charged a gold coin a head has not been checked.",
    pic: ["94-1.jpg", "A Gepid brooch of the 5th century."] },
);

/* Old entries that rest on no checked page: the one-line fillers (found by their note) and three more by title. */
const FILLER_NOTE = "%has not been checked against other sources%";
const DROP = ["People of Dacia rise against the Iazyges", "Eastern Germans move towards the Carpathians", "Aurelian throws back the Carpi"];
/* An old entry the pages bear out: give it its proper source and date. [year, title, date label, body, sources]. */
const FIX = [[236, "Maximinus fights Dacians and Sarmatians", "winter 235–236",
  "From his base at Sirmium the emperor Maximinus fights the Dacians and the Sarmatians through the winter of 235–236.", wp("Maximinus_Thrax")]];

const eraFor = (eras, y) => eras.filter(e => e.start_year <= y).at(-1).id;
const db = open();
const eras = db.prepare("SELECT id, start_year FROM eras ORDER BY sort").all();
const drop = id => { db.prepare("DELETE FROM images WHERE event_id = ?").run(id); db.prepare("DELETE FROM events WHERE id = ?").run(id); };
db.exec("BEGIN");
let dropped = 0;
for (const { id } of db.prepare("SELECT id FROM events WHERE wider = 1 AND details LIKE ?").all(FILLER_NOTE)) { drop(id); dropped++; }
for (const t of DROP) for (const { id } of db.prepare("SELECT id FROM events WHERE title = ?").all(t)) { drop(id); dropped++; }
for (const [y, title, date, body, src] of FIX) {
  if (db.prepare("UPDATE events SET date_label = ?, body = ?, details = NULL, sources = ? WHERE start_year = ? AND title = ?").run(date, body, src, y, title).changes !== 1) throw new Error("no event " + title);
}
for (const v of EVENTS) {
  for (const old of db.prepare("SELECT id FROM events WHERE title = ?").all(v.title)) drop(old.id);
  const id = db.prepare("INSERT INTO events (era_id, start_year, date_label, title, place, lon, lat, body, details, sources, icon, wider, off_map, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,0,0,6)")
    .run(eraFor(eras, v.y), v.y, v.date, v.title, v.place, v.ll[0], v.ll[1], v.body, v.details || null, v.src, v.icon).lastInsertRowid;
  const [file, what] = v.pic, match = v.match || "related";
  const coin = file.startsWith("coin-") && db.prepare("SELECT coin_author a, coin_license l, coin_license_url u, coin_source_url s FROM rulers WHERE coin_file = ? LIMIT 1").get(file);
  const from = coin ? { author: coin.a, license: coin.l, license_url: coin.u, source_url: coin.s } : db.prepare("SELECT * FROM images WHERE file = ? LIMIT 1").get(file);
  if (!from) throw new Error("no credits for " + file);
  db.prepare("INSERT INTO images (event_id, sort, file, caption, match, author, license, license_url, source_url) VALUES (?,0,?,?,?,?,?,?,?)")
    .run(id, file, (match === "stand-in" ? "Borrowed from another entry. " : "") + what, match, from.author, from.license, from.license_url, from.source_url);
}
db.exec("COMMIT");
console.log("added", EVENTS.length, "removed", dropped, "fixed", FIX.length);
db.close();
