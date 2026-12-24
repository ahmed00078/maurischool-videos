// Times an episode of « Le journal de Mme Fatimetou » to its voice files:
//   node scripts/diary/lay-voice.mjs <video> <fr|ar>
//     src/videos/<video>/script.json + public/<video>/voice/<lang>/<scene>-<line>.wav
//     → src/videos/<video>/voice.<lang>.json
//
// Run it again whenever a file is replaced (a guide voice by a recording: a
// mono or stereo 16-bit WAV with the same name; silence around the words is
// ignored). Each line starts `at` its beat or `gap` beats after the one before
// it ends; a scene lasts, in whole beats, until `tail` after its last line.
// Every line gives the scene two marks: « id » and « id.end ».
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { readWav, speechIn } from './wav.mjs';

const [video, lang] = process.argv.slice(2);
if (!video || !['fr', 'ar'].includes(lang)) throw new Error('usage: node scripts/diary/lay-voice.mjs <video> <fr|ar>');
const BEAT = 0.5;
const r3 = (v) => Math.round(v * 1000) / 1000;
const script = JSON.parse(readFileSync(`src/videos/${video}/script.json`, 'utf8'));
const scenes = {};
let total = 0;
let spoken = 0;
let narrator = 0;
for (const s of script.scenes) {
  let end = 0;
  const marks = {};
  const lines = [];
  for (const l of s.lines) {
    const start = l.at ?? end + (l.gap ?? 1);
    let length = l.len;
    if (length === undefined) {
      const src = `${video}/voice/${lang}/${s.id}-${l.id}.wav`;
      if (!existsSync(`public/${src}`)) throw new Error(`Missing public/${src}`);
      const [a, z] = speechIn(readWav(`public/${src}`));
      length = (z - a) / BEAT;
      lines.push({ src, offsetSeconds: r3(start * BEAT - a), speech: [r3(start * BEAT), r3(start * BEAT + z - a)] });
      spoken += z - a;
      if (l.who === 'N') narrator += z - a;
    }
    end = start + length;
    marks[l.id] = r3(start);
    marks[`${l.id}.end`] = r3(end);
  }
  const beats = Math.ceil(Math.max(s.min, end + (s.tail ?? 0)) - 0.05);
  scenes[s.id] = { beats, marks, lines };
  console.log(`${String(total * BEAT).padStart(5)} s  ${s.id.padEnd(9)} ${String(beats).padStart(3)} beats  ${s.lines.map((l) => `${l.id} ${marks[l.id].toFixed(1)}–${marks[`${l.id}.end`].toFixed(1)}`).join('  ')}`);
  total += beats;
}
writeFileSync(`src/videos/${video}/voice.${lang}.json`, `${JSON.stringify({ comment: `Written by scripts/diary/lay-voice.mjs from script.json and public/${video}/voice/${lang}/. Do not edit.`, scenes }, null, 1)}\n`);
console.log(`${lang}: ${total * BEAT} s, spoken ${spoken.toFixed(1)} s (${Math.round((spoken / total / BEAT) * 100)} %), narrator ${narrator.toFixed(1)} s (${Math.round((narrator / total / BEAT) * 100)} %)`);
