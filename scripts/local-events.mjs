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
const SUETONIUS = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Suetonius/12Caesars/Julius*.html";
const AMMIANUS = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ammian/31*.html";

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
  { y: 582, date: "580 – late 581 or early 582", title: "The Avars take Sirmium", place: "Sirmium (Sremska Mitrovica, Serbia)", ll: [19.61, 44.97], icon: "battle", src: wp("Siege_of_Sirmium", "Sirmium"),
    body: "In 580 the Avar khagan Bayan I comes to the right bank of the Sava, opposite Sirmium, and starts to bridge the river. The city, East Roman again since 567, is largely undefended but holds out until late 581 or early 582, when the emperor Tiberius II agrees to give it up in exchange for the lives of its people.",
    details: "Tiberius had tried to turn the attack aside by talking: when the khagan's envoy demanded the city, he answered that he would sooner give the khagan one of his two daughters as a bride than give up Sirmium. He managed to send in a few officers from Dalmatia to lead the defence, and his envoy Theognis tried without success to treat with Bayan. Tiberius gave the city up shortly before his own death. The Avars did spare its people, but took their possessions, and from the emperor 240,000 solidi, the arrears of three years' tribute. Many survivors fled to Salona, by today's Split, as funerary inscriptions show.\n\nThe Avars had first attacked Sirmium in 568 and been seen off by the local governor, Bonus; Rome then kept the peace by paying them a yearly tribute, some 80,000 solidi by 578. The Sirmium page says the Avars conquered and destroyed the city in 582, the year the map shows its fall.",
    pic: ["coin-tiberius-ii-constantine.jpg", "A coin of Tiberius II, the emperor who gave the city up."] },
  { y: 583, date: "583 or 584", title: "The Avars take Singidunum", place: "Singidunum (Belgrade)", ll: [20.46, 44.82], icon: "battle", src: wp("Maurice%27s_Balkan_campaigns"),
    body: "A new Avar invasion opens with the capture of Singidunum after stiff resistance. Peace is bought in 584 for 100,000 solidi.",
    details: "The cited page gives 583 in one place and 584 in another.",
    pic: ["97-1.jpg", "An Avar belt mount in the Metropolitan Museum."] },
  { y: 597, date: "autumn 597 – 30 March 598", title: "The Avars besiege Priscus at Tomis", place: "Tomis (Constanța)", ll: [28.66, 44.18], icon: "battle", src: wp("Maurice%27s_Balkan_campaigns"),
    body: "In autumn 597 the Avars shut up the Roman general Priscus and his army in Tomis, on the Black Sea. On 30 March 598 they lift the siege, as Comentiolus marches up along the Danube to Zikidiba, near today’s Medgidia, about 30 km away.",
    pic: ["25-1.jpg", "A Roman building at Tomis, the besieged city."] },
];

/* Put back at the owner's request after they were first left out. The first two were confirmed on a second reading;
   the last three were written again from the ancient texts themselves (Cassius Dio and Procopius). */
const OVID = "https://www.poetryintranslation.com/PITBR/Latin/OvidExPontoBkFour.php";
const DIO = book => `https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/${book}*.html`;
const PROCOPIUS_8 = "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Procopius/Wars/8D*.html";
EVENTS.push(
  { y: -48, date: "48 BC", title: "Burebista's envoy Akornion goes to Pompey", place: "Dionysopolis (Balchik, Bulgaria)", ll: [28.16, 43.41], icon: "writing", src: wp("Burebista"),
    body: "An inscription from Dionysopolis, dated to 48 BC, honours Akornion as Burebista's “first and greatest friend”. Burebista sent him as his ambassador to Pompey.",
    details: "The cited page says that through Akornion Pompey gained Burebista's support in the civil war against Caesar.",
    pic: ["11-1.jpg", "A gold Koson coin of the 1st century BC; a link to Burebista is not established."] },
  { y: 12, date: "c. AD 12 – 15", title: "The Getae take Aegisos, and Vestalis wins it back", place: "Aegisos (Tulcea)", ll: [28.80, 45.18], icon: "battle", src: OVID + "\n" + wp("Tulcea"),
    body: "Ovid writes to Vestalis that the Getae had taken Aegisos from its Thracian king, and that it was won back when Vestalis came: Vitellius brought troops down the Danube, and Vestalis, wounded, led the charge.",
    details: "The Danube, Ovid says, ran dark red with Getic blood. The cited page on Tulcea dates the Getic raids to AD 12–15.",
    pic: ["13-1.jpg", "A modern statue of Ovid in Constanța; the poem is his."] },
  { y: -35, date: "35 BC", title: "Octavian takes Siscia", place: "Siscia (Sisak, Croatia)", ll: [16.37, 45.48], icon: "battle", src: DIO(49),
    body: "Octavian marches on the Pannonians, who, Cassius Dio says, had done Rome no wrong: he wanted practice for his soldiers and to feed them at a foreign people's expense. He besieges Siscia on the Sava, and when the town's allies are caught in an ambush it gives in.",
    details: "Dio (49.36–38) describes the town: strong walls, the river Colops flowing past them into the Savus, and palisades and ditches across the gap between the two rivers. The people first made terms and gave hostages, then shut their gates. Octavian had boats built by allies nearby and brought them by the Ister and the Savus into the Colops, and there were several fights on the river; in one, the defenders, in boats cut from single logs, killed Menas, once a freedman of Sextus Pompey. When allies coming to help them were ambushed and destroyed they yielded, and the rest of Pannonia came to terms.\n\nOctavian left Fufius Geminus there with a small force and went back to Rome. When the newly conquered peoples rose again, after the winter in which Antony, for the second time, and Lucius Libo were consuls (34 BC), Geminus was driven out of Siscia but won Pannonia back in a few battles. Dio names the town but not its people.",
    pic: ["53-1.jpg", "A coin of Octavian, who led the war."] },
  { y: -11, date: "c. 11 BC", title: "The Dacians cross the frozen Danube", place: "Pannonia, across the Danube", ll: [18.9, 46.2], icon: "migration", src: DIO(54),
    body: "The Senate votes to close the temple of Janus, since the wars have ceased, but it stays open: the Dacians cross the Ister on the ice and carry off booty from Pannonia, and the Dalmatians rise against the tribute.",
    details: "Cassius Dio (54.36) tells it in one sentence, with no numbers and no place of crossing; Tiberius then put down the Dalmatians again. Dio gives it no year: he tells it a few chapters after the consulship of Quintus Aelius and Paulus Fabius, which the page's table of consuls puts in 11 BC, linked to it only by phrases such as “at this same period”. It may belong to 11 BC or a little later; the map places it in 11 BC.",
    pic: ["coin-augustus.jpg", "Augustus, emperor at the time, on a coin."] },
  { y: 550, date: "c. AD 550", title: "The Gepids ferry Kutrigur raiders over the Danube", place: "The Danube where the Gepid lands met it", ll: [21.0, 44.8], icon: "migration", src: PROCOPIUS_8,
    body: "At war with the Lombards, and fearing that Rome would side with them, the Gepids call in 12,000 Kutrigur Huns. With a year of truce still to run, they ferry the Huns over the Danube themselves and turn them loose on Roman land, which the Huns plunder.",
    details: "Procopius tells it in his Wars (8.18). The Kutrigurs lived west of the Sea of Azov and came under several commanders, Chinialon among them. The Romans were guarding the crossings in Illyricum and Thrace, so the Gepids took the Huns across where their own land touched the river. Justinian answered by sending money to the Utigur Huns east of the Sea of Azov: with 2,000 Goths called Tetraxitae they crossed the Don, routed the Kutrigurs and carried off their women and children.\n\nProcopius gives no year; he sets it in the Gepid–Lombard war of about 550. He does not mention the Sclaveni here, nor any fee taken by the Gepids.",
    pic: ["94-1.jpg", "A Gepid brooch of the 5th century."] },
);

/* The old one-line fillers, written again from the pages they cite. Those far from these lands are "elsewhere" entries
   (wider: no marker, no picture, pinned to their real place); those on the Danube and in the Balkans are local entries. */
const FAR = "It happened far from the lands on this map.";
const WIDER = [
  { y: -50, date: "50 – early 49 BC", title: "The Senate turns on Caesar", place: "Rome", ll: [12.49, 41.89], src: wp("Caesar%27s_civil_war"),
    body: "As Caesar's command in Gaul nears its end, Pompey and his allies turn the Senate against him. In the first days of 49 BC it demands that he give up his provinces and his armies.",
    details: FAR + " The war it started reached these lands too: Burebista's envoy Akornion went to Pompey." },
  { y: -49, date: "January 49 BC", title: "Caesar crosses the Rubicon", place: "The Rubicon, north Italy (exact course disputed)", ll: [12.4, 44.09], src: wp("Crossing_the_Rubicon"),
    body: "Caesar leads a single legion, the Thirteenth, across the Rubicon into Italy. Only elected magistrates could hold command in Italy, so crossing with an army made him a rebel.",
    details: "Suetonius has him say “the die is cast”; Plutarch gives the words as a line of Menander. The exact date is unknown, most often put on the night of 10 to 11 January, and Suetonius shows Caesar hesitating. " + FAR },
  { y: -48, date: "April – July 48 BC", title: "Caesar fails at Dyrrachium, then wins at Pharsalus", place: "Dyrrachium (Durrës, Albania)", ll: [19.45, 41.32], src: wp("Battle_of_Dyrrhachium_(48_BC)"),
    body: "Caesar tries to wall in Pompey's army at Dyrrachium with siege lines about 17 miles long. Pompey breaks through, and Caesar withdraws into Thessaly.",
    details: "The decisive battle came later that year at Pharsalus, and Caesar won it. Accounts of the losses at Dyrrachium differ. " + FAR },
  { y: -47, date: "2 August 47 BC", title: "Veni, vidi, vici: Caesar at Zela", place: "Zela (Zile, Turkey)", ll: [35.89, 40.30], src: wp("Battle_of_Zela_(47_BC)"),
    body: "Caesar defeats Pharnaces II of Pontus at Zela. Plutarch, writing about 150 years later, says Caesar reported it to Rome in three words: veni, vidi, vici.",
    details: "Pharnaces fled to Sinope and then to his Bosporan kingdom on the northern Black Sea, where Asander killed him. " + FAR },
  { y: -46, date: "4 January 46 BC", title: "Labienus checks Caesar at Ruspina", place: "Ruspina, near Monastir, Tunisia", ll: [10.80, 35.74], src: wp("Battle_of_Ruspina"),
    body: "In Africa, Caesar's former lieutenant Labienus, now with the Pompeians, attacks Caesar's army at Ruspina. Caesar drives them back and returns to camp, but fails to gather the supplies he came for.",
    details: "The cited page rests on a single ancient source and gives the result as a Pompeian victory. " + FAR },
  { y: -45, date: "17 March 45 BC", title: "Munda, the last battle of Caesar's civil war", place: "Munda, southern Spain (site debated)", ll: [-5.03, 37.36], src: wp("Battle_of_Munda"),
    body: "Caesar crushes the last Pompeian army in southern Spain. Labienus and Attius Varus are killed; Gnaeus Pompeius escapes but is soon cornered and killed, while his brother Sextus stays at large.",
    details: "The cited page counts about 30,000 Pompeian dead, against Caesar's own claim of about 1,000 of his men, probably too low. Where Munda lay has long been debated. " + FAR },
  { y: -43, date: "43 BC", title: "Brutus and Cassius hold the East", place: "Macedonia and the eastern provinces", ll: [22.94, 40.64], src: wp("Liberators%27_civil_war", "Battle_of_Philippi"),
    body: "Caesar's murderers Brutus and Cassius leave Italy and take control of the eastern provinces, from Greece and Macedonia to Syria.",
    details: "Before the decisive battle of 42 BC they gathered their legions and allied levies in Thrace. Most of this happened south and east of the lands on this map." },
  { y: -42, date: "3 and 23 October 42 BC", title: "Philippi: the end of Brutus and Cassius", place: "Philippi, Macedonia", ll: [24.29, 41.01], src: wp("Battle_of_Philippi"),
    body: "Antony and Octavian meet Brutus and Cassius in two battles near Philippi. On 3 October Antony beats Cassius' wing, and Cassius, wrongly believing Brutus beaten too, has his freedman kill him; on 23 October Brutus' army is destroyed and he takes his own life.",
    details: "The cited page thinks each side most likely had 40,000–50,000 legionaries. Philippi lies south of the lands on this map." },
  { y: -41, date: "41 – 40 BC", title: "The Perusine War", place: "Perusia (Perugia), Italy", ll: [12.39, 43.11], src: wp("Perusine_War"),
    body: "Antony's brother Lucius Antonius, backed by Antony's wife Fulvia, raises eight legions in Italy against Octavian. Besieged in Perusia through the winter, the city surrenders from hunger.",
    details: "Lucius and Fulvia were spared. Suetonius and Cassius Dio tell that 300 senators and knights were sacrificed at an altar to Caesar. " + FAR },
  { y: -34, date: "autumn 34 BC", title: "The Donations of Alexandria", place: "Alexandria", ll: [29.92, 31.20], src: wp("Donations_of_Alexandria"),
    body: "Antony and Cleopatra give lands held by Rome and Parthia to Cleopatra's children. Caesarion is proclaimed the son of the deified Caesar and King of Kings.",
    details: "The Senate refused to confirm the gifts, and the breach between Antony and Rome became fatal. " + FAR },
  { y: -32, date: "32 BC", title: "Rome declares war on Cleopatra", place: "Rome", ll: [12.49, 41.89], src: wp("Final_war_of_the_Roman_Republic"),
    body: "Octavian illegally seizes Antony's will from the Temple of Vesta: it names Caesarion as Caesar's heir and asks for burial in Alexandria. The Senate declares war on Cleopatra.",
    details: "Both consuls and about two-fifths of the Senate left Rome to join Antony. " + FAR },
  { y: -31, date: "2 September 31 BC", title: "Actium", place: "Actium, western Greece", ll: [20.76, 38.95], src: wp("Battle_of_Actium"),
    body: "Octavian's fleet defeats Antony and Cleopatra off Actium. A year later, beaten again at Alexandria on 1 August 30 BC, both take their own lives.",
    details: "The size of the fleets is uncertain: the cited page gives figures from about 140 to 500 ships for Antony. On the lands of this map, the Getic king Dicomes had promised Antony an army. " + FAR },
  { y: -9, date: "12 – 9 BC", title: "Drusus reaches the Elbe", place: "Germania, between the Rhine and the Elbe", ll: [11.0, 51.5], src: wp("Nero_Claudius_Drusus"),
    body: "Augustus' stepson Drusus campaigns beyond the Rhine and becomes the first Roman general to reach the Weser and the Elbe. In 9 BC, as consul, he defeats the Marcomanni and the Cherusci.",
    details: "His campaigns ended that summer, when he died after a riding accident. " + FAR },
  { y: -8, date: "about 9 BC", title: "Maroboduus makes a kingdom in Bohemia", place: "Bohemia", ll: [14.5, 49.9], src: wp("Maroboduus"),
    body: "Maroboduus leads the Marcomanni into the forests of Bohemia and takes the title of king, the first documented ruler of Bohemia with a government.",
    details: "In AD 6 Augustus planned to destroy his kingdom with twelve legions under Tiberius, but the revolt in Illyricum forced a treaty recognising him as king. Bohemia lies north-west of the lands on this map." },
  { y: 9, date: "8 – 11 September AD 9", title: "After the Teutoburg Forest, the Rhine becomes the border", place: "Teutoburg Forest (possibly Kalkriese)", ll: [8.13, 52.41], src: wp("Battle_of_the_Teutoburg_Forest"),
    body: "Germanic tribes destroy three legions under Varus in the Teutoburg Forest. Tiberius and Germanicus later lead successful campaigns of revenge, but the Rhine becomes the empire's border.",
    details: FAR },
  { y: 19, date: "AD 18 or 19", title: "Maroboduus is overthrown", place: "Bohemia", ll: [14.5, 49.9], src: wp("Maroboduus", "Catualda"),
    body: "Catualda, a Marcomannic noble in exile among the Gutones, returns with a strong force, wins over the nobles and drives out Maroboduus, perhaps with Roman help. Maroboduus flees to Italy.",
    details: "Tiberius kept him at Ravenna for 18 years; he died there in AD 37. Catualda was soon beaten by Vibilius of the Hermunduri and settled at Forum Julii in Gaul. The cited pages differ on the year. Bohemia lies north-west of the lands on this map." },
  { y: 83, date: "about AD 83", title: "Domitian pushes the Rhine frontier forward", place: "Upper Germany (Mainz)", ll: [8.27, 50.00], src: wp("Limes_Germanicus"),
    body: "Domitian advances from Moguntiacum (Mainz), takes in new land to the east and closes it off with blockhouses, with larger forts behind them.",
    details: "One of the blockhouses grew into the fort of the Saalburg near Bad Homburg. A line from the Main to the upper Neckar was also built, at a date not known. " + FAR },
  { y: 154, date: "2nd century AD", title: "The Bosporan kingdom, Rome's client on the Black Sea", place: "Panticapaeum (Kerch)", ll: [36.47, 45.35], src: wp("Bosporan_Kingdom"),
    body: "On the far shore of the Black Sea, the Bosporan kings rule as clients of Rome, protected by Roman garrisons and helped by Roman fleets against Scythians and Sarmatians.",
    details: "Hardly any events of their reigns are recorded; the year here only gives the entry a place on the ruler. In AD 63–68 the kingdom had been joined to Moesia Inferior, the province on the lower Danube." },
  { y: 194, date: "194 – 196", title: "Severus defeats Niger; Byzantium falls in 196", place: "Byzantium", ll: [28.98, 41.01], src: wp("Septimius_Severus", "Clodius_Albinus"),
    body: "Septimius Severus defeats his eastern rival Pescennius Niger at Issus in Cilicia in 194. Byzantium fell to Severus only in 196.",
    details: "Issus is far from the lands on this map; Byzantium is at its south-eastern edge." },
  { y: 196, date: "autumn 196", title: "Clodius Albinus claims the throne", place: "Britain and Gaul", ll: [2.35, 47.0], src: wp("Clodius_Albinus"),
    body: "Albinus, who had accepted the rank of Caesar under Severus, proclaims himself emperor when Severus names his own son Caracalla Caesar, and crosses to Gaul with part of the army of Britain.",
    details: "He beat Severus' legate Virius Lupus and made Lugdunum his base, but could not win over the Rhine legions. " + FAR },
  { y: 197, date: "19 February 197", title: "Severus wins at Lugdunum", place: "Lugdunum (Lyon)", ll: [4.83, 45.76], src: wp("Battle_of_Lugdunum", "Clodius_Albinus"),
    body: "Severus defeats Albinus in a battle at Lugdunum that lasts over two days; Cassius Dio puts both armies together at 150,000 men. Albinus flees into the city and takes his own life.",
    details: "Severus had the body beheaded and sent the head to Rome. Another page says Albinus may instead have been captured and executed. " + FAR },
  { y: 254, date: "c. 253 – 254", title: "Two emperors share the work", place: "Rome", ll: [12.49, 41.89], src: wp("Valerian_(emperor)"),
    body: "Valerian and his son Gallienus split the problems of the empire between them: Gallienus takes the West, and Valerian heads east against Persia.",
    details: "Valerian was consul in 254, 255 and 257. His later captivity and death are still debated by historians. " + FAR },
  { y: 262, date: "262 (date uncertain)", title: "Goths burn the Temple of Artemis at Ephesus", place: "Ephesus, in Asia Minor", ll: [27.34, 37.94], src: wp("Temple_of_Artemis"),
    body: "Gothic raiders plunder and destroy the Temple of Artemis at Ephesus.",
    details: "The cited page gives 262 in its opening, but the year is uncertain. " + FAR },
  { y: 276, date: "276", title: "Florian and Probus: two emperors", place: "Tarsus, in Cilicia", ll: [34.89, 36.92], src: wp("Florianus"),
    body: "When the emperor Tacitus dies, Florian proclaims himself and wins a victory over the Goths, but the eastern provinces back Probus. At Tarsus Florian's army sickens in the summer heat, and after 88 days his own men kill him.",
    details: "Probus had Egypt, Syria, Palestine and Phoenicia behind him, and Egypt's grain. " + FAR },
  { y: 280, date: "280 – c. 281", title: "Proculus claims the throne at Lugdunum", place: "Lugdunum (Lyon)", ll: [4.83, 45.76], src: wp("Proculus"),
    body: "The people of Lugdunum ask Proculus to take the purple against Probus, and he proclaims himself emperor together with Bonosus. Driven north, he is betrayed by the Franks and handed to Probus, who has him killed but spares his family.",
    details: "Whether Proculus really existed is now disputed. " + FAR },
].map(v => ({ ...v, wider: 1, icon: "ruler" }));
EVENTS.push(...WIDER,
  { y: -12, date: "12 BC", title: "Tiberius takes command in Pannonia", place: "Pannonia", ll: [18.0, 45.6], icon: "battle", src: wp("Tiberius"),
    body: "Augustus' stepson Tiberius receives military commands in Pannonia and Germania. His conquests of Pannonia, Dalmatia and Raetia laid the foundations of the empire's northern frontier.",
    pic: ["coin-tiberius.jpg", "Tiberius on a coin."] },
  { y: 7, date: "AD 7", title: "The battle of the Volcaean Marshes", place: "Pannonia, perhaps near Cibalae (Vinkovci)", ll: [18.80, 45.29], icon: "battle", src: wp("Battle_of_the_Volcaean_Marshes"),
    body: "In the great revolt of Pannonia and Dalmatia, the rebels attack a Roman army under Caecina Severus and Plautius Silvanus in marshland. The Thracian king Rhoemetalces leads the Thracian cavalry, and the Romans win.",
    details: "Velleius and Cassius Dio do not say where the marshes were; modern scholars suggest the ancient Cibalae, near Vinkovci. The two accounts differ in detail, for example on which of the rebel leaders named Bato was there.",
    pic: ["coin-augustus.jpg", "Augustus, emperor at the time, on a coin."] },
  { y: 150, date: "mid-2nd century AD", title: "The Goths' forebears move south-east", place: "Between the Vistula and the Black Sea (place symbolic)", ll: [25.0, 49.6], icon: "migration", src: wp("Goths", "Marcomannic_Wars"),
    body: "In the middle of the 2nd century the Wielbark culture, linked with the Goths, shifts south-east from the lower Vistula. The movement helped set off the Marcomannic Wars.",
    pic: ["88-1.jpg", "A brooch found at Brzeźnica in Poland; not tied to this movement."], match: "stand-in" },
  { y: 220, date: "early 3rd century", title: "Goths before the raids", place: "North of the lower Danube (place symbolic)", ll: [28.0, 47.0], icon: "migration", src: wp("Goths"),
    body: "By about 200 the Goths of the Wielbark culture were probably being recruited into the Roman army. Their first recorded attack on the empire is the sack of Histria in 238.",
    details: "The first raids into Asia Minor, in 253–256, are put down to the Boranoi; whether Goths took part is unknown. The first writers to mention the Goths call them Scythians.",
    pic: ["27-1.jpg", "A page of the Gothic Bible, from some three centuries later."] },
  { y: 257, date: "250s", title: "Aurelian beats the Goths, by one account", place: "Illyricum and Thrace (place symbolic)", ll: [24.5, 43.0], icon: "battle", src: wp("Aurelian"),
    body: "The Historia Augusta tells that Aurelian, then a legate, beat the Goths in Illyricum and Thrace with 2,500 auxiliaries and the armies of four Germanic chieftains.",
    details: "Scholars hold the Historia Augusta unreliable on his early life, and many doubt that Ulpius Crinitus, his patron in the story, ever existed.",
    pic: ["coin-aurelian.jpg", "Aurelian as emperor, on a coin."] },
  { y: 258, date: "early 258", title: "Valerian the Younger dies on the Danube", place: "Sirmium", ll: [19.61, 44.97], icon: "ruler", src: wp("Valerian_II"),
    body: "Gallienus' young son Valerian, made Caesar in 256 and placed at Sirmium to represent the family in the Illyrian provinces, dies in suspicious circumstances.",
    details: "His guardian was Ingenuus, governor of the Illyrian provinces. Gallienus tried to demote him, and Ingenuus rebelled. Gallienus' other son, Saloninus, was later made Caesar in Gaul.",
    pic: ["coin-gallienus.jpg", "His father Gallienus on a coin."] },
  { y: 261, date: "autumn 261", title: "The Macriani are beaten in the Balkans", place: "Illyricum (place not recorded)", ll: [21.5, 43.5], icon: "battle", src: wp("Macrianus_Minor"),
    body: "After Valerian's capture the Macriani, father and son, claim the throne in the East and march west against Gallienus. In autumn 261 Aureolus defeats them in the Balkans, and both die.",
    details: "The cited page says they were killed by their own soldiers at the father's request, a statement it marks as needing a citation.",
    pic: ["coin-gallienus.jpg", "Gallienus, the emperor they fought, on a coin."] },
  { y: 277, date: "277", title: "Probus beats the Goths on the lower Danube", place: "The lower Danube", ll: [26.0, 43.9], icon: "battle", src: wp("Probus_(emperor)"),
    body: "Probus defeats the Goths along the lower Danube and takes the title Gothicus; the Goths then ask for a treaty.",
    details: "The cited page marks the title as needing a citation. Probus made defeated peoples supply men for the army and let tribes settle on Roman land.",
    pic: ["coin-probus.jpg", "Probus on a coin."] },
  { y: 284, date: "283/284 – 285", title: "Julian claims the throne in Pannonia", place: "Pannonia; his coins were struck at Siscia", ll: [16.37, 45.48], icon: "ruler", src: wp("Julian_of_Pannonia"),
    body: "Julian, a governor in northern Italy, rises in Pannonia on the news of an emperor's death and strikes coins at Siscia. Early in 285 Carinus defeats and kills him, possibly near Verona.",
    details: "The cited page warns that up to four usurpers of similar name may have existed, and gives his end as 285 or 286.",
    pic: ["coin-carinus.jpg", "Carinus, who defeated him, on a coin."] },
  { y: 285, date: "autumn 285", title: "Diocletian's first Sarmatian war", place: "The Danube frontier", ll: [20.4, 45.0], icon: "battle", src: wp("Diocletian"),
    body: "Diocletian meets a Sarmatian tribe on the Danube and fights it, without a complete victory: the Sarmatians would have to be fought again.",
    pic: ["87-1.jpg", "A bust of Diocletian in Istanbul."] },
  { y: 289, date: "289, and again 294", title: "Diocletian beats the Sarmatians", place: "The Danube frontier", ll: [19.5, 46.5], icon: "fort", src: wp("Diocletian"),
    body: "After a campaign in 289 Diocletian takes the title Sarmaticus Maximus, which suggests a success. In 294, probably in the autumn, he fights them again and builds forts north of the Danube.",
    details: "The forts of the Ripa Sarmatica stood at places such as Aquincum, Bononia, Ulcisia Vetera, Castra Florentium, Intercisa and Onagrinum; the cited page gives no date for each.",
    pic: ["87-1.jpg", "A bust of Diocletian in Istanbul."] },
  { y: 299, date: "297 – 300", title: "Galerius on the Danube", place: "The lower Danube", ll: [27.0, 44.2], icon: "battle", src: wp("Galerius", "Diocletian"),
    body: "Galerius campaigns across the Danube against the Carpi, defeating them in 297 and 300; in 299 it is his turn to campaign victoriously on the Danube.",
    details: "The cited pages differ on how often and when he beat the Carpi; he went on to claim the title Carpicus several times.",
    pic: ["coin-galerius.jpg", "Galerius on a coin."] },
  { y: 357, date: "AD 357", title: "The Limigantes rise against their masters", place: "The Banat, by the Tisza", ll: [20.6, 45.6], icon: "battle", src: wp("Limigantes"),
    body: "The Limigantes, whom Ammianus calls the slaves of the Sarmatians, rebel against their Iazyges masters and invade Roman land near where the Tisza meets the Danube.",
    details: "The Romans routed them; the survivors surrendered and were given land, but in 358 they broke the treaty and raided again. Whether they were an under-class of Sarmatians or another people is unclear.",
    pic: ["82-1.jpg", "A gold necklace from a Sarmatian grave at Sânnicolau Mare, Timiș."] },
);
/* More text for entries other scripts write. [year, title, text, source]; run this script after rome-events.mjs. */
const ADD = [
  [267, "The great raid by sea, and Naissus", "The article on the battle thinks 268 most likely. Modern scholars usually credit Claudius II with the victory, though some have credited Gallienus. Zosimus claims some 50,000 Goths killed or taken; the 325,000 invaders of the Historia Augusta and Zosimus is probably a gross exaggeration.", wp("Battle_of_Naissus")],
  [270, "The legions at Sirmium proclaim Aurelian", "News had come from Sirmium that the emperor Claudius II was dead, of a “pestilence”, possibly the Plague of Cyprian, in August or September 270.", wp("Claudius_Gothicus")],
  /* What the ancient writers themselves say. */
  [-44, "Caesar is murdered, and the war on Burebista never comes", "Suetonius (Julius 44.3) lists among Caesar's last plans a campaign to check the Dacians, who had poured into Pontus and Thrace, and then a war on the Parthians by way of Lesser Armenia; death, he says, cut these plans short. Strabo (7.3.11) says some men rose against Burebista and he was deposed before the Romans sent an expedition against him, and that those who came after him divided his realm: into four parts at the time of the rising, and into five by the time Augustus sent an expedition against them.", SUETONIUS + "\n" + STRABO],
  [101, "Storm over Tapae", "The surviving summary of Cassius Dio (68.8) does not mention the storm. It tells that a large mushroom was brought to Trajan with a message in Latin letters: the Buri and other allies advised him to turn back and keep the peace. In the battle he saw many of his own men wounded and killed many of the enemy; when the bandages gave out, he is said to have cut up even his own clothing for them, and for the soldiers who had fallen he ordered an altar raised and funeral rites performed every year.", DIO(68)],
  [108, "Trajan’s 123 days of games", "Cassius Dio (68.15) gives the figures: in spectacles on 123 days some 11,000 animals, wild and tame, were killed, and 10,000 gladiators fought.", DIO(68)],
  [271, "Aurelian withdraws", "Eutropius, writing about a century later (9.15), says Aurelian gave up the province Trajan had made beyond the Danube, despairing of holding it after all Illyricum and Moesia had been depopulated. He moved the Roman citizens from the towns and lands of Dacia into the interior of Moesia and called that Dacia; it now divides the two Moesias, Eutropius writes, and lies on the right bank of the Danube as it flows to the sea, where the old one lay on the left.", EUTROPIUS],
  [378, "The emperor Valens dies at Adrianople", "Ammianus Marcellinus (31.12–13), who wrote within a generation, gives two accounts of the emperor's death. In one, which he gives only as what was supposed, since no one said he had seen it, Valens fell among the common soldiers, mortally wounded by an arrow, and was never found. In the other he was taken wounded to a peasant's cottage nearby, which the Goths, not knowing who was inside, set on fire; one of his guards leapt from a window and was captured, and later escaped back to the Roman army and told what had happened. Barely a third of the army escaped, and Ammianus writes that no battle in Roman history except Cannae had been so destructive.", AMMIANUS],
  /* Sirmium and the cession of 433, for the map's Pannonian stages. */
  [433, "Part of Pannonia is ceded to the Huns", "The map takes Valeria and Savia out of Roman hands from 433. The page on Pannonia says parts of Pannonia were ceded to the Huns by Aetius in 433, and the page on Savia dates that province 295 – 433. On the narrower reading of Priscus only Pannonia Prima, west of this map, was ceded.", wp("Pannonia", "Pannonia_Savia")],
  [441, "Attila's war on the Danube cities", "In 441 the Huns also took Sirmium; for more than a century after that the city was held by other peoples, the Ostrogoths and the Gepids among them. The map stops drawing Roman Pannonia Secunda that year.", wp("Sirmium")],
  [567, "The Gepids fall; the Avars arrive", "After 567 Sirmium was returned to the East Roman Empire, which held it until the Avars took and destroyed the city in 582.", wp("Sirmium")],
];

/* Old entries that rest on no checked page: the one-line fillers (found by their note) and three more by title. */
const FILLER_NOTE = "%has not been checked against other sources%";
const DROP = ["People of Dacia rise against the Iazyges", "Eastern Germans move towards the Carpathians", "Aurelian throws back the Carpi",
  "The Gepids ferry raiders over the Danube"];
/* An old entry the pages bear out: give it its proper source and date. [year, title, date label, body, details, sources]. */
const FIX = [[236, "Maximinus fights Dacians and Sarmatians", "winter 235–236",
  "From his base at Sirmium the emperor Maximinus fights the Dacians and the Sarmatians through the winter of 235–236.",
  "His first campaign, against the Alemanni, had won him the title Germanicus Maximus. In 238, with Aquileia holding out against him, his own Second Parthian legion killed him.", wp("Maximinus_Thrax")]];

const eraFor = (eras, y) => eras.filter(e => e.start_year <= y).at(-1).id;
const db = open();
const eras = db.prepare("SELECT id, start_year FROM eras ORDER BY sort").all();
const drop = id => { db.prepare("DELETE FROM images WHERE event_id = ?").run(id); db.prepare("DELETE FROM events WHERE id = ?").run(id); };
db.exec("BEGIN");
let dropped = 0;
for (const { id } of db.prepare("SELECT id FROM events WHERE wider = 1 AND details LIKE ?").all(FILLER_NOTE)) { drop(id); dropped++; }
for (const t of DROP) for (const { id } of db.prepare("SELECT id FROM events WHERE title = ?").all(t)) { drop(id); dropped++; }
for (const [y, title, date, body, details, src] of FIX) {
  if (db.prepare("UPDATE events SET date_label = ?, body = ?, details = ?, sources = ? WHERE start_year = ? AND title = ?").run(date, body, details, src, y, title).changes !== 1) throw new Error("no event " + title);
}
for (const v of EVENTS) {
  for (const old of db.prepare("SELECT id FROM events WHERE title = ?").all(v.title)) drop(old.id);
  const id = db.prepare("INSERT INTO events (era_id, start_year, date_label, title, place, lon, lat, body, details, sources, icon, wider, off_map, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,6)")
    .run(eraFor(eras, v.y), v.y, v.date, v.title, v.place, v.ll[0], v.ll[1], v.body, v.details || null, v.src, v.icon, v.wider ? 1 : 0).lastInsertRowid;
  if (v.wider) continue;
  const [file, what] = v.pic, match = v.match || "related";
  const coin = file.startsWith("coin-") && db.prepare("SELECT coin_author a, coin_license l, coin_license_url u, coin_source_url s FROM rulers WHERE coin_file = ? LIMIT 1").get(file);
  const from = coin ? { author: coin.a, license: coin.l, license_url: coin.u, source_url: coin.s } : db.prepare("SELECT * FROM images WHERE file = ? LIMIT 1").get(file);
  if (!from) throw new Error("no credits for " + file);
  db.prepare("INSERT INTO images (event_id, sort, file, caption, match, author, license, license_url, source_url) VALUES (?,0,?,?,?,?,?,?,?)")
    .run(id, file, (match === "stand-in" ? "Borrowed from another entry. " : "") + what, match, from.author, from.license, from.license_url, from.source_url);
}
for (const [y, title, text, src] of ADD) {
  const e = db.prepare("SELECT id, details, sources FROM events WHERE start_year = ? AND title = ?").get(y, title);
  if (!e) throw new Error("no event " + title);
  if ((e.details || "").includes(text)) continue;
  db.prepare("UPDATE events SET details = ?, sources = ? WHERE id = ?").run([e.details, text].filter(Boolean).join("\n\n"), [...new Set([...(e.sources || "").split("\n"), ...src.split("\n")].filter(Boolean))].join("\n"), e.id);
}
db.exec("COMMIT");
console.log("added", EVENTS.length, "removed", dropped, "fixed", FIX.length, "added to", ADD.length);
db.close();
