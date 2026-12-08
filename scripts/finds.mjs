// Famous finds (kind 'find') and a few excavated sites from the National Archaeological Repertory (RAN).
// Run from the project folder: node scripts/finds.mjs, then build. It updates its own places and their pictures.
// Texts rest on the linked pages (read December 2026). RAN rows: data.gov.ro, 2013 file, licence OGL-ROU-1.0.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));
const en = t => "https://en.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_"));
const ro = t => "https://ro.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_"));
const VILLAGE = "approximate: the coordinates of the village or town on Wikipedia, not of the exact find spot";
const CAVE = "position from the coordinates on the Wikipedia page of the cave";
const RAN = "position from the National Archaeological Repertory (data.gov.ro, 2013, OGL-ROU-1.0)";
const OWN = "The years on the map are its own convention within what is known.";
const by = (author, license, v, file) => [author, license, "https://creativecommons.org/licenses/" + v, "https://commons.wikimedia.org/wiki/File:" + file];

/* [name, short label, lon, lat, from, to, major, how placed, text, sources, picture: [file, caption, match, author, licence, licence url, page]] */
const FINDS = [
  ["Peștera Muierilor", null, 23.7536, 45.1919, -33000, -28000, 1, CAVE, "A cave at Baia de Fier where remains of three people came to light in the 1950s, among them a woman’s skull. A genome study of 2021 puts her about 34,000 years ago; an earlier radiocarbon date for the skull is about 30,000 years. " + OWN, [en("Peștera Muierilor")],
    ["find-muierii.jpg", "Inside Peștera Muierilor", "direct", ...by("Cristian Bortes", "CC BY 2.0", "by/2.0", "Pestera_Muierii_(2).jpg")]],
  ["Coliboaia Cave", null, 22.5956, 46.5308, -33000, -28000, 1, CAVE, "Black drawings, probably in charcoal, of bison, bears and a rhinoceros, found in 2009 in a cave of the Apuseni mountains. Radiocarbon dates of 32,000 – 35,000 years have been given, but the dating is questioned. " + OWN, [en("Coliboaia Cave")]],
  ["Cuciulat Cave", null, 23.41, 47.3176, -10500, -9000, 0, CAVE, "Paintings in red clay found in 1978: horses, a bird, a feline and a figure like a human. An estimate of about 12,000 years has been given, which the page read says other evidence does not support. A landslide closed the entrance in 1985. " + OWN, [en("Cuciulat Cave")]],
  ["Thinker of Hamangia (Cernavodă)", "The Thinker (Cernavodă)", 28.0333, 44.3333, -5000, -4500, 1, "approximate: the town of Cernavodă", "A seated figure of fired clay, 11.5 cm high, found in 1956 with a seated woman in a Hamangia cemetery of about 400 graves. It dates from about 5000 BC and is in the National History Museum in Bucharest. " + OWN, [en("Thinker of Hamangia")],
    ["find-thinker.jpg", "The Thinker of Hamangia", "direct", ...by("Chainwit.", "CC BY-SA 4.0", "by-sa/4.0", "Bucharest_-_The_Thinker_of_Cernavoda_-_no_bg.png")]],
  ["Hinova gold hoard", "Hinova hoard", 22.7772, 44.5383, -1200, -900, 0, VILLAGE, "Over 9,600 gold pieces weighing 5 kg, found in 1980 during the excavation of the Roman fort at Hinova: a diadem, 14 bracelets, rings, pendants, hundreds of beads and thousands of sequins. It is believed to date from the end of the 2nd millennium BC. " + OWN, [ro("Tezaurul de la Hinova")]],
  ["Coțofenești helmet", null, 25.9536, 45.1864, -450, -350, 1, VILLAGE, "A Getic helmet of electrum, a natural or made mixture of gold and silver, weighing almost a kilogram, with great staring eyes over the brow and scenes on the cheek pieces. It was found at Poiana Coțofenești in the 1920s and dates from the second half of the 5th century BC. It was stolen from a museum in Assen in 2025 and recovered in April 2026.", [en("Helmet of Coțofenești")],
    ["find-cotofenesti.jpg", "The helmet of Coțofenești", "direct", ...by("Radu Oltean (as named in the file)", "CC BY-SA 3.0", "by-sa/3.0", "Helmet_of_Cotofenesti_-_Front_Large_by_Radu_Oltean.jpg")]],
  ["Agighiol helmet", null, 28.8803, 45.0317, -420, -300, 0, VILLAGE, "A helmet of silver partly gilded, found at Agighiol in 1931 and now in the National History Museum in Bucharest. The pages read date it differently, to the 5th or the 4th century BC. " + OWN, [en("Helmet of Agighiol"), ro("Coiful de la Agighiol")]],
  ["Peretu treasure", null, 25.0903, 44.0453, -400, -300, 0, VILLAGE, "The grave of a Getic noble, found in 1971, with a helmet of silver partly gilded and dozens of other pieces; one account counts 57 objects of silver and bronze, 2.6 kg in all. It dates from about the 4th century BC and is in the National History Museum in Bucharest.", [en("Helmet of Peretu"), ro("Tezaurul de la Peretu")],
    ["find-peretu.jpg", "The helmet from Peretu", "direct", ...by("CristianChirita", "CC BY-SA 3.0", "by-sa/3.0", "Peretu_Helmet_side_view_Muzeul_National_de_Istorie_al_Romaniei.jpg")]],
  ["Ciumești helmet", null, 22.3406, 47.6636, -350, -250, 1, VILLAGE, "A Celtic helmet for show, of the 4th century BC, crowned by a large bird. It was found at Ciumești in the 1960s and is in the National History Museum in Bucharest. " + OWN, [ro("Coiful de la Ciumești")],
    ["find-ciumesti.jpg", "The Ciumești helmet with its bird, taken apart in a museum case", "direct", ...by("Unknown", "CC BY-SA 2.0", "by-sa/2.0", "Celtic_Helmet_from_Satu_Mare,_Romania.jpg")]],
  ["Pietroasele treasure", null, 26.5772, 45.0944, 375, 450, 1, VILLAGE, "A Gothic treasure of gold from the late 4th century, found in 1837. Of about 22 pieces 12 survive, among them great brooches shaped like birds of prey, a dish, a twelve-sided cup and a ring with a runic inscription. It was sent to Moscow in 1916 and returned in 1956. The old idea that it belonged to the Gothic leader Athanaric is rejected today. " + OWN, [en("Pietroasele Treasure")],
    ["find-pietroasele.jpg", "Bird-headed brooches of the Pietroasele treasure", "direct", ...by("CristianChirita", "CC BY-SA 3.0", "by-sa/3.0", "Closca_cu_puii_de_aur_IMG_1664.JPG")]],
];

/* [kind, name, label, lon, lat, from, to, text, RAN page] */
const R = s => "http://ran.cimec.ro/?descript=" + s;
const SITES = [
  ["neolithic", "Ruginoasa (Dealul Drăghici)", "Ruginoasa", 26.8575, 47.2339, -4600, -3800, "A Cucuteni settlement defended by three ditches and two palisades. Excavation has partly cleared houses with stone footings.", R("ruginoasa-ruginoasa-iasi-asezarea-cucuteni-de-la-ruginoasa-dealul-draghici-cod-sit-ran-98783.01")],
  ["neolithic", "Țaga (gas station)", "Țaga", 24.0786, 46.9283, -5000, -4000, "A fortified settlement of the Petrești culture, with two systems of ditches and palisades from two phases of life.", R("taga-taga-cluj-asezarea-neolitica-de-la-taga-statia-de-gaz-cod-sit-ran-59835.05")],
  ["neolithic", "Târgușor (Urs)", "Târgușor", 28.4792, 44.4256, -4800, -4000, "A settlement on a hillside in Dobruja: its village of the Hamangia culture covered about 7 hectares, and people of the Gumelnița culture lived there too.", R("targusor-targusor-constanta-asezarea-neolitica-de-la-targusor-urs-cod-sit-ran-62994.02")],
  ["find", "Lăpuș barrow cemetery", "Lăpuș barrows", 24.0167, 47.4833, -1500, -1000, "A Bronze Age cemetery of burial mounds in Maramureș, grouped in several clusters on the terraces and hills, of the Suciu de Sus culture.", R("lapus-lapus-maramures-necropola-suciu-de-sus-de-la-lapus-podanc-cod-sit-ran-108231.01")],
  ["find", "Cândeasa fortified settlement", "Cândeasa", 26.4583, 44.4847, -1300, -1000, "A settlement of the end of the 2nd millennium BC, defended by an earth rampart and a ditch. A pit with spoiled pots from a kiln was dug out nearby.", R("candeasa-belciugatele-calarasi-asezarea-coslogeni-de-la-candeasca-cod-sit-ran-101109.01")],
  ["citadel", "Piatra Neamț (Cozla hill)", "Cozla", 26.3703, 46.9353, -150, 100, "A Dacian fortress on a terrace of Cozla hill, partly excavated, dated from the 2nd century BC to the 1st century AD. Far older Cucuteni remains lie under it.", R("piatra-neamt-municipiul-piatra-neamt-neamt-situl-arheologic-de-la-piatra-neamt-dealul-cozla-terasa-gospodinelor-cod-sit-ran-120735.01")],
  ["citadel", "Seimeni (Getic fortress)", "Seimeni", 28.0625, 44.3872, -350, -100, "A Getic fortified settlement on the Danube: river and steep slopes guarded three sides, a rampart and ditch the rest.", R("seimeni-seimeni-constanta-asezarea-getica-fortificata-de-la-seimeni-cod-sit-ran-62912.05")],
  ["ancient", "Vicus Novus (Babadag)", "Vicus Novus", 28.6864, 44.8764, 101, 400, "A Roman-era village near Babadag, on a plateau cut off by deep ravines and on the open slope beside it, dated to the 2nd – 4th century.", R("babadag-oras-babadag-tulcea-asezarea-romana-de-la-babadag-vicus-nov-us-cod-sit-ran-159669.02")],
];

const db = open();
const put = db.prepare(`INSERT INTO places (name, label, lon, lat, start_year, end_year, major, kind, source, info, info_sources) VALUES (?,?,?,?,?,?,?,?,?,?,?)
  ON CONFLICT(name) DO UPDATE SET label=excluded.label, lon=excluded.lon, lat=excluded.lat, start_year=excluded.start_year, end_year=excluded.end_year, major=excluded.major, kind=excluded.kind, source=excluded.source, info=excluded.info, info_sources=excluded.info_sources`);
const drop = db.prepare("DELETE FROM place_images WHERE place = ?");
const pic = db.prepare("INSERT INTO place_images (place,sort,file,caption,match,author,license,license_url,source_url) VALUES (?,0,?,?,?,?,?,?,?)");
db.exec("BEGIN");
for (const [n, label, lon, lat, from, to, major, how, text, src, p] of FINDS) {
  put.run(n, label, lon, lat, from, to, major, "find", how, text, src.join("\n"));
  drop.run(n); if (p) pic.run(n, ...p);
}
for (const [kind, n, label, lon, lat, from, to, text, src] of SITES) put.run(n, label, lon, lat, from, to, 0, kind, RAN, text + " " + OWN, src);
db.exec("COMMIT");
console.log("finds", FINDS.length, "repertory sites", SITES.length);
db.close();
