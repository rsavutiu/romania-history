-- Romania before Romania: timeline database.
-- Years are astronomical-ish integers: negative = BC, positive = AD (no year 0 is ever stored).

CREATE TABLE IF NOT EXISTS eras (
  id          TEXT PRIMARY KEY,
  label       TEXT NOT NULL,
  span        TEXT NOT NULL,          -- display text, e.g. "AD 106 – c. 275"
  intro       TEXT NOT NULL,
  start_year  INTEGER NOT NULL,       -- era begins here on the ruler
  sort        INTEGER NOT NULL
);

-- A people, culture or power: the text behind a map area, with the drawn figure that stands for it.
CREATE TABLE IF NOT EXISTS peoples (
  id             TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  kind           TEXT NOT NULL CHECK (kind IN ('people','culture','power')),
  dates          TEXT NOT NULL,
  year           INTEGER NOT NULL,    -- where the ruler goes when this entry is opened from the gallery
  about          TEXT NOT NULL,       -- paragraphs separated by a blank line
  warrior        TEXT NOT NULL,       -- what the evidence says about the figure's dress, gear or form
  figure_caption TEXT NOT NULL,       -- what in the drawing is evidenced and what is invented
  sources        TEXT NOT NULL,       -- URLs, one per line
  sort           INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS regions (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,          -- full name, shown in tooltips
  short       TEXT NOT NULL,          -- label drawn on the map
  kind        TEXT NOT NULL CHECK (kind IN ('dacian','roman','culture','people','other')),
  start_year  INTEGER NOT NULL,       -- visible on the map from...
  end_year    INTEGER NOT NULL,       -- ...until (inclusive)
  label_lon   REAL NOT NULL,
  label_lat   REAL NOT NULL,
  ring_json   TEXT NOT NULL,          -- JSON array of [lon, lat]; approximate reconstruction
  people_id   TEXT REFERENCES peoples(id),  -- what the reader sees when clicking the area
  basis       TEXT                    -- how the outline was drawn, shown to the reader
);

CREATE TABLE IF NOT EXISTS events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  era_id      TEXT NOT NULL REFERENCES eras(id),
  start_year  INTEGER NOT NULL,       -- where it sits on the ruler
  end_year    INTEGER,                -- optional, for spans
  date_label  TEXT NOT NULL,          -- what the reader sees, e.g. "c. 5300 BC"
  title       TEXT NOT NULL,
  place       TEXT NOT NULL,
  lon         REAL NOT NULL,
  lat         REAL NOT NULL,
  body        TEXT NOT NULL,
  region_id   TEXT REFERENCES regions(id),  -- extra region to show while this event is current
  sort        INTEGER NOT NULL DEFAULT 0,    -- tie-breaker for equal start_year
  view_region TEXT REFERENCES regions(id),   -- if set, the map zooms to this region, not the point
  off_map     INTEGER NOT NULL DEFAULT 0,    -- 1: happened outside the map; no marker, full-map view
  details     TEXT,                          -- longer text shown under body; paragraphs separated by a blank line
  sources     TEXT,                          -- source URLs for the text, one per line
  icon        TEXT,                          -- map marker symbol, see ICONS in src/template.html
  wider       INTEGER NOT NULL DEFAULT 0     -- 1: elsewhere in the empire, filling a year; no marker, no picture needed
);

CREATE TABLE IF NOT EXISTS towns (
  name        TEXT PRIMARY KEY,
  lon         REAL NOT NULL,
  lat         REAL NOT NULL
);

-- Picture files live in data/img/ (not in the database). The build inlines them into the page.
CREATE TABLE IF NOT EXISTS images (
  event_id    INTEGER NOT NULL REFERENCES events(id),
  sort        INTEGER NOT NULL DEFAULT 0,    -- lowest is shown first
  file        TEXT NOT NULL,                 -- file name inside data/img/ (.jpg or .png)
  caption     TEXT NOT NULL,                 -- say what the picture actually shows
  match       TEXT NOT NULL CHECK (match IN ('direct','related','stand-in')),
  author      TEXT NOT NULL,
  license     TEXT NOT NULL,                 -- only public domain, CC0, CC BY, CC BY-SA
  license_url TEXT,
  source_url  TEXT NOT NULL,
  PRIMARY KEY (event_id, sort)
);

-- Roman towns and forts, labelled on the map under their ancient names. Positions are approximate.
CREATE TABLE IF NOT EXISTS places (
  name        TEXT PRIMARY KEY,
  lon         REAL NOT NULL,
  lat         REAL NOT NULL,
  start_year  INTEGER NOT NULL,
  end_year    INTEGER NOT NULL,
  major       INTEGER NOT NULL DEFAULT 0,    -- 1: labelled even when zoomed out
  kind        TEXT NOT NULL DEFAULT 'town',  -- fortress (legionary), city, fort
  source      TEXT NOT NULL DEFAULT 'approximate position entered by hand',
  source_id   TEXT,                          -- Wikidata item, when source is Wikidata
  info        TEXT,                          -- longer description, opened by tapping the point
  info_sources TEXT                          -- URLs for info, one per line
);

-- Pictures shown in a described site's panel. Same rules as `images`.
CREATE TABLE IF NOT EXISTS place_images (
  place       TEXT NOT NULL REFERENCES places(name),
  sort        INTEGER NOT NULL DEFAULT 0,
  file        TEXT NOT NULL,                 -- file name inside data/img/
  caption     TEXT NOT NULL,                 -- say what the picture actually shows
  match       TEXT NOT NULL CHECK (match IN ('direct','related','stand-in')),
  author      TEXT NOT NULL,
  license     TEXT NOT NULL,                 -- only public domain, CC0, CC BY, CC BY-SA
  license_url TEXT,
  source_url  TEXT NOT NULL,
  PRIMARY KEY (place, sort)
);

-- Frontier walls and earthworks, drawn by hand through a few anchor points: approximate.
CREATE TABLE IF NOT EXISTS works (
  name        TEXT PRIMARY KEY,
  note        TEXT NOT NULL,                 -- tooltip: date dispute and how rough the line is
  start_year  INTEGER NOT NULL,
  end_year    INTEGER NOT NULL,
  line_json   TEXT NOT NULL,                 -- JSON array of [lon, lat]
  label       TEXT,                          -- the name written along the line
  source      TEXT                           -- URLs for the note, one per line
);

-- Campaign routes. 'attested' only where an ancient text names the stops; 'proposed' is a modern reconstruction.
CREATE TABLE IF NOT EXISTS routes (
  name        TEXT PRIMARY KEY,
  label       TEXT NOT NULL,                 -- written along the line
  side        TEXT NOT NULL CHECK (side IN ('rome','dacia')),
  certainty   TEXT NOT NULL CHECK (certainty IN ('attested','proposed')),
  start_year  INTEGER NOT NULL,
  end_year    INTEGER NOT NULL,
  note        TEXT NOT NULL,                 -- what is known and what is guessed
  source      TEXT NOT NULL,
  line_json   TEXT NOT NULL                  -- JSON array of [lon, lat], in the direction of march
);

-- Places hit by raids, shown from the raid year until `end_year`. No routes: sources rarely give them.
CREATE TABLE IF NOT EXISTS raids (
  year        INTEGER PRIMARY KEY,
  end_year    INTEGER NOT NULL,
  label       TEXT NOT NULL,
  note        TEXT NOT NULL,
  lon         REAL NOT NULL,
  lat         REAL NOT NULL
);

-- Battles and sieges, drawn with crossed swords from the year they were fought until `show_to`.
CREATE TABLE IF NOT EXISTS battles (
  name        TEXT PRIMARY KEY,
  year        INTEGER NOT NULL,
  show_to     INTEGER NOT NULL,
  date_label  TEXT NOT NULL,
  lon         REAL NOT NULL,
  lat         REAL NOT NULL,
  certainty   TEXT NOT NULL CHECK (certainty IN ('site','area','unknown')),  -- how well the spot is known
  note        TEXT NOT NULL,
  source      TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS events_year ON events(start_year, sort);
