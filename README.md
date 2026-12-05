# Romania, before Romania

An interactive history map of the lands of today's Romania and around them, from Europe's first modern humans (Peștera cu Oase, c. 38,000 BC) to the fall of the Danube frontier in AD 602: Cucuteni and the Stone Age, the Greek colonies, the Getae and Dacians, Burebista and Decebalus, Roman Dacia, the Goths, Huns and Avars. No modern borders are drawn: they did not exist then. Drag the time ruler, press Play, step event by event, or start the story.

**Open it: https://rsavutiu.github.io/romania-history/** (rebuilt and published from `main` by GitHub Actions on every push).

```
npm install
npm run build      # writes dist/index.html and its pictures, sounds and terrain in dist/files
npm run serve      # then open http://127.0.0.1:8767/
```

The page loads nothing from other sites. Pictures, sounds and terrain sit beside it in `dist/files` and are fetched only when shown, so phones start quickly; `npm run build -- --single` instead makes one self-contained file for offline use. The build also writes `dist/areas.geojson` (the shaded areas) and `dist/preview.jpg` (the link-preview picture); `homepage` in `package.json` is the published address, used by link previews.

Content lives in `data/history.db` (SQLite), with a text backup in `data/history.sql`. See `CLAUDE.md` for the data model and editing rules.

Sources and licences: see `LICENSE.md`. In short, the code is MIT, the text, drawings and pixel art made for the project are CC BY-SA 4.0, the shaded areas are ODbL, and pictures, sounds, fonts and map data keep their own licences, credited on the page. The ancient extents are approximate reconstructions.
