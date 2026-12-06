// What appears on the map beside an event: war flags, flames, a burning place, a treaty.
// Edit the list here and run `node scripts/event-fx.mjs` from the project folder, then build. It rewrites events.fx.
// Tokens: flag:<rome|dacia|huns|goths|sarmatia|greek|celt|war> (one or two, the side that struck first), fire,
// burning-fort, burning-hut, treaty, wreath. The flags are emblems for the reader's eye, not records of standards.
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
];
const db = open();
db.exec("UPDATE events SET fx = NULL");
const set = db.prepare("UPDATE events SET fx = ? WHERE start_year = ? AND title = ?");
for (const [y, title, fx] of LIST) if (set.run(fx, y, title).changes !== 1) console.warn(`event-fx: no event ${y} "${title}"`);
console.log("events with effects:", db.prepare("SELECT count(*) n FROM events WHERE fx IS NOT NULL").get().n);
db.close();
/* Their own pictures and places, set again for the same reason. */
await import("./event-art.mjs");
/* The ancient writers' words, after anything that rewrote the events' texts. */
await import("./quotes.mjs");
