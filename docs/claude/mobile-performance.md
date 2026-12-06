# Mobile performance notes (user reports phones still slow; user checks on their own phone, don't open a browser)

Already done (see git log): JSON data block, `later()` idle building of lists, `#walkmap` second layer, 125 ms beat,
`liveView` CSS-transform drags, `drawAhead` for flights, `.calm` class on `(pointer: coarse)`.

Done in commit 4ec92c0 (touch only): `.strip` pixel-art animations off, region/label transitions + pop-in off,
`AHEAD` 1.5 / `AHEAD_PX` 5e6 (desktop 2.2 / 16e6).

Remaining suspects, unmeasured, in rough order:
1. Relief `<image>` under `clip-path="url(#landclip)"` with the 143 KB land path: expensive to re-raster.
2. Device pixel ratio 3: raster cost ~ pixels; idea = size the svg smaller and scale up (touches `liveView`/`drawAhead` maths).
3. `--k` change restyles thousands of `calc()` stroke widths; `fitMap` already throttles it during flights.
4. 174 per-region `clipPath` + wide `.edge` strokes; `#limes` mask; `.surf` stroke over whole land.
5. Startup: building the whole scene with one big `svg.innerHTML` (~1.7 s DOMContentLoaded at 4x CPU slowdown).
6. Idle loops: `stride`, `ride`, `migrate`, `flowStep`, `sail`, `row` all rAF-driven.

Measuring: Chrome DevTools mobile emulation + CPU 4x throttle + Performance panel; only when the user wants measured proof.
