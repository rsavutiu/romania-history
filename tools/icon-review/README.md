# Icon review

A page for looking through every picture on the map on a phone and marking the ones to redraw, with a reason and a note.

- The page in use: https://claude.ai/artifact/HguP62gr42AgcyyN3UQZFV (private to the owner; artifact slug `872481a3-f555-49d7-a16b-071859963690`). Do not delete it: it holds the marks.
- `tools/icon-review/index.html` is the page; `npm run icon-review` (`scripts/icon-review.mjs`) builds it with the current pictures into `build/icon-review/` (not committed).

## A round of review

1. `npm run icon-review`, then publish all files of `build/icon-review/` to the same artifact (Claude: `publish_files` with the slug above and its current `base_version`). A new artifact must declare the `db` capability. Marks already made are kept.
2. The owner marks pictures: a tap marks, the magnifier opens the picture large, with its animation, at phone map size, and with reasons and a note.
3. Claude reads the marks: `db_list`, collection `marks`. Each document's id is `<folder>--<file name>` (`icons--thinker` is `data/icons/thinker.png`; `march--celt` is both `celt-east.png` and `celt-west.png`) and holds `title`, `group`, `why` (list) and `note`.
4. Redraw them by the rules in `CLAUDE.md`, build, publish the page again and delete the marks that are done (`db_write`), so that the next round shows only what is open.

Opened outside claude.ai (any web server on `build/icon-review/`), the page keeps marks in that browser only; "Copy list" under "Marked" gives them as text.
The groups named in `GROUPS` in the page must match the eras' ids and the groups the script writes.
