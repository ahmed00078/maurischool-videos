// A guide voice for an episode of « Le journal de Mme Fatimetou »: every line
// of its script.json spoken by this computer's own voices (Windows, offline).
//   node scripts/diary/guide-voice.mjs <video> <fr|ar> [lineId …]
//     → public/<video>/voice/<lang>/<scene>-<line>.wav, then lay-voice.mjs
//
// It is there to time and judge the film before anyone is recorded, NOT to be
// published: a real recording of a line replaces its file, and lay-voice.mjs
// times the film again. Each part is a stock voice moved to another size of
// head: `size` shifts the whole voice up (a smaller head), `pitch` only its
// note, `rate` its speed. Windows has no woman's voice in Arabic: her lines
// there are a man's voice, moved.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { readWav, speechIn, writeWav } from './wav.mjs';

const [video, lang, ...only] = process.argv.slice(2);
if (!video || !['fr', 'ar'].includes(lang)) throw new Error('usage: node scripts/diary/guide-voice.mjs <video> <fr|ar> [lineId …]');

const VOICES = {
  fr: {
    N: { voice: 'Microsoft Julie', size: 1, pitch: -4, rate: 0.9 },
    fatimetou: { voice: 'Microsoft Julie', size: 1, pitch: 2, rate: 0.97 },
    sidi: { voice: 'Microsoft Paul', size: 1.3, pitch: 34, rate: 1.05 },
    coumba: { voice: 'Microsoft Hortense', size: 1.24, pitch: 22, rate: 1.05 },
    amadou: { voice: 'Microsoft Paul', size: 1.24, pitch: 22, rate: 0.95 },
    mariem: { voice: 'Microsoft Julie', size: 1.2, pitch: 20, rate: 1 },
    yahya: { voice: 'Microsoft Paul', size: 1.18, pitch: 14, rate: 1.05 },
  },
  ar: {
    N: { voice: 'Microsoft Naayf', size: 1.17, pitch: 34, rate: 1.16 },
    fatimetou: { voice: 'Microsoft Naayf', size: 1.17, pitch: 40, rate: 1.22 },
    sidi: { voice: 'Microsoft Naayf', size: 1.34, pitch: 44, rate: 1.3 },
    coumba: { voice: 'Microsoft Naayf', size: 1.36, pitch: 62, rate: 1.3 },
    amadou: { voice: 'Microsoft Naayf', size: 1.28, pitch: 30, rate: 1.2 },
    mariem: { voice: 'Microsoft Naayf', size: 1.36, pitch: 56, rate: 1.25 },
    yahya: { voice: 'Microsoft Naayf', size: 1.22, pitch: 24, rate: 1.3 },
  },
}[lang];
const SR = 44100;
/** Every line at the same loudness (the narrator a little nearer), in dBFS while speaking. */
const LEVEL = { N: -19, other: -20.5 };

const script = JSON.parse(readFileSync(`src/videos/${video}/script.json`, 'utf8'));
const dir = resolve(`public/${video}/voice/${lang}`);
mkdirSync(dir, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'guide-'));
const lines = script.scenes.flatMap((s) => s.lines.map((l) => ({ ...l, file: `${s.id}-${l.id}.wav` }))).filter((l) => l.len === undefined && (!only.length || only.includes(l.id)));
const pct = (v) => `${v >= 0 ? '+' : ''}${Math.round(v)}%`;
const jobs = lines.map((l, i) => {
  const v = VOICES[l.who];
  if (!v) throw new Error(`No guide voice for ${l.who}`);
  return { voice: v.voice, lang: lang === 'ar' ? 'ar-SA' : 'fr-FR', pitch: pct(v.pitch), rate: pct((v.rate / v.size - 1) * 100), text: l.say?.[lang] ?? l[lang], out: join(tmp, `${i}.wav`) };
});
writeFileSync(join(tmp, 'jobs.json'), JSON.stringify(jobs));
execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', resolve('scripts/diary/windows-voices.ps1'), join(tmp, 'jobs.json')], { stdio: 'inherit' });

lines.forEach((l, i) => {
  const { x, sr } = readWav(jobs[i].out);
  // Played faster by `size`, the slowed-down line is back at its own speed with everything in it higher.
  const step = (sr * VOICES[l.who].size) / SR;
  const y = new Float32Array(Math.floor((x.length - 3) / step));
  for (let k = 0; k < y.length; k++) {
    const p = k * step + 1;
    const n = Math.floor(p);
    const t = p - n;
    const [a, b, c, d] = [x[n - 1] ?? 0, x[n] ?? 0, x[n + 1] ?? 0, x[n + 2] ?? 0];
    y[k] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  }
  const [from, to] = speechIn({ x: y, sr: SR });
  const cut = y.slice(Math.max(0, Math.round((from - 0.04) * SR)), Math.round((to + 0.12) * SR));
  const loud = [];
  for (let k = 0; k + 441 < cut.length; k += 441) {
    let s = 0;
    for (let q = k; q < k + 441; q++) s += cut[q] ** 2;
    loud.push(s / 441);
  }
  const top = loud.sort((p, q) => q - p).slice(0, Math.ceil(loud.length * 0.6));
  const rms = Math.sqrt(top.reduce((p, q) => p + q, 0) / top.length);
  const gain = 10 ** ((LEVEL[l.who] ?? LEVEL.other) / 20) / rms;
  for (let k = 0; k < cut.length; k++) {
    const edge = Math.min(1, k / 200, (cut.length - k) / 900);
    cut[k] = Math.tanh(cut[k] * gain * 1.05) * edge;
  }
  writeWav(join(dir, l.file), cut, SR);
});
if (existsSync(tmp)) rmSync(tmp, { recursive: true });
console.log(`${lines.length} lines → public/${video}/voice/${lang}/`);
execFileSync('node', ['scripts/diary/lay-voice.mjs', video, lang], { stdio: 'inherit' });
