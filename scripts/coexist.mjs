// Who else lived under the peoples drawn as ruling the land: one paragraph added to peoples.about, with its sources.
// Run from the project folder: node scripts/coexist.mjs, then build. It replaces its own paragraph (it starts with LEAD),
// so it can be run again. Texts rest on the linked pages (read December 2026). Nothing here is tied to the debate on
// the origins of the Romanians: only what each source says about who lived there.
import path from "node:path";
import { pathToFileURL } from "node:url";
const { open } = await import(pathToFileURL(path.resolve("scripts/db.mjs")));
const en = t => "https://en.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_"));
const LEAD = "Who else lived here:";
const OTHERS = {
  huns: ["Priscus, who went to Attila’s court in 449, wrote that Hunnic was spoken there alongside Gothic and the languages of the other peoples the Huns ruled. He met a Greek merchant from Viminacium, captured when the Huns took the city about 441, who had won his freedom and chosen to stay among them.",
    [en("Priscus"), en("Hunnic language")]],
  gepids: ["The Gepids had themselves lived under the Huns until 454. When the Avars took the kingdom in 567, some Gepids left with the Lombards for Italy and some went into Roman lands, but others went on living in the old kingdom under Avar rule.",
    [en("Gepids")]],
  avars: ["Gepids went on living in their old kingdom under the Avars after 567, and in the Avars’ first years they fought Antes, Gepids and Slavs alike. Later some Germanic and Slavic groups merged into the Avars.",
    [en("Gepids"), en("Pannonian Avars")]],
  slavs: ["Captives were not kept for ever: after a time they could go free or join the community. In 545/546 a captive of the Sclaveni, one of the Antes, claimed to be the Roman general Chilbudius, and he spoke Latin fluently. In 593 a Christian Gepid living among the Sclaveni beyond the Ialomița showed a Roman army the way to their hiding places. The villages archaeologists call Ipotești–Cândești join early Slavic ways with local elements, Roman and Germanic among them.",
    [en("Sclaveni"), en("Chilbudius"), en("Musokios"), en("Ipotești–Cândești culture")]],
};
const NOTE = "The colour on the map shows who ruled, not everyone who lived there.";
const db = open();
const get = db.prepare("SELECT about, sources FROM peoples WHERE id = ?"), set = db.prepare("UPDATE peoples SET about = ?, sources = ? WHERE id = ?");
db.exec("BEGIN");
for (const [id, [text, links]] of Object.entries(OTHERS)) {
  const p = get.get(id); if (!p) { console.warn("no people", id); continue; }
  const about = p.about.split(/\n\s*\n/).filter(t => !t.startsWith(LEAD)).join("\n\n") + `\n\n${LEAD} ${NOTE} ${text}`;
  const sources = [...new Set([...p.sources.split("\n"), ...links])].join("\n");
  set.run(about, sources, id);
}
db.exec("COMMIT");
console.log("coexistence notes", Object.keys(OTHERS).length);
db.close();
