// Cuts a pixelart_workbench sheet of walking soldiers (rows of 8 frames on a flat dark background, a label bar on top;
// two rows per soldier, east then west) into data/march/<name>-east.png and -west.png: strips of 66 px square frames,
// the figure's feet on the bottom row. Run from the project folder:
//   node scripts/cut-march.mjs sheet.png name1 name2 ...
// The sheet is what `pixelart_workbench join character:<id>:east:<walk> character:<id>:west:<walk> ... --as rows` shows.
import { execFileSync } from "node:child_process";
const [sheet, ...names] = process.argv.slice(2);
const FRAMES = 8, OUT = 66;
const dim = f => execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", f]).toString().trim().split(",").map(Number);
const [W, H] = dim(sheet), CELL = W / FRAMES, rows = names.length * 2, top = H - rows * CELL;
if (CELL !== Math.round(CELL) || top < 0 || top > 24) throw new Error(`unexpected sheet ${W}x${H} for ${rows} rows`);
const b = execFileSync("ffmpeg", ["-v", "error", "-i", sheet, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: 1 << 26 });
const bg = [...b.subarray(top * W * 4, top * W * 4 + 3)];
const solid = (x, y) => { const i = (y * W + x) * 4; return !(b[i] === bg[0] && b[i + 1] === bg[1] && b[i + 2] === bg[2]); };
names.forEach((name, n) => {
  /* One window for the eight frames of each direction, so the figure does not jump: feet on the bottom row, centred on
     the figure (the two directions can come on canvases of different sizes). */
  const notes = [];
  ["east", "west"].forEach((side, r) => {
    const row = top + (n * 2 + r) * CELL;
    let y0 = 1e9, y1 = -1, x0 = 1e9, x1 = -1;
    for (let f = 0; f < FRAMES; f++) for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++)
      if (solid(f * CELL + x, row + y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    const oy = y1 + 1 - OUT, ox = Math.max(0, Math.min(CELL - OUT, Math.round((x0 + x1 + 1 - OUT) / 2)));
    const clipped = [y0 < oy && "top " + (oy - y0), x0 < ox && "left " + (ox - x0), x1 >= ox + OUT && "right " + (x1 - ox - OUT + 1)].filter(Boolean);
    notes.push(`${side} ${y1 - y0 + 1}x${x1 - x0 + 1}` + (clipped.length ? " CLIPPED " + clipped.join(",") : ""));
    const out = Buffer.alloc(OUT * FRAMES * OUT * 4);
    for (let f = 0; f < FRAMES; f++) for (let y = 0; y < OUT; y++) for (let x = 0; x < OUT; x++) {
      if (oy + y < 0) continue;
      const sx = f * CELL + ox + x, sy = row + oy + y;
      if (!solid(sx, sy)) continue;
      b.copy(out, (y * OUT * FRAMES + f * OUT + x) * 4, (sy * W + sx) * 4, (sy * W + sx) * 4 + 4);
    }
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${OUT * FRAMES}x${OUT}`, "-i", "-", "-frames:v", "1", `data/march/${name}-${side}.png`], { input: out });
  });
  console.log(name.padEnd(18), notes.join("; "));
});
