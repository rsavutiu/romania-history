// Stone and Copper Age settlements, and towns of the Greek era that are not Greek colonies or Dacian davae.
// Run from the project folder: node scripts/early-sites.mjs, then build. It updates its own places by name.
// Each text rests on the linked pages (read December 2026). Years say what a page gives; where a site is only dated
// to its culture or a century, the text says that the years are the map's own.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const en = t => "https://en.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_"));
const ro = t => "https://ro.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_"));
const PAGE = "position from the coordinates on the Wikipedia page of the site or town";
const VILLAGE = "approximate: the coordinates of the village or town on Wikipedia, near which the site lies";
const OWN = "The years on the map are its own convention within what is known.";
const TRANSYLVANIA = en("Prehistory of Transylvania"), CT = en("Cucuteni–Trypillia culture");

/* [name, lon, lat, from, to, major, how placed, text, sources] */
const NEOLITHIC = [
  ["Lepenski Vir", 22.0242, 44.5611, -7200, -5500, 1, PAGE, "A settlement on the Serbian bank of the Danube gorges. It runs from the Middle Stone Age of the Iron Gates hunters into the first farming; the latest dates put its life between about 9500 or 7200 and 5500 BC. The map takes the later start.", [en("Lepenski Vir")]],
  ["Schela Cladovei", 22.6, 44.62, -9000, -6000, 0, VILLAGE, "A site of the hunters and fishers of the Iron Gates, on the Romanian bank of the Danube. " + OWN, [en("Iron Gates Mesolithic")]],
  ["Karanovo", 25.915, 42.5114, -6200, -2000, 1, PAGE, "A settlement mound in the Thracian plain, lived in more or less continuously from the early 7th to the early 2nd millennium BC; it gave its name to the Karanovo culture. The map draws it from 6200 BC.", [en("Karanovo culture")]],
  ["Gura Baciului", 23.5, 46.79, -6000, -5300, 0, "approximate: near Cluj-Napoca", "An early farming village near Cluj. With Cârcea it names the first layer of farming settlement, brought by people from the southern Balkans; it holds the first known cremations in today’s Romania. " + OWN, [TRANSYLVANIA]],
  ["Ocna Sibiului, early farming village", 24.0667, 45.8747, -6000, -5300, 0, VILLAGE, "One of the early farming settlements of Transylvania, where a small stone figure of an embracing couple was found. " + OWN, [TRANSYLVANIA]],
  ["Cârcea", 23.9, 44.2667, -6000, -5300, 0, VILLAGE, "An early farming settlement near Craiova which, with Gura Baciului, names the first layer of painted-pottery villages north of the Danube. " + OWN, [TRANSYLVANIA]],
  ["Vinča (Belo Brdo)", 20.6231, 44.7619, -5700, -4500, 1, PAGE, "A great settlement mound on the Danube by today’s Belgrade, made almost wholly of the remains of houses, occupied from about 5700 BC. It names the Vinča culture. The map shows it for the years of that culture.", [en("Vinča-Belo Brdo"), en("Vinča culture")]],
  ["Turdaș", 23.123, 45.853, -5400, -4500, 0, VILLAGE, "A settlement on the Mureș that gave its name to the Turdaș culture, known for marks incised on its pottery. The map shows it for the years of the related Vinča culture.", [TRANSYLVANIA, en("Vinča culture")]],
  ["Tărtăria", 23.4, 45.93, -5300, -4500, 0, VILLAGE, "The settlement where three small clay tablets incised with signs were found in 1961. Their date and meaning are disputed. " + OWN, [en("Tărtăria tablets")]],
  ["Timișoara (southern ring road)", 21.19, 45.73, -5200, -4500, 0, "approximate: south of Timișoara", "A Neolithic settlement protected by systems of ditches, of the 6th – 5th millennium BC, reported in 2020 from excavations ahead of the new ring road. " + OWN, ["https://www.comisarul.ro/articol/timis-numeroase-vestigii-din-neolitic-descoperite-_1111781.html"]],
  ["Parța", 21.1333, 45.6333, -5000, -3500, 0, VILLAGE, "An extensive Neolithic settlement in the Banat, with three levels and pottery of the Vinča culture, dated to the 5th – 4th millennium BC. Its sanctuary is shown in the Banat Museum.", [ro("Parța, Timiș")]],
  ["Iclod", 23.8119, 46.9878, -5000, -4000, 0, VILLAGE, "A Neolithic settlement of Transylvania with an elaborate system of fortifications, given up when the village grew. The page read gives no years. " + OWN, [TRANSYLVANIA]],
  ["Cucuteni (Cetățuie)", 26.9364, 47.2781, -5000, -3000, 1, VILLAGE, "The site north of the village of Cucuteni where, in 1884, the first remains of the Cucuteni culture came to light. The map shows it for the years of that culture, about 5050 – 2950 BC.", [ro("Cucuteni, Iași"), CT]],
  ["Sultana (Malu Roșu)", 26.8696, 44.2613, -5000, -4000, 0, PAGE, "A settlement mound on the shore of Lake Mostiștea, with villages of the Boian and Gumelnița cultures; erosion by the lake has destroyed most of it. " + OWN, [ro("Situl arheologic de la Sultana-Malul Roșu")]],
  ["Poduri (Dealul Ghindaru)", 26.5333, 46.4667, -4800, -3200, 1, VILLAGE, "A settlement mound where level upon level of houses piled up, at least eight in one phase alone: the only mound of its kind in the whole Cucuteni–Trypillia region. Its history is dated from the 5th to the end of the 4th millennium BC, and the oldest layers may be older still.", [ro("Situl Poduri-Dealul Ghindaru")]],
  ["Solnitsata (Provadia)", 27.4725, 43.1284, -4700, -4200, 1, PAGE, "A walled settlement by a salt works near Provadia, flourishing about 4700 – 4200 BC, and described as the first urban centre of prehistoric Europe.", [en("Solnitsata")]],
  ["Gumelnița", 26.637, 44.087, -4700, -4000, 0, VILLAGE, "The settlement on the Romanian bank of the Danube, by Oltenița, that names the Gumelnița culture of the Copper Age, about 4700 – 4000 BC.", [en("Gumelnița culture")]],
  ["Trușești", 27.0167, 47.7667, -4600, -3500, 0, VILLAGE, "A settlement of the Cucuteni culture where many copper pendants in human shape, of the Copper Age, were found. " + OWN, [ro("Trușești, Botoșani")]],
  ["Frumușica (Cetățuia, Bodești)", 26.4333, 47.0167, -4600, -3500, 0, VILLAGE, "A site on Cetățuia hill near Bodești, where a dig in 1942 found the pottery piece in human form known as the Cucuteni Frumușica dance. " + OWN, [CT]],
  ["Ariușd (Tyiszk hill)", 25.678, 45.777, -4600, -3800, 0, VILLAGE, "A settlement with painted pottery on Tyiszk hill, first reported in 1869 and dug by Ferenc László from 1907. It names the Ariușd group, the branch of the Cucuteni world in south-eastern Transylvania. " + OWN, ["https://ceeol.com/search/article-detail?id=412015", ro("Ariușd, Covasna")]],
  ["Yunatsite (tell)", 24.2625, 42.2322, -4600, -4100, 0, PAGE, "A settlement mound 12 m high near Pazardzhik, whose walled centre stood for over 500 years until enemies destroyed the settlement at the end of the 5th millennium BC. " + OWN, [en("Tell Yunatsite")]],
  ["Nebelivka", 30.5575, 48.6425, -4000, -3900, 1, PAGE, "A giant village of the Trypillia culture, of 260 – 300 hectares and up to 17,000 people, dated to about 4000 BC.", [en("Nebelivka (archaeological site)")]],
  ["Talianki", 30.535, 48.805, -3850, -3700, 1, PAGE, "The largest known settlement of Neolithic Europe, a Trypillia mega-site of some 335 hectares and about 15,000 people, dated to about 3850 – 3700 BC.", [en("Talianki (archaeological site)"), CT]],
  ["Maidanetske", 30.7003, 48.81, -3700, -3600, 0, PAGE, "A Trypillia mega-site near Talianki, lived in about 3700 – 3600 BC, with more than two thousand houses standing at once by recent research.", [en("Maidanetske")]],
];
const TOWNS = [
  ["Pistiros", 24.0464, 42.2808, -450, -200, 0, PAGE, "A Greek trading town inland in Thrace, on the upper Maritsa, founded in the third quarter of the 5th century BC. The Celts burned it in the 3rd century; the map shows it to 200 BC.", [en("Pistiros")]],
  ["Philippopolis", 24.75, 42.15, -342, 602, 1, VILLAGE, "Today’s Plovdiv. Philip II of Macedon founded it as a city in 342 BC, the year he deposed the Odrysian king of Thrace, and settled both Thracians and Macedonians there. The name Philippopolis is first recorded in the 2nd century BC and may instead honour Philip V; an early writer calls the town Poneropolis. It lived on as a Roman city, sacked by the Huns in 441 or 442 and attacked by the Avars in the 580s.", [en("Plovdiv")]],
  ["Cabyle", 26.4842, 42.5506, -341, 602, 0, PAGE, "A Thracian town of far older origin, conquered by the army of Philip II of Macedon in 341 BC, who sent colonists there, and taken by Rome in 71 BC. The Goths seized it in the late 4th century; the Avars later destroyed it for good, in a year the page read does not give, so the map keeps it to its end.", [en("Cabyle")]],
  ["Seuthopolis", 25.3056, 42.6181, -320, -250, 1, PAGE, "The city founded by the Thracian king Seuthes III between about 325 and 315 BC as his capital; it now lies under the Koprinka reservoir. " + OWN, [en("Seuthopolis")]],
  ["Sboryanovo", 26.77, 43.74, -320, -250, 1, "approximate: near the Sveshtari tomb; where Helis lay is disputed", "Helis was where the Getic king Dromichaetes entertained his prisoner Lysimachus at a feast, in a war dated between 294 and 291 BC. The tomb found at Sveshtari, with the remains of a large ancient city near it, suggests that Helis lay here, but this is not certain. " + OWN, [en("Getae"), en("Dromichaetes")]],
  ["Singidunum, Celtic settlement", 20.4573, 44.8231, -279, 45, 0, "approximate: Belgrade fortress", "The Celtic Scordisci settled the place of today’s Belgrade in the 3rd century BC and gave it the name Singidunum. " + OWN, [en("Singidunum")]],
  ["Židovar", 21.2631, 44.9497, -150, 45, 0, PAGE, "A fortified settlement near Vršac, already lived in during the early Iron Age. Its finds from the 2nd century BC to the 1st century AD are mostly the work of the Celtic Scordisci. " + OWN, [en("Židovar")]],
];

const db = open();
const put = db.prepare(`INSERT INTO places (name, label, lon, lat, start_year, end_year, major, kind, source, info, info_sources) VALUES (?,?,?,?,?,?,?,?,?,?,?)
  ON CONFLICT(name) DO UPDATE SET label=excluded.label, lon=excluded.lon, lat=excluded.lat, start_year=excluded.start_year, end_year=excluded.end_year, major=excluded.major, kind=excluded.kind, source=excluded.source, info=excluded.info, info_sources=excluded.info_sources`);
/* A short name for the map where the full one is long. */
const SHORT = { "Sboryanovo": "Helis? (Sboryanovo)", "Ocna Sibiului, early farming village": "Ocna Sibiului", "Sultana (Malu Roșu)": "Sultana", "Poduri (Dealul Ghindaru)": "Poduri", "Cucuteni (Cetățuie)": "Cucuteni", "Frumușica (Cetățuia, Bodești)": "Frumușica", "Ariușd (Tyiszk hill)": "Ariușd", "Timișoara (southern ring road)": "Timișoara settlement", "Singidunum, Celtic settlement": "Singidunum" };
db.exec("BEGIN");
for (const [kind, list] of [["neolithic", NEOLITHIC], ["ancient", TOWNS]]) for (const [n, lon, lat, from, to, major, how, text, src] of list) put.run(n, SHORT[n] || null, lon, lat, from, to, major, kind, how, text, src.join("\n"));
db.exec("COMMIT");
console.log("Stone and Copper Age settlements:", NEOLITHIC.length, "other towns:", TOWNS.length);
db.close();
