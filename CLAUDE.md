# Romania, before Romania

An interactive history map of the lands of today's Romania and around them (no modern borders are drawn: they did not exist then), with ancient territories with a draggable time ruler running from c. 38,000 BC to AD 602. Built as one static HTML page (`dist/index.html`), generated from a SQLite database.

## Layout

- `data/history.db`: **source of truth** (SQLite). Tables: `eras`, `events`, `regions`, `images`, `towns`, `places`, `place_images`, `works`, `routes`, `raids`, `peoples`, `battles`. See `data/schema.sql`.
- `data/history.sql`: plain-text dump of the database, rewritten on every build. It is the git-friendly backup; `npm run restore` rebuilds the .db from it.
- `data/geo/`: Natural Earth countries, rivers and lakes plus Itiner-e Roman roads (CC BY 4.0), already clipped and simplified. `scripts/prepare-geo.mjs` regenerates them from the raw downloads (not committed). The `places` table holds Roman cities and forts (mostly Wikidata), `works` the hand-drawn frontier walls, `raids` the raided places.
- Further tables: `peoples` (text and sources behind each map area; the drawing with the same id is in `src/figures.mjs`), `battles`. `places.kind` also takes `citadel`, `dava` and `greek`; `places.info` and `info_sources` make a point open a description. `events.icon` names a marker symbol in `ICONS` in the template.
- `scripts/territories.mjs`: edit region outlines here, not in the database, then run `node scripts/territories.mjs` and `npm run build`. Rings follow named rivers, coastlines and fort positions; `ridge(...)` traces a mountain edge along today’s crest (from `data/geo/heights.bin`) and adds a note to `basis`; hand-placed corners of peoples, cultures and Dacian realms are rounded with `curve()`. An edge shared by two areas of different kinds must be curved once where it is defined (see `HELD_102`), or the two sides will not meet. Roman provinces south of the Danube, in Pannonia, and Roman Dacia's outer frontier use the Ancient World Mapping Center's Barrington-based border lines (`data/geo/awmc-borders.json`, ODbL: credit AWMC, keep derived outlines open) through `aw(set, line, from, to)`; the Danube and coasts stay Natural Earth. `regions.basis` tells the reader how each was drawn.
- `src/template.html`: the page (HTML, CSS, JS). The build replaces `/*DATA*/` with the projected data, and `/*SOUND*/` and `/*SHOW*/` with `src/sound.js` (music and effects made in the browser) and `src/show.js` (map effects, marching columns, story mode).
- `data/march/<name>-east.png`, `-west.png`: strips of 64 x 64 walking frames; who marches in a column is `COLUMN` in `src/show.js`.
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
- `events.wider = 1` marks an event from elsewhere in the empire that only fills a year with nothing local: no map marker, no picture, left out of story mode. Say in the text that it did not happen here.
- Every other event needs at least one row in `images` (the build warns if not). Put the file in `data/img/`, about 500px wide. Use only public domain, CC0, CC BY or CC BY-SA pictures, record author, licence and source page, caption what the picture really shows, and mark it `direct`, `related` or `stand-in`. Look at the picture itself: file names and descriptions can be wrong.
- Pictures for a described site's panel go in `place_images` (same rules, files named `site-*.jpg`). They are optional.
- `events.view_region` makes the map zoom to that region instead of the event's point.
- An event that happened outside the map (Trajan's Column in Rome) gets `off_map = 1` and its real `lon`/`lat`: the map flies there, ignoring the home-map limits.
- If you add events outside 38,000 BC – AD 650, extend `STOPS` (the piecewise time scale) in `src/template.html`.

## Conventions

- Always commit `data/history.db` and `data/history.sql` together after content changes (the build keeps them in sync).
- Facts must be checkable; when dates or interpretations are disputed, say so in the body text.
- The page must stay one self-contained file: no external requests except Google Fonts.
- The published copy lives at https://claude.ai/artifact/3KhRehAvh6s64k2aYV96uC (republish `dist/index.html` there after changes).
