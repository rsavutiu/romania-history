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

Then:
- `settle` waits until no finger is on the map (`ptrs`), 3 s cap.
- `.calm :is(.reg,.edge,.rlab):not(.on){display:none}`: off-era outlines/bands/names left the render tree only by
  visibility/opacity, so every --k change restyled ~520 of them and every redraw laid them out. (`.pl` was already display:none.)
- Overscan margin has its own budget `MARGIN_PX` (8e6 touch): under AHEAD_PX a moto g54 (865x605 box, dpr 2.5) got a
  12% margin, so drags re-drew the whole map every ~100 px.
- Test phone: moto g54 5G, Chrome 158, adb works (`adb forward tcp:9222 localabstract:chrome_devtools_remote`).
  A CDP trace script stalled (touch events waited on the page); user asked to stop phone tracing for now.

Then (Dec 2026, after the grand-strategy skin made it slow again):
- Skin made cheap: no `background-attachment:fixed` (repainted the page on every scroll), no feTurbulence grain over
  the map, no blurred inset shadows on panels; the map's vignette is one gradient on its own layer.
- `:is(.reg,.edge,.rlab):not(.on):not(.gone){display:none}` on every screen, not only touch: the curved realm names
  (`textPath`) made each zoom lay out hundreds of hidden ones.
- Camera (user: nausea): rho 1 instead of sqrt 2, sine ease, 0.7-2 s flights, no flight when the target is already
  in sight at nearly the same zoom, a fade (`fadeTo`) instead of a flight when the trip is long (S > 3), `POINT_W` 560,
  gentler wheel (.0016) and glide (140 ms), shorter coast (200 ms).

Then (21 Dec 2026, user: border animation drawn twice, performance low):
- The Roman march drew its line in `#map`, so each of its 22 steps repainted the whole map (~255 ms of graphics chip on the
  moto g54). Now on `#marchmap`; `marchingNow` replaces the `advancing` class on touch; the march runs by the clock.
- Marches that moved nothing (provinces divided) and marches to extents only passed on the way are gone.
- `goTo` on touch: the handle and year slide (450 ms), the map is drawn once on arrival, names in the same drawing.
- The resting frontier's canvas is reused while view and provinces are the same (`frontKey`).
- Measured in headless Chrome (CPU 4x, software painting): painting for the step to AD 86 went from 2.4 s to 0.2 s, for a plain
  step from 1.5 s to 0.5 s. Not measured on the phone.

Then (22 Dec 2026):
- Moving figures left the SVG layers on touch: painted by a worker on two OffscreenCanvases. Each of their 16 steps a second had
  cost style, paint, layerize and commit for the whole page. Painting the canvas on the main thread did NOT help (the cost
  moved into the commit); only the worker without `requestAnimationFrame` did. Headless Chrome, CPU 4x, main thread busy:
  at rest 1870 -> 290 ms per 4 s, zoomed in 1620 -> 200, a plain step about 2000 -> 1250 per 3 s, a pinch 4000 -> 3270 per 2.5 s.
- `flowStep` ends once the areas lie still; `placeLabels` reads before it writes; the areas' canvas is at most 1.5 px per CSS px.
- Still heavy: loading (one task of about 2.2 s at 4x), the redraw after a pinch (300-500 ms at 4x: style, layout, canvas).
- Not measured on a real phone.

Remaining suspects, unmeasured, in rough order:
1. Relief `<image>` under `clip-path="url(#landclip)"` with the 143 KB land path: expensive to re-raster.
2. Device pixel ratio 3: raster cost ~ pixels; idea = size the svg smaller and scale up (touches `liveView`/`drawAhead` maths).
3. `--k` change restyles thousands of `calc()` stroke widths; `fitMap` already throttles it during flights.
4. 174 per-region `clipPath` + wide `.edge` strokes; `#limes` mask; `.surf` stroke over whole land.
5. Startup: building the whole scene with one big `svg.innerHTML` (~1.7 s DOMContentLoaded at 4x CPU slowdown).
6. Idle loops: `stride`, `ride`, `migrate`, `flowStep`, `sail`, `row` all rAF-driven.

Measuring: Chrome DevTools mobile emulation + CPU 4x throttle + Performance panel; only when the user wants measured proof.
