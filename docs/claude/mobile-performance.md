# Mobile performance notes (user reports phones still slow; user checks on their own phone, don't open a browser)

Already done (see git log): JSON data block, `later()` idle building of lists, `#walkmap` second layer, 125 ms beat,
`liveView` CSS-transform drags, `drawAhead` for flights, `.calm` class on `(pointer: coarse)`.

Done in commit 4ec92c0 (touch only): `.strip` pixel-art animations off (later restored except raid fires: frozen frames looked like hanging), region/label transitions + pop-in off,
`AHEAD` 1.5 / `AHEAD_PX` 5e6 (desktop 2.2 / 16e6).

Main-thread review (Dec 2026), fixed:
- `alignBeat` ran `getAnimations({subtree:true})` on both whole maps every second (full style flush -> 1 s hitch).
  Now `alignSoon()` after `watchMap`, scanning only walkG, #deeds, #mk, #voyages.
- `render()` ran on every frame of `goTo`'s 650 ms ruler slide and on every ruler pointermove. Now `renderSome()`:
  handle + year every frame, full render only when year/event changes and at most every `RENDER_MS` (180 touch / 70).
- Roman frontier march traced `contour()` of a 521x361 field on the main thread every frame for 2.8 s. Now the worker
  (`marchWork`) computes fields + `MARCH_FRAMES` (22 touch / 56) contour strings; `playMarch` only swaps `d`.
  One march in flight, newest request waits (`sendMarch`); worker error falls back to `restFrontier`.
  Main-thread fallback kept for browsers without OffscreenCanvas.
- Flowing people areas (`flowStep`) rewrote 3 big paths in the main map 4x/s forever (waves). On touch they now only
  ease to their shape and stop; `shapeAt` memoised per year; `roomOf` cached; `.reg.on` read from a cached element.
- `migrate` re-queried `.flow`/`.ahead` every tick; head now snaps to target so trail `d` stops changing.
- Layout thrash: `flare` (getBoundingClientRect per region), `toChange`, and `placeLabels` wall/route names
  (getComputedTextLength/getPointAtLength between writes). Now batched / canvas `textWidth` + `track()` tables.
- Burst sparks moved to `#walkmap` (fxG), fewer on touch. Touch `STEP_MS` 125 -> 62.5 (smoother walkers on the light layer).

Then (user: flights lag, drags show blank edges):
- `applyView` overscans by `MARGIN` (.3 touch / .25) of the box per side, capped by `AHEAD_PX`; `liveView` gap .02.
- `render()` split: `renderMap()` skipped while `flying` (sets `mapLate`), run at landing in `zoomTo`; the ruler,
  card, borders text and emperors still update at once. `arrive`'s marker drop waits for `!flying`.

Remaining suspects, unmeasured, in rough order:
1. Relief `<image>` under `clip-path="url(#landclip)"` with the 143 KB land path: expensive to re-raster.
2. Device pixel ratio 3: raster cost ~ pixels; idea = size the svg smaller and scale up (touches `liveView`/`drawAhead` maths).
3. `--k` change restyles thousands of `calc()` stroke widths; `fitMap` already throttles it during flights.
4. 174 per-region `clipPath` + wide `.edge` strokes; `#limes` mask; `.surf` stroke over whole land.
5. Startup: building the whole scene with one big `svg.innerHTML` (~1.7 s DOMContentLoaded at 4x CPU slowdown).
6. Idle loops: `stride`, `ride`, `migrate`, `flowStep`, `sail`, `row` all rAF-driven.

Measuring: Chrome DevTools mobile emulation + CPU 4x throttle + Performance panel; only when the user wants measured proof.
