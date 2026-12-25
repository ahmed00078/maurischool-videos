// Synthesizes diary-02's music (« Le journal de Mme Fatimetou », ép. 2 « Quelle page ? »): node scripts/diary-02/make-music.mjs
//   → public/diary-02/music-fr.wav, music-ar.wav
//
// The instruments are the chevre series' (scripts/chevre/music-kit.mjs), the
// tune the diary's own (TIDY, see scripts/diary-01/make-music.mjs), on each
// language's timing (voice.<lang>.json: run this again after lay-voice). It is
// written to be spoken over, and it stops where the joke is:
//   hook      pizzicato and the tune, at a trot; faster while the clock runs
//   rule      the tune starts, neat, as if this were going to work
//   write     the bass; two low notes on « 24 »; a drum under the giant 42
//   amadou    the bass, a note a tick, up the scale; the tune slips down when he turns round
//   shout     a walk in the bass; nothing for the breath; the shout is alone; then one long bell
//   travels   the bass again, politely; the proud tune over every window
//   calm      harp, and air
//   turn      two notes, nothing at all, then seven, one a book
//   last      one low note; the school's bell; the tune's first half, unfinished
//   diary     harp and bells; the last bar walks up into the first beat, so the music loops
import { readFileSync } from 'node:fs';
import { score } from '../chevre/music-kit.mjs';

const G = 43;
const TIDY = [[0, 67], [0.5, 71], [1, 74], [1.5, 71], [2, 72], [2.5, 69], [3, 67]];

for (const lang of ['fr', 'ar']) {
  const { scenes } = JSON.parse(readFileSync(`src/videos/diary-02/voice.${lang}.json`, 'utf8'));
  const m = score({ bpm: 120, scenes: Object.entries(scenes).map(([id, { beats }]) => ({ id, beats })) });
  const { at, pluck, marimba, snap, clap, hat, kick, drone, bell, pizz, groove, tune, loopBack } = m;
  const scene = (id) => {
    const s = at[id];
    return { s, end: s + scenes[id].beats, on: (line) => s + scenes[id].marks[line], off: (line) => s + scenes[id].marks[`${line}.end`] };
  };
  const tidy = (start, up = 0, { gain = 0.2, step = 1, play = marimba, notes = TIDY } = {}) =>
    notes.forEach(([o, n]) => (play === pluck ? pluck(start + o * step, n + up, gain, 0.5 * step, 0.2) : play(start + o * step, n + up, gain)));
  const run = (start, notes, step, gain, play = marimba) => notes.forEach((n, k) => play(start + k * step, n, gain, 0.15));
  const chord = (beat, notes, gain = 0.3) => notes.forEach((n, k) => pluck(beat + k * 0.02, n, gain, 1.5, (k - 1) * 0.15));

  {
    const { s, end, on } = scene('hook');
    const cut = on('eleven') - 0.45;
    pizz(s, cut, 0.9);
    tidy(s + 0.02, 0, { gain: 0.17 });
    // The clock runs: the bass doubles.
    for (let b = cut, k = 0; b < end - 0.3; b += 0.5, k++) {
      pluck(b, G + [0, 7, 5, 7, 2, 9, 7, 9][k % 8], 0.75, 0.25, -0.1);
      hat(b + 0.25, 0.035, 0.2);
      if (k % 2) snap(b, 0.12);
    }
    run(cut + 0.1, [79, 78, 79, 78], 0.25, 0.1);
  }
  {
    const { s, end, on, off } = scene('rule');
    const start = on('open') - 0.4;
    run(s + 0.1, [79, 77, 74, 72, 69, 67], 0.2, 0.13);
    pizz(Math.ceil(start), end, 0.72);
    tidy(off('again') + 0.1, 0, { gain: 0.14 });
    run(off('open') - 0.8, [71, 74], 0.2, 0.18);
    // One more finger.
    run((on('normal') + off('normal')) / 2 + 0.7, [66, 67], 0.3, 0.16);
  }
  {
    const { s, end, on, off } = scene('write');
    pluck(s + 0.05, G, 0.6, 0.5, -0.1);
    marimba(off('heard') + 0.1, 62, 0.22, -0.2);
    marimba(off('heard') + 0.45, 61, 0.22, -0.2);
    pizz(Math.ceil(on('wrote')), Math.floor(on('answer')), 0.72);
    const big = off('answer') + 0.7;
    // Bigger, then.
    for (let b = big + 0.4, k = 0; b < end - 1.9; b += 0.5, k++) {
      kick(b, 0.24 + 0.05 * k);
      pluck(b, G - 5 + k, 0.8, 0.4, -0.1);
    }
    kick(end - 1.75, 0.55);
    chord(end - 1.75, [43, 55, 62, 67, 71], 0.34);
  }
  {
    const { s, end, on, off } = scene('amadou');
    pizz(s, off('helped') - 0.4, 0.75);
    const ticks = [on('one'), on('two'), on('three'), off('three') + 0.3];
    ticks.push(off('three') + 0.3 + ((on('helped') - off('three') - 0.4) / 4) * 1.3);
    ticks.forEach((b, k) => marimba(b + 0.8, [67, 69, 71, 72, 74][k], 0.2, 0.15));
    tidy(on('helped') + 1.2, 5, { gain: 0.11 });
    // He turns round.
    const turn = off('helped') + 0.4;
    run(turn, [74, 73, 72, 71, 70, 69], 0.3, 0.15);
    pluck(turn + 2.2, G - 5, 0.75, 1.4, -0.1);
    pluck(end - 1.7, G - 7, 0.6, 1.4, -0.1);
  }
  {
    const { s, end, on, off } = scene('shout');
    [0.6, 1.1, 1.6, 2.1].forEach((o, k) => pluck(s + o, G + [0, 2, 4, 5][k], 0.7, 0.3, -0.1));
    // Nothing for the breath, nor for the shout. Then the ears ring.
    const ring = off('all') + 1.6;
    bell(ring, 91, 0.035);
    drone(ring, end - 0.6, 55, 0.012);
    run(ring + 2.6, [67, 71, 74], 0.5, 0.1, pluck);
    void on;
  }
  {
    const { s, end, on, off } = scene('travels');
    const wide = on('school') - 0.6;
    pizz(s, Math.floor(on('murmur')), 0.72);
    tidy(off('too') + 0.1, -5, { gain: 0.12 });
    run(on('murmur') + 0.6, [62, 62], 0.5, 0.12);
    chord(wide, [55, 62, 67, 71], 0.26);
    groove(Math.ceil(wide), end);
    // A note a window.
    [67, 69, 71, 72, 74, 76, 78, 79].forEach((n, k) => marimba(wide + 0.93 + k * Math.min(8 / 15, (off('school') - on('school') - 2) / 8), n, 0.13, -0.4 + k * 0.1));
    tune(Math.ceil(off('school')) - 3, 0, 0.12);
  }
  {
    const { s, on, off } = scene('calm');
    [55, 62, 67, 71, 74, 71, 67, 62].forEach((n, k) => pluck(s + 0.4 + k * 0.5, n, 0.3, 1.2, -0.2 + k * 0.05));
    [48, 55, 64, 67, 72].forEach((n, k) => pluck(s + 5 + k * 0.5, n, 0.26, 1.2, -0.2 + k * 0.08));
    bell(off('quiet') + 0.3, 83, 0.035);
    chord(on('chalk'), [50, 57, 66, 69, 74], 0.24);
    bell(off('chalk') + 0.4, 86, 0.04);
  }
  {
    const { s, end, off } = scene('turn');
    pluck(s + 0.3, 62, 0.22, 0.8, -0.2);
    pluck(s + 1.4, 64, 0.22, 0.8, -0.2);
    // The books come up five frames apart; the scene's Desks.tsx has the same sums.
    const up = off('book') + (9 + 34 + 8) / 15;
    [67, 69, 71, 72, 74, 76, 78].forEach((n, k) => marimba(up + k / 3, n, 0.24, [-0.5, -0.3, -0.2, 0, 0.2, 0.4, 0.5][k]));
    // Not the last note. It never comes.
    pluck(up + 5.4, G - 5, 0.55, 1.6, -0.1);
    void end;
  }
  {
    const { s, on, off } = scene('last');
    pluck(s + 0.2, G, 0.6, 1.4, -0.1);
    pluck(s + 2.7, G - 2, 0.6, 1.2, -0.1);
    tidy(on('tomorrow'), 0, { gain: 0.13, notes: TIDY.slice(0, 5) });
    pizz(Math.ceil(on('tomorrow')), on('again') - 0.5, 0.65);
    pluck(off('again') + 0.15, G - 5, 0.8, 1.4, -0.1);
    void clap;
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
  m.write('diary-02', `music-${lang}.wav`);
}
