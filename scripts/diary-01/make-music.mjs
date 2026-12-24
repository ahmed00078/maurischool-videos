// Synthesizes diary-01's music (« Le journal de Mme Fatimetou », ép. 1 « Les bavards »): node scripts/diary-01/make-music.mjs
//   → public/diary-01/music-fr.wav, music-ar.wav
//
// The instruments are the chevre series' (scripts/chevre/music-kit.mjs), in G
// major at 120 BPM, on each language's own timing (voice.<lang>.json, written by
// scripts/diary/lay-voice.mjs: run this again after it). The tune is this
// series' own: TIDY, a neat little walk, as she thinks her class is. It is
// written to be spoken over: a bass and a few notes under a line, the tune in
// the gaps. Silence is part of the score:
//   hook       pizzicato and the tune
//   rule       the bass; a rising run on « récré longue »; the door shuts and everything stops
//   silence    nothing but a low note, and the clock
//   sidi       the bass comes back with the « × 2 »
//   coumba, mariem   the bass goes on, each name lands on a low note
//   names      one note a name, up the scale, faster and faster; a chord when he lands
//   oups       nothing after the shout but the fingers; then his name, going down
//   door       a slow walk in the bass while she reads the board; nothing for « Parfait. »
//   title      two strokes of chalk alone, then the proud tune
//   register   the bright groove, until someone comes running
//   yahya      the proud tune, cut short when Amadou hears him
//   present    the groove; two bells when the register is sent
//   full       the tune, slyly; « Liste longue… » and nothing at all; the whole class: everything
//   diary      harp and bells; the last bar walks up into the first beat, so the music loops
import { readFileSync } from 'node:fs';
import { score } from '../chevre/music-kit.mjs';

const G = 43;
/** The series' tune: [beat, note], four beats: up the chord, a turn, home. */
const TIDY = [[0, 67], [0.5, 71], [1, 74], [1.5, 71], [2, 72], [2.5, 69], [3, 67]];

for (const lang of ['fr', 'ar']) {
  const { scenes } = JSON.parse(readFileSync(`src/videos/diary-01/voice.${lang}.json`, 'utf8'));
  const m = score({ bpm: 120, scenes: Object.entries(scenes).map(([id, { beats }]) => ({ id, beats })) });
  const { at, pluck, marimba, snap, clap, hat, kick, drone, bell, pizz, groove, tune, goal, loopBack } = m;
  /** A scene: its start, its end, and when its lines are said, on the film's beats. */
  const scene = (id) => {
    const s = at[id];
    return { s, end: s + scenes[id].beats, on: (line) => s + scenes[id].marks[line], off: (line) => s + scenes[id].marks[`${line}.end`] };
  };
  const tidy = (start, up = 0, { gain = 0.2, step = 1, play = marimba } = {}) =>
    TIDY.forEach(([o, n]) => (play === pluck ? pluck(start + o * step, n + up, gain, 0.5 * step, 0.2) : play(start + o * step, n + up, gain)));
  const run = (start, notes, step, gain, play = marimba) => notes.forEach((n, k) => play(start + k * step, n, gain, 0.15));
  const chord = (beat, notes, gain = 0.3) => notes.forEach((n, k) => pluck(beat + k * 0.02, n, gain, 1.5, (k - 1) * 0.15));
  /** A name on the board. */
  const named = (beat, low) => {
    kick(beat, 0.45);
    pluck(beat, low, 0.8, 1, -0.1);
  };

  {
    const { s, end } = scene('hook');
    pizz(s, end - 0.1);
    for (let b = s; b < end - 3; b += 8) tidy(b + 0.02, 0, { gain: 0.17 });
    tidy(s + 8, 5, { gain: 0.14 });
  }
  {
    const { s, end, on, off } = scene('rule');
    pizz(s, on('short'), 0.7);
    tidy(on('two') + 0.4, 0, { gain: 0.12 });
    const half = on('short') + (off('short') - on('short')) * 0.48;
    pluck(on('short'), G, 0.7, 0.6, -0.1);
    run(half, [67, 71, 74, 79, 83], 0.16, 0.2);
    // Hands on mouths, all together.
    [62, 61, 60].forEach((n, k) => marimba(off('short') + 0.33 + k * 0.08, n, 0.25, (k - 1) * 0.5));
    // On tiptoe behind her, until the door.
    for (let b = Math.ceil(off('short') + 0.8); b < end - 1.2; b += 1) pluck(b, G + 12, 0.35, 0.25, -0.1);
  }
  {
    const { s, on, off } = scene('silence');
    drone(s + 0.2, on('four'), 31, 0.03);
    [0.9, 2.4].forEach((o, k) => pluck(s + o, [79, 78][k], 0.13, 0.15, k ? 0.5 : -0.5));
    // The seconds are sound effects; under them, he swells.
    [62, 63, 64, 65].forEach((n, k) => marimba(off('held') + 0.53 + k, n, 0.1 + 0.04 * k, -0.2));
  }
  {
    const { s, end, on, off } = scene('sidi');
    named(off('true') + 0.95, G - 5);
    pizz(Math.ceil(on('until')), end, 0.7);
    run(off('true') + 1.5, [74, 73], 0.5, 0.16);
  }
  {
    const { s, end, on, off } = scene('coumba');
    pizz(s, end, 0.72);
    tidy(off('defends') + 1.6, 0, { gain: 0.13 });
    named(off('defends') + 1.1, G - 3);
  }
  {
    const { s, end, on, off } = scene('mariem');
    // The « chuuut » is a sound effect; the bass goes on under it.
    pizz(s, end, 0.72);
    named(off('asked') + 0.15, G - 5);
    run(off('aloud') + 0.2, [74, 75, 76], 0.25, 0.16);
  }
  // The same gaps as RUSH in src/videos/diary-01/stage.tsx, in frames of 1/15 beat; the rush starts on the sentence's last word.
  {
    const { s, end, on, off } = scene('names');
    const t0 = off('all') - 14 / 15;
    pizz(s, t0, 0.75);
    const SCALE = [0, 2, 4, 5, 7, 9, 11];
    let t = 10;
    for (let k = 0; k < 23; k++) {
      const gap = 10 * (2 / 10) ** (k / 22);
      const note = 55 + 12 * Math.floor(k / 7) + SCALE[k % 7];
      const b = t0 + (t + gap * 0.62) / 15;
      marimba(b, note, 0.17 + 0.05 * (k / 23), 0.1);
      if (k % 2 === 0) snap(b, 0.08 + 0.08 * (k / 23), -0.2);
      t += gap;
    }
    const top = t0 + t / 15;
    for (let i = 0; t0 + i < top - 0.4; i++) {
      const b = t0 + i;
      kick(b, 0.24 + 0.02 * i);
      pluck(b, G + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i], 0.75, 0.4, -0.1);
      hat(b + 0.5, 0.035);
      if (i >= 3) hat(b + 0.25, 0.022, 0.35), hat(b + 0.75, 0.022, 0.35);
      if (i >= 5) snap(b + 0.5, 0.12);
    }
    // He jumps down and lands: 26 names.
    const land = top + 0.9;
    kick(land, 0.5);
    clap(land, 0.25);
    chord(land, [55, 67, 71, 74, 79], 0.34);
  }
  {
    const { s, end, on, off } = scene('oups');
    const quiet = off('shout');
    [79, 80, 81].forEach((n, k) => pluck(quiet + 0.55 + k * 0.2, n, 0.2, 0.15, k % 2 ? 0.4 : -0.4));
    // His own name, and what it costs him.
    const at0 = off('oups') + 20 / 15;
    drone(at0 - 0.6, end - 0.4, 38, 0.03);
    [67, 66, 64, 62].forEach((n, k) => marimba(at0 + k * 0.22, n, 0.18, 0.1));
    pluck(at0 + 1, G - 5, 0.8, 1.5, -0.1);
    bell(at0 + 1, 74, 0.05);
    run(off('honest') + 0.2, [67, 71, 74], 0.25, 0.14);
  }
  {
    const { s, on, off } = scene('door');
    drone(s, on('perfect') - 1, 31, 0.035);
    const from = s + 2.4;
    const to = on('whole') - 0.3;
    [0.5, 1.1, 1.7].forEach((o, k) => pluck(s + o, G + [0, -1, 0][k], 0.7, 0.3, -0.1));
    for (let k = 0; k < 4; k++) pluck(from + ((to - from) * k) / 3, G + [0, 2, 4, 5][k], 0.7, 0.3, -0.1);
    // He sinks, by semitones.
    [74, 73, 72, 71, 70, 69, 68].forEach((n, k) => marimba(on('whole') + 0.85 + k * 0.11, n, 0.15, 0.25));
    marimba(off('perfect') + 0.6, 62, 0.2, 0);
    marimba(off('perfect') + 0.95, 67, 0.2, 0);
  }
  {
    const { s, end, on } = scene('title');
    // The chalk is alone. Then:
    chord(s + 2.75, [55, 62, 67, 71], 0.24);
    bell(s + 2.75, 79, 0.05);
    pizz(Math.ceil(on('five')) - 1, end, 0.8);
    tidy(Math.ceil(on('five')) - 1, 5, { gain: 0.15 });
    tidy(Math.ceil(on('five')) + 3, 0, { gain: 0.15 });
  }
  {
    const { s, end, on, off } = scene('register');
    groove(s, end - 1.6);
    tune(s + 0.1, 0, 0.12);
    pluck(on('missing') + (off('missing') - on('missing')) * 0.62, G - 5, 0.7, 0.6, -0.1);
  }
  {
    const { s, on, off } = scene('yahya');
    [1.4, 1.7, 1.95, 2.2].forEach((o, k) => pluck(s + o, 62 + [0, 2, 4, 7][k], 0.24, 0.2, 0.2));
    const heard = off('saved') + 0.33;
    groove(on('saved'), heard, { full: true });
    tune(on('saved') + 0.1, 5, 0.18);
    kick(heard, 0.4);
    pluck(heard, G - 12, 0.8, 1.5, -0.1);
    run(heard + 0.6, [67, 70, 71], 0.25, 0.16);
  }
  {
    const { s, end } = scene('present');
    groove(s, end);
    marimba(s + 0.45, 74, 0.18);
    goal(s + 1.55);
  }
  {
    const { s, end, on, off } = scene('full');
    pizz(s, on('recess') - 0.4, 0.7);
    [79, 78, 76, 74].forEach((n, k) => marimba(s + 0.5 + k * 0.2, n, 0.15, 0.2));
    // « Et la récré… ? » « Liste longue… » Three slow notes, going down, and then nothing.
    pluck(on('recess'), G, 0.6, 1.2, -0.1);
    pluck(on('long'), G - 2, 0.6, 1.2, -0.1);
    pluck(off('long') + 0.2, G - 5, 0.75, 1.4, -0.1);
    const joy = Math.round((off('longer') - 0.13) * 2) / 2;
    kick(joy, 0.55);
    clap(joy, 0.3);
    chord(joy, [55, 67, 71, 74, 79], 0.42);
    groove(joy + 0.5, end - 0.2, { full: true });
    tune(joy + 0.5, 5, 0.2);
    tune(joy + 5, 0, 0.14);
  }
  {
    const { s, on, off } = scene('diary');
    tidy(s + 0.4, 0, { gain: 0.42, step: 1.3, play: pluck });
    for (const [o, n] of [[0.4, 43], [3, 48], [5.4, 50]]) pluck(s + o, n, 0.9, 1.6, -0.1);
    const v = on('verdict');
    pluck(v, 43, 0.95, 1.6, -0.1);
    bell(v, 79, 0.08);
    bell(off('verdict') + 0.2, 86, 0.06);
    // While she sketches.
    [71, 74, 71, 72, 69].forEach((n, k) => pluck(off('verdict') + 0.7 + k * 0.32, n, 0.36, 0.4, 0.2));
    pluck(on('ps'), 48, 0.8, 1.6, -0.1);
    loopBack();
  }
  m.write('diary-01', `music-${lang}.wav`);
}
