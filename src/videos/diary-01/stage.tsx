import React from 'react';
import { interpolate } from 'remotion';
import type { Play } from '../../shared/cast/moves';
import * as P from '../../shared/cast/props';
import { act, Cue, FACE, Move } from '../../shared/cast/moves';
import { Build, jointX, jointY } from '../../shared/cast/rig';
import { Actor, ActorProps, chalkAt, gripOf, personOf, Role, then } from '../../shared/diary/actor';
import { BoardHeading, cellAt, ChalkWord, chalkSize, FLOOR, PLATFORM, Retitled, tipOf } from '../../shared/diary/stage';
import { useLang } from '../../shared/lang';
import { clamp, EASE_IN_OUT, tween } from '../../shared/tokens';
import { CHALK } from '../../shared/ui/Chalkboard';
import { AMADOU, BOARD_DATE, BOARD_TITLE, NAMES, PRESENT, TWICE, YAHYA } from './copy';

/**
 * What ép. 1 adds to the classroom: the list as it stands at any moment, the
 * class rep who writes it, and the class behind him.
 */
type Pt = [number, number];
type L2 = 'fr' | 'ar';

/** Long written: for what is on the board before a scene starts. */
export const DONE = -200;
export type Stroke = { at: number; dur: number };
const done: Stroke = { at: DONE, dur: 1 };

/** He writes his own name small. In Arabic it is short anyway. */
const OWN = { fr: 50, ar: 58 };
/** Yahya's name has no place left: he is squeezed in after Amadou's, smaller, going up a little. */
const YAHYA_SIZE = { fr: 40, ar: 42 };
/** The size name `i` is written at. */
export const nameSize = (i: number, lang: L2) => (i === YAHYA ? YAHYA_SIZE[lang] : i === AMADOU ? OWN[lang] : chalkSize(lang, NAMES[i]));

/** Where « × 2 » goes, after Sidi's name. */
export const twicePos = (lang: L2): Pt => {
  const [x, y] = cellAt(0);
  return [x + NAMES[0].em[lang] * chalkSize(lang, NAMES[0]) + 24, y];
};
export const yahyaPos = (lang: L2): Pt => {
  const [x, y] = cellAt(AMADOU);
  return [x + NAMES[AMADOU].em[lang] * nameSize(AMADOU, lang) + (lang === 'ar' ? 24 : 12), y + 2];
};

/**
 * The list: the names up to `upTo` (not included) are written, `twice` is
 * Sidi's « × 2 », and `stroke` gives a name being written now its frames.
 * `now` is the heading crossed out for « Présents » (true: done already).
 */
export const List: React.FC<{ upTo: number; twice?: Stroke | true; stroke?: (i: number) => Stroke | undefined; now?: Omit<Retitled, 'text'> | true }> = ({ upTo, twice, stroke, now }) => {
  const { lang } = useLang();
  return (
    <>
      <BoardHeading title={BOARD_TITLE} date={BOARD_DATE} now={now ? { text: PRESENT, ...(now === true ? { strike: done, write: done } : now) } : undefined} />
      {NAMES.map((word, i) => {
        const s = stroke?.(i) ?? (i < upTo ? done : undefined);
        if (!s) return null;
        const last = i === YAHYA;
        return (
          <ChalkWord
            key={i}
            word={word}
            pos={last ? yahyaPos(lang) : cellAt(i)}
            size={nameSize(i, lang)}
            // Written fast, never quite level.
            tilt={last ? -5 : ((i * 37) % 5) - 2}
            color={i === AMADOU ? CHALK.pink : last ? CHALK.yellow : undefined}
            {...s}
          />
        );
      })}
      {twice ? <ChalkWord word={TWICE} pos={twicePos(lang)} color={CHALK.pink} {...(twice === true ? done : twice)} /> : null}
    </>
  );
};

// ── Amadou ──

const BUILD = personOf('amadou').build;
/** His size at the board: from the platform he reaches the first line, his head just under it. */
export const AT_BOARD = 1.25;

/** Where his feet are, his size, where the end of his chalk is, and how much each arm is up there with it. */
export type Spot = { x: number; y: number; s: number; tip: Pt; L: number; R: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Changing hands, one comes off the board before the other goes up to it. */
const handOver = (a: number, b: number, t: number) => (a === b ? a : a * Math.max(0, 1 - 2 * t) + b * Math.max(0, (t - 0.7) / 0.3));
export const between = (a: Spot, b: Spot, t: number): Spot => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  s: lerp(a.s, b.s, t),
  // Each hand keeps to its own end of the way: following the other's, it would cross his face.
  tip: a.L !== b.L && a.R !== b.R ? (t < 0.5 ? a.tip : b.tip) : [lerp(a.tip[0], b.tip[0], t), lerp(a.tip[1], b.tip[1], t)],
  L: handOver(a.L, b.L, t),
  R: handOver(a.R, b.R, t),
});

/**
 * Where he stands to have the chalk at `tip`: on its right, writing with the
 * arm on that side (`L`), or on its left (`R`). He writes the
 * first lines from the platform, and steps down for the last ones.
 */
export const spotFor = (tip: Pt, side: 'L' | 'R', s = AT_BOARD, feet?: number, b: Build = BUILD): Spot => {
  const [gx, gy] = gripOf(b);
  const REACH = b.upper + b.fore;
  const SHOULDER = b.hipY + b.torso - jointY(b);
  const ideal = tip[1] + s * (gy + REACH * 0.92 + SHOULDER);
  const y = feet ?? (tip[1] < 980 ? Math.min(ideal, PLATFORM.y) : FLOOR);
  const up = (y - SHOULDER * s - tip[1]) / s - gy;
  const out = Math.min(0.8 * REACH, Math.max(0.3 * REACH, Math.sqrt(Math.max(0, (0.9 * REACH) ** 2 - up ** 2))));
  return { x: tip[0] + (side === 'L' ? 1 : -1) * s * (jointX(b) + out + gx), y, s, tip, L: side === 'L' ? 1 : 0, R: side === 'R' ? 1 : 0 };
};

/** Which arm writes in each column: from the right of the name, but for the last column, which ends at the wall. */
const armFor = (i: number) => (i % 3 === 2 ? 'R' : 'L');
/** Writing name `i`, `p` (0 to 1) through it: he moves along with it, a little behind his hand. */
export const writing = (i: number, p: number, lang: L2): Spot => {
  const size = nameSize(i, lang);
  const at = (t: number) => tipOf(NAMES[i], cellAt(i), t, lang, size);
  return { ...spotFor(at(0.2 + 0.8 * p), armFor(i)), tip: at(p) };
};

/** At the foot of the board, in front of the class, the chalk in the air. */
export const PODIUM: Spot = { x: 540, y: 2128, s: 1.3, tip: [735, 1400], L: 0, R: 0 };

/** Amadou (or the teacher, `who`): `spot` puts them somewhere and their chalk on the board, `play` does the rest. */
export const Writer: React.FC<{ f: number; spot: (f: number) => Spot; play: Play; opacity?: number; empty?: boolean; who?: 'amadou' | 'fatimetou'; other?: ActorProps['holdR'] }> = ({ f, spot, play, opacity, empty, who = 'amadou', other }) => {
  const q = spot(f);
  const build = personOf(who).build;
  const writes = then(play, (p, g) => {
    const w = spot(g);
    const tip: Pt = [(w.tip[0] - w.x) / w.s, (w.tip[1] - w.y) / w.s];
    return chalkAt(build, chalkAt(build, p, 'L', tip, w.L), 'R', tip, w.R);
  });
  const right = q.R >= q.L;
  return <Actor who={who} f={f} play={writes} at={[q.x, q.y]} s={q.s} opacity={opacity} shadow={false} holdL={!empty && !right ? P.chalk : undefined} holdR={!empty && right ? P.chalk : other} />;
};

// ── the 23 names of the rush ──

/** When each name of the rush is written, in frames of the scene: the gaps shrink from 10 frames to 2. */
export const RUSH_FROM = 3;
export const RUSH_TO = AMADOU;
export const RUSH_START = 10;
export const RUSH: (Stroke & { i: number })[] = (() => {
  const n = RUSH_TO - RUSH_FROM;
  let at = RUSH_START;
  return Array.from({ length: n }, (_, k) => {
    const gap = 10 * (2 / 10) ** (k / (n - 1));
    const s = { i: RUSH_FROM + k, at, dur: Math.max(1.6, gap * 0.62) };
    at += gap;
    return s;
  });
})();
export const RUSH_END = RUSH[RUSH.length - 1].at + 4;

/** Amadou during the rush: writing a name, then darting to the next. */
export const rushSpot = (f: number, from: Spot, lang: L2): Spot => {
  if (f < RUSH[0].at) return between(from, writing(RUSH[0].i, 0, lang), tween(f, [0, RUSH[0].at], [0, 1], EASE_IN_OUT));
  let k = RUSH.findIndex((s, j) => f >= s.at && (j === RUSH.length - 1 || f < RUSH[j + 1].at));
  if (k < 0) k = RUSH.length - 1;
  const s = RUSH[k];
  const now = writing(s.i, interpolate(f, [s.at, s.at + s.dur], [0, 1], clamp), lang);
  const next = RUSH[k + 1];
  if (!next) return now;
  return between(now, writing(next.i, 0, lang), interpolate(f, [s.at + s.dur, next.at], [0, 1], clamp));
};

// ── the class ──

/** Six of the class, nearer to us than the board, from the first row's left to its right: two leads we met, one we know, three we do not. */
export const CLASS: Role[] = ['sidi', 2, 'mariem', 5, 'coumba', 0];
/** Their places: three either side of the class rep, */
export const IN_CLASS = [84, 234, 384, 696, 846, 996] as const;
/** a step back from him, all of them at once, */
export const AWAY = [-62, 96, 256, 824, 984, 1142] as const;
/** and making room for him at the end of the board. */
export const ASIDE = [-20, 146, 300, 960, 1118, 1280] as const;
export const step = (from: readonly number[], to: readonly number[], t: number) => from.map((x, i) => lerp(x, to[i], t));
export const CLASS_S = 1.2;
/** Their feet, out of the frame: the tall and the small keep their heads at about the same height, just under the board. */
export const CLASS_Y = 2074;

/** The six of them, each playing `plays[i]`; `at` is where they stand, `drop` how far under their place they still are. */
export const Choir: React.FC<{ f: number; plays: Play[]; at?: readonly number[]; drop?: (i: number) => number; s?: number }> = ({ f, plays, at = IN_CLASS, drop, s = CLASS_S }) => (
  <>
    {/* The outer ones last: they reach across the others. */}
    {[2, 1, 0, 3, 4, 5].map((i) => <Actor key={i} who={CLASS[i]} f={f} play={plays[i]} at={[at[i], CLASS_Y + (i % 2) * 26 + (drop?.(i) ?? 0)]} s={s} shadow={false} />)}
  </>
);

/** A play for each of the class: `cues(i)`, on a face at rest. */
export const classPlays = (cues: (i: number) => Cue[], base: (i: number) => Move = () => FACE.calm): Play[] => CLASS.map((who, i) => act(personOf(who).build, cues(i), { seed: i * 3 + 2, base: base(i) }));
