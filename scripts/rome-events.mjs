// Events and battles about Rome's rulers, civil wars and wars that touched these lands.
// Edit here, then from the project folder: node scripts/rome-events.mjs && node scripts/event-fx.mjs && npm run build.
// Safe to run again: it replaces its own rows, found by title. Each text rests on the linked Wikipedia pages.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const wp = (...t) => t.map(x => "https://en.wikipedia.org/wiki/" + x).join("\n");
const AWAY = " This did not happen on the lands of this map.";

/* Pictures of their own, by title: [file in data/img, caption, match, author, licence, licence page, source page]. */
const OWN = {
  "Rome opens the Colosseum": ["ev-colosseum.jpg","The Colosseum in Rome today.","direct","FeaturedPics","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Colosseo_2020.jpg"],
  "Trajan’s Forum, paid for by Dacia": ["ev-forum.jpg","Trajan’s Forum and Column as J. Buhlmann reconstructed them in an engraving; an imagined view.","related","J. Buhlmann","Public domain","","https://commons.wikimedia.org/wiki/File:Forum_and_Column_of_Trajan_restored_(Ancient_Rome)_engraving.jpg"],
  "Hadrian’s Pantheon": ["ev-pantheon.jpg","The Pantheon today, with Agrippa’s name on the front.","direct","NikonZ7II","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Pantheon_(Rome)_-_Right_side_and_front.jpg"],
  "New baths and a new aqueduct for Rome": ["ev-baths.jpg","What stands of one of the great curved recesses of Trajan’s baths.","direct","Rabax63","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Trajansthermen.jpg"],
  "A second column: the war and the rain": ["ev-column-marcus.jpg","The column of Marcus Aurelius in Rome. The statue on top is a much later replacement.","direct","WikiRomaWiki","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Colonna_di_Marco_aurelio_-_Frontale.jpg"],
  "Rome walls itself in": ["ev-walls.jpg","A stretch of the Aurelian Walls between the Porta San Sebastiano and the Porta Ardeatina.","direct","Lalupa","Public domain","","https://commons.wikimedia.org/wiki/File:Celio_-_le_mura_tra_porta_san_Sebastiano_e_porta_Ardeatina_1974.JPG"],
  "The Arch of Constantine, with Trajan’s Dacians": ["ev-arch.jpg","The Arch of Constantine from the south; the standing figures above the columns are Dacians.","direct","NikonZ7II (Paris Orlando)","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Arch_of_Constantine_(Rome)_-_South_side,_from_Via_triumphalis.jpg"],
  "Caesar is murdered, and the war on Burebista never comes": ["ev-caesar.jpg","The murder of Caesar as Vincenzo Camuccini painted it, some 1,850 years later.","related","Vincenzo Camuccini","Public domain","","https://commons.wikimedia.org/wiki/File:Vincenzo_Camuccini_-_La_morte_di_Cesare_(cropped_3-2).jpg"],
  "Octavian becomes Augustus: Rome has an emperor": ["ev-augustus.jpg","The statue of Augustus found at Prima Porta, near Rome.","related","Justin Benttinen","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Augustus_of_Prima_Porta.jpg"],
  "The Antonine plague sweeps the empire": ["ev-galen.jpg","A page of the Vienna Dioscurides, a manuscript of about 512, with Galen (top centre) among other physicians. Galen described this plague.","related","Unknown illuminator (Vienna Dioscurides)","Public domain","","https://commons.wikimedia.org/wiki/File:Galenosgruppe_(Wiener_Dioskurides).jpg"],
  "Caracalla makes the free people of the empire citizens": ["ev-constitutio.jpg","Fragments of a papyrus in Giessen that preserves a Greek copy of the edict.","direct","Unknown scribe; scan from the Giessen University Library","Public domain","","https://commons.wikimedia.org/wiki/File:Gie%C3%9Fen,_MS_Papyrus_Gissensis_40_Constitutio_Antoniniana_crop.jpg"],
  "The crisis of the third century begins": ["ev-maximinus.jpg","A gold coin of Maximinus Thrax, the officer the troops proclaimed in 235.","related","Wildwinds","Public domain","","https://commons.wikimedia.org/wiki/File:Aureus_of_Maximinus_I_(obverse).jpg"],
  "Four emperors: the tetrarchy": ["ev-tetrarchs.jpg","Porphyry figures of the tetrarchs at St Mark’s in Venice (two of the four are seen here).","related","Wolfgang Moroder","CC BY-SA 3.0","https://creativecommons.org/licenses/by-sa/3.0","https://commons.wikimedia.org/wiki/File:The_four_tetrachs_in_Venice_-_Porphyr_stone_sculpture.JPG"],
  "Constantine wins at the Milvian Bridge": ["ev-milvian.jpg","The battle at the Milvian Bridge, carved on the Arch of Constantine in Rome.","related","Dietmar Rabich; derivative work by Colin Douglas Howell","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Arch_of_Constantine,_Constantinian_frieze,_Battle_of_the_Milvian_Bridge.jpg"],
  "Constantine and Licinius agree to tolerate Christians": ["ev-constantine.jpg","A marble head of Constantine in the Vatican Museums.","related","Marie-Lan Nguyen","Public domain","","https://commons.wikimedia.org/wiki/File:Constantine_Chiaramonti_Inv1749.jpg"],
  "Constantine becomes sole emperor": ["ev-licinius.jpg","A later painting by Rubens, listed as the battle of Constantine and Licinius.","related","Peter Paul Rubens","Public domain","","https://commons.wikimedia.org/wiki/File:The_Battle_of_Constantine_and_Licinius.jpg"],
  "The Council of Nicaea": ["ev-nicaea.jpg","The council as the painter Michael Damaskinos imagined it in an icon of 1591.","related","Michael Damaskinos; photo by C messier","Public domain","","https://commons.wikimedia.org/wiki/File:%CE%9C%CE%B9%CF%87%CE%B1%CE%AE%CE%BB_%CE%94%CE%B1%CE%BC%CE%B1%CF%83%CE%BA%CE%B7%CE%BD%CF%8C%CF%82_-_%CE%91%CE%84_%CE%9F%CE%B9%CE%BA%CE%BF%CF%85%CE%BC%CE%B5%CE%BD%CE%B9%CE%BA%CE%AE_%CE%A3%CF%8D%CE%BD%CE%BF%CE%B4%CE%BF%CF%82_7741.jpg"],
  "Constantinople becomes the new capital": ["ev-column.jpg","What remains of the column Constantine set up in his new capital, now Istanbul.","direct","Dmitry A. Mottl","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Column_of_Constantine.jpg"],
  "Nicene Christianity becomes the religion of the state": ["ev-theodosius.jpg","A marble portrait from Aphrodisias, taken to be Theodosius I or Theodosius II.","related","www.livius.org","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Bust_of_Theodosius_I_(cropped2).jpg"],
  "The empire is left in two halves: East and West": ["ev-solidus-theodosius.jpg","A gold coin of Theodosius I: his portrait, and on the other side two emperors enthroned together.","related","Classical Numismatic Group, Inc.","CC BY-SA 2.5","https://creativecommons.org/licenses/by-sa/2.5","https://commons.wikimedia.org/wiki/File:Theodosiusi658cng.jpg"],
  "Alaric’s Visigoths sack Rome": ["ev-sack410.jpg","The sack of Rome as Joseph-Noël Sylvestre imagined it in the 19th century.","related","Joseph-Noël Sylvestre","Public domain","","https://commons.wikimedia.org/wiki/File:Visigoths_sack_Rome.jpg"],
  "Attila is checked on the Catalaunian Plains": ["ev-catalaunian.jpg","The battle in a woodcut of Thuróczy’s Hungarian chronicle, about a thousand years later, with knights of that time.","related","Johannes de Thurocz","Public domain","","https://commons.wikimedia.org/wiki/File:Thur%C3%B3czy_kr%C3%B3nika_-_Attila_kir%C3%A1ly_csat%C3%A1ja_a_catalaunumi_s%C3%ADkon.jpg"],
  "Attila dies": ["ev-attila.jpg","“The death of Attila”, painted by Ferenc Paczka in 1884.","related","Ferenc Paczka; photo by OrionNimrod","Public domain","","https://commons.wikimedia.org/wiki/File:Paczka_Ferenc_-_Attila_hal%C3%A1la_-_1884.jpg"],
  "The Vandals sack Rome": ["ev-sack455.jpg","Genseric’s Vandals in Rome, as Karl Bryullov imagined it in the 19th century.","related","Karl Bryullov","Public domain","","https://commons.wikimedia.org/wiki/File:Genseric_sacking_rome_456.jpg"],
  "The last western emperor is deposed": ["ev-romulus.jpg","A gold coin of Romulus Augustulus.","related","American Numismatic Society","CC0","http://creativecommons.org/publicdomain/zero/1.0/deed.en","https://commons.wikimedia.org/wiki/File:Gold_Solidus_of_Romulus_Augustulus.jpg"],
  "Justinian becomes emperor": ["ev-justinian.jpg","Justinian in the mosaic of San Vitale in Ravenna, made in his reign.","related","Petar Milošević","CC BY-SA 4.0","https://creativecommons.org/licenses/by-sa/4.0","https://commons.wikimedia.org/wiki/File:Mosaic_of_Justinianus_I_-_Basilica_San_Vitale_(Ravenna).jpg"],
  "The plague of Justinian": ["ev-plague.jpg","Josse Lieferinxe’s painting of the 1490s of a plague at Pavia in the 7th century. It does not show Justinian’s plague.","stand-in","Josse Lieferinxe","Public domain","","https://commons.wikimedia.org/wiki/File:Plaguet03.jpg"],
};

/* Events. wider: 1 = happened elsewhere (no marker, no picture). pic: [file already in data/img, what is borrowed]. */
const EVENTS = [
  /* The great turning points. off: 1 = happened outside the map, which flies there. */
  { y: -44, date: "15 March 44 BC", title: "Caesar is murdered, and the war on Burebista never comes", place: "Rome", ll: [12.49, 41.89], icon: "ruler", off: 1, src: wp("Assassination_of_Julius_Caesar", "Burebista"),
    body: "Julius Caesar is stabbed to death at a meeting of the Senate, days before he was to leave on a great eastern campaign. He had also planned to attack Burebista, whose power he saw as a threat; the plan falls with him. Burebista’s own reign ends at about the same time." },
  { y: -27, date: "January 27 BC", title: "Octavian becomes Augustus: Rome has an emperor", place: "Rome", ll: [12.49, 41.89], icon: "ruler", off: 1, src: wp("Augustus"),
    body: "Octavian formally hands his powers back to the Senate, which grants him the name Augustus. He is counted as the first Roman emperor. From here on, what happens to one man in Rome can decide war and peace on the Danube." },
  { y: 165, date: "AD 165–180", title: "The Antonine plague sweeps the empire", place: "The whole empire (marked at Rome)", ll: [12.49, 41.89], icon: "ruler", off: 1, src: wp("Antonine_Plague"),
    body: "A deadly epidemic, possibly carried home by soldiers from a campaign in the East, spreads across the empire and its army, just as the Marcomannic Wars begin on the middle Danube. It returns for years. How many died is not known." },
  { y: 212, date: "AD 212", title: "Caracalla makes the free people of the empire citizens", place: "The whole empire (marked at Rome)", ll: [12.49, 41.89], icon: "ruler", off: 1, src: wp("Constitutio_Antoniniana"),
    body: "An edict of the emperor Caracalla grants Roman citizenship to all free men of the empire, with matching rights for free women; one class, the dediticii, is excepted in a disputed passage. It reaches the free inhabitants of the province of Dacia too." },
  { y: 235, date: "AD 235", title: "The crisis of the third century begins", place: "The whole empire (marked at Rome)", ll: [12.49, 41.89], icon: "ruler", off: 1, src: wp("Crisis_of_the_Third_Century"),
    body: "Severus Alexander is murdered by his own troops, who proclaim the officer Maximinus Thrax. Some fifty years of short reigns, civil wars and invasions follow, usually counted to the accession of Diocletian in 284." },
  { y: 293, date: "March 293", title: "Four emperors: the tetrarchy", place: "The whole empire (marked at Rome)", ll: [12.49, 41.89], icon: "ruler", off: 1, src: wp("Tetrarchy"),
    body: "Diocletian, with his colleague Maximian, adds two junior emperors, Galerius and Constantius, so that four men now share the work of ruling and defending the empire. The arrangement lasts, with civil wars, until 324." },
  { y: 312, date: "28 October 312", title: "Constantine wins at the Milvian Bridge", place: "The Milvian Bridge, Rome", ll: [12.47, 41.94], icon: "battle", off: 1, src: wp("Battle_of_the_Milvian_Bridge"),
    body: "Constantine defeats Maxentius outside Rome; Maxentius drowns in the Tiber. The victory sets Constantine on the way to ruling the whole empire." },
  { y: 313, date: "February 313", title: "Constantine and Licinius agree to tolerate Christians", place: "Mediolanum (Milan)", ll: [9.19, 45.46], icon: "faith", off: 1, src: wp("Edict_of_Milan"),
    body: "Meeting at Milan, Constantine and Licinius, who held the Balkans, agree among other things to treat Christians kindly and allow religious freedom more widely, two years after Galerius’ edict from Serdica. The agreement is known as the Edict of Milan." },
  { y: 324, date: "18 September 324", title: "Constantine becomes sole emperor", place: "Chrysopolis, across the water from Byzantium", ll: [29.03, 41.02], icon: "battle", off: 1, src: wp("Constantine_the_Great"),
    body: "After a civil war with Licinius, ending with the battle of Chrysopolis, Constantine is master of the whole empire. The same year he founds his new city at Byzantium." },
  { y: 325, date: "summer 325", title: "The Council of Nicaea", place: "Nicaea (İznik)", ll: [29.72, 40.43], icon: "faith", off: 1, src: wp("First_Council_of_Nicaea"),
    body: "Bishops meet at Nicaea to settle disputes in the church; they produce a statement of belief against the teaching of Arius and a rule for the date of Easter. One bishop came from Scythia. The quarrel over Arius goes on for decades." },
  { y: 330, date: "11 May 330", title: "Constantinople becomes the new capital", place: "Constantinople", ll: [28.98, 41.01], icon: "ruler", off: 1, src: wp("Constantinople"),
    body: "Constantine dedicates his refounded city on the Bosporus, a new eastern capital. The seat of power is now far closer to the lower Danube than Rome was." },
  { y: 378, date: "9 August 378", title: "The emperor Valens dies at Adrianople", place: "Near Adrianople (Edirne)", ll: [26.56, 41.68], icon: "battle", off: 1, src: wp("Battle_of_Adrianople"),
    body: "The Goths under Fritigern, who had crossed the Danube two years before, with Alans and others, overwhelm the army of the eastern empire. The emperor Valens is killed. The battle is often seen as the start of the road to the fall of the western empire.",
    pic: ["59-1.jpg", "A gold coin of Valens; it does not show the battle."] },
  { y: 380, date: "27 February 380", title: "Nicene Christianity becomes the religion of the state", place: "Thessalonica", ll: [22.94, 40.64], icon: "faith", off: 1, src: wp("Edict_of_Thessalonica"),
    body: "In an edict issued at Thessalonica, Theodosius makes Christianity as defined at Nicaea the church of the Roman state." },
  { y: 395, date: "17 January 395", title: "The empire is left in two halves: East and West", place: "The whole empire (marked at Constantinople)", ll: [28.98, 41.01], icon: "ruler", off: 1, src: wp("Theodosius_I"),
    body: "Theodosius dies. His young sons rule from separate courts, Arcadius in the East and Honorius in the West. Shared rule was nothing new, but the empire along the Danube now answers to two governments." },
  { y: 410, date: "24 August 410", title: "Alaric’s Visigoths sack Rome", place: "Rome", ll: [12.49, 41.89], icon: "battle", off: 1, src: wp("Sack_of_Rome_(410)"),
    body: "The Visigoths under Alaric, who years before had led the Goths of the Danube provinces into revolt, enter Rome and plunder it for three days. The western court was by then at Ravenna, but it was the first time in almost 800 years that Rome had fallen to a foreign enemy, and the shock was felt everywhere." },
  { y: 451, date: "20 June 451", title: "Attila is checked on the Catalaunian Plains", place: "Gaul, the plains near Troyes and Châlons (site disputed)", ll: [4.15, 48.6], icon: "battle", off: 1, src: wp("Battle_of_the_Catalaunian_Plains"),
    body: "The Roman general Aetius and the Visigothic king Theodoric, who dies in the fight, face Attila and the peoples under him. Jordanes counts among Attila’s allies the Gepids of king Ardaric and Gothic groups, peoples from the Carpathian side of Europe." },
  { y: 453, date: "early 453", title: "Attila dies", place: "The Hun lands on the Hungarian plain (symbolic: the place is not known)", ll: [21, 46.8], icon: "ruler", src: wp("Attila"),
    body: "The ruler of the Huns dies while planning further campaigns. His sons contend for the rule, the Gepid king Ardaric leads the subject peoples into revolt, and the Hun empire quickly falls apart." },
  { y: 455, date: "June 455", title: "The Vandals sack Rome", place: "Rome", ll: [12.49, 41.89], icon: "battle", off: 1, src: wp("Sack_of_Rome_(455)"),
    body: "After the murder of Valentinian III and the breaking of a marriage agreement, the Vandal king Gaiseric sails from Carthage and takes Rome. His men strip it of much of its wealth over two weeks and carry off captives." },
  { y: 476, date: "4 September 476", title: "The last western emperor is deposed", place: "Italy (marked at Ravenna)", ll: [12.2, 44.42], icon: "ruler", off: 1, src: wp("Fall_of_the_Western_Roman_Empire", "Odoacer"),
    body: "The officer Odoacer deposes the boy emperor Romulus Augustulus and rules Italy himself; the imperial insignia are sent to Zeno in Constantinople. This is the usual date for the end of the western empire, though Julius Nepos still claimed the title until 480 and historians also offer other markers. The eastern empire, on the Danube’s doorstep, carries on." },
  { y: 527, date: "AD 527", title: "Justinian becomes emperor", place: "Constantinople", ll: [28.98, 41.01], icon: "ruler", off: 1, src: wp("Justinian_I"),
    body: "Justinian, born to a peasant family in the province of Dardania in the Balkans and a native speaker of Latin, becomes emperor and rules until 565." },
  { y: 541, date: "AD 541–549", title: "The plague of Justinian", place: "The Mediterranean (marked at Constantinople)", ll: [28.98, 41.01], icon: "ruler", off: 1, src: wp("Plague_of_Justinian"),
    body: "Plague appears in Egypt in 541 and spreads round the Mediterranean. In Constantinople it is thought to have killed about a fifth of the people; the emperor himself falls ill and recovers. Figures from the time are doubtful." },
  /* Others. */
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
  { y: 488, date: "autumn 488", title: "Theoderic leads the Ostrogoths to Italy", place: "Moesia (starting point approximate)", ll: [25.39, 43.61], icon: "migration", src: wp("Theodoric_the_Great"),
    body: "Theoderic, who had commanded Moesia Inferior and Dacia Ripensis for the emperor, sets off towards Italy with his people, sent by Zeno against Odoacer.",
    pic: ["91-1.jpg", "Roman ruins at Castra Martis in Bulgaria; they do not show this march."] },
  { y: 513, date: "from AD 513", title: "Vitalian rebels against Anastasius", place: "The region of Thrace and Moesia", ll: [27.6, 43.4], icon: "battle", src: wp("Vitalian_(consul)"),
    body: "Vitalian, born in Moesia and by now a senior commander in Thrace, rebels against the emperor Anastasius and quickly wins over much of the army and people of Thrace.",
    pic: ["84-1.jpg", "The late Roman walls of Histria; they do not show this revolt."] },
  /* Rome itself: what the Dacian wars paid for, and the great sights. */
  { y: 80, date: "AD 80", title: "Rome opens the Colosseum", place: "Rome", ll: [12.49, 41.89], off: true, icon: "monument", src: wp("Colosseum"),
    body: "The great amphitheatre begun under Vespasian is finished under his son Titus. It could hold some 50,000 to 80,000 spectators, and Cassius Dio says over 9,000 wild animals were killed at its opening games." + AWAY, },
  { y: 108, date: "AD 108 or 109", title: "Trajan’s 123 days of games", place: "Rome", ll: [12.49, 41.89], off: true, icon: "ruler", src: wp("Trajan", "Trajan%27s_Dacian_Wars"),
    body: "To celebrate the conquest of Dacia, Trajan holds 123 days of games. They are said to have involved “fully 10,000” gladiators and the slaughter of thousands of animals, wild and tame.",
    pic: ["68-1.jpg", "A bust of Trajan; it does not show the games."] },
  { y: 109, date: "AD 109", title: "New baths and a new aqueduct for Rome", place: "Rome", ll: [12.49, 41.89], off: true, icon: "city", src: wp("Baths_of_Trajan", "Aqua_Traiana"),
    body: "Trajan inaugurates an aqueduct that brings water from springs round Lake Bracciano, about 40 km away, and dedicates a vast bathing complex, said to be the work of Apollodorus of Damascus, who built the Danube bridge." + AWAY, },
  { y: 112, date: "AD 112", title: "Trajan’s Forum, paid for by Dacia", place: "Rome", ll: [12.49, 41.89], off: true, icon: "monument", src: wp("Trajan%27s_Forum"),
    body: "Rome inaugurates a new forum built on Trajan’s order with the spoils of the Dacian wars and credited to Apollodorus of Damascus. Its triumphal entrance carried scenes of the wars and statues of Dacian prisoners.", },
  { y: 126, date: "c. AD 126", title: "Hadrian’s Pantheon", place: "Rome", ll: [12.48, 41.9], off: true, icon: "monument", src: wp("Pantheon,_Rome"),
    body: "A new Pantheon, rebuilt after the one of Augustus’ time burnt down, is probably dedicated about this year. Hadrian had the old builder’s name, Agrippa, put on it again, which long confused its date." + AWAY, },
  { y: 172, date: "in the 170s", title: "An emperor writes his notebooks on campaign", place: "The river Hron, in the land of the Quadi (Slovakia)", ll: [18.7, 47.9], icon: "writing", src: wp("Meditations"),
    body: "Marcus Aurelius writes part of the private notes now called the Meditations while at war on the Danube front. One book is marked as written among the Quadi on the river Granua, today’s Hron, and another at Carnuntum.",
    pic: ["76-1.jpg", "A head of Marcus Aurelius."] },
  { y: 193, date: "c. AD 193", title: "A second column: the war and the rain", place: "Rome", ll: [12.48, 41.9], off: true, icon: "monument", src: wp("Column_of_Marcus_Aurelius"),
    body: "A column in Rome carved with the wars of Marcus Aurelius on the Danube is completed. One of its best known scenes is the “rain miracle” among the Quadi, when a storm rescued Roman troops; Christians later claimed it for their God.", },
  { y: 248, date: "April AD 248", title: "Rome turns a thousand", place: "Rome", ll: [12.49, 41.89], off: true, icon: "ruler", src: wp("Philip_the_Arab", "Secular_Games"),
    body: "The emperor Philip leads the celebration of Rome’s thousandth birthday, counted from its legendary founding in 753 BC, with the Secular Games. The same year brings new revolts and raids on the Danube.",
    pic: ["56-1.jpg", "A bust of Philip the Arab."], match: "related" },
  { y: 271, date: "AD 271–275", title: "Rome walls itself in", place: "Rome", ll: [12.5, 41.88], off: true, icon: "citadel", src: wp("Aurelian_Walls"),
    body: "In the years when he gives up Dacia, Aurelian also begins a new wall round Rome, 19 km long. The city had long outgrown its old wall; Aurelian dies before the new one is finished.", },
  { y: 315, date: "25 July 315", title: "The Arch of Constantine, with Trajan’s Dacians", place: "Rome", ll: [12.49, 41.89], off: true, icon: "monument", src: wp("Arch_of_Constantine"),
    body: "Constantine’s triumphal arch is opened in Rome. Much of its decoration is taken from older monuments: statues of Dacians from Trajan’s time stand above its columns, and panels from a great frieze of Trajan’s Dacian wars are set into it.", },
  { y: 405, date: "AD 405–406", title: "Radagaisus leads a Gothic host into Italy", place: "Fiesole, near Florence", ll: [11.29, 43.81], off: true, icon: "migration", src: wp("Radagaisus"),
    body: "A pagan Gothic king, Radagaisus, invades Italy and besieges Florence. The general Stilicho relieves the city and traps him in the hills of Fiesole. Radagaisus is executed on 23 August 406, and 12,000 of his better fighters are taken into the Roman army." + AWAY,
    pic: ["85-1.jpg", "A 3rd-century sarcophagus showing Romans fighting barbarians; it is not this war."] },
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
  if (v.off) db.prepare("UPDATE events SET off_map = 1 WHERE id = ?").run(id);
  const own = OWN[v.title];
  if (own) db.prepare("INSERT INTO images (event_id, sort, file, caption, match, author, license, license_url, source_url) VALUES (?,0,?,?,?,?,?,?,?)").run(id, ...own);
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
