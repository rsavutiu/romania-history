# Code map (for Claude: read this instead of scanning the big files)

Line numbers drift; grep the function name. `src/template.html` is ~2150 lines (CSS ~15-560, HTML ~560-710,
JS ~710-end, one inline script). `src/show.js` (~620 lines) and `src/sound.js` are spliced in by the build.
Do NOT read these files whole; grep `^function name` / the `/* comment */` above it and read ~40 lines.

## template.html, JS in order
- Data: `DATA` = JSON.parse of the `/*DATAJSON*/` block. Biggest parts: roads 490 KB, events 490 KB, regions 430 KB,
  peoples 235 KB, places 176 KB, land 143 KB.
- ~704-730 `later()` (idle work), second map `#walkmap` (`maps` array, `walkSvg`), `STOPS` time scale.
- ~728-800 `ICONS`/`SITE` symbols, `figure`, `portrait`, `sprite64Raid`.
- ~804 `svg.innerHTML = ...` builds every static map layer once: sea, seabed, surf, land (`.nbr`/`.ro`), relief
  (clip-path `#landclip`), rivers, one `clipPath`+`.edge`+`.reg` per region, roads (display:none unless shown),
  works, routes, geo names, towns, places (`.pl`), raids, rlabs, standards, battles, figures, `#mk`.
- ~834-1050 camera: `fitMap` (writes --k/--z), `sharpRelief`, `applyView`, `liveView` (CSS-transform drags),
  `drawAhead` (flights; `AHEAD`, `AHEAD_PX`), `viewFor`, `zoomPath`, `zoomTo`, `takeOver`, `zoomBy`, `coast`, drag/pinch.
- ~1115-1270 `placeLabels` (name placement), `mapUnits`, `textWidth`; 1270 `nameAt`/`showTip`.
- ~1313-1360 chronicle, `drawRuler`; 1365-1400 `showBorders`/`toChange`.
- ~1400-1545 Roman frontier line (`#limes`, mask, worker distance fields, `contour`, `frontier`, `showFrontier`).
- ~1546-1740 `sprite64`, `showDeeds`, reader (`openReader`), `showCaption`, `placeNames`, rulers.
- ~1752 `render()` — the one big per-year/per-event update (toggles `.on` on regions/places/etc via `timed(...)`).
- ~1841-1990 panels: `openPanel`, `openSite`, `openLine`, `openMove`, site lists.
- Panels/lists: `goSite(i)` (fly to a place, open it, undo hiding filters), `goPeople(id)`; search `fold`/`index`/`search`/`showHits`/`pickHit` after the gallery handler.
- ~2040-2150 `goTo`, `snap`, `play`, ruler drag, `fitCard`.

## show.js
`touchScreen`, `STEP_MS`, `FLOW_MS`, `alignBeat` (125 ms beat) | walkers: `walker`, `stride` | peoples on move:
`mover`, `migrate`, `movesCheck` | riders: `ridersCheck`, `ride` | flowing areas: `softRing`, `shapeAt`, `flowStep` |
`watchMap`, `burst` (effects) | ships: `sail`, `voyage`, `row` | era cards, `arrive` | story mode, quiz.

## Build / data scripts
`scripts/build.mjs` (db -> dist), `territories.mjs` (outlines), plus per-topic scripts listed in CLAUDE.md.
Typical content loop: edit script -> run it -> `npm run build` -> commit `data/history.db` + `data/history.sql` -> push.
