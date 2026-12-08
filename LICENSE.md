# Licences

The project mixes its own work with material from others. Each part keeps the licence given here.

## Made for this project

- **Program code** (`scripts/`, and the HTML, CSS and JavaScript in `src/`): MIT licence, below.
- **Text and data written for the project** (`data/history.db`, `data/history.sql`), **the drawings** (`src/figures.mjs`, `data/figures/`) and **the pixel art generated for it with PixelLab** (`data/icons/`, `data/march/`, `data/dacians/`, `data/legions/`, `data/standard.png`): [Creative Commons Attribution-ShareAlike 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Credit “Romania, before Romania”. Many event texts are written from English Wikipedia articles, which are under the same licence. PixelLab's terms leave the ownership of generated images with the user and allow their use and distribution for any purpose.
- **The shaded areas** (the `regions` table, written by `scripts/territories.mjs`; `dist/areas.geojson` and the download link in the page): [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). They are partly derived from the Ancient World Mapping Center's border lines (ODbL), so they must stay open: the built page offers them as GeoJSON.
- **The preview picture** (`data/preview.jpg`): a screenshot of the page in AD 107, under CC BY-SA 4.0 like the page. It shows a photograph of the Arutela fort site by Leontin l ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Castrul_roman_Arutela_2021_02.jpg)), relief made from the Terrain Tiles open dataset, Natural Earth rivers, Itiner-e roads and the project's own pixel art.

## From others

- **Pictures** in `data/img/` and the coins: each under its own licence, with author and source recorded in the database (`images`, `place_images`, `rulers`) and listed under “Picture credits” on the page.
- **Sound** in `data/audio/`: changed copies of files from the game 0 A.D. by Wildfire Games, CC BY-SA 3.0; see `data/audio/LICENSE.txt`.
- **Fonts** in `data/fonts/`: Cinzel (The Cinzel Project Authors) and Source Sans 3 (Adobe), SIL Open Font License 1.1; see the `OFL-*.txt` files there.
- **Geodata** in `data/geo/`: Natural Earth (public domain); Roman roads from Itiner-e (de Soto et al. 2025, CC BY 4.0); province borders from the Ancient World Mapping Center (ODbL); relief and heights made from the Terrain Tiles open dataset (credits on the page); forts and sites from Wikidata (CC0); some excavated sites from the National Archaeological Repertory of Romania (data.gov.ro, 2013, OGL-ROU-1.0).

## MIT licence

Copyright (c) 2026 rsavutiu

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
