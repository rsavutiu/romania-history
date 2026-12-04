// Makes the page's recordings (data/audio/*.mp3) from files of the game 0 A.D. (Wildfire Games, CC BY-SA 3.0):
// the folder binaries/data/mods/public/audio of https://github.com/0ad/0ad. The raw .ogg files are not committed.
// Run: node scripts/prepare-audio.mjs <folder holding the raw files under their own names>   (needs ffmpeg)
// Changes made here are listed in data/audio/LICENSE.txt, which the licence asks for: keep the two in step.
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const raw = process.argv[2];
if (!raw) throw new Error("give the folder with the raw .ogg files");
const out = path.join("data", "audio");
fs.mkdirSync(out, { recursive: true });
const src = n => { const f = path.join(raw, n + ".ogg"); if (!fs.existsSync(f)) throw new Error("missing " + f); return f; };
const ff = args => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const mp3 = (name, rate, ch) => ["-map_metadata", "-1", "-ar", "44100", "-ac", String(ch), "-c:a", "libmp3lame", "-b:a", rate, path.join(out, name + ".mp3")];
/* Silence at the end of a file is cut: turned round, cut at the front, turned back. */
const tail = db => `areverse,silenceremove=start_periods=1:start_threshold=${db}dB,areverse`;
const TAIL = tail(-65);

/* Music, one track an era: all at the same loudness. */
const MUSIC = { prehistory: "Mountain_Idyll", greeks: "In_the_Shadow_of_Olympus", dacia: "Northern_Frontier", wars: "Calm_Before_the_Storm", roman: "Juno_Protect_You", late: "Dried_Tears" };
for (const [era, file] of Object.entries(MUSIC)) ff(["-i", src(file), "-af", `silenceremove=start_periods=1:start_threshold=-55dB,${tail(-50)},loudnorm=I=-18:TP=-2:LRA=11`, ...mp3("music-" + era, "80k", 2)]);

/* Background beds: 14 seconds of a recording, its first two seconds folded into its end so that it loops. */
const BEDS = { day: ["day_temperate_11", 2], wave: ["wave_21", 3], wind: ["wind_11", 0.2] };
for (const [name, [file, from]] of Object.entries(BEDS)) ff(["-i", src(file), "-filter_complex",
  `[0:a]aformat=channel_layouts=mono,asplit[a][b];[a]atrim=${from + 2}:${from + 12.5},asetpts=PTS-STARTPTS[body];[b]atrim=${from}:${from + 2},asetpts=PTS-STARTPTS[head];[body][head]acrossfade=d=2,loudnorm=I=-24:TP=-3`, ...mp3("bed-" + name, "64k", 1)]);

/* Effects: [name, file, filters before the level is set]. Each is brought to the same peak. */
const FX = [
  ["alarm-attack", "alarmattackplayer_1", TAIL], ["alarm-victory", "alarmvictory_1", TAIL], ["alarm-defeat", "alarmdefeat_1", TAIL],
  ["sword-1", "sword_attack_01", TAIL], ["sword-2", "sword_attack_02", TAIL], ["shield-1", "shield_metal_01", TAIL],
  ["fire", "c_11", "atrim=0:2.8,afade=t=out:st=2:d=0.8"],
  ["hoof-1", "mstep110", TAIL], ["hoof-2", "mstep111", TAIL], ["hoof-3", "mstep112", TAIL],
  ["step-1", "hstep_dirt_MN_11", TAIL], ["step-2", "hstep_dirt_MN_12", TAIL],
  ["wood", "con_wood_01", TAIL], ["stone", "con_stone_01", TAIL],
  ["splash", "wave_21", "atrim=5:8,asetpts=PTS-STARTPTS,afade=t=in:d=0.4,afade=t=out:st=2:d=1"],
];
for (const [name, file, filters] of FX) {
  const log = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", src(file), "-af", filters + ",aformat=channel_layouts=mono,volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const peak = +/max_volume: (-?[\d.]+) dB/.exec(log)[1];
  ff(["-i", src(file), "-af", `${filters},aformat=channel_layouts=mono,volume=${(-3 - peak).toFixed(1)}dB`, ...mp3(name, "64k", 1)]);
}
const files = fs.readdirSync(out).filter(f => f.endsWith(".mp3"));
console.log(files.length, "files,", (files.reduce((a, f) => a + fs.statSync(path.join(out, f)).size, 0) / 1048576).toFixed(1), "MB in", out);
