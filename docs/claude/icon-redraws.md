# Nine icons put back to earlier pictures (marked by the owner in the icon review, 21 Dec 2026)

Closed: the owner decided to keep the restored pictures as they are. The briefs stay here in case they are ever redrawn.

The December enlargement (64 -> 128 -> 256 px) changed what these nine show. They are back to an earlier correct version for now
(`bt-horsearcher` at 128 px, the others at 64 px). A sharp 256 px picture would be made with PixelLab.

How: `create-image-pixflux`, 256 x 256, transparent background, side view for riders, style as in `darius.png`, `fisher.png`
and `hoard.png`. Start from the present picture as init image, but go in ONE step from it, and higher than 120 in strength:
the two weak steps are what drifted. If it still drifts, make a new picture from the brief without an init image. Compare each result with the
brief and with the present picture before keeping it. The owner gave no reasons, so the briefs are read from the events' texts.

Avoid in all: modern clothes, scarves or haircuts, blue hair, young beardless faces, fantasy or medieval armour,
chibi proportions, stirrups, text. Adults at realistic proportions.

| File in `data/icons/` | Event | What it must show |
|---|---|---|
| `bt-horsearcher` | Philip II and Ateas; also battles with Darius (Scythia), the Huns (Castra Martis, Utus, Nedao) | One steppe horse archer at a gallop, facing right, drawing a short recurved bow; pointed soft cap, belted jacket, trousers, quiver at the hip. No sword, not bare-chested. Must match `bt-horsearcher-anim.png`, which is good and stays |
| `ev-sigynnae-on-the-hungarian-plain` | c. 800 BC | A bearded man in a plain long tunic driving a light two-wheeled cart, reins in hand, drawn by two small shaggy flat-nosed ponies (Herodotus 5.9). Nobody rides |
| `ev-sitalces-calls-up-the-getae` | 429 BC | Two bearded Getic horsemen side by side at a gallop, both drawing short bows; pointed caps, tunics, trousers, one brown and one grey horse (Thucydides 2.96: all mounted archers) |
| `ev-the-celts-of-transylvania-fade` | c. 150 BC | A bronze Celtic helmet, plain rounded bowl with a small knob, neck guard and hinged cheek pieces, lying beside a long straight iron sword; both worn, abandoned. No face, ears or mask on the helmet |
| `ev-the-lands-of-the-getae` | 7th c. BC | A bearded Getic mounted archer with a drawn bow on the reedy bank of the Danube, water in front. Clearly a bow, not a spear |
| `ev-tomis-and-callatis` | 6th c. BC | A tall painted Greek amphora, a smaller two-handled cup and a few silver coins on a stone quay. Objects only, no people |
| `ev-four-emperors-the-tetrarchy` | March 293 | The purple porphyry group of the four tetrarchs (Venice) as a statue: four stocky men in armour and cloaks, flat round caps, embracing in two pairs, hands on eagle-headed sword hilts, all in dark purple stone. No women, no robes, no flesh colours |
| `ev-the-greuthungi-on-the-steppe` | c. AD 290 | A bearded Gothic horseman on a dark horse, long spear held upright, round shield, cloak pinned at the shoulder, tunic and trousers |
| `ev-the-taifali-on-the-danube` | c. AD 291 | A bearded horseman galloping with a levelled lance and a round shield, simple helmet, tunic and trousers, brown horse; clearly different from the Greuthungi picture |

When done: `npm run build`, `npm run icon-review`, publish the review page again and delete the marks of the finished icons
(`tools/icon-review/README.md`).

## Pictures of their own still to be made

The Dacian events added on 22 Dec 2026 share pictures of their kind (listed in `ART` in `scripts/event-art.mjs` under "Shared pictures
of the kind"), because PixelLab was not at hand. Worth a picture of their own first: "Scorilo, the two dogs and the wolf" (two dogs
turning on a wolf), "Koson’s gold coins" (a gold coin with an eagle on a sceptre), "King Moskon strikes silver coins" (a silver coin with a
horseman), "Dacians guard Hadrian’s Wall" (a stone wall fort with a Dacian soldier), "Zia the Dacian is mourned in Rome" (a tombstone).
