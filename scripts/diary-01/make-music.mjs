// Synthesizes diary-01's music (« Le journal de Mme Fatimetou », ép. 1 « Les bavards »): node scripts/diary-01/make-music.mjs
//   → public/diary-01/music.wav
//
// The instruments are the chevre series' (scripts/chevre/music-kit.mjs), in G
// major at 120 BPM on the video's timeline.json; the tune is this series' own:
// TIDY, a neat little walk, as she thinks her class is. Cues inside a scene are
// the scenes' own beats, copied here. A line in a bubble is « spoken » by a few
// notes: low marimba for her, plucks for the pupils, going up on a question or
// a protest. Silence is part of the score:
//   hook       pizzicato and the tune; the door shuts and it stops; his protest; the bass comes back with the « × 2 »
//   defense    the bass goes on, each name lands on a low note
//   names      one note a name, up the scale, faster and faster; a chord when he lands
//   oups       nothing after the shout but the fingers; two notes for « oups », then his name, going down
//   door       a slow walk in the bass while she reads the board; he sinks by semitones; her line
//   register   the bright groove, until someone comes running
//   yahya      the proud tune, cut short when Amadou hears him
//   present    the groove; two bells when the register is sent
//   full       the tune again, slyly, then the whole class: a chord
//   diary      harp and bells; the last bar walks up into the first beat, so the music loops
import { score } from '../chevre/music-kit.mjs';

const m = score(new URL('../../src/videos/diary-01/timeline.json', import.meta.url));
const { at, TOTAL, pluck, marimba, snap, clap, hat, kick, drone, bell, pizz, groove, tune, goal, loopBack } = m;
const G = 43;

/** The series' tune: [beat, note], four beats: up the chord, a turn, home. */
const TIDY = [[0, 67], [0.5, 71], [1, 74], [1.5, 71], [2, 72], [2.5, 69], [3, 67]];
const tidy = (start, up = 0, { gain = 0.2, step = 1, play = marimba } = {}) =>
  TIDY.forEach(([o, n]) => (play === pluck ? pluck(start + o * step, n + up, gain, 0.5 * step, 0.2) : play(start + o * step, n + up, gain)));

/** A line said in notes, one a syllable. */
const say = (start, notes, { step = 0.25, gain = 0.3, low = false } = {}) =>
  notes.forEach((n, k) => (low ? marimba(start + k * step, n, gain, -0.2) : pluck(start + k * step, n, gain, step * 0.8, -0.15)));

const chord = (beat, notes, gain = 0.3) => notes.forEach((n, k) => pluck(beat + k * 0.02, n, gain, 1.5, (k - 1) * 0.15));

// ── hook: she goes, he protests ──
{
  const s = at.hook;
  pizz(s, s + 3.4);
  tidy(s + 0.02, 0, { gain: 0.2 });
  // « 2 minutes. Qui parle, tu le notes. »
  say(s + 0.3, [59, 62, 59], { low: true, gain: 0.26 });
  say(s + 1.1, [62, 64, 62, 59, 57, 55], { low: true, gain: 0.26 });
  // The door shuts (a sound effect, 3.6): silence, and one tick.
  // « J'ai rien dit ! »
  say(s + 5, [74, 74, 78, 79], { gain: 0.36 });
  // « × 2 »
  kick(s + 7.73, 0.45);
  pluck(s + 7.73, G - 5, 0.8, 1, -0.1);
  pizz(s + 8, s + 10, 0.7);
  say(s + 8.5, [66, 65], { step: 0.5, gain: 0.22 });
}

// ── defense ──
{
  const s = at.defense;
  pizz(s, s + 7, 0.75);
  say(s + 0.5, [71, 74, 76, 74, 71, 74], { gain: 0.34 });
  kick(s + 2.73, 0.4);
  pluck(s + 2.73, G - 3, 0.8, 0.8, -0.1);
  // The « chuuut » is a sound effect (4.2); the bass goes on under it.
  kick(s + 5.9, 0.45);
  pluck(s + 5.9, G - 5, 0.8, 0.8, -0.1);
  [74, 75, 76].forEach((n, k) => pluck(s + 6.25 + k * 0.25, n, 0.24, 0.2, 0.2));
}

// ── names: the same gaps as RUSH in src/videos/diary-01/stage.tsx, in frames of 1/15 beat ──
{
  const s = at.names;
  const SCALE = [0, 2, 4, 5, 7, 9, 11];
  let t = 10;
  for (let k = 0; k < 23; k++) {
    const gap = 10 * (2 / 10) ** (k / 22);
    const note = 55 + 12 * Math.floor(k / 7) + SCALE[k % 7];
    const b = s + (t + gap * 0.62) / 15;
    marimba(b, note, 0.17 + 0.05 * (k / 23), 0.1);
    if (k % 2 === 0) snap(b, 0.08 + 0.08 * (k / 23), -0.2);
    t += gap;
  }
  const top = s + t / 15;
  for (let b = s; b < top - 0.4; b++) {
    const i = b - s;
    kick(b, 0.24 + 0.02 * i);
    pluck(b, G + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i], 0.75, 0.4, -0.1);
    hat(b + 0.5, 0.035);
    if (i >= 3) hat(b + 0.25, 0.022, 0.35), hat(b + 0.75, 0.022, 0.35);
    if (i >= 5) snap(b + 0.5, 0.12);
  }
  // He jumps down and lands: 26 names.
  const land = s + 9.24;
  kick(land, 0.5);
  clap(land, 0.25);
  chord(land, [55, 67, 71, 74, 79], 0.34);
  tidy(land + 0.5, 12, { gain: 0.13, step: 0.33 });
}

// ── oups: the shout is a sound effect; after it, only the fingers, one after the other ──
{
  const s = at.oups;
  [79, 80, 81].forEach((n, k) => pluck(s + 2.1 + k * 0.2, n, 0.2, 0.15, k % 2 ? 0.4 : -0.4));
  say(s + 4.05, [62, 58], { step: 0.35, gain: 0.4 });
  drone(s + 4.9, s + 8, 38, 0.035);
  // His own name, and what it costs him.
  [67, 66, 64, 62].forEach((n, k) => marimba(s + 5.8 + k * 0.22, n, 0.18, 0.1));
  pluck(s + 6.75, G - 5, 0.8, 1.5, -0.1);
  bell(s + 6.75, 74, 0.05);
  [62, 61].forEach((n, k) => marimba(s + 7.2 + k * 0.4, n, 0.12, 0.1));
}

// ── door: on tiptoe, down the board, and down goes the sun ──
{
  const s = at.door;
  drone(s, s + 4.4, 31, 0.035);
  [0.5, 1.1, 1.7].forEach((o, k) => pluck(s + o, G + [0, -1, 0][k], 0.7, 0.3, -0.1));
  [2, 2.35, 2.6, 2.85].forEach((o, k) => pluck(s + o, G + [0, 2, 4, 5][k], 0.7, 0.3, -0.1));
  // She tilts her head: a question.
  say(s + 3.2, [66, 71], { step: 0.22, low: true, gain: 0.22 });
  // He sinks, by semitones.
  [74, 73, 72, 71, 70, 69, 68].forEach((n, k) => marimba(s + 3.75 + k * 0.11, n, 0.15, 0.25));
  // « Parfait. L'appel est fait. »
  say(s + 4.6, [62, 67], { low: true, gain: 0.28 });
  say(s + 5.3, [66, 67, 66, 64, 62], { low: true, gain: 0.26 });
  pizz(s + 6.5, s + 8, 0.7);
  bell(s + 6.6, 79, 0.05);
}

// ── register: her app; the groove stops for the running ──
{
  const s = at.register;
  groove(s, s + 4.4);
  tune(s + 0.1, 0, 0.14);
  // The one who is missing.
  pluck(s + 2.5, G - 5, 0.7, 0.6, -0.1);
  bell(s + 2.8, 74, 0.05);
}

// ── yahya: out of breath, then proud, then heard ──
{
  const s = at.yahya;
  [1.4, 1.7, 1.95, 2.2].forEach((o, k) => pluck(s + o, 62 + [0, 2, 4, 7][k], 0.24, 0.2, 0.2));
  groove(s + 2.5, s + 4.8, { full: true });
  tune(s + 2.6, 5, 0.2);
  kick(s + 4.9, 0.4);
  pluck(s + 4.9, G - 12, 0.8, 1.5, -0.1);
  [67, 70, 71].forEach((n, k) => marimba(s + 5.5 + k * 0.25, n, 0.16, 0.2));
}

// ── present ──
{
  const s = at.present;
  groove(s, s + 6);
  marimba(s + 0.45, 74, 0.18);
  goal(s + 1.55);
}

// ── full: slyly, then the class photo ──
{
  const s = at.full;
  pizz(s, s + 2.8, 0.7);
  [79, 78, 76, 74].forEach((n, k) => marimba(s + 0.5 + k * 0.2, n, 0.15, 0.2));
  say(s + 1.6, [65, 62], { step: 0.3, gain: 0.26 });
  kick(s + 3, 0.45);
  clap(s + 3, 0.25);
  chord(s + 3, [55, 67, 71, 74, 79], 0.36);
  tidy(s + 3.5, 0, { gain: 0.16, step: 0.5 });
  // Yahya's yawn.
  [69, 67, 64].forEach((n, k) => marimba(s + 5.4 + k * 0.35, n, 0.12, 0.3));
}

// ── diary: the tune at half speed on the harp, one bell for the verdict ──
{
  const s = at.diary;
  tidy(s + 0.4, 0, { gain: 0.5, step: 0.8, play: pluck });
  for (const [o, n] of [[0.4, 43], [2, 48], [3.3, 50], [5, 43]]) pluck(s + o, n, 0.95, 1.6, -0.1);
  [66, 67, 69, 71].forEach((n, k) => pluck(s + 3.3 + k * 0.33, n, 0.42, 0.5, 0.15));
  bell(s + 5, 79, 0.1);
  bell(s + 5, 86, 0.05);
  // While she sketches.
  [71, 74, 71, 72, 69].forEach((n, k) => pluck(s + 5.55 + k * 0.3, n, 0.38, 0.4, 0.2));
  loopBack();
}

m.write('diary-01');
