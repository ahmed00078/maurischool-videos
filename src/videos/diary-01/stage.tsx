import React from 'react';
import { useLang } from '../../shared/lang';
import { Amadou, Coumba, ScarfGirl, Sidi } from '../../shared/diary/cast';
import { BoardHeading, breathAt, cellAt, ChalkWord, chalkSize, Puppet, tipOf } from '../../shared/diary/stage';
import { clamp, EASE_IN_OUT, tween } from '../../shared/tokens';
import { CHALK } from '../../shared/ui/Chalkboard';
import type { Face } from '../../shared/ui/people';
import { interpolate } from 'remotion';
import { AMADOU, BOARD_DATE, BOARD_TITLE, NAMES, TWICE, YAHYA } from './copy';

/**
 * What ép. 1 adds to the classroom: the list as it stands at any moment, the
 * class rep who writes it, and the class behind him.
 */
type Pt = [number, number];

/** Long written: for what is on the board before a scene starts. */
export const DONE = -200;
export type Stroke = { at: number; dur: number };
const done: Stroke = { at: DONE, dur: 1 };

/** He writes his own name small. In Arabic it is short anyway. */
const OWN = { fr: 50, ar: 58 };
/** The size name `i` is written at. */
export const nameSize = (i: number, lang: 'fr' | 'ar') => (i === YAHYA ? YAHYA_SIZE[lang] : i === AMADOU ? OWN[lang] : chalkSize(lang, NAMES[i]));

/** Where « × 2 » goes, after Sidi's name. */
export const twicePos = (lang: 'fr' | 'ar'): Pt => {
  const [x, y] = cellAt(0);
  return [x + NAMES[0].em[lang] * chalkSize(lang, NAMES[0]) + 24, y];
};
/** Yahya's name has no place left: he is squeezed in after Amadou's, smaller, going up a little. */
const YAHYA_SIZE = { fr: 40, ar: 42 };
export const yahyaPos = (lang: 'fr' | 'ar'): Pt => {
  const [x, y] = cellAt(AMADOU);
  return [x + NAMES[AMADOU].em[lang] * nameSize(AMADOU, lang) + (lang === 'ar' ? 24 : 12), y + 2];
};

/**
 * The list: the names up to `upTo` (not included) are written, `twice` is
 * Sidi's « × 2 », and `stroke` gives a name being written now its frames.
 */
export const List: React.FC<{ upTo: number; twice?: Stroke | true; stroke?: (i: number) => Stroke | undefined }> = ({ upTo, twice, stroke }) => {
  const { lang } = useLang();
  return (
    <>
      <BoardHeading title={BOARD_TITLE} date={BOARD_DATE} />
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

export const AMADOU_S = 0.85;
/** Where his hand is when he stands comfortably, in his own units. */
const REACH: Pt = [368, 80];
/** From the tip of the chalk to the hand that holds it: past the end of the word, so it never hides what is written. */
const GRIP: Pt = [40, 60];

/** Where he stands to have the chalk at `tip`, body on its left (turn 1) or on its right (turn -1). */
export const bodyFor = (tip: Pt, turn: 1 | -1, s = AMADOU_S): Pt => [tip[0] - ((turn === 1 ? REACH[0] : 400 - REACH[0]) - GRIP[0]) * s, tip[1] - (REACH[1] - GRIP[1]) * s];

export type Pose = { body: Pt; tip?: Pt; turn: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Between two poses, `t` 0 to 1. */
export const between = (a: Pose, b: Pose, t: number): Pose => ({
  body: [lerp(a.body[0], b.body[0], t), lerp(a.body[1], b.body[1], t)],
  tip: a.tip && b.tip ? [lerp(a.tip[0], b.tip[0], t), lerp(a.tip[1], b.tip[1], t)] : (b.tip ?? a.tip),
  turn: lerp(a.turn, b.turn, t),
});

/** Amadou in a pose. His `look` is given as seen on the stage, whichever way he is turned. */
export const Writer: React.FC<{ pose: Pose; face: Face; tilt?: number; s?: number; squash?: number; lean?: number; opacity?: number; chair?: boolean }> = ({ pose, face, tilt = 0, s = AMADOU_S, squash, lean, opacity, chair }) => {
  const { body, tip, turn } = pose;
  const ux = tip ? (tip[0] - body[0]) / s + GRIP[0] : 0;
  const local: Pt | undefined = tip ? [turn >= 0 ? ux : 400 - ux, (tip[1] - body[1]) / s + GRIP[1]] : undefined;
  const look: Pt = face.look ? [turn >= 0 ? face.look[0] : -face.look[0], face.look[1]] : [0, 0];
  return (
    <Puppet x={body[0]} y={body[1]} s={s} turn={turn} squash={squash} lean={lean} opacity={opacity}>
      <Amadou chalk={local} grip={turn >= 0 ? -34 : 34} chair={chair} face={{ brows: -0.8, mouth: 'flat', ...face, look }} tilt={turn >= 0 ? tilt : -tilt} />
    </Puppet>
  );
};

/** His pose writing name `i`, `p` (0 to 1) through it. */
export const writing = (i: number, p: number, lang: 'fr' | 'ar'): Pose => {
  const turn = i % 3 === 2 ? 1 : -1;
  const size = nameSize(i, lang);
  const end = tipOf(NAMES[i], cellAt(i), 1, lang, size);
  return { body: bodyFor(end, turn), tip: tipOf(NAMES[i], cellAt(i), p, lang, size), turn };
};

/** At the foot of the board, facing the class, the chalk up. */
export const PODIUM: Pose = { body: [370, 1100], tip: [370 + 366 * AMADOU_S, 1100 + 150 * AMADOU_S], turn: 1 };

// ── the 23 names of the rush ──

/** When each name of the rush is written, in frames of the scene: the gaps shrink from 12 frames to 2. */
export const RUSH_FROM = 3;
export const RUSH_TO = AMADOU;
export const RUSH_START = 12;
export const RUSH: (Stroke & { i: number })[] = (() => {
  const n = RUSH_TO - RUSH_FROM;
  let at = RUSH_START;
  return Array.from({ length: n }, (_, k) => {
    const gap = 12 * (2.2 / 12) ** (k / (n - 1));
    const s = { i: RUSH_FROM + k, at, dur: Math.max(1.6, gap * 0.62) };
    at += gap;
    return s;
  });
})();
export const RUSH_END = RUSH[RUSH.length - 1].at + 4;

/** Amadou during the rush: writing a name, then darting to the next. */
export const rushPose = (f: number, from: Pose, lang: 'fr' | 'ar'): Pose => {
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

/** Four of the class, in front of the board's foot: two either side of him, */
export const IN_CLASS = [-45, 165, 580, 795] as const;
/** the same making room for him at the end of the board, */
export const ASIDE = [-45, 155, 365, 857] as const;
/** and all on one side, as for the class photo. */
export const PHOTO = [-80, 95, 272, 447] as const;
export const step = (from: readonly number[], to: readonly number[], t: number) => from.map((x, i) => lerp(x, to[i], t));
const SEEDS = [1, 4, 7, 2];
const CHOIR_Y = 1150;

/** The four of them; `act` gives each its face, and how far below its place it is. */
export const Choir: React.FC<{ g: number; /** Where each of them stands; their places in class by default. */ at?: readonly number[]; act: (i: number) => { face: Face; tilt?: number; drop?: number; hand?: number } }> = ({ g, at = IN_CLASS, act }) => (
  <>
    {SEEDS.map((seed, i) => {
      const { face, tilt = 0, drop = 0, hand = 0 } = act(i);
      return (
        <Puppet key={i} x={at[i]} y={CHOIR_Y + (i % 2) * 24 + breathAt(g, seed) + drop} s={0.85}>
          {i === 0 ? <Sidi face={face} tilt={tilt} /> : null}
          {i === 1 ? <ScarfGirl face={face} tilt={tilt} /> : null}
          {i === 2 ? <Sidi face={face} tilt={tilt} skin="#6f4631" shade="#543323" straps="#8a3b2e" /> : null}
          {i === 3 ? <Coumba face={face} tilt={tilt} hand={hand} /> : null}
        </Puppet>
      );
    })}
  </>
);
