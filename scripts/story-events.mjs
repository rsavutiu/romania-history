// Recorded episodes: Dacians and Getae, the peoples who came over the Danube, and early Christianity.
// Edit here, then from the project folder: node scripts/story-events.mjs && node scripts/event-fx.mjs && npm run build.
// Safe to run again: it replaces its own rows, found by title. Each text rests on the linked pages, and says
// who tells the story where only an ancient writer or a church tradition does.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const wp = (...t) => t.map(x => "https://en.wikipedia.org/wiki/" + x).join("\n");
const ro = (...t) => t.map(x => "https://ro.wikipedia.org/wiki/" + x).join("\n");

/* Pictures of their own, by title: [file in data/img, caption, match, author, licence, licence page, source page]. */
const OWN = {
  "Galerius builds a palace for his mother, who fled Dacia": ["ev-romuliana.jpg","The walls and ruins of Felix Romuliana from the air.","direct","Unknown author; from the Institute for the Protection of Cultural Monuments of Serbia","CC BY-SA 3.0","https://creativecommons.org/licenses/by-sa/3.0","https://commons.wikimedia.org/wiki/File:Romuliana,_from_air.jpg"],
  "Epictetus and Astion are martyred at Halmyris": ["ev-halmyris.jpg","Excavations under a protective roof at the Halmyris site; the picture’s page does not say which building this is.","related","Cucospetrudaniel","CC BY-SA 3.0 RO","https://creativecommons.org/licenses/by-sa/3.0/ro/deed.en","https://commons.wikimedia.org/wiki/File:Cetatea_Halmyris.jpg"],
  "Saint Andrew in “Scythia”: a tradition": ["ev-andrew.jpg","Inside the cave venerated as Saint Andrew’s, near Ion Corvin. The furnishings are modern.","related","Statache Marian","CC BY-SA 3.0 RO","https://creativecommons.org/licenses/by-sa/3.0/ro/deed.en","https://commons.wikimedia.org/wiki/File:Pestera_Sf._Apostol_Andrei_2.jpg"],
  "Sava the Goth is drowned in the Buzău": ["ev-sava.jpg","Sava beaten, as an illustration in a 1927 edition of Piotr Skarga’s Lives of the Saints imagines it. The artist is not named.","related","Unknown illustrator (in Piotr Skarga’s Lives of the Saints, 1927 edition)","CC BY-SA 3.0","http://creativecommons.org/licenses/by-sa/3.0/","https://commons.wikimedia.org/wiki/File:Saba_KB.jpg"],
};

/* pic: [a file already in the images table, caption]; match "stand-in" captions begin "Borrowed from another entry". */
const EVENTS = [
  /* Dacians and Getae */
  { y: -450, date: "5th century BC", title: "A messenger to Zalmoxis", place: "Among the Getae (place symbolic)", ll: [27.6, 44.2], icon: "faith", src: wp("Zalmoxis"),
    body: "Herodotus writes that the Getae believe they do not die but go to Zalmoxis. Every four years they choose a messenger by lot, tell him their wishes and throw him onto three spears; if he dies, they take it as a good sign.",
    details: "Herodotus also reports a story told by Greeks of the Black Sea: that Zalmoxis was once a slave of Pythagoras who went home rich, hid for three years in an underground chamber and came back as if from the dead. Herodotus says he neither disbelieves nor wholly believes it, and thinks Zalmoxis lived long before Pythagoras. What the Getae themselves said is not recorded.",
    pic: ["9-1.jpg", "Darius at Persepolis: Herodotus tells of Zalmoxis in his account of that king’s march. It does not show Zalmoxis."] },
  { y: -190, date: "early 2nd century BC", title: "King Oroles and the housework", place: "Dacian lands (place symbolic)", ll: [25.9, 46.2], icon: "ruler", src: wp("Oroles"),
    body: "A story from the Roman-age history of Pompeius Trogus: when his warriors fail against the invading Bastarnae, King Oroles makes them sleep at their wives’ feet and do the household chores. They then beat the enemy, and he lifts the punishment.",
    details: "The year is not given; Oroles is placed in the first half of the 2nd century BC.",
    pic: ["62-1.jpg", "Dacian gold bracelets, later than Oroles; no portrait of him is known."] },
  { y: -170, date: "before 168 BC", title: "King Rubobostes and the end of Celtic power", place: "Transylvania (place symbolic)", ll: [23.8, 46.4], icon: "ruler", src: wp("Rubobostes"),
    body: "The summaries of Pompeius Trogus’ history name a king Rubobostes under whom the power of the Dacians grew in Transylvania, apparently at the expense of the Celts who had ruled there.",
    details: "Whether the Celts were driven out or merged into the local population is debated.",
    pic: ["50-1.jpg", "The Celtic helmet found at Ciumești; it is not tied to this king."] },
  { y: -30, date: "c. 30 BC", title: "Cotiso raids across the frozen Danube", place: "Mountains between Banat and Oltenia (approximate)", ll: [22.5, 44.95], icon: "battle", src: wp("Cotiso"),
    body: "The Roman historian Florus writes that the warriors of King Cotiso used to come down and raid to the south whenever the Danube froze. The poet Horace later tells a friend to stop worrying: Cotiso’s army has fallen.",
    details: "In the Roman civil war Cotiso leaned to Mark Antony. Antony claimed that Octavian had promised his daughter Julia to Cotiso and meant to marry a daughter of the king himself; Cassius Dio doubted the tale, which may have been Antony’s propaganda. Some scholars identify Cotiso with the Coson named on gold coins found in Transylvania; others do not.",
    pic: ["11-1.jpg", "A gold Koson coin of the 1st century BC; that Koson was Cotiso is only a theory."] },
  /* More about the Getae and Dacians (22 December 2026) */
  { y: -331, date: "331 BC", title: "Zopyrion’s army is lost", place: "Between Olbia and the Danube (place not known)", ll: [29.2, 46.0], icon: "battle", src: wp("Zopyrion"),
    body: "Zopyrion, a governor set up by Alexander the Great, marches about 30,000 men against the Greek city of Olbia and fails to take it. On the way back he and his army are destroyed in the winter.",
    details: "Olbia held out by freeing its slaves, giving citizenship to foreigners and easing debts, and it had the Scythians as allies. A storm wrecked the Macedonian fleet, and Scythian raids wore the army down as it withdrew. The last blow probably fell beyond the Danube, at the hands of Getae and Triballi, whose lands Alexander had ravaged in 335 BC.\n\nThe story is put together from short notices in Curtius Rufus, Justin and Macrobius. Sources disagree on whether Zopyrion governed Thrace or Pontus.",
    pic: ["49-1.jpg", "Alexander the Great, who had made Zopyrion governor."], match: "related" },
  { y: -250, date: "3rd century BC", title: "King Moskon strikes silver coins", place: "Northern Dobruja, near Tulcea", ll: [28.7, 45.1], icon: "coin", src: wp("Moskon"),
    body: "A Getic king in the north of the Dobruja puts his name on silver coins, in Greek: “of King Moskon”. Without these coins, found near Tulcea, nobody would know he had lived.",
    details: "One side shows a young man with long hair and a tiara, the other a horseman with the king’s name. Moskon was probably the head of a local union of tribes in close touch with the Greek cities of the coast, whose ways of governing he seems to have borrowed. The length of his reign is unknown, and the year on the ruler only stands for the century.",
    pic: ["51-1.jpg", "The site of Histria, one of the Greek cities of that coast; it does not show Moskon’s coins."] },
  { y: -60, date: "60/59 BC", title: "Burebista crushes the Boii", place: "Middle Danube (place not known)", ll: [18.6, 47.8], icon: "battle", src: wp("Burebista"),
    body: "Burebista turns west and defeats two Celtic peoples of the middle Danube, the Boii under their king Critasiros and the Taurisci.",
    details: "The article read for this page gives 60/59 BC in one place, and in another says that the Boii east of the Alps were heavily beaten between 50 and 40 BC. It puts these peoples in today’s Bohemia and Slovakia; no battlefield is recorded, so the marker is symbolic.\n\nBurebista’s strength is given as up to 200,000 men. Whether that was ever a real army, or the number of all men able to fight, is disputed.",
    pic: ["52-1.jpg", "The Dacian fortress of Costești-Cetățuie; it does not show this war."] },
  { y: -41, date: "mid- to late 1st century BC", title: "Koson’s gold coins", place: "Orăștie Mountains", ll: [23.33, 45.65], icon: "gold", src: wp("Coson"),
    body: "Gold coins with the name ΚΟΣΩΝ in Greek letters are the only known gold coinage made by the Dacians. Thousands came to light in 1543. Who Koson was, no ancient writer clearly says.",
    details: "One side has an eagle standing on a sceptre with a wreath in its claw; the other has three men in togas, taken for a Roman consul and his two attendants. That scene copies a silver coin struck by Marcus Junius Brutus in 54 BC, the man who later helped to kill Caesar.\n\nMost scholars today think Koson was a local king otherwise unknown. Theodor Mommsen took him for a Dacian ally of Brutus, Vasile Pârvan for a Thracian ruler who paid raiders with his own coins, and others identify him with King Cotiso.\n\nLegend had the treasure of 1543 lying under the river Strei. Later research places it in a Dacian fortress of the Orăștie Mountains, probably Sarmizegetusa Regia. The year on the ruler is only a point within the period.",
    pic: ["11-1.jpg", "A gold Koson coin, 1st century BC."], match: "direct" },
  { y: -29, date: "29 BC", title: "Dacians are made to fight in Rome", place: "Rome", ll: [12.49, 41.89], off: true, icon: "ruler", src: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/51*.html",
    body: "When Octavian consecrates the shrine of the deified Julius Caesar, captured Dacians and Germanic Suebi are matched against each other in crowds before the people of Rome.",
    details: "Cassius Dio tells how the Dacians came to this. They had sent envoys to Octavian, got none of what they asked for, and went over to Mark Antony; but they were of little use to him, because they were quarrelling among themselves. Some of them were taken prisoner later.\n\nThe games lasted many days and went on even while Octavian was ill. Dio says that a rhinoceros and a hippopotamus were seen in Rome for the first time.",
    pic: ["ev-augustus.jpg", "Augustus, then still called Octavian, who consecrated the shrine."], match: "related" },
  { y: 69, date: "during a Roman civil war, perhaps AD 69", title: "Scorilo, the two dogs and the wolf", place: "Dacian lands (place symbolic)", ll: [23.4, 45.75], icon: "ruler", src: ["https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Frontinus/Strategemata/1*.html", wp("Scorilo")].join("\n"),
    body: "With Rome torn by civil war, the Dacians want to attack. Their leader Scorilo sets two dogs to fight, then lets a wolf in: the dogs forget their quarrel and turn on the wolf. So would the Romans, he means, if attacked.",
    details: "The Roman writer Frontinus tells the story in his collection of clever stratagems (1.10.4). He does not say which civil war it was. Scorilo is thought to have ruled from the 30s or 40s AD until about 69 – 70, so the wars after Nero’s death are one possibility.\n\nA Dacian pot is stamped “Decebalus per Scorilo”. Some read this as “Decebalus, son of Scorilo”, which would make him the father of the famous king; others see only the names of a workshop’s owner and its potter.",
    pic: ["12-1.jpg", "The round andesite sanctuary at Sarmizegetusa Regia; not tied to Scorilo."] },
  { y: 97, date: "about AD 97 (date uncertain)", title: "Dio Chrysostom comes back from the Getae", place: "By the lower Danube (place not named)", ll: [27.1, 44.05], icon: "writing", src: ["https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Dio_Chrysostom/Discourses/12*.html", wp("Dio_Chrysostom")].join("\n"),
    body: "The Greek orator Dio of Prusa tells a crowd at Olympia that he has just come from the Danube and the land of the Getae, where he saw an army camp full of horses, weapons and men impatient for battle.",
    details: "He went, he says, neither as a trader nor as an envoy, and unarmed: he wanted to watch strong men fight for an empire. Then an old vow turned him towards Olympia.\n\nDomitian had banished him, and he had wandered as a poor philosopher through Thrace, Scythia and the country of the Getae. He also wrote a history of the Getae, the Getica, which is lost.\n\nThe editor of the text dates the speech to 97 and yet links the camp with Trajan’s second Dacian war, which began in 105; the two do not fit together, so the date must stay open.",
    pic: ["68-1.jpg", "Trajan, whose army the editor of the speech thinks Dio saw."], match: "related" },
  { y: 103, date: "c. AD 100 – 106", title: "Trajan’s doctor writes the story of the Getae", place: "With Trajan’s army (place symbolic)", ll: [22.9, 45.3], icon: "writing", src: wp("Titus_Statilius_Crito"),
    body: "Titus Statilius Crito, a Greek, is the emperor’s chief physician and an official in the Dacian campaign. He writes a history of the Getae and Dacians, the Getica. It is lost.",
    details: "Trajan wrote his own account of the Dacian wars, the Dacica, which according to the article read for this page drew on Crito’s work; that book is lost as well. Later doctors, Galen among them, still quoted Crito’s medical writings. The year on the ruler only stands for the time of the wars.",
    pic: ["74-1.jpg", "Trajan’s Column in Rome, which tells of the same wars in pictures."], match: "related" },
  { y: 105, date: "AD 105", title: "Buridava, a base for the second war", place: "Stolniceni, Vâlcea", ll: [24.304, 45.034], icon: "camp", src: wp("Buridava"),
    body: "At Buridava on the Olt, in the land of the Dacian Buridavensii, Rome gathers men from several legions and cohorts and prepares Trajan’s second campaign.",
    details: "Stamped bricks and tiles name three legions of Lower Moesia, I Italica, V Macedonica and XI Claudia, and auxiliary troops of Bessi and Batavians. A roster of the First Veteran Cohort of Spaniards, known as Hunt’s pridianum, also records a detachment there. The large stone fort was probably built later, under Hadrian.\n\nPtolemy still knew the Buridavensii as a people of Dacia.",
    pic: ["72-1.jpg", "A brick stamped by another legion, XIII Gemina, at Apulum."] },
  { y: 106, date: "AD 106 and after", title: "What became of the captives", place: "Dacia (place symbolic)", ll: [23.05, 45.75], icon: "migration",
    src: ["https://uj.adatbank.ro/bodorandras/wp-content/uploads/sites/111/2025/03/BA0014.pdf", "https://mek.oszk.hu/03400/03407/html/18.html", "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/68*.html", wp("Cohors_I_Aelia_Dacorum")].join("\n"),
    body: "Rome takes a great many prisoners in the Dacian war. The only ancient figure, 500,000, is widely thought to be far too high; many historians reckon with about 50,000. Where they were taken, no ancient writer says.",
    details: "The figure comes from John the Lydian, who wrote in the 6th century and drew on the lost book of Crito, Trajan’s doctor. The French historian Jérôme Carcopino argued from the handwriting of the text that its numbers had grown tenfold in copying, and read 50,000 prisoners. The Transylvanian historian András Bodor accepted this as a working figure and thought the truth was probably lower still.\n\nWhat happened to them has to be pieced together, and historians differ. Many of the 10,000 gladiators who fought in Trajan’s 123 days of games were probably Dacian prisoners, though Cassius Dio does not say who they were. Some captives were sold: names that look Dacian, such as Decebalus and Scorilo, turn up among people elsewhere in the empire. Bodor found too few Dacian slaves and freedmen in inscriptions to speak of mass enslavement. He supposed that most prisoners died in the arenas and that most of the survivors were sent to the gold mines of Dalmatia, and admitted that he had only indirect signs of it.\n\nOther Dacians left as soldiers, not as slaves. Men were conscripted into Roman units and sent as far as Britain and the East; nothing shows that any of them came home.\n\nHow many people stayed in Dacia is disputed too. Bodor held that most did; other historians believe the losses were much heavier, above all in the heart of Decebalus’ kingdom.",
    pic: ["103-1.jpg", "Dacians submitting to Trajan, on Trajan’s Column."], match: "related" },
  { y: 117, date: "AD 117", title: "The governor Quadratus Bassus dies fighting", place: "West of Dacia (place not known)", ll: [21.7, 46.1], icon: "battle", src: wp("Gaius_Julius_Quadratus_Bassus"),
    body: "In the year of Trajan’s death Gaius Julius Quadratus Bassus, governor of Dacia, is killed in a battle against the Sarmatians west of the province.",
    details: "He knew the country: in Trajan’s first Dacian war, in 101 and 102, he had commanded a force put together from several legions, and he later fought in the war against Parthia. The site of the battle is not recorded.",
    pic: ["66-1.jpg", "Horsemen against Sarmatians on Trajan’s Column, a fight of the first Dacian war."] },
  { y: 125, date: "from c. AD 125", title: "Dacians guard Hadrian’s Wall", place: "Birdoswald, Britain", ll: [-2.602, 54.989], off: true, icon: "fort", src: wp("Cohors_I_Aelia_Dacorum"),
    body: "A cohort raised by Hadrian and named after the Dacians goes to Britain. From about 126 it garrisons the fort of Birdoswald on Hadrian’s Wall, and it stays for at least 150 years.",
    details: "The First Aelian Cohort of Dacians left many altars at the fort, nearly all of them to Jupiter. A tombstone put up by an elder brother remembers a Decibalus: the old king’s name was still given, a very long way from the Orăștie Mountains. That stone bears no date.\n\nThe men may have helped to dig the great ditch behind the Wall. About the year 400 a Roman list of offices still has the cohort in the next fort to the west.",
    pic: ["54-1.jpg", "Hadrian, who raised the cohort."], match: "related" },
  { y: 172, date: "2nd century AD, perhaps about 170", title: "Zia the Dacian is mourned in Rome", place: "Rome", ll: [12.49, 41.89], off: true, icon: "writing", src: wp("Costoboci"),
    body: "A tombstone in Rome names Zia, “the Dacian”, daughter of Tiatus and wife of Pieporus, king of the Costoboci. Two grandsons, Natoporus and Drigisa, set it up for her.",
    details: "How the family of a king from beyond the Carpathians came to live in Rome is not said. Some scholars think they were hostages, sent there in the years when the Costoboci raided the empire, about 170; that is a guess.\n\nThe stone was copied in the 16th century and is now lost. Because it calls Zia a Dacian, some wonder whether her husband’s people were Dacians themselves; most scholars count the Costoboci among the free Dacians.",
    pic: ["76-1.jpg", "Marcus Aurelius, emperor at the time of the Costobocan raids."] },
  { y: 181, date: "c. AD 180", title: "12,000 Dacians are let into the province", place: "Border of Roman Dacia (place not recorded)", ll: [23.4, 47.4], icon: "migration", src: wp("Free_Dacians"),
    body: "At the beginning of Commodus’ reign Rome admits 12,000 Dacians from beyond the border into the province. Hostile tribes have driven them from their land.",
    details: "Cassius Dio reports it. It shows that Dacians went on living outside the Roman province after Trajan’s conquest. Neither the tribes that drove them out nor the place where they were settled is named in the article read for this page.",
    pic: ["23-1.jpg", "The headquarters building at Porolissum on the northern frontier; it does not show this event."] },
  { y: 336, date: "AD 336", title: "Constantine takes the title Dacicus Maximus", place: "North of the lower Danube (place not known)", ll: [24.6, 44.35], icon: "ruler", src: wp("Free_Dacians"),
    body: "An inscription of 336 calls Constantine Dacicus Maximus, “greatest victor over the Dacians”, more than sixty years after Rome gave up Dacia.",
    details: "It is described as the last certain mention of the free Dacians in an ancient source. The title claims a success against them; it does not say where the fighting was or how large.",
    pic: ["coin-constantine-i.jpg", "Constantine on a coin."], match: "related" },
  { y: 381, date: "AD 381", title: "The Carpo-Dacians cross the Danube with the Huns", place: "Lower Danube (place not known)", ll: [26.2, 44.05], icon: "migration", src: wp("Free_Dacians"),
    body: "The historian Zosimus tells of a raid over the Danube by Huns, Sciri and people he calls Carpo-Dacians. It is a late echo of the Dacian name, 110 years after Rome left Dacia. The raiders were beaten.",
    details: "The name probably means “Dacians of the Carpathians”, though it may also join the Carpi with the Dacians. How far the notice can be trusted is another matter: one modern scholar called Zosimus the worst of the surviving Greek historians.",
    pic: ["ev-theodosius.jpg", "Theodosius, emperor in the East at the time."], match: "related" },
  { y: 88, date: "AD 88", title: "Decebalus dresses the trees as soldiers", place: "Before Decebalus' royal seat (place symbolic)", ll: [23.31, 45.62], icon: "citadel",
    src: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Cassius_Dio/67*.html",
    body: "Cassius Dio tells that after the Romans beat the Dacians at Tapae, Decebalus feared they would march on his royal seat. He had the trees there cut down and armour put on the trunks, so that the Romans would take them for soldiers; Dio says they did, and drew back.",
    details: "The story survives in the Byzantine epitome of Dio's book 67 (67.10.3), not in his full text, and no other ancient writer tells it.\n\nIn the same passage Vezinas, second in rank after Decebalus, escapes the battle by falling down as if dead and slipping away at night.",
    pic: ["12-1.jpg", "The round andesite structure at Sarmizegetusa Regia, the Dacian royal seat. It does not show the story."] },
  { y: 4, date: "early 1st century AD (date disputed)", title: "50,000 Getae are moved over the Danube", place: "From the Wallachian plain to Moesia", ll: [26.6, 43.9], icon: "migration", src: wp("Aelius_Catus"),
    body: "The geographer Strabo writes that the Roman commander Aelius Catus moved 50,000 Getae from north of the Danube to the lands south of it.",
    details: "Which Aelius Catus this was, and when, is debated. One identification is with the consul of AD 4, and the map places the move in that year.",
    pic: ["53-1.jpg", "A coin of Augustus’ earlier years, under whom this happened; it does not show the move."] },
  { y: 62, date: "c. AD 61–66", title: "Plautius Silvanus settles 100,000 from across the river", place: "The province of Moesia", ll: [27.2, 43.9], icon: "writing", src: wp("Tiberius_Plautius_Silvanus_Aelianus"),
    body: "The tomb inscription of Plautius Silvanus, governor of Moesia under Nero, says he brought more than 100,000 people from beyond the Danube, with wives, children, chiefs or kings, to live south of it and pay tribute. He is also said to have sent Moesian wheat to feed Rome.",
    details: "Years later, as the inscription records, the emperor Vespasian proposed a triumph for his service in Moesia and the senate voted it, a gesture that implicitly faulted Nero for not granting it.",
    pic: ["14-1.jpg", "The site of Troesmis in Dobruja, in what was later Roman Moesia; it is not the inscription."] },
  { y: 298, date: "from c. AD 298", title: "Galerius builds a palace for his mother, who fled Dacia", place: "Romuliana (Gamzigrad)", ll: [22.19, 43.9], icon: "monument", src: wp("Gamzigrad", "Galerius"),
    body: "The emperor Galerius starts a walled palace and shrine at his birthplace and names it Felix Romuliana after his mother Romula. Romula had left Roman Dacia for the lands south of the Danube because of the attacks of the Carpi.",
    details: "Lactantius, a hostile Christian writer, claims that Galerius proudly called himself Dacian and even wanted to rename the Roman empire the Dacian empire. Another account places his birth near Serdica.", },

  /* Peoples who came over the Danube */
  { y: 271, date: "AD 271", title: "Aurelian chases the Goths over the Danube", place: "North of the lower Danube (place not known)", ll: [25.6, 44.25], icon: "battle", src: wp("Cannabaudes"),
    body: "Aurelian drives a Gothic army out of the Balkan provinces, follows it over the Danube and defeats it; its leader Cannabaudes dies with 5,000 men. In the same years Rome gives up Dacia.",
    details: "The only ancient work that names Cannabaudes is the Historia Augusta, which is often unreliable. Some historians identify him with Cniva, who had killed the emperor Decius twenty years before; others do not.",
    pic: ["86-1.jpg", "A coin of Aurelian."], match: "related" },
  { y: 370, date: "c. AD 370", title: "Alaric is born on an island in the delta", place: "Peuce, in the Danube delta (exact island uncertain)", ll: [29.3, 45.15], icon: "ruler", src: wp("Alaric_I"),
    body: "According to Jordanes, who wrote in the 6th century, Alaric was born on Peuce, an island at the mouths of the Danube. Forty years later his Visigoths would sack Rome.",
    pic: ["90-1.jpg", "A river landscape on the Dniester; it is not the Danube delta."] },
  { y: 587, date: "AD 587", title: "“Torna, torna, fratre”: words in the night", place: "In the Balkan (Haemus) mountains", ll: [25.4, 42.75], icon: "writing", src: wp("Torna,_torna,_fratre"),
    body: "On a night march against the Avars a pack animal slips its load. A man calls to its driver in the speech of the country, “torna, torna, fratre” (turn back, brother); the army takes it for the order to turn about and flees in panic.",
    details: "Theophylact Simocatta tells the episode about 630 and gives only “torna, torna”; Theophanes, retelling it about two centuries later, adds “fratre”. Many scholars, above all in Romania, take the words as the earliest trace of the language that became Romanian; others see ordinary Latin army commands. The debate goes back to the 18th century. The place lies south of this map’s Romanian lands.",
    pic: ["61-1.jpg", "A gold coin of Maurice, emperor at the time."] },

  /* Christianity */
  { y: 60, date: "1st century AD (church tradition)", title: "Saint Andrew in “Scythia”: a tradition", place: "Cave of Saint Andrew near Ion Corvin, Dobruja (traditional site)", ll: [27.8, 44.11], icon: "faith", src: wp("Andrew_the_Apostle") + "\n" + ro("Apostolul_Andrei", "Pe%C8%99tera_Sf%C3%A2ntului_Andrei"),
    body: "Church tradition holds that the apostle Andrew preached in Scythia, and Romanians honour him as the one who brought the Gospel to Dobruja; he is the country’s patron saint. No record from his own time says so.",
    details: "The oldest witness is Eusebius in the 4th century, citing the earlier writer Origen: Andrew preached in Scythia. “Scythia” then meant wide lands north of the Black Sea, and later also the Roman province in Dobruja; the early texts do not point to a particular spot. Near Ion Corvin a cave is venerated as the place where he lived and baptised. It was rediscovered about 1943, consecrated in 1944 and developed into a monastery after 1989.", },
  { y: 290, date: "July AD 290", title: "Epictetus and Astion are martyred at Halmyris", place: "Halmyris, near Murighiol", ll: [29.2, 45.03], icon: "faith", src: wp("Halmyris") + "\n" + ro("Halmyris"),
    body: "The priest Epictetus and the young monk Astion are put to death at the Roman fort and port of Halmyris. They are the oldest martyrs of Dobruja known by name whose grave has been found.",
    details: "Their story survives in a later account of their lives. Under the basilica of Halmyris archaeologists found a painted crypt with human bones and a Greek inscription that includes the name Astion and a word for martyrdom.", },
  { y: 302, date: "c. AD 292–303", title: "Dasius refuses to be king of the Saturnalia", place: "Durostorum (Silistra)", ll: [27.26, 44.12], icon: "faith", src: wp("Dasius_of_Durostorum"),
    body: "A story of the persecutions: Dasius, a soldier of Legio XI Claudia at Durostorum, is chosen to play the “king” of the Saturnalia revels, refuses because he is a Christian, and is beheaded.",
    details: "The Greek account of his death was written down after 381 at the earliest, and the year is given variously. His remains were later taken to Ancona in Italy.",
    pic: ["26-1.jpg", "The late Roman fortress of Sucidava, further up the Danube; it is not Durostorum."] },
  { y: 304, date: "AD 304", title: "Julius, a veteran, will not sacrifice", place: "Durostorum (Silistra)", ll: [27.3, 44.1], icon: "faith", src: wp("Julius_the_Veteran"),
    body: "Julius, a soldier of 27 years’ service and seven campaigns, is brought before the prefect Maximus at Durostorum for refusing to sacrifice to the gods, and is executed by the sword early in 304.",
    pic: ["72-1.jpg", "A legionary brick stamp from Apulum, of another legion; it has no tie to Julius."] },
  { y: 348, date: "AD 347–348", title: "Gothic Christians are driven out; Wulfila crosses the Danube", place: "Near Nicopolis ad Istrum, Moesia", ll: [25.6, 43.22], icon: "faith", src: wp("Ulfilas", "Gothic_persecution_of_Christians"),
    body: "A Gothic ruler north of the Danube persecutes the Christians among his people. Their bishop Wulfila leaves with his followers and settles in the hills near Nicopolis, south of the river.",
    details: "Wulfila, born about 311 among Christians living under the Goths, some of Cappadocian descent, had been consecrated bishop around 336 or 341. His followers’ descendants still lived near Nicopolis two centuries later.",
    pic: ["27-1.jpg", "A page of the Codex Argenteus, a later copy of the Gothic Bible Wulfila made."], match: "related" },
  { y: 369, date: "AD 369", title: "The bishop of Tomis defies the emperor", place: "Tomis (Constanța)", ll: [28.66, 44.17], icon: "faith", src: wp("Bretannio"),
    body: "The church historian Sozomen tells that Valens, in Tomis during his war on the Goths, pressed the people to accept his Arian creed. Bishop Bretannio refused and was sent into exile, then allowed back because of the outcry.",
    pic: ["25-1.jpg", "A Roman mosaic building at Tomis; it is not the bishop’s church."] },
  { y: 372, date: "12 April 372", title: "Sava the Goth is drowned in the Buzău", place: "The river Musaeus, usually taken as the Buzău", ll: [26.95, 45.2], icon: "faith", src: wp("Sabbas_the_Goth") + "\n" + ro("Sava_Gotul"),
    body: "Sava, a Christian Goth from a village in the Buzău country, openly refuses to eat meat sacrificed to the Gothic gods. After Easter he is seized, dragged through thorns, tied to a wagon wheel and beaten, and then drowned in the river.",
    details: "Non-Christian neighbours tried to shield the Christians of the village by swapping the sacrificial meat for ordinary meat; Sava would not accept the trick, was sent out of the village and later let back. He was arrested together with the priest Sansalas by Atharid, son of a Gothic under-king, during the persecution ordered under the leader Athanaric. According to the account of his death the soldiers thought of letting him go, but he told them to do as they were ordered, and they pushed him under the water with a branch against his neck.\n\nChristians hid his body. In 373 or 374 it was sent to Basil of Caesarea in Cappadocia, who had asked Junius Soranus, the military commander in Scythia Minor, for relics, with a letter from the Church in Gothia that may have been written by Bretannio of Tomis. The letter is the main source.", },
  { y: 392, date: "c. AD 392–403", title: "Theotimus of Tomis goes among the Huns", place: "Tomis (Constanța)", ll: [28.64, 44.18], icon: "faith", src: wp("Theotimos_(bishop_of_Tomi)"),
    body: "Theotimus, bishop of Tomis, long-haired and living like a philosopher, tries to win over the Huns by the Danube with food and gifts. The historian Sozomen says they called him the god of the Romans.",
    details: "Sozomen also tells wonders: travellers with the bishop became invisible to raiders, and a barbarian who tried to lasso him found his raised arm stuck in the air until his companions begged Theotimus to pray for him. Theotimus also defended the memory of the theologian Origen at Constantinople.",
    pic: ["25-1.jpg", "A Roman mosaic building at Tomis; it is not tied to Theotimus."] },
  { y: 398, date: "c. AD 398", title: "Nicetas of Remesiana, bishop and hymn writer", place: "Remesiana (Bela Palanka)", ll: [22.31, 43.22], icon: "faith", src: wp("Nicetas_of_Remesiana"),
    body: "Nicetas, bishop of Remesiana in the new Dacia south of the Danube, promotes sung Latin worship, is credited with hymns and is thought to have preached to the Bessi, a Thracian people. His friend Paulinus of Nola praises him in verse for turning wolves into sheep and teaching bandits to sing of Christ with a Roman heart.",
    details: "Poets liked such pictures, so how wild his flock really was is doubtful. The year given is that of his visit to Paulinus in Italy. Some have credited him with the hymn Te Deum; that is disputed.",
    pic: ["91-1.jpg", "Roman ruins at Castra Martis, in one of the new Dacias south of the Danube; it is not Remesiana."] },
  { y: 415, date: "c. AD 415", title: "John Cassian, probably from Dobruja, founds monasteries in Gaul", place: "Marseille", ll: [5.37, 43.3], off: true, icon: "writing", src: wp("John_Cassian"),
    body: "After years among the monks of Bethlehem and Egypt, John Cassian settles at Marseille and founds a monastery on the Egyptian model. His books shaped western monastic life. He was born about 360, most likely in Scythia Minor, though some scholars think in Gaul.",
    pic: ["14-1.jpg", "The site of Troesmis in Dobruja; it has no known tie to Cassian."] },
  { y: 519, date: "AD 519–520", title: "Monks from Dobruja argue before the pope", place: "Rome", ll: [12.49, 41.9], off: true, icon: "faith", src: wp("Scythian_monks"),
    body: "A group of monks from Scythia Minor, led by John Maxentius, presses a formula about the Trinity, “one of the Trinity suffered”, first in Constantinople and then in Rome. Pope Hormisdas keeps them waiting and ends by condemning their noisy protests.",
    pic: ["57-1.jpg", "The early basilica at Niculițel in Scythia Minor; it has no known tie to these monks."] },
  { y: 525, date: "AD 525", title: "A monk from Dobruja invents “AD”", place: "Rome (he was born in Scythia Minor)", ll: [12.48, 41.9], off: true, icon: "writing", src: wp("Dionysius_Exiguus"),
    body: "Drawing up a table of Easter dates in Rome, Dionysius Exiguus, a monk born in Scythia Minor, numbers the years from the Incarnation of Christ. The Anno Domini count still used today comes from him.",
    details: "Dionysius did not use his new count to date historical events; it only labelled the rows of his Easter table. His friend Cassiodorus wrote that though born a “Scythian” he was in character a true Roman, learned in Greek and Latin.",
    pic: ["25-1.jpg", "A Roman mosaic building at Tomis, the chief city of his homeland; it is not tied to Dionysius."] },
];

/* [year, title of an event that already tells the moment, text, sources] */
const ADD = [
  [325, "The Council of Nicaea", "Among those who signed was a bishop of the Goths, Theophilus. Most scholars place his flock by the lower Danube and the western Black Sea, others in the Crimea. Wulfila is described as his pupil and successor.", wp("Theophilus_(bishop_of_the_Goths)")],
];

const eraFor = (eras, y) => eras.filter(e => e.start_year <= y).at(-1).id;
const db = open();
const eras = db.prepare("SELECT id, start_year FROM eras ORDER BY sort").all();
db.exec("BEGIN");
for (const v of EVENTS) {
  /* An event that is already there keeps its number, so that links to it go on working. */
  let keep = null;
  for (const old of db.prepare("SELECT id FROM events WHERE title = ?").all(v.title)) { db.prepare("DELETE FROM images WHERE event_id = ?").run(old.id); db.prepare("DELETE FROM events WHERE id = ?").run(old.id); keep ??= old.id; }
  const id = db.prepare("INSERT INTO events (id, era_id, start_year, date_label, title, place, lon, lat, body, details, sources, icon, wider, off_map, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,?,6)")
    .run(keep, eraFor(eras, v.y), v.y, v.date, v.title, v.place, v.ll[0], v.ll[1], v.body, v.details || null, v.src, v.icon, v.off ? 1 : 0).lastInsertRowid;
  const own = OWN[v.title];
  if (own) { db.prepare("INSERT INTO images (event_id, sort, file, caption, match, author, license, license_url, source_url) VALUES (?,0,?,?,?,?,?,?,?)").run(id, ...own); continue; }
  const [file, what] = v.pic;
  const from = db.prepare("SELECT * FROM images WHERE file = ? LIMIT 1").get(file);
  if (!from) throw new Error("no image row for " + file);
  db.prepare("INSERT INTO images (event_id, sort, file, caption, match, author, license, license_url, source_url) VALUES (?,0,?,?,?,?,?,?,?)")
    .run(id, file, (v.match === "related" ? "" : "Borrowed from another entry. ") + what, v.match || "stand-in", from.author, from.license, from.license_url, from.source_url);
}
for (const [y, title, text, src] of ADD) {
  const e = db.prepare("SELECT id, details, sources FROM events WHERE start_year = ? AND title = ?").get(y, title);
  if (!e) throw new Error("no event " + title);
  if ((e.details || "").includes(text)) continue;
  db.prepare("UPDATE events SET details = ?, sources = ? WHERE id = ?").run([e.details, text].filter(Boolean).join("\n\n"), [...new Set([...(e.sources || "").split("\n"), src].filter(Boolean))].join("\n"), e.id);
}
db.exec("COMMIT");
console.log("events", EVENTS.length, "added to", ADD.length);
db.close();
