# Romania, before Romania

An interactive history map of the lands of today's Romania and around them, from Europe's first modern humans (Peștera cu Oase, c. 38,000 BC) to the fall of the Danube frontier in AD 602: Cucuteni and the Stone Age, the Greek colonies, the Getae and Dacians, Burebista and Decebalus, Roman Dacia, the Goths, Huns and Avars. No modern borders are drawn: they did not exist then. Drag the time ruler, press Play, step event by event, or start the story.

**Open it: https://rsavutiu.github.io/romania-history/** (rebuilt and published from `main` by GitHub Actions on every push).

```
npm install
npm run build      # writes dist/index.html, open it in a browser
```

The page is one self-contained file that loads nothing from other sites. The build also writes `dist/areas.geojson` (the shaded areas) and `dist/preview.jpg` (the link-preview picture) beside it; set `homepage` in `package.json` to the published address so link previews get an absolute address.

Content lives in `data/history.db` (SQLite), with a text backup in `data/history.sql`. See `CLAUDE.md` for the data model and editing rules.

Sources and licences: see `LICENSE.md`. In short, the code is MIT, the text, drawings and pixel art made for the project are CC BY-SA 4.0, the shaded areas are ODbL, and pictures, sounds, fonts and map data keep their own licences, credited on the page. The ancient extents are approximate reconstructions.
