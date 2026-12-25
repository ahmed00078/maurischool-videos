import React from 'react';
import { interpolate } from 'remotion';
import { BoardHeading, cellAt, ChalkWord, chalkSize, Retitled, tipOf } from '../../shared/diary/stage';
import { between, Spot, spotFor } from '../../shared/diary/writer';
import { useLang } from '../../shared/lang';
import { clamp, EASE_IN_OUT, tween } from '../../shared/tokens';
import { CHALK } from '../../shared/ui/Chalkboard';
import { AMADOU, BOARD_DATE, BOARD_TITLE, NAMES, PRESENT, TWICE, YAHYA } from './copy';

/**
 * What ép. 1 adds to the classroom: the list as it stands at any moment, and
 * the class rep who writes it.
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

/** His size at the board: from the platform he reaches the first line, his head just under it. */
export const AT_BOARD = 1.25;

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

// ── where the class stands ──

/** A step back from him, all of them at once, */
export const AWAY = [-62, 96, 256, 824, 984, 1142] as const;
/** and making room for him at the end of the board. */
export const ASIDE = [-20, 146, 300, 960, 1118, 1280] as const;
export const step = (from: readonly number[], to: readonly number[], t: number) => from.map((x, i) => x + (to[i] - x) * t);
