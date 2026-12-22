// How events look and where they sit on the map. Run from the project folder: node scripts/event-art.mjs, then build.
// event-fx.mjs calls it, so it runs again whenever events are rewritten. It rewrites events.art and sets the places
// listed below.
// ART: a picture of its own for an event (data/icons/<art>.png, with <art>-anim.png where it moves), used instead of
// the picture of its kind. They are PixelLab pictures for the reader's eye, not records of objects.
// PLACES: events from elsewhere in the empire that were stored without a place, though their own text names one.
// With a place the map can pull back and show where; the others keep "Elsewhere in the Roman world".
import fs from "node:fs";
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
  gladiator: ["Trajan’s 123 days of games", "Dacians are made to fight in Rome"],
  aqueduct: ["New baths and a new aqueduct for Rome"],
  pantheon: ["Hadrian’s Pantheon"],
  arch: ["Trajan’s Forum, paid for by Dacia", "The Arch of Constantine, with Trajan’s Dacians"],
  walls: ["Rome walls itself in"],
  scroll: ["An emperor writes his notebooks on campaign", "Trajan’s doctor writes the story of the Getae"],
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
  crossing: ["Alexander crosses the Danube", "Moesia is split; Fuscus crosses the Danube", "Kniva crosses the Danube", "The Carpi cross the Danube", "The Goths cross the Danube", "The Taifali cross the Danube", "The Carpo-Dacians cross the Danube with the Huns"],
  siege: ["The siege of Sarmizegetusa"],
  ship: ["The great raid by sea, and Naissus"],
  acclaim: ["The Danube legions choose an emperor", "A Danube army makes Severus emperor", "Pacatian claims the throne on the Danube", "The Danube army raises Aemilianus", "The Danube army raises two claimants", "The legions at Sirmium proclaim Aurelian"],
  pyre: ["Marcus Aurelius dies in the middle of the war"],
  dagger: ["Caesar is murdered, and the war on Burebista never comes"],
  poison: ["Longinus chooses poison"],
  chains: ["Hostages go back to the Dacians", "What became of the captives"],
  pottery: ["Cucuteni–Ariușd–Trypillia", "Ariușd: Cucuteni beyond the Carpathians", "Trypillia mega-sites"],
  incised: ["The Boian culture", "The Coțofeni culture", "The Monteoru culture", "Wietenberg pottery", "The early Iron Age: Basarabi", "The Sântana de Mureș–Chernyakhov culture", "The Ipotești–Cândești villages"],
  tell: ["The tell of Poduri", "Gumelnița tell villages"],
  rhyton: ["The Odrysian kingdom", "Seuthes III revives a Thracian state", "Thracian kings south of the Haemus"],
  harvest: ["Farmers of the forest-steppe"],
  yurt: ["Cimmerians on the steppe", "Scythians by the Danube mouths", "Bulgars and Kutrigurs on the steppe"],
  /* Battle scenes (PixelLab, December 2026), shared with the battle markers (BATTLE_ART in event-fx.mjs). */
  "bt-horsearcher": ["Philip II kills King Ateas in the Dobruja"],
  "bt-cavalry": ["Constantine pursues Rausimod over the Danube", "Hildigis raids Moesia with Slavs, Lombards and Gepids"],
  "bt-champions": ["The battle of Bolia"],
  "bt-ambush": ["Belisarius stops the Kutrigurs at Melantias", "Antigonus traps the Gauls at Lysimachia"],
  "bt-ram": ["Burebista’s Getae sack Olbia"],
  "bt-shieldwall": ["Priscus saves Singidunum with the Danube fleet"],
  "bt-rampart": ["The Avars besiege Priscus at Tomis", "The Goths besiege Marcianopolis"],
  "bt-wading": ["Priscus defeats the Avars by the Tisza"],
  /* Shared pictures of the kind, until these events get one of their own. */
  "bt-fallen": ["The battle of Dibaltum", "Zopyrion’s army is lost"],
  "bt-falx": ["Burebista crushes the Boii"],
  "bt-lancer": ["The governor Quadratus Bassus dies fighting"],
  coin: ["King Moskon strikes silver coins"],
  gold: ["Koson’s gold coins"],
  ruler: ["Scorilo, the two dogs and the wolf"],
  writing: ["Dio Chrysostom comes back from the Getae"],
  camp: ["Buridava, a base for the second war"],
  fort: ["Dacians guard Hadrian’s Wall"],
  burial: ["Zia the Dacian is mourned in Rome"],
  migration: ["12,000 Dacians are let into the province"],
  wreath: ["Constantine takes the title Dacicus Maximus"],
  boundary: ["A third Dacian province", "The empire is left in two halves: East and West"],
};

/* [year, title, place as readers see it, lon, lat]. A region is marked at a point inside it. */
const PLACES = [
  /* [year, title, place, lon, lat]: none at present; the old fillers that used it were replaced by scripts/local-events.mjs. */
];

const db = open();
if (!db.prepare("SELECT 1 FROM pragma_table_info('events') WHERE name = 'art'").get()) db.exec("ALTER TABLE events ADD COLUMN art TEXT");
db.exec("BEGIN");
db.exec("UPDATE events SET art = NULL");
const art = db.prepare("UPDATE events SET art = ? WHERE title = ?");
for (const [name, titles] of Object.entries(ART)) for (const t of titles) if (art.run(name, t).changes !== 1) console.warn(`event-art: no single event "${t}"`);
/* Every other event has a picture of its own too (data/icons/ev-*.png, PixelLab, drawn after the event's text with
   realistic adult proportions), listed by title in data/icons/event-pictures.json. The hand-picked ART above wins. */
const PICS = path.resolve("data/icons/event-pictures.json");
if (fs.existsSync(PICS)) {
  const own = db.prepare("UPDATE events SET art = ? WHERE title = ? AND art IS NULL");
  for (const [t, name] of Object.entries(JSON.parse(fs.readFileSync(PICS, "utf8")))) if (own.run(name, t).changes !== 1 && !Object.values(ART).flat().includes(t)) console.warn(`event-art: no single event without a picture "${t}"`);
}
const place = db.prepare("UPDATE events SET place = ?, lon = ?, lat = ? WHERE start_year = ? AND title = ?");
for (const [y, t, p, lon, lat] of PLACES) if (place.run(p, lon, lat, y, t).changes !== 1) console.warn(`event-art: no event ${y} "${t}"`);
db.exec("COMMIT");
console.log("events with their own picture:", db.prepare("SELECT count(*) n FROM events WHERE art IS NOT NULL").get().n);
db.close();
