// Synthesizes diary-04's music (« Le journal de Mme Fatimetou », ép. 4 « La fenêtre »): node scripts/diary-04/make-music.mjs
//   → public/diary-04/music-fr.wav, music-ar.wav
//
// The instruments are the chevre series' (scripts/chevre/music-kit.mjs), the
// tune the diary's own (TIDY, see scripts/diary-01/make-music.mjs), on each
// language's timing (voice.<lang>.json: run this again after lay-voice). The
// quiet one of the season: the tune cannot get to its last note while the
// window has not been explained, and most of the episode is left to the voice.
//   hook      a low string under the wind, and the tune, stopped on « pourquoi »
//   rule      the comic bass; the tune starts three times, and sticks each time; one bump a director
//   visitor   the bass, stopped by the knock; then a few low notes on the harp
//   past      the harp, thirty years ago; nothing from the moment his hand stops
//   today     two notes
//   turn      a small bass for the director; when the shutters close, nothing until he speaks
//   answer    the tune, on the harp, whole, for the first time
//   diary     harp, no comic note; the last bar walks up into the first beat, so the music loops
import { readFileSync } from 'node:fs';
import { score } from '../chevre/music-kit.mjs';

const G = 43;
const TIDY = [[0, 67], [0.5, 71], [1, 74], [1.5, 71], [2, 72], [2.5, 69], [3, 67]];

for (const lang of ['fr', 'ar']) {
  const { scenes } = JSON.parse(readFileSync(`src/videos/diary-04/voice.${lang}.json`, 'utf8'));
  const m = score({ bpm: 120, scenes: Object.entries(scenes).map(([id, { beats }]) => ({ id, beats })) });
  const { at, pluck, marimba, kick, bell, pizz, drone, loopBack } = m;
  const scene = (id) => {
    const s = at[id];
    return { s, end: s + scenes[id].beats, on: (line) => s + scenes[id].marks[line], off: (line) => s + scenes[id].marks[`${line}.end`] };
  };
  const tidy = (start, up = 0, { gain = 0.2, step = 1, play = marimba, notes = TIDY } = {}) =>
    notes.forEach(([o, n]) => (play === pluck ? pluck(start + o * step, n + up, gain, 0.6 * step, 0.2) : play(start + o * step, n + up, gain)));
  const chord = (beat, notes, gain = 0.3, spread = 0.02) => notes.forEach((n, k) => pluck(beat + k * spread, n, gain, 2.4, (k - (notes.length - 1) / 2) * 0.12));
  /** The harp's left hand: a low note, then two above it, slowly. */
  const harp = (from, to, bars, { gain = 0.42, bar = 4 } = {}) => {
    for (let b = from, k = 0; b < to - 0.2; b += bar, k++) {
      const [low, ...up] = bars[k % bars.length];
      pluck(b, low, gain * 1.5, 2.6, -0.1);
      up.forEach((n, j) => { const x = b + ((j + 1) * bar) / (up.length + 1); if (x < to) pluck(x, n, gain * 0.62, 1.8, 0.15); });
    }
  };

  {
    const { s, end, on, off } = scene('hook');
    // The first sound is a note, not a rest: the video opens in the middle of the storm.
    pluck(s, G, 0.95, 1.6, -0.1);
    drone(s, off('why') + 0.4, G, 0.045);
    drone(s + 0.5, off('why') + 0.4, G + 7, 0.022);
    for (let b = s + 1, k = 0; b < on('why') - 0.5; b += 1, k++) pluck(b, G + [0, 7, 5, 7][(k + 1) % 4], 0.55, 0.4, -0.1);
    tidy(s + 0.5, -12, { gain: 0.24, notes: TIDY.slice(0, 6) });
    kick(on('since') + 0.1, 0.3);
    pluck(on('since') + 0.1, G - 5, 0.75, 1.6, -0.1);
    // Why? A question, left up there.
    [62, 66, 69].forEach((n, k) => pluck(off('why') + 0.35 + k * 0.4, n, 0.3, 1.6, 0.1));
    void end;
  }
  {
    const { s, end, on, off } = scene('rule');
    pizz(s, Math.floor(on('window') + 0.5), 0.78);
    // Asked, and stuck.
    pluck(off('itis') + 0.15, G, 0.75, 1, -0.1);
    // Heat, sand, rain: the same start each time, a step higher, and it sticks on the same note.
    ['heat', 'sand', 'rain'].forEach((l, k) => {
      const t = on(l) - 0.4;
      [[0, 67], [0.5, 71], [1, 74], [1.5, 73], [1.75, 73], [2, 73]].forEach(([o, n], j) => marimba(t + o, n + k * 2, j > 2 ? 0.1 : 0.17));
      pluck(t, G + k * 2, 0.62, 0.5, -0.1);
      pluck(t + 1, G + 7 + k * 2, 0.5, 0.5, -0.1);
    });
    pluck(off('again') + 0.15, G, 0.8, 1, -0.1);
    // Three directors: one shove each, and nothing moves.
    [0, 1, 2].forEach((k) => {
      const t = on('three') + (k * (off('three') + 1.4 - on('three'))) / 3;
      kick(t + 0.1, 0.42);
      pluck(t + 0.1, G + k, 0.8, 0.5, -0.1);
      pluck(t + 0.6, G + 6 + k, 0.45, 0.4, 0.15);
    });
    void end;
  }
  {
    const { s, end, on, off } = scene('visitor');
    pluck(s, G, 0.7, 0.4, -0.1);
    // Knock. The bass does not come back.
    pluck(off('sir') + 0.3, 62, 0.26, 2, 0.1);
    pluck(off('forgot') + 0.4, 55, 0.4, 2, -0.1);
    pluck(off('forgot') + 1.4, 62, 0.26, 2, 0.1);
    chord(off('third') + 0.1, [48, 55, 64, 67], 0.3, 0.06);
    harp(on('names'), end + 0.1, [[43, 59, 62], [48, 60, 64]], { gain: 0.32 });
  }
  {
    const { s, on, off } = scene('past');
    const stop = on('rose') + (off('rose') - on('rose')) * 0.62;
    harp(s, on('sky') - 0.6, [[43, 59, 62, 67], [48, 60, 64, 67], [43, 59, 62, 67], [50, 57, 62, 66]], { gain: 0.36 });
    // The boy's own: the tune an octave up, a toy piano, unfinished.
    tidy(s + 0.6, 12, { gain: 0.05, step: 1.2, notes: TIDY.slice(0, 5) });
    tidy(on('board2') - 2.9, 12, { gain: 0.045, step: 1, notes: TIDY.slice(0, 3) });
    pluck(on('sky') - 0.2, 43, 0.5, 2, -0.1);
    // He goes to the window: three low steps, and he stops, and so does the music.
    const from = off('sky') + 1.2;
    [0, 1, 2, 3].forEach((k) => { const b = from + (k * (stop - from)) / 4; pluck(b, [43, 45, 47, 48][k], 0.5, 1.2, -0.1); });
  }
  {
    const { off } = scene('today');
    pluck(off('mind') + 0.2, 62, 0.3, 2.4, 0.1);
    pluck(off('sir') + 0.15, 59, 0.3, 2.4, 0);
    pluck(off('was') + 1, 55, 0.42, 3, -0.1);
  }
  {
    const { s, end, on, off } = scene('turn');
    const goes = on('poor') + (off('poor') - on('poor')) * 0.8;
    // Too big for the bench: the bass may smile again.
    pizz(s + 0.02, Math.floor(on('poor') - 1), 0.5);
    [0, 1.5, 3].forEach((o, k) => { if (on('poor') + o < goes - 0.4) pluck(on('poor') + o, G + [0, 5, 7][k], 0.42, 0.4, -0.1); });
    // One finger. From here, nothing: not a note until she has said it, and none after.
    void end;
  }
  {
    const { s, end, on, off } = scene('answer');
    // The light comes back, and with it the first low note.
    chord(s + 2.6, [43, 55, 62], 0.34, 0.3);
    chord(off('leave') + 0.3, [48, 55, 64, 67], 0.3, 0.08);
    const cut = off('leave') + 16 / 15;
    harp(cut + 0.6, on('others') - 0.4, [[43, 59, 62], [50, 57, 62]], { gain: 0.3, bar: 3 });
    // The whole tune, to its last note.
    const t = off('others') + 0.3;
    const step = Math.min(1.7, (end - t - 1.4) / 3);
    tidy(t, 0, { gain: 0.46, step, play: pluck });
    pluck(t, 43, 0.85, 2.4, -0.1);
    pluck(t + step, 50, 0.6, 2, -0.1);
    pluck(t + 2 * step, 48, 0.65, 2, -0.1);
    chord(t + 3 * step, [43, 55, 59, 62], 0.42, 0.05);
    bell(t + 3 * step, 79, 0.035);
  }
  {
    const { s, on, off } = scene('diary');
    harp(s + 0.6, off('pilot'), [[43, 62, 67], [48, 64, 67]], { gain: 0.32, bar: 3 });
    // The red pen, as every time. Then it waits.
    pluck(on('verdict'), 43, 0.85, 2, -0.1);
    pluck(off('verdict') + 0.3, 62, 0.24, 1.6, 0.1);
    pluck(off('verdict') + 1.3, 64, 0.24, 1.6, 0.1);
    chord(off('changed') + 0.1, [48, 55, 64, 67, 71], 0.34, 0.06);
    bell(off('changed') + 0.1, 83, 0.035);
    tidy(off('changed') + 0.9, 0, { gain: 0.28, step: 0.8, play: pluck, notes: TIDY.slice(0, 4) });
    harp(on('ps'), off('ps') - 0.8, [[48, 60, 64], [50, 57, 62]], { gain: 0.3, bar: 3 });
    loopBack();
  }
  // Few loud notes here: at the usual peak the rest would crowd the voice.
  m.write('diary-04', `music-${lang}.wav`, true, -5.5);
}
