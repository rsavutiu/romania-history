// How events look and where they sit on the map. Run from the project folder: node scripts/event-art.mjs, then build.
// event-fx.mjs calls it, so it runs again whenever events are rewritten. It rewrites events.art and sets the places
// listed below.
// ART: a picture of its own for an event (data/icons/<art>.png, with <art>-anim.png where it moves), used instead of
// the picture of its kind. They are PixelLab pictures for the reader's eye, not records of objects.
// PLACES: events from elsewhere in the empire that were stored without a place, though their own text names one.
// With a place the map can pull back and show where; the others keep "Elsewhere in the Roman world".
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const ART = {
  /* Pictures drawn after the thing itself, as read in the event's text and its photograph. */
  jawbone: ["Peștera cu Oase"],
  cavedraw: ["Drawings in Coliboaia Cave"],
  fisher: ["Foragers of the Iron Gates"],
  herd: ["The first farmers: Starčevo–Criș"],
  tartaria: ["The Tărtăria tablets"],
  ditched: ["A defended Neolithic settlement on Timișoara's southern ring road"],
  thinker: ["The Thinker of Hamangia"],
  goldsword: ["Bronze Age gold of Perșinari"],
  hoard: ["The Hinova gold hoard"],
  darius: ["Darius meets the Getae"],
  cotofenesti: ["The golden helmet of Coțofenești"],
  silverhelmet: ["The prince of Agighiol"],
  birdhelmet: ["A Celtic helmet at Ciumești"],
  armlet: ["The gold bracelets of Sarmizegetusa"],
  colosseum: ["Rome opens the Colosseum"],
  gladiator: ["Trajan’s 123 days of games"],
  aqueduct: ["New baths and a new aqueduct for Rome"],
  pantheon: ["Hadrian’s Pantheon"],
  arch: ["Trajan’s Forum, paid for by Dacia", "The Arch of Constantine, with Trajan’s Dacians"],
  walls: ["Rome walls itself in"],
  scroll: ["An emperor writes his notebooks on campaign"],
  distaff: ["King Oroles and the housework"],
  icefield: ["Cotiso raids across the frozen Danube"],
  wheel: ["Sava the Goth is drowned in the Buzău"],
  andrew: ["Saint Andrew in “Scythia”: a tradition"],
  crozier: ["The bishop of Tomis defies the emperor", "Theotimus of Tomis goes among the Huns", "Nicetas of Remesiana, bishop and hymn writer"],
  tables: ["A monk from Dobruja invents “AD”"],
  mule: ["“Torna, torna, fratre”: words in the night"],
  cradle: ["Alaric is born on an island in the delta"],
  spears: ["A messenger to Zalmoxis"],
  plague: ["The Antonine plague sweeps the empire", "The plague of Justinian"],
  crossing: ["Caesar crosses the Rubicon", "Alexander crosses the Danube", "Moesia is split; Fuscus crosses the Danube", "Kniva crosses the Danube", "The Carpi cross the Danube", "The Goths cross the Danube", "The Taifali cross the Danube"],
  siege: ["Siege of Dyrrhachium Begins", "The siege of Sarmizegetusa", "Roman Siege Damages Byzantium Walls"],
  ship: ["Roman Civil War Naval Clash at Actium", "The great raid by sea, and Naissus"],
  acclaim: ["The Danube legions choose an emperor", "A Danube army makes Severus emperor", "Pacatian claims the throne on the Danube", "The Danube army raises Aemilianus", "The Danube army raises two claimants", "The legions at Sirmium proclaim Aurelian", "Proculus claims the throne at Lyon"],
  pyre: ["Marcus Aurelius dies in the middle of the war"],
  dagger: ["Caesar is murdered, and the war on Burebista never comes"],
  poison: ["Longinus chooses poison"],
  chains: ["Hostages go back to the Dacians"],
  pottery: ["Cucuteni–Ariușd–Trypillia", "Ariușd: Cucuteni beyond the Carpathians", "Trypillia mega-sites"],
  incised: ["The Boian culture", "The Coțofeni culture", "The Monteoru culture", "Wietenberg pottery", "The early Iron Age: Basarabi", "The Sântana de Mureș–Chernyakhov culture", "The Ipotești–Cândești villages"],
  tell: ["The tell of Poduri", "Gumelnița tell villages"],
  rhyton: ["The Odrysian kingdom", "Seuthes III revives a Thracian state", "Thracian kings south of the Haemus"],
  harvest: ["Farmers of the forest-steppe"],
  yurt: ["Cimmerians on the steppe", "Scythians by the Danube mouths", "Bulgars and Kutrigurs on the steppe"],
  boundary: ["Dacia is divided", "A third Dacian province", "The empire is left in two halves: East and West"],
};

/* [year, title, place as readers see it, lon, lat]. A region is marked at a point inside it. */
const PLACES = [
  [-49, "Caesar crosses the Rubicon", "The river Rubicon, north Italy (exact course disputed)", 12.4, 44.09],
  [-48, "Siege of Dyrrhachium Begins", "Dyrrhachium (Durrës)", 19.45, 41.32],
  [-47, "Julius Caesar Triumphs Over Pharnaces II", "Zela, in Pontus", 35.89, 40.3],
  [-46, "Labienus Engages Caesar at Ruspina", "Ruspina, near Monastir in north Africa", 10.8, 35.74],
  [-42, "Vatinius Takes Dyrrachium and Loses Army", "Dyrrachium (Durrës)", 19.45, 41.32],
  [-41, "Armed Resistance and Destruction of Sentinum", "Sentinum, central Italy", 12.85, 43.43],
  [-31, "Roman Civil War Naval Clash at Actium", "Actium, on the west coast of Greece", 20.76, 38.95],
  [-13, "Thrace rises against Rome", "Thrace (marked in the middle of the region)", 25.5, 42.0],
  [-8, "King Maroboduus Rules and Fights", "Bohemia (marked in the middle of the region)", 14.5, 49.9],
  [154, "The Bosporan king pays Rome", "The Bosporan kingdom (marked at Panticapaeum, Kerch)", 36.47, 45.35],
  [194, "Roman Siege Damages Byzantium Walls", "Byzantium", 28.98, 41.01],
  [197, "Battle of Lugdunum Ends with Albinus' Death", "Lugdunum (Lyon)", 4.83, 45.76],
  [262, "Goths Attack Asia Minor and Destroy Temple", "Ephesus, in Asia Minor", 27.34, 37.94],
  [268, "A year given for Naissus", "Naissus (Niš)", 21.9, 43.32],
  [269, "Claudius II Prepares for Vandal Conflict", "Sirmium (Sremska Mitrovica)", 19.61, 44.97],
  [280, "Proculus claims the throne at Lyon", "Lugdunum (Lyon)", 4.83, 45.76],
  [282, "Probus heads for Sirmium", "Near Sirmium, in Pannonia", 19.61, 44.97],
];

const db = open();
if (!db.prepare("SELECT 1 FROM pragma_table_info('events') WHERE name = 'art'").get()) db.exec("ALTER TABLE events ADD COLUMN art TEXT");
db.exec("BEGIN");
db.exec("UPDATE events SET art = NULL");
const art = db.prepare("UPDATE events SET art = ? WHERE title = ?");
for (const [name, titles] of Object.entries(ART)) for (const t of titles) if (art.run(name, t).changes !== 1) console.warn(`event-art: no single event "${t}"`);
const place = db.prepare("UPDATE events SET place = ?, lon = ?, lat = ? WHERE start_year = ? AND title = ?");
for (const [y, t, p, lon, lat] of PLACES) if (place.run(p, lon, lat, y, t).changes !== 1) console.warn(`event-art: no event ${y} "${t}"`);
db.exec("COMMIT");
console.log("events with their own picture:", db.prepare("SELECT count(*) n FROM events WHERE art IS NOT NULL").get().n);
db.close();
