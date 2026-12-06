// The ancient writers' own words, where an event retells them: a short quotation from a public-domain translation,
// added as a last paragraph of events.details, with the page it was read on added to events.sources.
// Run from the project folder: node scripts/quotes.mjs (event-fx.mjs runs it, so it comes after anything that rewrites
// events). Safe to run again: a quotation already in the text is not added twice.
// Quote only what the linked page says, word for word, in a translation that is in the public domain.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const STRABO = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Strabo/7C*.html";
const DIO67 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/67*.html";
const DIO68 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/68*.html";
const AMM27 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ammian/27*.html";
const AMM31 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ammian/31*.html";
const HDT4 = "https://en.wikisource.org/wiki/The_History_of_Herodotus_(Rawlinson)/Book_4";
const HDT5 = "https://en.wikisource.org/wiki/The_History_of_Herodotus_(Rawlinson)/Book_5";
const JORD = "https://en.wikisource.org/wiki/The_origin_and_deeds_of_the_Goths/III";

/* [event title, paragraph with the quotation, source page] */
const QUOTES = [
  ["A messenger to Zalmoxis", "In Herodotus' words (4.94, translated by George Rawlinson): “They think that they do not really die, but that when they depart this life they go to Zalmoxis.”", HDT4],
  ["Agathyrsi in Transylvania", "Herodotus (4.104, translated by George Rawlinson): “The Agathyrsi are a race of men very luxurious, and very fond of wearing gold on their persons.”", HDT4],
  ["The Neuri to the north", "Herodotus (4.105, translated by George Rawlinson) reports that “every Neurian once a year becomes a wolf for a few days”, and adds: “Not that I believe this, but they constantly affirm it to be true.”", HDT4],
  ["Sigynnae on the Hungarian plain", "Herodotus (5.9, translated by George Rawlinson) on their horses: “They are a small breed, flat-nosed, and not strong enough to bear men on their backs; but when yoked to chariots, they are among the swiftest known.”", HDT5],
  ["Dromichaetes captures Lysimachus", "Strabo (7.3.8, translated by H. L. Jones) writes that Dromichaetes, “when he captured Lysimachus alive, who had made an expedition against him, first pointed out the poverty both of himself and of his tribe”.", STRABO],
  ["Burebista unites the Dacians", "Strabo (7.3.11, translated by H. L. Jones) says Burebista raised up his people “through training, sobriety, and obedience to his commands”.", STRABO],
  ["Decaeneus, Burebista's wizard", "In Strabo's words (7.3.11, translated by H. L. Jones), Burebista “had as his coadjutor Decaeneus, a wizard”, and the Getae “were persuaded to cut down their vines and to live without wine”.", STRABO],
  ["Decebalus against Domitian", "Cassius Dio (67.6.1, translated by E. Cary) on Decebalus: “This man was shrewd in his understanding of warfare and shrewd also in the waging of war.”", DIO67],
  ["Domitian makes peace", "Cassius Dio (67.7.4, translated by E. Cary) says Domitian had given “large sums of money to Decebalus on the spot as well as artisans of every trade pertaining to both peace and war”.", DIO67],
  ["Decebalus dresses the trees as soldiers", "Dio's words (67.10.3, translated by E. Cary): Decebalus had armour put on the trunks “in order that the Romans might take them for soldiers”.", DIO67],
  ["Trajan's first Dacian war", "Cassius Dio (68.8.1, translated by E. Cary) tells that before the battle “a large mushroom was brought to him on which was written in Latin characters” that “the Buri and other allies advised Trajan to turn back and keep the peace.”", DIO68],
  ["Trajan's bridge at Drobeta", "Cassius Dio (68.13.1, translated by E. Cary): “For it has twenty piers of squared stone one hundred and fifty feet in height above the foundations and sixty in width.”", DIO68],
  ["The fall of Dacia", "Cassius Dio (68.14.3, translated by E. Cary) ends the story of Decebalus: he “committed suicide; and his head was brought to Rome.”", DIO68],
  ["Treasure under a river", "Cassius Dio (68.14.4, translated by E. Cary): “The treasures of Decebalus were also discovered, though hidden beneath the river Sargetia, which ran past his palace.”", DIO68],
  ["A treaty in midstream", "Ammianus Marcellinus (27.5.9, Loeb translation of 1939) describes the meeting: “ships should be rowed into mid-stream, one carrying the emperor with his guard, the other the Gothic ruler with his men”.", AMM27],
  ["The Huns", "Ammianus Marcellinus (31.2, Loeb translation of 1939) writes that the Huns “exceed every degree of savagery” and that “they are almost glued to their horses”.", AMM31],
  ["The emperor Valens dies at Adrianople", "Ammianus Marcellinus (31.13.12, Loeb translation of 1939): the emperor “fell mortally wounded by an arrow, and presently breathed his last breath; and he was never afterwards found anywhere.”", AMM31],
  ["Attila is checked on the Catalaunian Plains", "Jordanes (Getica 40, translated by C. C. Mierow): “Hand to hand they clashed in battle, and the fight grew fierce, confused, monstrous, unrelenting.”", JORD],
  ["Nedao: the Huns' subjects revolt", "Jordanes (Getica 50, translated by C. C. Mierow): “Finally, after many bitter conflicts, victory fell unexpectedly to the Gepidae.”", JORD],
];

const db = open();
db.exec("BEGIN");
const get = db.prepare("SELECT id, details, sources FROM events WHERE title = ?");
const set = db.prepare("UPDATE events SET details = ?, sources = ? WHERE id = ?");
let added = 0;
for (const [title, para, url] of QUOTES) {
  const e = get.get(title);
  if (!e) { console.warn(`quotes: no event "${title}"`); continue; }
  const quote = para.match(/“([^”]+)”/)[1];
  const details = (e.details || "").includes(quote) ? e.details : [e.details, para].filter(Boolean).join("\n\n");
  const src = (e.sources || "").split("\n").filter(Boolean);
  if (!src.includes(url)) src.push(url);
  if (details !== e.details || src.join("\n") !== e.sources) { set.run(details, src.join("\n"), e.id); added++; }
}
db.exec("COMMIT");
console.log("quotes: events with an ancient writer's words added:", added, "of", QUOTES.length);
db.close();
