// What appears on the map beside an event: war flags, flames, a burning place, a treaty.
// Edit the list here and run `node scripts/event-fx.mjs` from the project folder, then build. It rewrites events.fx.
// Tokens: flag:<rome|dacia|huns|goths|sarmatia|greek|celt|war> (one or two, the side that struck first), fire,
// burning-fort, burning-hut, treaty, wreath. The flags are emblems for the reader's eye, not records of standards.
// death (from DEATHS below): a black flag stands by the event and fades away, where its text tells of a ruler or an army
// that died. BATTLE_ART gives each battle marker one of the battle pictures (data/icons/bt-*.png).
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const f = (a, b, ...more) => [a, b].filter(Boolean).map(s => "flag:" + s).concat(more).join(" ");
/* [year, title, fx] */
const LIST = [
  [-514, "Darius meets the Getae", f("war", "dacia")],
  [-335, "Alexander crosses the Danube", f("greek", "dacia", "fire")],
  [-292, "Dromichaetes captures Lysimachus", f("greek", "dacia")],
  [-280, "The great Celtic expedition south", f("celt", "", "fire")],
  [-61, "A Roman defeat near Histria", f("war", "rome")],
  [-29, "Crassus drives back the Bastarnae", f("rome", "war")],
  [-28, "Crassus campaigns to the delta", f("rome", "dacia")],
  [60, "The Roxolani beaten on the Danube", f("sarmatia", "rome")],
  [68, "A Roxolani raid is destroyed", f("sarmatia", "rome", "fire")],
  [69, "Dacians strike a stripped Moesia", f("dacia", "rome", "fire")],
  [218, "Hostages go back to the Dacians", "treaty"],
  [513, "Vitalian rebels against Anastasius", f("war", "rome")],
  [85, "The Dacians invade Moesia", f("dacia", "rome", "fire")],
  [86, "Decebalus against Domitian", f("dacia", "rome")],
  [88, "The Roman victory at Tapae", f("rome", "dacia")],
  [89, "Domitian makes peace", "treaty"],
  [92, "A legion lost in Pannonia", f("sarmatia", "rome")],
  [101, "Trajan's first Dacian war", f("rome", "dacia")],
  [101, "Storm over Tapae", f("rome", "dacia")],
  [101, "Counter-attack across the lower Danube", f("dacia", "rome", "fire")],
  [102, "The Dacians submit", "treaty"],
  [105, "Dacian attacks on Roman forts", f("dacia", "rome", "burning-fort")],
  [106, "The siege of Sarmizegetusa", f("rome", "dacia", "burning-fort")],
  [158, "A revolt in Dacia is put down", f("dacia", "rome")],
  [166, "War reaches Dacia; three provinces under one command", f("war", "rome")],
  [170, "A governor killed in battle", f("sarmatia", "rome")],
  [170, "The Costoboci raid deep into the empire", f("war", "", "fire")],
  [172, "Sarmatians strike the lower Danube", f("sarmatia", "rome", "fire")],
  [175, "The Iazyges surrender", "treaty"],
  [177, "The war starts again", f("sarmatia", "rome")],
  [179, "Peace with the Iazyges", "treaty"],
  [185, "Unrest under Commodus", f("war", "rome")],
  [236, "Maximinus fights Dacians and Sarmatians", f("rome", "sarmatia")],
  [238, "Raiders sack Histria", f("goths", "", "burning-hut")],
  [242, "A Carpi attack in the Dobruja", f("war", "rome", "fire")],
  [245, "The Carpi cross the Danube", f("war", "rome", "fire")],
  [247, "War with the Carpi; walls at Romula", f("war", "rome", "fire")],
  [249, "Invasions on Decius' accession", f("goths", "rome", "fire")],
  [250, "Kniva crosses the Danube", f("goths", "rome", "fire")],
  [251, "An emperor falls at Abritus", f("goths", "rome")],
  [252, "Goths and Carpi ravage Moesia", f("goths", "war", "fire")],
  [256, "The Carpi reach Thessalonica", f("war", "", "fire")],
  [259, "A great invasion over the Danube", f("war", "rome", "fire")],
  [260, "The Roxolani attack Pannonia", f("sarmatia", "rome", "fire")],
  [265, "Another 'Scythian' invasion", f("goths", "", "fire")],
  [267, "The great raid by sea, and Naissus", f("goths", "rome", "burning-hut")],
  [272, "Aurelian beats the Carpi", f("rome", "war")],
  [297, "A crushing defeat of the Carpi", f("rome", "war")],
  [317, "A late victory over the Carpi", f("rome", "war")],
  [332, "Constantine's peace with the Goths", "treaty"],
  [369, "A treaty in midstream", "treaty"],
  [376, "The Huns", f("huns", "goths", "fire")],
  [377, "The Taifali cross the Danube", f("war", "", "fire")],
  [312, "Constantine wins at the Milvian Bridge", f("rome")],
  [378, "The emperor Valens dies at Adrianople", f("goths", "rome")],
  [410, "Alaric’s Visigoths sack Rome", f("goths", "rome", "fire")],
  [451, "Attila is checked on the Catalaunian Plains", f("rome", "huns")],
  [455, "The Vandals sack Rome", f("war", "rome", "fire")],
  [408, "Uldin raids across the Danube", f("huns", "rome", "fire")],
  [441, "Attila's war on the Danube cities", f("huns", "rome", "burning-fort")],
  [443, "Attila strikes Ratiaria and Naissus", f("huns", "rome", "burning-fort")],
  [447, "Attila rides into the Balkans", f("huns", "rome", "fire")],
  [454, "Nedao: the Huns' subjects revolt", f("goths", "huns")],
  [467, "Dengizich's last attack", f("huns", "rome", "fire")],
  [550, "Sclaveni raid towards Naissus", f("war", "rome", "fire")],
  [558, "Zabergan's Kutrigurs ride south", f("huns", "rome", "fire")],
  [567, "The Gepids fall; the Avars arrive", f("war", "goths")],
  [578, "The Avars attack the Slavs", f("war", "", "fire")],
  [582, "The Avars take Sirmium", f("war", "rome")],
  [593, "Maurice's war across the river", f("rome", "war")],
  [602, "The Danube frontier breaks", f("war", "rome", "fire")],
  [-339, "Philip II kills King Ateas in the Dobruja", f("greek", "war")],
  [323, "Constantine pursues Rausimod over the Danube", f("rome", "sarmatia")],
  [377, "The battle of Dibaltum", f("goths", "rome")],
  [468, "The battle of Bolia", f("goths", "war")],
  [559, "Belisarius stops the Kutrigurs at Melantias", f("rome", "huns")],
  [597, "The Avars besiege Priscus at Tomis", f("war", "rome")],
  [599, "Priscus defeats the Avars by the Tisza", f("rome", "war")],
  [-277, "Antigonus traps the Gauls at Lysimachia", f("greek", "celt")],
  [-55, "Burebista’s Getae sack Olbia", f("dacia", "greek", "fire")],
  [248, "The Goths besiege Marcianopolis", f("goths", "rome")],
  [550, "Hildigis raids Moesia with Slavs, Lombards and Gepids", f("war", "rome", "fire")],
  [-331, "Zopyrion’s army is lost", f("greek", "war")],
  [-60, "Burebista crushes the Boii", f("dacia", "celt")],
  [117, "The governor Quadratus Bassus dies fighting", f("sarmatia", "rome")],
  [381, "The Carpo-Dacians cross the Danube with the Huns", f("huns", "dacia", "fire")],
  [595, "Priscus saves Singidunum with the Danube fleet", f("rome", "war")],
];
/* Events whose text tells of a ruler, a commander or an army that died: they get the fading black flag. */
const DEATHS = ["Lysimachus falls", "Zopyrion’s army is lost", "The governor Quadratus Bassus dies fighting", "Philip II kills King Ateas in the Dobruja", "A Roxolani raid is destroyed", "The Dacians invade Moesia", "Decebalus against Domitian",
  "A legion lost in Pannonia", "The fall of Dacia", "A governor killed in battle", "Marcus Aurelius dies in the middle of the war", "An emperor falls at Abritus",
  "Valerian the Younger dies on the Danube", "Aurelian chases the Goths over the Danube", "Probus is killed at Sirmium", "Julian claims the throne in Pannonia",
  "Constantine pursues Rausimod over the Danube", "The battle of Dibaltum", "The emperor Valens dies at Adrianople", "Attila dies", "The end of the western Huns",
  "The Gepids fall; the Avars arrive"];
/* Battle markers: [picture, battle names]. */
const BATTLE_ART = {
  "bt-horsearcher": ["Darius crosses into Scythia", "Philip II against Ateas", "Huns take Castra Martis", "Battle of the Utus", "Battle of the Nedao"],
  "bt-champions": ["Alexander against the Getae", "Dromichaetes captures Lysimachus", "Battle of Bolia", "Lombards defeat the Gepids", "The end of the Gepid kingdom"],
  "bt-fallen": ["Zopyrion's army is destroyed", "Dacian invasion: a governor killed", "A legion destroyed in Pannonia", "Battle of Abritus", "Battle of Adrianople", "Battle of Dibaltum", "Chilbudius falls north of the Danube", "Odotheus is destroyed on the Danube", "Uldin’s Huns kill Gainas", "Rausimod is killed beyond the Danube"],
  "bt-rampart": ["Siege of Marcianopolis", "Zoltes besieges Histria", "Fall of the Orăștie fortresses", "Last fighting at Porolissum", "Attacks on the Dobruja lines", "Siege of Tomis", "Huns take Viminacium"],
  "burning-fort": ["Tipia Ormenișului burned"],
  "bt-ram": ["Sack of Olbia", "Siege of Philippopolis", "Avars take Sirmium", "Sack of Histria", "Costoboci sack Tropaeum Traiani"],
  "bt-ballista": ["Siege of Sarmizegetusa", "Winter battle of Adamclisi"],
  "bt-falx": ["First battle of Tapae", "Second battle of Tapae", "Third battle of Tapae", "Night battle near Nicopolis"],
  "bt-lancer": ["Roxolani beaten on the Danube", "Roxolani raiders destroyed", "Hadrian against the Roxolani and Iazyges", "Battle of Mursa", "Battle of Mursa Major", "Battle of Viminacium", "Battle of Horreum Margi"],
  "bt-wading": ["Crassus defeats the Bastarnae", "Valens against Athanaric", "Battles on the Tisza", "Aurelian kills the Gothic king Cannabaudes"],
  "bt-dugouts": ["Priscus fights the Slavs north of the Danube", "Peter defeats the Slavs in Wallachia"],
  "bt-ambush": ["Battle near Histria", "Battle of Melantias", "Battle of Beroe", "Battle of Lysimachia"],
  "bt-cavalry": ["Hildigis in Moesia"],
  "bt-wagonfort": ["Battle of Marcianople", "Battle of the Willows", "Battle of Nicopolis ad Istrum"],
  "bt-shieldwall": ["Singidunum relieved", "Battle of Adrianople (324)", "Battle of the Margus", "Battle of Cibalae", "Battle of Mardia", "Battle of Naissus", "Carpi against Philip the Arab", "Diocletian's war on the Carpi"],
};
const db = open();
db.exec("UPDATE events SET fx = NULL");
const set = db.prepare("UPDATE events SET fx = ? WHERE start_year = ? AND title = ?");
for (const [y, title, fx] of LIST) if (set.run(fx, y, title).changes !== 1) console.warn(`event-fx: no event ${y} "${title}"`);
const mourn = db.prepare("UPDATE events SET fx = trim(coalesce(fx, '') || ' death') WHERE title = ?");
for (const t of DEATHS) if (mourn.run(t).changes !== 1) console.warn(`event-fx: no single event "${t}"`);
if (!db.prepare("SELECT 1 FROM pragma_table_info('battles') WHERE name = 'art'").get()) db.exec("ALTER TABLE battles ADD COLUMN art TEXT");
db.exec("UPDATE battles SET art = NULL");
const bart = db.prepare("UPDATE battles SET art = ? WHERE name = ?");
for (const [name, list] of Object.entries(BATTLE_ART)) for (const b of list) if (bart.run(name, b).changes !== 1) console.warn(`event-fx: no battle "${b}"`);
const bare = db.prepare("SELECT name FROM battles WHERE art IS NULL").all().map(r => r.name);
if (bare.length) console.warn("event-fx: battles without a picture:", bare.join(", "));
console.log("events with effects:", db.prepare("SELECT count(*) n FROM events WHERE fx IS NOT NULL").get().n);
db.close();
/* Their own pictures and places, set again for the same reason. */
await import("./event-art.mjs");
/* The ancient writers' words, after anything that rewrote the events' texts. */
await import("./quotes.mjs");
