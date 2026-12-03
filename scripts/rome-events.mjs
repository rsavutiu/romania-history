// Events and battles about Rome's rulers, civil wars and wars that touched these lands.
// Edit here, then from the project folder: node scripts/rome-events.mjs && node scripts/event-fx.mjs && npm run build.
// Safe to run again: it replaces its own rows, found by title. Each text rests on the linked Wikipedia pages.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const wp = (...t) => t.map(x => "https://en.wikipedia.org/wiki/" + x).join("\n");
const AWAY = " This did not happen on the lands of this map.";

/* Events. wider: 1 = happened elsewhere (no marker, no picture). pic: [file already in data/img, what is borrowed]. */
const EVENTS = [
  { y: 14, date: "AD 14", title: "The legions in Pannonia mutiny", place: "Pannonia", ll: [14.51, 46.05], wider: 1, src: wp("Drusus_Julius_Caesar", "Tiberius"),
    body: "When Augustus dies, legions in Pannonia and on the Rhine mutiny over pay and service. Tiberius sends his son Drusus to the three legions in Pannonia, the army behind the middle Danube." + AWAY },
  { y: 69, date: "AD 69", title: "Dacians strike a stripped Moesia", place: "Moesia, places not known", ll: [25.0, 43.7], icon: "battle", src: wp("Gaius_Licinius_Mucianus"),
    body: "In the civil war of the year, troops are drawn off to Italy and leave Moesia exposed. Mucianus, marching west for Vespasian, has to defend the province against an invading army of Dacians.",
    pic: ["65-1.jpg", "It shows Trajan’s troops crossing a river in AD 101, not this attack."] },
  { y: 180, date: "17 March 180", title: "Marcus Aurelius dies in the middle of the war", place: "Vindobona or near Sirmium", ll: [16.37, 48.21], wider: 1, src: wp("Marcomannic_Wars", "Marcus_Aurelius"),
    body: "The emperor dies on campaign, at Vindobona or, by another account, near Sirmium. Against the advice of his generals his son Commodus makes peace with the Marcomanni and Quadi. Vindobona is west of this map; Sirmium is at its western edge." },
  { y: 218, date: "c. AD 217–218", title: "Hostages go back to the Dacians", place: "North of Roman Dacia", ll: [22.9, 47.9], icon: "village", src: wp("Macrinus"),
    body: "Under the new emperor Macrinus, Rome makes peace with the Dacians by releasing hostages, a deal probably handled by the officer Marcius Agrippa. The place on the map only stands for the Dacians outside the province.",
    pic: ["80-1.jpg", "Coins of the province from the 240s; they do not show this peace."] },
  { y: 248, date: "c. AD 248", title: "Pacatian claims the throne on the Danube", place: "Viminacium", ll: [21.2, 44.73], icon: "ruler", src: wp("Pacatian"),
    body: "During a war to drive Gothic invaders out, the Danube legions proclaim the officer Pacatian emperor; his power reaches Viminacium. His own troops soon kill him. The emperor Philip sends Decius to look into the revolt.",
    pic: ["85-1.jpg", "A Roman sarcophagus of the 3rd century with a battle scene, not this revolt."] },
  { y: 260, date: "AD 260", title: "The Danube army raises two claimants", place: "Between Sirmium and Carnuntum", ll: [19.61, 44.97], icon: "ruler", src: wp("Ingenuus", "Regalian"),
    body: "After the Persians capture the emperor Valerian, the legions of Moesia proclaim Ingenuus at Sirmium; Gallienus beats him at Mursa. The Danube troops then raise Regalian, who strikes coins at Carnuntum and is dead within months, most likely in a Roxolani raid.",
    pic: ["85-1.jpg", "A Roman sarcophagus of the 3rd century with a battle scene, not these revolts."] },
  { y: 260, date: "date unknown; often put in the 260s", title: "Sponsian: an emperor in Dacia?", place: "Transylvania (symbolic: where the coins were reportedly found)", ll: [23.58, 46.07], icon: "coin", src: wp("Sponsianus"),
    body: "A few heavy gold coins name an emperor Sponsian whom no ancient writer mentions. They were reportedly found in Transylvania in 1713, and many numismatists hold them to be modern forgeries. A study of 2022 argued that they are ancient, and has been strongly criticised. Some who accept him see a commander who took the title when Dacia was cut off; others date him to the 240s. The place on the map is symbolic.",
    pic: ["80-1.jpg", "Coins of the province of Dacia. None of them is a coin of Sponsian."] },
  { y: 270, date: "AD 270", title: "The legions at Sirmium proclaim Aurelian", place: "Sirmium", ll: [19.61, 44.97], icon: "ruler", src: wp("Aurelian"),
    body: "The army refuses the dead emperor’s brother and prefers one of its own commanders: the legions at Sirmium proclaim Aurelian, who will soon give up Dacia.",
    pic: ["86-1.jpg", "A coin of Aurelian."] , match: "related" },
  { y: 308, date: "November 308", title: "The emperors meet at Carnuntum", place: "Carnuntum, on the Danube in Pannonia", ll: [16.86, 48.11], wider: 1, src: wp("Carnuntum", "List_of_Roman_emperors"),
    body: "With the empire’s rulers at war, the retired Diocletian chairs a meeting with Maximian and Galerius at Carnuntum. Licinius is counted emperor from that November." + AWAY },
  { y: 311, date: "AD 311", title: "Galerius ends the persecution, from Serdica", place: "Serdica (Sofia)", ll: [23.32, 42.7], icon: "faith", src: wp("Edict_of_Serdica"),
    body: "At Serdica the emperor Galerius issues an edict of toleration, giving Christians pardon and freedom of worship after the persecution begun in 303.",
    pic: ["57-1.jpg", "The basilica over martyrs’ graves at Niculițel in Dobruja; it does not show the edict."] },
  { y: 330, date: "AD 330", title: "Constantinople becomes the new capital", place: "Constantinople", ll: [28.98, 41.01], wider: 1, src: wp("Constantinople"),
    body: "Constantine makes his refounded city on the Bosporus the new eastern capital. The seat of power is now far closer to the lower Danube than Rome was." + AWAY },
  { y: 337, date: "AD 337", title: "Constantine’s sons share the empire", place: "The whole empire", ll: [28.98, 41.01], wider: 1, src: wp("Constantine_the_Great"),
    body: "Constantine dies and is succeeded by his three sons, Constantine II, Constantius II and Constans, so the provinces along the Danube come under new masters." + AWAY },
  { y: 361, date: "AD 361", title: "Julian races down the Danube", place: "Along the Danube", ll: [21.9, 44.65], icon: "road", src: wp("Julian_(emperor)"),
    body: "Marching against Constantius II, Julian splits his forces and leads one column down the Danube in boats. Constantius dies before they can fight.", srcExtra: wp("List_of_Roman_emperors"),
    pic: ["64-1.jpg", "The Roman road memorial in the Danube gorge, from Trajan’s time."] },
  { y: 365, date: "AD 365–366", title: "Procopius rebels, with Gothic help promised", place: "Constantinople and Thrace", ll: [28.98, 41.01], wider: 1, src: wp("Gothic_War_(367–369)", "Procopius_(usurper)"),
    body: "A Gothic king north of the Danube agrees to send the claimant Procopius troops against Valens. They arrive too late, plunder Thrace and are rounded up after Valens has beaten Procopius. The help becomes a cause of Valens’ war on the Goths. Constantinople and most of Thrace lie south of this map." },
  { y: 379, date: "19 January 379", title: "Theodosius is made emperor at Sirmium", place: "Sirmium", ll: [19.61, 44.97], icon: "ruler", src: wp("Theodosius_I"),
    body: "Months after the Goths have killed Valens, Theodosius is invested as emperor at Sirmium, and the Gothic war in the Balkans falls to him.",
    pic: ["59-1.jpg", "A gold coin of Valens, whom Theodosius succeeded in the East."] },
  { y: 395, date: "AD 395", title: "Two courts: East and West", place: "The whole empire", ll: [28.98, 41.01], wider: 1, src: wp("Theodosius_I"),
    body: "After Theodosius dies, his sons rule from separate courts, Arcadius in the East and Honorius in the West. The empire along the Danube now answers to two governments." + AWAY },
  { y: 488, date: "autumn 488", title: "Theoderic leads the Ostrogoths to Italy", place: "Moesia (starting point approximate)", ll: [25.39, 43.61], icon: "migration", src: wp("Theodoric_the_Great"),
    body: "Theoderic, who had commanded Moesia Inferior and Dacia Ripensis for the emperor, sets off towards Italy with his people, sent by Zeno against Odoacer.",
    pic: ["91-1.jpg", "Roman ruins at Castra Martis in Bulgaria; they do not show this march."] },
  { y: 513, date: "from AD 513", title: "Vitalian rebels against Anastasius", place: "The region of Thrace and Moesia", ll: [27.6, 43.4], icon: "battle", src: wp("Vitalian_(consul)"),
    body: "Vitalian, born in Moesia and by now a senior commander in Thrace, rebels against the emperor Anastasius and quickly wins over much of the army and people of Thrace.",
    pic: ["84-1.jpg", "The late Roman walls of Histria; they do not show this revolt."] },
];

/* Added to events that already tell the same moment. */
const ADD = [
  [249, "Invasions on Decius' accession", "Decius had been raised by the Danube legions, whom the emperor Philip had sent him to bring to order, and took the army against Philip.", wp("Pacatian")],
  [602, "The Danube frontier breaks", "The mutineers, ordered to go on campaigning north of the river in winter, follow the officer Phocas, who takes the throne and has Maurice executed.", wp("Phocas")],
];

/* [year, shown until, date, name, lon, lat, certainty, note, article] */
const BATTLES = [
  [260, 262, "AD 260", "Battle of Mursa", 18.7, 45.56, "area", "Gallienus’ army, with Aureolus’ cavalry, beats the claimant Ingenuus, who drowns himself to escape capture.", "Ingenuus"],
  [285, 287, "July 285", "Battle of the Margus", 21.18, 44.65, "area", "Diocletian against Carinus in the Morava valley, probably near Margum. Carinus is killed, most probably by one of his own officers.", "Battle_of_the_Margus"],
  [316, 318, "AD 316", "Battle of Cibalae", 18.8, 45.29, "area", "Constantine against Licinius, near Cibalae (today Vinkovci).", "Battle_of_Cibalae"],
  [317, 319, "late 316 or early 317", "Battle of Mardia", 26.0, 42.1, "unknown", "The second clash of Constantine and Licinius, in Thrace; the marker is symbolic. The peace made at Serdica gives Constantine Licinius’ European lands except Thrace.", "Battle_of_Mardia"],
  [351, 353, "28 September 351", "Battle of Mursa Major", 18.72, 45.54, "area", "Constantius II against the claimant Magnentius, remembered as one of the bloodiest battles in Roman history.", "Battle_of_Mursa_Major"],
  [378, 380, "9 August 378", "Battle of Adrianople", 26.56, 41.9, "area", "The Goths under Fritigern, with Alans and others, destroy a Roman army; the emperor Valens dies. The site, in Thrace, is at or beyond the edge of this map.", "Battle_of_Adrianople"],
  [386, 388, "AD 386", "Odotheus is destroyed on the Danube", 28.1, 45.3, "unknown", "The Greuthungian king Odotheus leads his people into the empire and is defeated and killed by the general Promotus. The marker is symbolic.", "Odotheus"],
  [400, 402, "c. AD 400", "Uldin’s Huns kill Gainas", 25.8, 44.3, "unknown", "The rebel Roman general Gainas flees across the Danube, is caught by the Huns under Uldin and killed; Uldin sends his head to the emperor. The place is not known.", "Gainas"],
  [505, 507, "AD 505", "Battle of Horreum Margi", 21.37, 43.93, "area", "Mundo’s Huns and the Ostrogoths under Pitzias beat the Roman army of Sabinianus near Horreum Margi.", "Sabinianus_(consul_505)"],
  [533, 535, "c. AD 533", "Chilbudius falls north of the Danube", 26.2, 44.2, "unknown", "The general guarding the Danube takes his forces across the river and is apparently killed. The place is not known.", "Chilbudius"],
  [551, 553, "AD 551 or 552", "Lombards defeat the Gepids", 19.4, 45.6, "unknown", "The Lombards, with a little Roman help in one account, defeat the Gepids under Thurisind. The marker is symbolic.", "Lombards"],
];

const eraFor = (eras, y) => eras.filter(e => e.start_year <= y).at(-1).id;
const db = open();
const eras = db.prepare("SELECT id, start_year FROM eras ORDER BY sort").all();
db.exec("BEGIN");
for (const v of EVENTS) {
  for (const old of db.prepare("SELECT id FROM events WHERE title = ?").all(v.title)) { db.prepare("DELETE FROM images WHERE event_id = ?").run(old.id); db.prepare("DELETE FROM events WHERE id = ?").run(old.id); }
  const id = db.prepare("INSERT INTO events (era_id, start_year, date_label, title, place, lon, lat, body, sources, icon, wider, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
    .run(eraFor(eras, v.y), v.y, v.date, v.title, v.place, v.ll[0], v.ll[1], v.body, v.src + (v.srcExtra ? "\n" + v.srcExtra : ""), v.icon || "ruler", v.wider || 0, 5).lastInsertRowid;
  if (v.pic) {
    const [file, what] = v.pic;
    const from = db.prepare("SELECT * FROM images WHERE file = ? LIMIT 1").get(file);
    if (!from) throw new Error("no image row for " + file);
    const caption = (v.match === "related" ? "" : "Borrowed from another entry. ") + what;
    db.prepare("INSERT INTO images (event_id, sort, file, caption, match, author, license, license_url, source_url) VALUES (?,0,?,?,?,?,?,?,?)")
      .run(id, file, caption, v.match || "stand-in", from.author, from.license, from.license_url, from.source_url);
  }
}
for (const [y, title, text, src] of ADD) {
  const e = db.prepare("SELECT id, details, sources FROM events WHERE start_year = ? AND title = ?").get(y, title);
  if (!e) throw new Error("no event " + title);
  if ((e.details || "").includes(text)) continue;
  db.prepare("UPDATE events SET details = ?, sources = ? WHERE id = ?").run([e.details, text].filter(Boolean).join("\n\n"), [...new Set([...(e.sources || "").split("\n"), src].filter(Boolean))].join("\n"), e.id);
}
for (const [y, to, date, name, lon, lat, certainty, note, article] of BATTLES) {
  db.prepare("DELETE FROM battles WHERE name = ?").run(name);
  db.prepare("INSERT INTO battles (name, year, show_to, date_label, lon, lat, certainty, note, source) VALUES (?,?,?,?,?,?,?,?,?)").run(name, y, to, date, lon, lat, certainty, note, wp(article));
}
db.exec("COMMIT");
console.log("events", EVENTS.length, "battles", BATTLES.length);
db.close();
