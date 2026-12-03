# Romania, before Romania

An interactive history map of the lands of today's Romania and around them (no modern borders are drawn: they did not exist then), with ancient territories with a draggable time ruler running from c. 38,000 BC to AD 602. Built as one static HTML page (`dist/index.html`), generated from a SQLite database.

## Layout

- `data/history.db`: **source of truth** (SQLite). Tables: `eras`, `events`, `regions`, `images`, `towns`, `places`, `place_images`, `works`, `routes`, `raids`, `peoples`, `battles`, `moves`, `rulers`. See `data/schema.sql`.
- `data/history.sql`: plain-text dump of the database, rewritten on every build. It is the git-friendly backup; `npm run restore` rebuilds the .db from it.
- `data/geo/`: Natural Earth countries, rivers and lakes plus Itiner-e Roman roads (CC BY 4.0), already clipped and simplified. `scripts/prepare-geo.mjs` regenerates them from the raw downloads (not committed). The `places` table holds Roman cities and forts (mostly Wikidata), `works` the hand-drawn frontier walls, `raids` the raided places.
- Further tables: `peoples` (text and sources behind each map area; the drawing with the same id is in `src/figures.mjs`), `battles`. `places.kind` also takes `citadel`, `dava` and `greek`; `places.info` and `info_sources` make a point open a description. `events.icon` names a marker symbol in `ICONS` in the template.
- `scripts/territories.mjs`: edit region outlines here, not in the database, then run `node scripts/territories.mjs` and `npm run build`. Rings follow named rivers, coastlines and fort positions; `ridge(...)` traces a mountain edge along today’s crest (from `data/geo/heights.bin`) and adds a note to `basis`; hand-placed corners of peoples, cultures and Dacian realms are rounded with `curve()`. An edge shared by two areas of different kinds must be curved once where it is defined (see `HELD_102`), or the two sides will not meet. Roman provinces south of the Danube, in Pannonia, and Roman Dacia's outer frontier use the Ancient World Mapping Center's Barrington-based border lines (`data/geo/awmc-borders.json`, ODbL: credit AWMC, keep derived outlines open) through `aw(set, line, from, to)`; the Danube and coasts stay Natural Earth. `regions.basis` tells the reader how each was drawn.
- `src/template.html`: the page (HTML, CSS, JS). The build replaces `/*DATA*/` with the projected data, and `/*SOUND*/` and `/*SHOW*/` with `src/sound.js` (music and effects made in the browser) and `src/show.js` (map effects, marching columns, story mode).
- `data/march/<name>-east.png`, `-west.png`: strips of square walking frames (64 or 69 px), or of 128 x 96 frames for riders; who marches in a column is `COLUMN` in `src/show.js`, and which riders roam over which region is `RIDE` / `RIDE_WHO` there. `data/dacians/<name>.png` are the still pictures for the 'who is who' lists (`TYPES` in the template), for Dacians, Sarmatians, Huns and Roman Dacia.
- `data/geo/relief.jpg`, `relief/<col>-<row>.jpg`, `sea.jpg`, `heights.bin` + `relief.json`, `heights.json`: relief in natural height colours, sea depths and a height grid from Terrain Tiles (coarse overview plus sharp pieces shown when zoomed in), made by `node scripts/prepare-relief.mjs <folder for raw tiles>` (needs ffmpeg; about 1,400 raw tiles, not committed; keep its projection equal to the build's). `data/geo/names.json`: names of mountains, plains, rivers and passes, placed by hand.
- `scripts/build.mjs`: reads the db, projects coordinates (d3-geo, conic conformal), writes `dist/index.html`, refreshes `data/history.sql`.
- `scripts/db.mjs`: open/dump/restore helpers. `dump.mjs`, `restore.mjs` are CLI wrappers.

## Commands

Requires Node 22.13+ (uses the built-in `node:sqlite`, no native modules).

```
npm install
npm run build     # db -> dist/index.html (+ refresh data/history.sql)
npm run dump      # db -> data/history.sql only
npm run restore   # data/history.sql -> data/history.db (old db kept as .bak)
```

## Editing content

- Add or change events, eras, regions with SQL (`sqlite3 data/history.db`, a DB browser, or a small node script using `scripts/db.mjs`), then `npm run build`.
- `events.body` is the short summary. `events.details` is the longer text (paragraphs separated by a blank line) and `events.sources` its links, one URL per line. List only pages that actually say what the text says.
- Never leave a site unnamed. Without an ancient name use the monuments-list name, the commune, or "near <village>", and say which in `places.source`.
- Years are integers: negative = BC, positive = AD, never 0. `start_year` places the event on the ruler; `date_label` is what readers see, so keep it honest ("c.", ranges).
- `events.era_id` must match the era whose range contains `start_year` (era ranges come from `eras.start_year` in `sort` order), otherwise the marker won't show on the map in that era.
- A new `peoples` entry needs a drawing in `src/figures.mjs`; draw a person only where a source describes warriors or dress, otherwise an object, and say in `figure_caption` what is invented.
- `regions.ring_json` is a JSON array of `[lon, lat]` points; regions are drawn while `start_year <= year <= end_year`. They are approximate reconstructions; say so, don't imply precision.
- `events.region_id` shows an extra region while that event is current.
- Borders move by dated stages: one region per stage, with its own years and `basis`. Start a new stage only where a source gives a dated change, and define edges shared between stages once in `scripts/territories.mjs`. The script adds and updates regions but never deletes one.
- Years are whole: something dated 101 is shown from 101.0 until 102.
- `works.label` is the name written along a wall and `works.source` its links, one URL per line. `routes` are campaign lines in the direction of march: `certainty` is `attested` only where an ancient text names the stops, otherwise `proposed`.
- `moves` are peoples on the move: `stops_json` is `[[year, lon, lat], ...]`; the page places the column on the line by the ruler's year (`movesCheck` in `src/show.js`). Give routes only to peoples a source describes as moving, `attested` only where the accounts name the places, and say in `note` what is guessed. `riders` names strips in `data/march` (every move has them now); empty means the people's picture travels.
- Areas of peoples that move are listed in `FLOWING` in `src/show.js`: the page rounds their outlines, grows each out of the area named in `CAME_FROM` (or from a small patch), draws it in before it vanishes and keeps the edge waving. Their rings in `territories.mjs` are rough control shapes, except points on rivers, coasts, forts and crests: those carry a third element `1` in `ring_json` and are drawn exactly. Add new moving peoples there.
- The heavy line round the Roman empire (`#limes` in the template) is derived from all `roman` regions of the year; between two extents it marches (distance fields traced in the browser). The cut southern and western edges of the outlines are hidden by `beyond` in `scripts/build.mjs`: move it if Roman outlines are added there.
- Event markers and effects are PixelLab pixel art in `data/icons/` (`<events.icon>.png`; `flag-*`, `fire`, `burning-*`; `*-anim.png` are strips of eight 64 px frames). Which events fly flags, burn or end in a treaty is listed in `scripts/event-fx.mjs` (writes `events.fx`; `people-events.mjs` calls it). Give flames only where the event tells of a raid, sack or siege.
- `events.wider = 1` marks an event from elsewhere in the empire that only fills a year with nothing local: no map marker, no picture, left out of story mode. Say in the text that it did not happen here.
- Every time a people appears on the map, moves on it or is drawn for the last time, it has an event (an older event may already tell it). These live in the lists in `scripts/people-events.mjs`; add a line there when adding a people area or a move. They carry `events.people_id` (and `move_id`, which frames the line of march); without a photograph the page shows that people's drawing, so they need no `images` row. Where a first or last year is only the map's convention, the text must say so. A new stage of the same people is a border change, not an appearance.
- Every other event needs at least one row in `images` (the build warns if not). Put the file in `data/img/`, about 500px wide. Use only public domain, CC0, CC BY or CC BY-SA pictures, record author, licence and source page, caption what the picture really shows, and mark it `direct`, `related` or `stand-in`. Look at the picture itself: file names and descriptions can be wrong.
- Pictures for a described site's panel go in `place_images` (same rules, files named `site-*.jpg`). They are optional.
- Who ruled in Rome (names and bars above the ruler) is the `rulers` table: edit the list in `scripts/rulers.mjs`, run it, build. It rewrites the table, so coin columns must come from that script too. List a claimant only if they held or fought for the Danube lands, and mark doubtful ones `unsure`. Events and battles about rulers, civil wars and the wars they touched are in `scripts/rome-events.mjs` (it replaces its own rows; run `scripts/event-fx.mjs` after it). Keep an "elsewhere" event only if it bears on the Danube, the Balkans, the Black Sea, a people on the map or a fight for the throne.
- `events.view_region` makes the map zoom to that region instead of the event's point.
- An event that happened outside the map (Trajan's Column in Rome) gets `off_map = 1` and its real `lon`/`lat`: the map flies there, ignoring the home-map limits.
- If you add events outside 38,000 BC – AD 650, extend `STOPS` (the piecewise time scale) in `src/template.html`.

## Conventions

- Always commit `data/history.db` and `data/history.sql` together after content changes (the build keeps them in sync).
- Facts must be checkable; when dates or interpretations are disputed, say so in the body text.
- The page must stay one self-contained file: no external requests except Google Fonts.
- The published copy lives at https://claude.ai/artifact/3KhRehAvh6s64k2aYV96uC (republish `dist/index.html` there after changes).
