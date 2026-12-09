// More battles: events and battle markers for fights the map did not tell yet (December 2026).
// Edit here, then from the project folder: node scripts/battle-events.mjs && node scripts/event-fx.mjs && npm run build.
// Safe to run again: it replaces its own rows, found by title and battle name. Every text rests on the linked pages.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const wp = (...t) => t.map(x => "https://en.wikipedia.org/wiki/" + x).join("\n");

/* pic: [a picture already on the page, what it shows here]; coins bring their credits from the rulers table, other files
   from the images table. match: "related" or "stand-in" (captioned "Borrowed from another entry"). */
const EVENTS = [
  { y: -339, date: "339 BC", title: "Philip II kills King Ateas in the Dobruja", place: "Dobruja", ll: [28.3, 44.5], src: wp("Ateas"),
    body: "Philip II of Macedon invades the lands of the Scythian king Ateas, who had refused to let him set up a statue of Heracles at the mouth of the Danube. The two armies meet on the plains of today’s Dobruja; Ateas is killed and his army routed.",
    details: "Philip seems to have been wounded too, and his horse was killed under him. The page read says that peace was bought with 20,000 Scythian women and as many steppe mares. Where exactly the battle was fought is not known; the marker is symbolic.",
    pic: ["10-1.jpg", "A coin of Lysimachus with the portrait of Alexander, Philip’s son; it does not show this battle."], match: "stand-in" },
  { y: 323, date: "AD 322 – 323", title: "Constantine pursues Rausimod over the Danube", place: "north of the lower Danube", ll: [25.6, 44.2], src: wp("Rausimod"),
    body: "Rausimod, a Sarmatian or Maeotian war leader, crosses the Danube and raids the lands of Licinius. Constantine drives him back, follows him over the river into barbarian country, and there Rausimod is killed.",
    details: "On 28 April 323 Constantine passed a law threatening Romans who helped the invaders with death by burning. Licinius took the campaign as a trespass on his half of the empire, and the Goths then sided with him against Constantine. The place of the fighting is not known; the marker is symbolic.",
    pic: ["coin-constantine-i.jpg", "Constantine, who led the campaign, on a coin."], match: "related" },
  { y: 377, date: "summer 377", title: "The battle of Dibaltum", place: "Dibaltum (Debelt), Thrace", ll: [27.29, 42.39], src: wp("Battle_of_Dibaltum", "Develtos"),
    body: "Goths, with their new allies the Huns and Alans, catch a Roman army making camp outside Dibaltum. Late in the day their cavalry surrounds the Romans; the commander Barzimeres is killed and most of his army destroyed.",
    details: "After the Roman troops were pulled back from the Haemus passes, the Goths had come down from Moesia into Thrace to plunder. Equitius, marshal of the court, was taken prisoner. Dibaltum, also called Develtos or Deultum, lay near the village of Debelt by Burgas.",
    pic: ["coin-valens.jpg", "Valens, emperor in the East at the time, on a coin."], match: "related" },
  { y: 468, date: "AD 468", title: "The battle of Bolia", place: "Pannonia, south of the Danube", ll: [18.05, 47.68], src: wp("Battle_of_Bolia", "Sciri"),
    body: "The Ostrogoths under Theodemir defeat a coalition of Attila’s former subjects, Suevi, Sciri, Sarmatians, Gepids, Rugians and probably Heruli, by the river Bolia. The Sciri cease to be a people of their own.",
    details: "The emperor Leo I backed the coalition against the Goths. The Ostrogoths won mastery of Pannonia but soon moved south to richer lands. The Bolia river has not been identified with certainty; the marker uses the position on the page read.",
    pic: ["coin-leo-i.jpg", "Leo I, the eastern emperor who backed the coalition, on a coin."], match: "related" },
  { y: 559, date: "AD 559", title: "Belisarius stops the Kutrigurs at Melantias", place: "Melantias, near Constantinople", ll: [28.74, 41.06], src: wp("Battle_of_Melantias", "Melantias"),
    body: "Zabergan’s Kutrigurs, who had crossed the frozen Danube in March, reach within about 32 km of Constantinople. The old general Belisarius, called back by Justinian with a small force, ambushes 2,000 of their horsemen in a narrow place; they lose 400 men and fall back.",
    details: "Belisarius used tricks to make his army seem larger. Justinian recalled him before he could pursue; the Kutrigurs went back over the Danube, Justinian ransomed the captives, and he urged the rival Utigurs to attack them. Melantias lay on the road west of the city, near today’s Hoşköy.",
    pic: ["coin-justinian-i.jpg", "Justinian, who called Belisarius back to command, on a coin."], match: "related" },
  { y: 598, date: "winter 597 – 30 March 598", title: "The Avars besiege a Roman army in Tomis", place: "Tomis (Constanța)", ll: [28.65, 44.17], src: wp("Maurice%27s_Balkan_campaigns"),
    body: "The Avars shut the army of the general Priscus up in Tomis on the Black Sea. On 30 March 598 they lift the siege, as Comentiolus marches up along the Danube to Zikidiba, near today’s Medgidia, about 30 km away.",
    pic: ["coin-maurice.jpg", "Maurice, emperor at the time, on a coin."], match: "related" },
  { y: 599, date: "AD 599", title: "Priscus defeats the Avars by the Tisza", place: "east of the Tisza", ll: [20.3, 45.6], src: wp("Maurice%27s_Balkan_campaigns"),
    body: "Priscus and Comentiolus cross the Danube by Viminacium. After the battle there Priscus lays waste wide lands east of the Tisza, and two more battles on its banks end in Avar defeats. Until Viminacium the Avars had been thought invincible.",
    details: "The page read gives no places for the battles on the Tisza; the marker is symbolic. In 601 the general Peter again advanced to the Tisza and kept the Avars from the Danube cataracts.",
    pic: ["coin-maurice.jpg", "Maurice, emperor at the time, on a coin."], match: "related" },
];

/* [year, shown until, date, name, lon, lat, certainty, note, article] */
const BATTLES = [
  [-339, -338, "339 BC", "Philip II against Ateas", 28.3, 44.5, "unknown", "Philip II of Macedon defeats the Scythians somewhere in the plains of the Dobruja; King Ateas is killed. The marker is symbolic.", "Ateas"],
  [323, 324, "AD 322 – 323", "Rausimod is killed beyond the Danube", 25.6, 44.2, "unknown", "Constantine pursues the raider Rausimod over the Danube, where he is killed. The place is not known; the marker is symbolic.", "Rausimod"],
  [377, 378, "summer 377", "Battle of Dibaltum", 27.29, 42.39, "area", "Goths, Huns and Alans surprise a Roman army camping outside Dibaltum; the commander Barzimeres is killed.", "Battle_of_Dibaltum"],
  [468, 469, "AD 468", "Battle of Bolia", 18.05, 47.68, "area", "The Ostrogoths defeat Suevi, Sciri, Sarmatians, Gepids and others by the river Bolia, whose identification is uncertain.", "Battle_of_Bolia"],
  [559, 560, "AD 559", "Battle of Melantias", 28.74, 41.06, "area", "Belisarius ambushes Zabergan’s Kutrigur horsemen near Constantinople.", "Battle_of_Melantias"],
  [598, 599, "winter 597 – 598", "Siege of Tomis", 28.65, 44.17, "site", "The Avars besiege the army of Priscus in Tomis and lift the siege on 30 March 598.", "Maurice%27s_Balkan_campaigns"],
  [599, 600, "AD 599", "Battles on the Tisza", 20.3, 45.6, "unknown", "After Viminacium, Priscus wins two more battles against the Avars on the banks of the Tisza. The marker is symbolic.", "Maurice%27s_Balkan_campaigns"],
];

const eraFor = (eras, y) => eras.filter(e => e.start_year <= y).at(-1).id;
const db = open();
const eras = db.prepare("SELECT id, start_year FROM eras ORDER BY sort").all();
db.exec("BEGIN");
for (const v of EVENTS) {
  for (const old of db.prepare("SELECT id FROM events WHERE title = ?").all(v.title)) { db.prepare("DELETE FROM images WHERE event_id = ?").run(old.id); db.prepare("DELETE FROM events WHERE id = ?").run(old.id); }
  const id = db.prepare("INSERT INTO events (era_id, start_year, date_label, title, place, lon, lat, body, details, sources, icon, wider, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,0,5)")
    .run(eraFor(eras, v.y), v.y, v.date, v.title, v.place, v.ll[0], v.ll[1], v.body, v.details || null, v.src, "battle").lastInsertRowid;
  const [file, what] = v.pic;
  const coin = db.prepare("SELECT coin_author author, coin_license license, coin_license_url license_url, coin_source_url source_url FROM rulers WHERE coin_file = ? LIMIT 1").get(file);
  const from = coin || db.prepare("SELECT author, license, license_url, source_url FROM images WHERE file = ? LIMIT 1").get(file);
  if (!from) throw new Error("no picture row for " + file);
  db.prepare("INSERT INTO images (event_id, sort, file, caption, match, author, license, license_url, source_url) VALUES (?,0,?,?,?,?,?,?,?)")
    .run(id, file, (v.match === "related" ? "" : "Borrowed from another entry. ") + what, v.match, from.author, from.license, from.license_url, from.source_url);
}
for (const [y, to, date, name, lon, lat, certainty, note, article] of BATTLES) {
  db.prepare("DELETE FROM battles WHERE name = ?").run(name);
  db.prepare("INSERT INTO battles (name, year, show_to, date_label, lon, lat, certainty, note, source) VALUES (?,?,?,?,?,?,?,?,?)").run(name, y, to, date, lon, lat, certainty, note, wp(article));
}
db.exec("COMMIT");
console.log("battle events", EVENTS.length, "battles", BATTLES.length);
db.close();
