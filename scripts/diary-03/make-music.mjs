// Synthesizes diary-03's music (« Le journal de Mme Fatimetou », ép. 3 « L'excuse n° 17 »): node scripts/diary-03/make-music.mjs
//   → public/diary-03/music-fr.wav, music-ar.wav
//
// The instruments are the chevre series' (scripts/chevre/music-kit.mjs), the
// tune the diary's own (TIDY, see scripts/diary-01/make-music.mjs), on each
// language's timing (voice.<lang>.json: run this again after lay-voice). It is
// written to be spoken over, and it stops where the joke is:
//   hook      pizzicato and the tune; a note for every number she rings, up the scale
//   rule      the bass waits; the cap of the red pen is a drum; then the tune, neat
//   goat      a slow, stubborn bass, one step a chew
//   wind      a gust up the scale, and then nothing at all: one note when the feather lands
//   nap       a lullaby on the harp
//   runs      a tennis match: high for him, low for her, faster and faster
//   turn      one low note, then nothing; he says it to no music; one harp note when the pen writes
//   last      the tune at a run; it falls over « Déjà prise »; two low steps a chew; nothing for the stare
//   diary     harp and bells; the last bar walks up into the first beat, so the music loops
import { readFileSync } from 'node:fs';
import { score } from '../chevre/music-kit.mjs';

const G = 43;
const TIDY = [[0, 67], [0.5, 71], [1, 74], [1.5, 71], [2, 72], [2.5, 69], [3, 67]];
const SCALE = [67, 69, 71, 72, 74, 76, 78, 79, 81, 83];

for (const lang of ['fr', 'ar']) {
  const { scenes } = JSON.parse(readFileSync(`src/videos/diary-03/voice.${lang}.json`, 'utf8'));
  const m = score({ bpm: 120, scenes: Object.entries(scenes).map(([id, { beats }]) => ({ id, beats })) });
  const { at, pluck, marimba, kick, bell, pizz, loopBack } = m;
  const scene = (id) => {
    const s = at[id];
    return { s, end: s + scenes[id].beats, on: (line) => s + scenes[id].marks[line], off: (line) => s + scenes[id].marks[`${line}.end`] };
  };
  const tidy = (start, up = 0, { gain = 0.2, step = 1, play = marimba, notes = TIDY } = {}) =>
    notes.forEach(([o, n]) => (play === pluck ? pluck(start + o * step, n + up, gain, 0.5 * step, 0.2) : play(start + o * step, n + up, gain)));
  const run = (start, notes, step, gain, play = marimba) => notes.forEach((n, k) => play(start + k * step, n, gain, 0.15));
  const chord = (beat, notes, gain = 0.3) => notes.forEach((n, k) => pluck(beat + k * 0.02, n, gain, 1.5, (k - 1) * 0.15));

  {
    const { s, end, on, off } = scene('hook');
    pizz(s, Math.floor(off('count') - 0.8), 0.85);
    tidy(s + 0.02, 0, { gain: 0.16 });
    // She rings numbers 1 to 9, five frames apart from frame 62: scenes/Diary.tsx has the same sums.
    SCALE.slice(0, 9).forEach((n, k) => marimba(s + 62 / 15 + k / 3, n, 0.13, -0.3 + k * 0.06));
    // 17, and nothing after it.
    pluck(off('count') - 0.8, G - 5, 0.7, 1.4, -0.1);
    void end; void on;
  }
  {
    const { s, end, on, off } = scene('rule');
    pluck(s + 0.3, G, 0.6, 0.6, -0.1);
    pluck(off('ask') + 0.4, 62, 0.22, 0.6, -0.2);
    pluck(off('ask') + 0.8, 61, 0.22, 0.6, -0.2);
    // The cap.
    kick(on('go') - 0.6, 0.62);
    pizz(Math.ceil(on('go')), end, 0.72);
    tidy(Math.ceil(off('go')) - 0.5, 0, { gain: 0.13 });
  }
  {
    const { s, end, on, off } = scene('goat');
    run(s + 0.1, [72, 71, 69], 0.25, 0.13);
    const yard = off('ate') + 11 / 15;
    // One step a chew, and she never hurries.
    for (let b = yard + 0.4, k = 0; b < on('true') - 0.6; b += 1, k++) pluck(b, G + [0, 0, 7, 0, 5, 0, 7, 2][k % 8], 0.72, 0.4, -0.1);
    tidy(yard + 1.4, -12, { gain: 0.16, step: 1.3 });
    // It was true.
    run(off('true') + 0.15, [66, 67], 0.35, 0.18);
    pluck(off('true') + 0.5, G, 0.7, 1.4, -0.1);
    void end;
  }
  {
    const { s, on, off } = scene('wind');
    run(s + 0.1, [72, 71, 69], 0.25, 0.13);
    run(on('blew') - 0.4, [67, 69, 71, 72, 74, 76, 78, 79], 0.14, 0.1);
    // Nothing. A fly. Then the feather is down.
    pluck(on('calm') + 34 / 15, 79, 0.3, 1.6, 0.1);
    pluck(off('calm') + 0.4, G, 0.6, 1.6, -0.1);
  }
  {
    const { s, end, on, off } = scene('nap');
    run(s + 0.1, [72, 71, 69], 0.25, 0.13);
    const bed = off('lent') + 0.8;
    for (let b = bed, k = 0; b < end - 1.2; b += 1.5, k++) {
      pluck(b, [43, 48, 43, 50][k % 4], 0.62, 1.4, -0.1);
      [[62, 67], [64, 67], [62, 71], [66, 69]][k % 4].forEach((n, j) => pluck(b + 0.5 * (j + 1), n, 0.22, 0.9, 0.15));
    }
    [74, 71, 72, 69, 71, 67].forEach((n, k) => bell(bed + 1.5 * k + 0.02, n + 12, 0.02));
    void on;
  }
  {
    const { s, end, on, off } = scene('runs');
    // His side of the net, then hers.
    [['sister', 74], ['taxi', 76], ['camel', 79]].forEach(([l, n]) => run(on(l) - 0.25, [n, n + 2], 0.12, 0.17));
    ['four', 'eleven', 'six'].forEach((l, k) => { pluck(on(l) - 0.05, G + k * 2, 0.85, 0.4, -0.1); kick(on(l) - 0.05, 0.22); });
    for (let b = s, k = 0; b < off('six') - 0.3; b += b < on('taxi') ? 1 : 0.5, k++) pluck(b, G + 12 + (k % 2 ? 7 : 0), 0.34, 0.25, k % 2 ? 0.3 : -0.3);
    void end;
  }
  {
    const { s, end, on, off } = scene('turn');
    pluck(s + 0.2, 62, 0.2, 0.8, -0.2);
    pluck(s + 1.2, 61, 0.2, 0.8, -0.2);
    pluck(s + 4.2, G - 7, 0.5, 2, -0.1);
    // He says it to nothing. The pen comes down (scenes/Desk.tsx: page + 24 frames): one note.
    const writes = off('forgot') + (13 + 40 + 24) / 15;
    pluck(writes, 74, 0.42, 2, 0.1);
    chord(off('never') + 0.2, [48, 55, 64, 67, 72], 0.26);
    chord(on('ok') + 0.1, [43, 55, 62, 67, 71], 0.28);
    tidy(off('ok') - 1.2, 0, { gain: 0.3, step: 1.1, play: pluck });
    pluck(off('ok') + 0.4, 50, 0.6, 1.4, -0.1);
    void end;
  }
  {
    const { s, end, on, off } = scene('last');
    pizz(s, Math.floor(on('believe')), 0.8);
    tidy(s + 0.5, 5, { gain: 0.13, step: 0.8 });
    // The air goes out of it.
    run(on('taken') - 0.5, [74, 72, 69, 67], 0.16, 0.13);
    const rise = off('taken') + 4 / 15;
    [14, 29, 50, 65].forEach((fr, k) => pluck(rise + fr / 15, G - 5 + k * 1, 0.6, 0.5, -0.1));
    // They look at each other: nothing. Then it is written down.
    run(on('bis') - 0.7, [62, 62], 0.35, 0.14);
    tidy(off('bis') - 0.4, 0, { gain: 0.16, step: 0.7, notes: TIDY.slice(0, 5) });
    void end;
  }
  {
    const { s, on, off } = scene('diary');
    tidy(s + 0.4, 0, { gain: 0.42, step: 1.3, play: pluck });
    tidy(s + 5.8, 0, { gain: 0.3, step: 1.2, play: pluck, notes: TIDY.slice(0, 4) });
    for (const [o, n] of [[0.4, 43], [3, 48], [5.8, 50], [8.4, 45]]) pluck(s + o, n, 0.9, 1.6, -0.1);
    const v = on('verdict');
    pluck(v, 43, 0.95, 1.6, -0.1);
    bell(v, 79, 0.08);
    bell(off('verdict') + 0.2, 86, 0.06);
    [71, 74, 71, 72, 69].forEach((n, k) => pluck(off('verdict') + 0.7 + k * 0.32, n, 0.36, 0.4, 0.2));
    pluck(on('ps'), 48, 0.8, 1.6, -0.1);
    loopBack();
  }
  // Few loud notes here: at the usual peak the rest would crowd the voice.
  m.write('diary-03', `music-${lang}.wav`, true, -5.5);
}
