// Links from places to the Pleiades gazetteer of ancient places (pleiades.stoa.org, CC BY 3.0).
// Run from the project folder: node scripts/pleiades.mjs, then build. Writes places.pleiades by name.
// Matched in December 2026: through the Wikidata item a place came from (property P1584), or, for the rest, an entry of
// Pleiades within 4 km whose own page was read and names the same site. Entries for a different site at the same spot
// (a Roman fort over a Stone Age settlement, say) are left out.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));
const PLEIADES = [
  ["Abritus", 216688], // Abrittus
  ["Acidava", 216691], // Acidava
  ["Ad Montanesium", 207293], // Montana
  ["Ad Pannonios", 206890], // Ad Pannonios
  ["Ad Stoma", 226508], // Ad Stoma
  ["Aizis", 206899], // ‘Aizisis’
  ["Aliobrix", 216698], // Aliobrix
  ["Altenum", 216700], // Altinum
  ["Ampelum", 206917], // Ampelum
  ["Apollonia Pontica", 216706], // Apollonia Pontica/Sozopolis
  ["Apulum", 206927], // Apulum
  ["Aquincum", 197131], // Aquincum Castra
  ["Aradul Nou", 206932], // Aradul Nou
  ["Argamum", 216710], // Argamum
  ["Arrubium", 216712], // Arubium
  ["Bassianae", 206960], // Bassiana
  ["Buciumi", 206991], // Buciumi
  ["Budapest-Albertfalva", 197100], // Albertfalva
  ["Bulci", 206998], // Bulci
  ["Buridava (Ocnița)", 216741], // Buridava Roman Fort and Vicus
  ["Cabyle", 216859], // Kabyle
  ["Callatis", 216744], // Callatis
  ["Capidava", 216748], // Capidava
  ["Caput Bubali", 207009], // Caput Bubali
  ["Caput Stenarum", 216749], // Caput Stenarum
  ["Carsium", 216753], // Carsium
  ["Castra Martis", 207017], // Castra Martis
  ["Castra Traiana", 216755], // Castra Traiana
  ["Cedonia", 216758], // Cedonia
  ["Centum Putei", 207024], // Centum Putea
  ["Cincșor", 216771], // Cincşor
  ["Cirpi", 197208], // Cirpi
  ["Cius", 216770], // Cius
  ["Constantinople", 520998], // Constantinopolis
  ["Contra-Aquincum", 197220], // Contra Aquincum
  ["Cornacum", 197227], // Cornacum
  ["Costești-Blidaru", 876112477], // Costești-Blidaru
  ["Costești-Cetățuie", 711745091], // Costești-Cetățuie
  ["Cuccium", 207058], // Cuccium
  ["Cumidava", 216775], // Comidava
  ["Dierna", 207078], // Dierna
  ["Dinogetia", 216791], // Dinogetia
  ["Dionysopolis", 216793], // Dionysopolis/Krounoi
  ["Dionysopolis, Greek city", 216793], // Dionysopolis/Krounoi
  ["Divici", 207079], // Divić
  ["Drajna de Sus", 216797], // Drajna de Sus
  ["Drajna de Sus citadel", 216797], // Drajna de Sus
  ["Drobeta", 573484325], // Castra of Drobeta
  ["Durostorum", 216800], // Durostorum
  ["Fort near Jiblea", 216755], // Castra Traiana
  ["Glycon serpent (Tomis)", 217016], // Tomis
  ["Göd-Bócsaújtelep", 207045], // Contra Constantiam
  ["Halmyris", 226617], // Halmyris?
  ["Heraclea Pontica", 844944], // Heraclea
  ["Histria", 216839], // Histria
  ["Horreum Margi", 207173], // Horreum Margi
  ["Iatrus", 216846], // Iatrus
  ["Istros (Histria)", 216839], // Histria
  ["Jidava", 216856], // Jidava
  ["Kallatis", 216744], // Callatis
  ["Kazanlak tomb", 405244946], // Thracian Tomb of Kazanlak
  ["Largiana", 207234], // Largiana
  ["Maidanetske", 304421600], // Maidanetske, Ukraine
  ["Marcianopolis", 216878], // Marcianopolis
  ["Mesambria, Greek city", 216882], // Mesembria
  ["Mesembria", 216882], // Mesembria
  ["Naissus", 207303], // Naissus
  ["Nebelivka", 783634737], // Nebelivka
  ["Nicopolis ad Istrum", 216895], // Nicopolis ad Istrum
  ["Novae", 216899], // Novae
  ["Noviodunum", 216900], // Noviodunum
  ["Odessos", 216904], // Odessus
  ["Odessos, Greek city", 216904], // Odessus
  ["Oescus", 216907], // Oescus
  ["Optatiana", 207322], // Optatiana
  ["Orheiu Bistriței", 216911], // Orheiu Bistriţei
  ["Ovidiu", 216913], // Ovidiu
  ["Philippopolis", 216927], // Philippopolis/Trimontium
  ["Piatra Roșie", 216928], // Piatra Roşie
  ["Piroboridava", 216932], // Piroboridava
  ["Piroboridava (Poiana)", 216932], // Piroboridava
  ["Pojejena", 207354], // Pojejena de Sus
  ["Pons Aluti", 216937], // Pons Aluti
  ["Pons Augusti", 207357], // Pons Augusti
  ["Pons Vetus", 216939], // Pons Vetus
  ["Porolissum", 207361], // Porolissum
  ["Praetoria Augusta", 216851], // Inlăceni
  ["Praetorium (of Copăceni)", 216943], // Praetorium
  ["Ratiaria", 207376], // Ratiaria
  ["Resculum", 207385], // Resculum
  ["Roman mosaic of Tomis", 217016], // Tomis
  ["Rusidava", 216962], // Rusidava
  ["Sarmizegetusa", 207527], // Ulpia Traiana Sarmizegetusa
  ["Sarmizegetusa Regia", 207425], // Sarmizegetusa (Regia)
  ["Sboryanovo", 534537108], // Sboryanovo Historical and Archaeological Reserve
  ["Serdica", 207439], // Serdica
  ["Seuthopolis", 216981], // Seuthopolis
  ["Singidunum", 207443], // Singidunum
  ["Singidunum, Celtic settlement", 207443], // Singidunum
  ["Sirmium", 207447], // Sirmium
  ["Slăveni", 216987], // Slăveni Roman Fort
  ["Solnitsata (Provadia)", 802858342], // Provadii͡a-Solnit͡sata
  ["Storgosia", 216992], // Storgosia
  ["Sucidava", 216996], // Sucidava
  ["Sveshtari tomb", 216999], // Sveshtari
  ["Talianki", 102929719], // Talianki
  ["Teutiburgium", 197551], // Teutoburgium
  ["Tibiscum", 207495], // Tibiscum
  ["Tihău", 207498], // Tihău
  ["Titești", 217015], // Titeşti
  ["Tomb of Seuthes III", 585148249], // Tomb of Seuthes III
  ["Tomis", 217016], // Tomis
  ["Tomis, Greek city", 217016], // Tomis
  ["Troesmis", 217025], // Troesmis
  ["Tropaeum Traiani", 217027], // Tropaeum Traiani (settlement)
  ["Tropaeum Traiani (the monument)", 406510719], // Tropaeum Traiani (monument)
  ["Tyras", 226800], // Tyras/Ophioussa
  ["Ulcisia", 197564], // Ulcisia Castra/Castra Constantia
  ["Ulmetum", 217056], // Vicus *Ulmetensium
  ["Viminacium", 207549], // Viminacium
  ["Zaldapa", 222244], // Zaldapa
];
const db = open();
if (!db.prepare("SELECT 1 FROM pragma_table_info('places') WHERE name = 'pleiades'").get()) db.exec("ALTER TABLE places ADD COLUMN pleiades TEXT");
const set = db.prepare("UPDATE places SET pleiades = ? WHERE name = ?");
let n = 0;
db.exec("BEGIN");
for (const [name, id] of PLEIADES) { const r = set.run(String(id), name); if (!r.changes) console.warn("no place", name); n += r.changes; }
db.exec("COMMIT");
console.log("pleiades links", n);
db.close();
