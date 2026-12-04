// Units the Romanian Wikipedia lists for a fort (the "unități prezente" field of its infobox, read December 2026):
// and, where it lists none, units the English page names: writes places.units (one per line) and places.units_source. Edit here, then: node scripts/garrisons.mjs && npm run build.
// Names are put in Latin form and plain spelling slips are mended; doubts and years are kept as the page gives them.
// The field is mostly without sources or dates, so the page words it as a list, not as one garrison at one time.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));

const I_ITAL = "Legio I Italica", IV_FF = "Legio IV Flavia Felix", V_MAC = "Legio V Macedonica", VII_CL = "Legio VII Claudia", XI_CL = "Legio XI Claudia", XIII = "Legio XIII Gemina";
const FLEET = "Classis Flavia Moesica (the river fleet)";

/* [place name, Romanian page title, units] */
const UNITS = [
  ["Apulum", "Castrul roman Apulum", [XIII, "Legio I Adiutrix"]],
  ["Napoca", "Castrul roman Napoca", ["Cohors III Campestris"]],
  ["Drobeta", "Castrul roman Drobeta", [I_ITAL, IV_FF, V_MAC, VII_CL, XIII, "Cohors I Antiochensium", "Cohors I Sagittariorum", "Cohors I Cretum", "Cohors II Hispanorum", "Cohors III Brittonum", "Cohors III Campestris"]],
  ["Potaissa", "Castrul roman Potaissa", [V_MAC + " (168 – 274)"]],
  ["Dierna", "Castrul roman Dierna", [V_MAC, XIII, "Cohors I Brittonum milliaria"]],
  ["Micia", "Castrul roman Micia", [IV_FF, "Cohors II Flavia Commagenorum sagittaria", "Ala I Augusta Ituraeorum sagittaria", "Ala I Hispanorum Campagonum", "Numerus Maurorum Micensium"]],
  ["Noviodunum", "Castrul roman Noviodunum", ["Legio I Iovia Scythica", FLEET]],
  ["Bulci", "Castrul roman de la Bulci", [XIII]],
  ["Largiana", "Castrul roman Largiana", ["Cohors I Hispanorum pia fidelis", "Cohors VI Thracum"]],
  ["Resculum", "Castrul roman Resculum", ["Cohors I Ulpia Brittonum", "Cohors I Aelia Gaesatorum milliaria", "Cohors II Hispanorum scutata Cyrenaica equitata"]],
  ["Buciumi", "Castrul roman de la Buciumi", ["Cohors II Augusta Brittonum"]],
  ["Arcobara", "Castrul roman Arcobadara", [XIII, "Cohors II Britannica", "Ala I Tungrorum Frontoniana"]],
  ["Praetorium (of Mehadia)", "Castrul roman Praetorium (Mehadia)", [IV_FF, V_MAC, VII_CL, XIII, "Cohors III Delmatarum milliaria equitata", "Cohors VII Raetorum"]],
  ["Hoghiz", "Castrul roman de la Hoghiz", ["Cohors III Gallorum", "Numerus Illyricorum"]],
  ["Ad Pannonios", "Castrul roman Ad Pannonios", ["Cohors VIII Raetorum"]],
  ["Samum", "Castrul roman Samum", ["Cohors I Britannica milliaria equitata", "Cohors II Britannica milliaria", "Ala I Flavia"]],
  ["Tihău", "Castrul roman de la Tihău", ["Cohors I Cannanefatium"]],
  ["Caput Stenarum", "Castrul roman de la Boița (Caput Stenarum)", [XIII]],
  ["Gherla", "Castrul roman de la Gherla", ["Ala II Pannoniorum"]],
  ["Praetoria Augusta", "Castrul roman Praetoria Augusta", ["Cohors IV Hispanorum equitata", "Cohors VIII Raetorum civium Romanorum equitata"]],
  ["Orheiu Bistriței", "Castrul roman de la Orheiu Bistriței", ["Cohors I Hispanorum milliaria", "Cohors I Alpinorum", "Cohors I Ubiorum", "Ala Illyricorum"]],
  ["Călugăreni", "Castrul roman de la Călugăreni", ["A detachment (vexillatio) of Legio XIII Gemina", "Cohors I Alpinorum equitata", "Cohors I Ubiorum"]],
  ["Reci", "Castrul roman de la Reci", ["Cohors I Hispanorum veterana"]],
  ["Feldioara (Ucea)", "Castrul roman de la Feldioara", ["Cohors II Flavia Numidarum"]],
  ["Olteni", "Castrul roman de la Olteni", ["Cohors IV Baetica"]],
  ["Buridava", "Castrul roman Buridava", ["Cohors I Hispanorum (a detachment at Buridava, named in the Hunt papyrus)", "Cohors I Brittonum", "Cohors II Flavia Bessorum", V_MAC, I_ITAL, XI_CL]],
  ["Sărățeni", "Castrul roman de la Sărățeni", ["Cohors I Alpinorum equitata", "Cohors I Ubiorum"]],
  ["Răcarii de Jos", "Castrul roman de la Răcarii de Jos", [V_MAC, "Numerus Mauretanorum S(aldensium?)"]],
  ["Boroșneu Mare", "Castrul roman de la Boroșneu Mare", ["Cohors I Bracaraugustanorum", "Ala I Gallorum", "Ala I Flavia", "Ala I Asturum"]],
  ["Germisara", "Castrul roman Germisara", [XIII, "Numerus singulariorum peditum Britannicianorum"]],
  ["Cincșor", "Castrul roman de la Cincșor", ["Cohors II Flavia Bessorum"]],
  ["Angustia", "Castrul roman Angustia", ["Cohors I Bracaraugustanorum", "Cohors I Hispanorum veterana equitata"]],
  ["Optatiana", "Castrul roman Optatiana", ["Numerus Maurorum Optatianensium"]],
  ["Gilău", "Castrul roman de la Gilău", ["Ala Siliana"]],
  ["Cumidava", "Castrul roman Cumidava", ["Cohors VI nova Cumidavensium Alexandrina"]],
  ["Aradul Nou", "Castrul roman de la Arad", [XIII, IV_FF]],
  ["Morisena", "Castrul roman de la Sânnicolau Mare", [XIII]],
  ["Cenad", "Castrul roman Morisena", [XIII]],
  ["Arutela", "Castrul roman Arutela", ["Suri sagittarii (Syrian archers)", "Cohors I Hispanorum", V_MAC]],
  ["Bersobis", "Castrul roman Bersobis", [IV_FF]],
  ["Altenum", "Castrul roman Altenum", ["Ala I Gallorum Flaviana", FLEET]],
  ["Arrubium", "Castrul roman Arrubium", [V_MAC, "Ala I Dardanorum", "Ala II Hispanorum Aravacorum"]],
  ["Carsium", "Castrul roman Carsium", [I_ITAL, "Ala II Hispanorum et Aravacorum"]],
  ["Castra Traiana", "Castra Traiana", ["Cohors I Hispanorum"]],
  ["Cioroiu Nou", "Castrul roman de la Cioroiu Nou", [VII_CL]],
  ["Pietroasele", "Castrul roman de la Pietroasele", [XI_CL]],
  ["Sfârleanca", "Castrul roman de la Sfârleanca", [I_ITAL, V_MAC, XI_CL, "Cohors I Flavia Commagenorum"]],
  ["Stremț", "Castrul roman de la Stremț", [XIII]],
  ["Slăveni", "Castrul roman de la Slăveni", ["Cohors I Flavia Commagenorum", "Ala I Hispanorum", "Cohors I Brittonum (or Britannica), or else Cohors I Bracaraugustanorum"]],
  ["Sânpaul (of Harghita)", "Castrul roman de la Sânpaul (Harghita)", ["Numerus Maurorum S… (the rest of the name is not given)"]],
  ["Tirighina-Bărboși", "Castrul roman de la Tirighina-Barboși", [I_ITAL, V_MAC, FLEET, "Cohors II Mattiacorum", "Cohors I Hispanorum veterana"]],
  ["Drajna de Sus", "Castrul roman de la Drajna de Sus", [I_ITAL, V_MAC, XI_CL]],
  ["Centum Putei", "Castrul roman Centum Putei", [IV_FF]],
  ["Praetorium (of Copăceni)", "Castrul roman de la Copăceni", ["Numerus burgariorum et veredariorum"]],
  ["Stenarum", "Castrul roman Stenarum", [XIII, "Cohors I Ubiorum"]],
  ["Jidava", "Castrul roman Jidava", ["Cohors I Flavia Commagenorum"]],
  ["Media", "Castrul roman Media", [XIII]],
  ["Războieni-Cetate", "Castrul roman de la Războieni-Cetate", ["Ala I Batavorum milliaria"]],
  ["Pojejena", "Castrul roman de la Pojejena", [VII_CL, "Cohors V Gallorum et Pannoniorum"]],
  ["Bucium (Roman fort)", "Castrul roman de la Bucium", ["Numerus exploratorum Germanicianorum (scouts)"]],
  ["Odorheiu Secuiesc (Roman fort)", "Castrul roman de la Odorheiu Secuiesc", ["Cohors I Alpinorum equitata", "Cohors I Ubiorum"]],
  ["Rucăr", "Castrul roman de la Rucăr", ["Cohors II Flavia Bessorum"]],
  ["Sebeș", "Castrul roman de la Sebeș", ["Cohors I Montanorum"]],
];

/* [place name, English page title, units], for forts whose Romanian page lists none. Taken from the page's text. */
const UNITS_EN = [
  ["Abritus", "Abritus", ["Cohors II Lucensium (2nd century)"]],
  ["Acidava", "Acidava (castra)", ["Cohors I Flavia Commagenorum", "Cohors I Thracum"]],
  ["Aquincum", "Aquincum", ["Legio II Adiutrix (by AD 89)"]],
  ["Capidava", "Capidava", ["Detachments of Legio XI Claudia", "Detachments of Legio I Italica", "Detachments of Legio II Herculia", "Cohors I Ubiorum (probably from Trajan’s time until after 243)", "Cohors I Germanorum civium Romanorum (after 243)", "Cuneus equitum Solensium (cavalry, in the Notitia Dignitatum)", FLEET + ", which had a station at the port"]],
  ["Cristești", "Castra of Cristești", ["Ala I Gallorum et Bosporanorum (stamped bricks; not all accept that there was a fort)"]],
  ["Desa", "Castra of Desa", ["A detachment of Legio XIII Gemina (until at least 305)"]],
  ["Diana", "Diana Fort", ["Detachments of " + V_MAC, "Detachments of " + VII_CL, "Detachments of " + IV_FF, "Detachments of " + XIII, "Cohors VI Thracum", "Cohors V Gallorum"]],
  ["Dinogetia", "Dinogetia (castra)", ["Milites Scythici", V_MAC, "Cohors I Cilicum", "Cohors II Mattiacorum", FLEET + " (2nd century)", "Legio I Iovia (4th century)"]],
  ["Durostorum", "Silistra", [XI_CL + " (from before 114 until about 400)"]],
  ["Halmyris", "Halmyris", ["Detachments of " + I_ITAL + " (builders of the stone fort)", "Detachments of " + XI_CL + " (builders of the stone fort)", "Classis in Plateypegiis and the Musculi Scythici, fleet units (possibly, in late Roman times)"]],
  ["Hunedoara", "Castra of Hunedoara", ["A detachment of Legio XIII Gemina"]],
  ["Jac", "Castra of Jac", ["A numerus from Palmyra, with a detachment of horse archers"]],
  ["Novae", "Novae (fortress)", ["Legio VIII Augusta (about 45 – 69)", I_ITAL + " (from 69 until at least the 430s)"]],
  ["Oescus", "Oescus", [V_MAC + " (from AD 10, with breaks, to 101, and again after 271)", "Legio IV Scythica (until 101)"]],
  ["Porolissum", "Porolissum", ["Cohors I Brittonum milliaria Ulpia Torquata pia fidelis civium Romanorum", "Cohors V Lingonum", "Numerus Palmyrenorum Porolissensium sagittariorum civium Romanorum (later an ala)", "Cohors I Palmyrenorum Porolissensium"]],
  ["Ratiaria", "Ratiaria", [IV_FF + " (until about the conquest of Dacia)", XIII + " (later, when Ratiaria was a provincial capital)", "Classis Moesica, the fleet"]],
  ["Romula", "Romula", [VII_CL + " (for a time)", "Legio XXII Primigenia (for a time)", "A numerus of Syrian archers (permanently)"]],
  ["Sacidava", "Sacidava (castra)", ["Cohors IV Gallorum (2nd century)", "Cohors I Cilicum sagittariorum milliaria (2nd century)", "A detachment of Legio II Herculia (later)", "Cuneus equitum scutariorum (4th – 5th centuries)"]],
  ["Singidunum", "Singidunum", ["Legio VIII Augusta (probably, 46 – 69)", IV_FF + " (from 86 to the mid 5th century, with a break)"]],
  ["Storgosia", "Storgosia", ["Detachments of " + I_ITAL]],
  ["Tibiscum", "Tibiscum", ["A detachment, probably of " + IV_FF + " (by 103)", "Cohors I Sagittariorum (under Trajan)", "Numerus Palmyrenorum, archers (from Hadrian’s time)", "Numerus Maurorum (from the time of Antoninus Pius)", "Cohors I Vindelicorum milliaria equitata civium Romanorum (from the 160s)"]],
  ["Troesmis", "Troesmis", [V_MAC + " (107 to the 160s)", "Legio II Herculia (from Diocletian’s time)", "Milites Secundi Constantini (from 337)"]],
  ["Tropaeum Traiani", "Civitas Tropaensium", ["Detachments of " + I_ITAL + " (after 170)", "Detachments of " + V_MAC + " (after 170)"]],
  ["Viminacium", "Viminacium", [VII_CL + " (from 52)", IV_FF + " (for some time)"]],
];

const db = open();
const set = db.prepare("UPDATE places SET units = ?, units_source = ? WHERE name = ?");
db.exec("BEGIN");
db.exec("UPDATE places SET units = NULL, units_source = NULL");
for (const [lang, list] of [["ro", UNITS], ["en", UNITS_EN]]) for (const [name, page, units] of list) {
  if (set.run(units.join("\n"), `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(page.replace(/ /g, "_"))}`, name).changes !== 1) throw new Error("no place " + name);
}
db.exec("COMMIT");
console.log("forts with units", UNITS.length + UNITS_EN.length);
db.close();
