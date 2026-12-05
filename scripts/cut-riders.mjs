// Cuts a pixelart_workbench sheet of one riding animation (`join job:<animation job> --as sheet --columns 3`: nine
// 128 x 96 frames, the still first, on a flat dark background under a label bar) into data/march/<name>-east.png and
// -west.png: the eight walking frames in a row, and the same frames mirrored for riding west, as the older riders are.
// Run from the project folder:  node scripts/cut-riders.mjs sheet.png name
import { execFileSync } from "node:child_process";
const [sheet, name] = process.argv.slice(2);
const FW = 128, FH = 96, COLS = 3, TAKE = [1, 2, 3, 4, 5, 6, 7, 8];
const [W, H] = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", sheet]).toString().trim().split(",").map(Number);
const top = H - 3 * FH;
if (W !== COLS * FW || top < 0 || top > 24) throw new Error(`unexpected sheet ${W}x${H}`);
const b = execFileSync("ffmpeg", ["-v", "error", "-i", sheet, "-f", "rawvideo", "-pix_fmt", "rgba", "-"], { maxBuffer: 1 << 26 });
const bg = [...b.subarray(top * W * 4, top * W * 4 + 3)];
const solid = i => !(b[i] === bg[0] && b[i + 1] === bg[1] && b[i + 2] === bg[2]);
const east = Buffer.alloc(FW * TAKE.length * FH * 4), west = Buffer.alloc(east.length);
TAKE.forEach((src, n) => {
  const cx = (src % COLS) * FW, cy = top + Math.floor(src / COLS) * FH;
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
    const s = ((cy + y) * W + cx + x) * 4;
    if (!solid(s)) continue;
    b.copy(east, (y * FW * TAKE.length + n * FW + x) * 4, s, s + 4);
    b.copy(west, (y * FW * TAKE.length + n * FW + (FW - 1 - x)) * 4, s, s + 4);
  }
});
for (const [side, buf] of [["east", east], ["west", west]])
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${FW * TAKE.length}x${FH}`, "-i", "-", "-frames:v", "1", `data/march/${name}-${side}.png`], { input: buf });
let rows = [1e9, -1]; for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (east[(y * FW * TAKE.length + x) * 4 + 3]) rows = [Math.min(rows[0], y), Math.max(rows[1], y)];
console.log(name.padEnd(20), `rider and horse ${rows[1] - rows[0] + 1}px tall, rows ${rows[0]}-${rows[1]}`);
