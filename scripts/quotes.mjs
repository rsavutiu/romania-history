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

const DIO38 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/38*.html";
const DIO49 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/49*.html";
const DIO51 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/51*.html";
const DIO55 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/55*.html";
const DIO66 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/66*.html";
const DIO76 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/76*.html";
const HAAUR2 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Historia_Augusta/Aurelian/2*.html";
const HAAUR3 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Historia_Augusta/Aurelian/3*.html";
const HACOM = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Historia_Augusta/Commodus*.html";
const EUTR = "https://www.tertullian.org/fathers/eutropius_breviarium_2_text.htm";
const THUC2 = "https://en.wikisource.org/wiki/History_of_the_Peloponnesian_War/Book_2";
const ARR14 = "https://en.wikisource.org/wiki/The_Anabasis_of_Alexander/Book_I/Chapter_IV";
const AMM17 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ammian/17*.html";
const AMM26 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ammian/26*.html";
const JORD2 = "https://en.wikisource.org/wiki/The_origin_and_deeds_of_the_Goths/II";
const TAC12 = "https://en.wikisource.org/wiki/The_Annals_(Tacitus)/Book_12";
const SUETAUG = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Suetonius/12Caesars/Augustus*.html";
const FLORUS = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Florus/Epitome/2H*.html";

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
  ["The Cimmerians leave the steppe", "Herodotus (4.12, translated by George Rawlinson): “Scythia still retains traces of the Cimmerians; there are Cimmerian castles, and a Cimmerian ferry.”", HDT4],
  ["Farmers of the forest-steppe", "Herodotus (4.17, translated by George Rawlinson): “Beyond the Alazonians reside Scythian cultivators, who grow corn, not for their own use, but for sale.”", HDT4],
  ["Herodotus names the Mureș", "Herodotus (4.48, translated by George Rawlinson): “From the country of the Agathyrsi comes down another river, the Maris, which empties itself into the same.” The same river is the Ister, the Danube.", HDT4],
  ["King Scyles and his Greek house", "Herodotus (4.79, translated by George Rawlinson) describes the house, “round which there stood a number of sphinxes and griffins carved in white marble.”", HDT4],
  ["Sitalces calls up the Getae", "Thucydides (2.96, translated by Richard Crawley) says the peoples there “border on the Scythians and are armed in the same manner, being all mounted archers.”", THUC2],
  ["The Odrysian kingdom", "Thucydides (2.97, translated by Richard Crawley) calls it a kingdom “in revenue and general prosperity surpassing all in Europe between the Ionian Gulf and the Euxine.”", THUC2],
  ["Alexander crosses the Danube", "Arrian (Anabasis 1.4, translated by E. J. Chinnock): “They crossed over by night to a spot where the corn stood high.”", ARR14],
  ["A Roman defeat near Histria", "Cassius Dio (38.10.3, translated by E. Cary) says Antonius “was defeated near the city of the Istrians by the Bastarnian Scythians who came to their aid”.", DIO38],
  ["Cotiso raids across the frozen Danube", "Florus (Epitome 2.28.18, translated by E. S. Forster): “whenever the Danube froze and bridged itself, under the command of their King Cotiso, they used to make descents”.", FLORUS],
  ["Octavian takes Siscia", "Cassius Dio (49.37, translated by E. Cary): the people of Siscia at first gave way, “but afterwards they shut their gates and underwent a siege” until “Then they lost heart and yielded.”", DIO49],
  ["The Perusine War", "Suetonius (Augustus 15, translated by J. C. Rolfe) reports that after the fall of Perusia “three hundred men of both orders were selected from the prisoners of war and sacrificed on the Ides of March”.", SUETAUG],
  ["Crassus drives back the Bastarnae", "Cassius Dio (51.24.4, translated by E. Cary): “Crassus himself slew their king Deldo”.", DIO51],
  ["Crassus campaigns to the delta", "Cassius Dio (51.26, translated by E. Cary) on Genucla: “in a short time, though with much toil, despite the absence of Zyraxes, he took the place”.", DIO51],
  ["The Breuci march on Sirmium", "Cassius Dio (55.29.3, translated by E. Cary): “Next the Breucians, a Pannonian tribe, put another Bato at their head and marched against Sirmium”. “They did not capture the place, however.”", DIO55],
  ["Rome makes Vannius king of the Quadi", "Tacitus (Annals 12.29, translated by A. J. Church and W. J. Brodribb), telling of his fall about thirty years later: “Vannius, whom Drusus Caesar had made king of the Suevi, was driven from his kingdom.”", TAC12],
  ["Rome opens the Colosseum", "Cassius Dio (66.25, translated by E. Cary): “animals both tame and wild were slain to the number of nine thousand”, and the spectacles “continued for a hundred days”.", DIO66],
  ["Storm over Tapae", "Cassius Dio (68.8.2, translated by E. Cary) on Trajan and the wounded: “And when the bandages gave out, he is said not to have spared even his own clothing, but to have cut it up into strips.”", DIO68],
  ["The Dacians submit", "Cassius Dio (68.9.6, translated by E. Cary): “This was after he had come to Trajan, fallen upon the ground and done obeisance and thrown away his arms.”", DIO68],
  ["Longinus chooses poison", "Cassius Dio (68.12.4, translated by E. Cary): “Then, when the other had gone, he drank the poison at night and died.”", DIO68],
  ["Unrest under Commodus", "The Historia Augusta (Commodus 13.5, translated by David Magie): “The Moors and the Dacians were conquered during his reign, and peace was established in the Pannonias”, adding “but all by his legates”.", HACOM],
  ["Severus wins at Lugdunum", "Cassius Dio (76.7.3, translated by E. Cary): “Albinus took refuge in a house that stood beside the Rhone, but when he saw the whole place surrounded, he slew himself.”", DIO76],
  ["Aurelian chases the Goths over the Danube", "The Historia Augusta (Aurelian 22.2, translated by David Magie): “on the other side of the Danube he even slew the leader of the Goths, Cannabas”.", HAAUR2],
  ["Aurelian beats the Carpi", "The Historia Augusta (Aurelian 30.4, translated by David Magie): “there he defeated the forces of the Carpi; and when the senate gave him in his absence the surname Carpicus”.", HAAUR2],
  ["Aurelian withdraws", "The Historia Augusta (Aurelian 39.7, translated by David Magie): “he abandoned the province of Trans-Danubian Dacia, which had been formed by Trajan”. Eutropius (9.15, translated by J. S. Watson) has it too: “The province of Dacia, which Trajan had formed beyond the Danube, he gave up”.", HAAUR3],
  ["Probus is killed at Sirmium", "Eutropius (9.17, translated by J. S. Watson): “He was killed, however, at Sirmium, in an iron turret, during an insurrection of the soldiery.”", EUTR],
  ["The Carpi are moved into the empire", "Eutropius (9.25, translated by J. S. Watson), on the Carpi, Bastarnae and Sarmatians: “from which nations he settled a great number of captives in the Roman territories.”", EUTR],
  ["Comosicus follows Burebista", "Jordanes (Getica 11, translated by C. C. Mierow) on Comosicus: “By reason of his wisdom he was accounted their priest and king”.", JORD2],
  ["Constantine's peace with the Goths", "Jordanes (Getica 21, translated by C. C. Mierow) says the Goths, at truce with the emperor, “furnished him forty thousand men to aid him against various peoples”.", JORD2],
  ["The Vandals cross into Roman Pannonia", "Jordanes (Getica 22, translated by C. C. Mierow): “But soon Visimar himself, the king of the Vandals, was overthrown, together with the greater part of his people.” The rest “asked the Emperor Constantine for Pannonia”.", JORD2],
  ["The Limigantes rise against their masters", "Ammianus Marcellinus (17.13.1, translated by J. C. Rolfe) calls them “the Limigantes, former slaves of the Sarmatians”.", AMM17],
  ["Procopius rebels, with Gothic help promised", "Ammianus Marcellinus (26.10.3, translated by J. C. Rolfe): “the kings of the Goths, who had now been conciliated, had sent three thousand men”.", AMM26],
  ["The Goths cross the Danube", "Ammianus Marcellinus (31.4.5, translated by J. C. Rolfe): they “embarked by companies in boats, on rafts, and in hollowed tree-trunks”.", AMM31],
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
