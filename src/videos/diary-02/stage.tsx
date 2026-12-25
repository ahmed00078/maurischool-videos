import React from 'react';
import { ChalkLine, CHALK } from '../../shared/ui/Chalkboard';
import { Layer } from '../../shared/diary/stage';
import { between, Spot, spotFor } from '../../shared/diary/writer';
import { personOf } from '../../shared/diary/actor';
import { useBi, useLang } from '../../shared/lang';
import { BOARD_DATE } from './copy';

/**
 * What ép. 2 adds to the classroom: « 42 », written stroke by stroke at any
 * size, and the teacher at the end of the chalk that writes it.
 */
type Pt = readonly [number, number];

/** The strokes of 42, in a box 1.14 wide and 1 high. */
const bez = (a: Pt, b: Pt, c: Pt, d: Pt, n = 14): Pt[] => Array.from({ length: n + 1 }, (_, i): Pt => {
  const t = i / n;
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) as unknown as Pt;
});
const STROKES: Pt[][] = [
  [[0.32, 0.02], [0.03, 0.66], [0.53, 0.65]],
  [[0.41, 0.36], [0.4, 1]],
  [...bez([0.66, 0.26], [0.68, 0], [1.05, -0.05], [1.06, 0.24]), ...bez([1.06, 0.24], [1.07, 0.5], [0.76, 0.72], [0.65, 0.97]), [1.13, 0.97]],
];
export const BOX_W = 1.14;
const lengths = STROKES.map((s) => s.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0));
/** Lifting the chalk from one stroke to the next takes as long as this much writing. */
const LIFT = 0.22;
const TOTAL = lengths.reduce((a, b) => a + b, 0) + LIFT * (STROKES.length - 1);
/** How far through each stroke it is, `p` (0 to 1) through the number. */
const through = (p: number) => {
  let at = p * TOTAL;
  return lengths.map((l) => {
    const k = Math.min(1, Math.max(0, at / l));
    at -= l + LIFT;
    return k;
  });
};
const along = (s: Pt[], k: number, l: number): Pt => {
  let left = k * l;
  for (let i = 1; i < s.length; i++) {
    const d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
    if (left <= d || i === s.length - 1) return [s[i - 1][0] + ((s[i][0] - s[i - 1][0]) * left) / d, s[i - 1][1] + ((s[i][1] - s[i - 1][1]) * left) / d];
    left -= d;
  }
  return s[0];
};

/** Where a « 42 » is: its corner on the stage, its height, how thick the chalk. */
export type Place = { x: number; y: number; h: number; w: number };
/** Small and clear; and then as big as the board. */
export const CLEAR: Place = { x: 270, y: 640, h: 210, w: 17 };
export const GIANT: Place = { x: 70, y: 530, h: 580, w: 44 };

/** The end of the chalk, `p` through the number, on the stage as it is drawn in French: in Arabic the 42 is not mirrored with the rest. */
export const chalkTip = ({ x, y, h }: Place, p: number, rtl: boolean): [number, number] => {
  const ks = through(p);
  let i = ks.findIndex((k) => k < 1);
  if (i < 0) i = STROKES.length - 1;
  const from = i > 0 && ks[i] === 0 ? i - 1 : i;
  const pt = (() => {
    const a = along(STROKES[from], ks[from], lengths[from]);
    if (from === i) return a;
    // In the air, from the end of one stroke to the start of the next.
    let used = p * TOTAL;
    for (let j = 0; j <= from; j++) used -= lengths[j] + (j < from ? LIFT : 0);
    const k = Math.min(1, Math.max(0, used / LIFT));
    const b = STROKES[i][0];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] as Pt;
  })();
  return [x + (rtl ? BOX_W - pt[0] : pt[0]) * h, y + pt[1] * h];
};

export const FortyTwo: React.FC<{ at: Place; p: number; opacity?: number }> = ({ at: { x, y, h, w }, p, opacity = 1 }) => {
  const { rtl } = useLang();
  const ks = through(p);
  return (
    <Layer>
      <g transform={rtl ? `translate(${x + BOX_W * h} ${y}) scale(-1 1)` : `translate(${x} ${y})`} fill="none" stroke={CHALK.white} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={0.94 * opacity} filter={h > 300 ? 'url(#chalk-stroke)' : 'url(#chalk)'}>
        {/* A box as wide as the whole number: the chalk's filter needs one that does not move. */}
        <rect x={-w} y={-w} width={BOX_W * h + 2 * w} height={h + 2 * w} stroke="none" fill="transparent" />
        {STROKES.map((s, i) => (ks[i] > 0 ? <path key={i} d={`M ${s.map((q) => `${(q[0] * h).toFixed(1)} ${(q[1] * h).toFixed(1)}`).join(' L ')}`} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - ks[i]} /> : null))}
      </g>
    </Layer>
  );
};

/** The day's date, where it is every morning. Goes on the board. */
export const Today: React.FC = () => {
  const bi = useBi();
  const { rtl } = useLang();
  return (
    <div style={{ position: 'absolute', top: rtl ? 4 : 18, insetInlineEnd: 36 }}>
      <ChalkLine text={bi(BOARD_DATE)} at={-200} dur={10} size={rtl ? 40 : 42} weight={600} color={CHALK.blue} stick={false} />
    </div>
  );
};

/** The teacher writing: on the right of her chalk, the board between her and the class. */
export const S_BOARD = 1.18;
const her = personOf('fatimetou').build;
export const writes = (at: Place, p: number, rtl: boolean, feet = 1680): Spot => {
  const tip = chalkTip(at, p, rtl);
  // She follows her hand from a little behind, and never stands in front of what she writes.
  const x = Math.max(tip[0], at.x + BOX_W * at.h * 0.62);
  const spot = spotFor([x, tip[1]], 'L', S_BOARD, feet, her);
  // Close to the board's end: her elbow bends, and she stays in the picture.
  return { ...spot, x: Math.min(spot.x, x + 235), tip };
};
/** Beside the giant 42, whichever way it is read: about to write on, the chalk just off the board. */
export const READY: Spot = { ...spotFor([799, 892], 'L', S_BOARD, 1680, her), x: 1000, tip: [799, 892] };
/** The last touch to it, on frame 0: the foot of the 2. In Arabic, where she stands on the other side, the arm of the 4: she never hides a digit. */
export const lastTouch = (t: number, rtl: boolean): Spot => {
  const p = Math.min(1, t / 9);
  if (!rtl) return writes(GIANT, 0.955 + 0.045 * p, false);
  const tip: [number, number] = [GIANT.x + (BOX_W - 0.03) * GIANT.h - 26 * (1 - p), GIANT.y + 0.66 * GIANT.h];
  return { ...spotFor(tip, 'L', S_BOARD, 1680, her), x: 940, tip };
};
/** Beside the board, her hands her own. */
export const beside = (x: number, y = 1700, s = S_BOARD): Spot => ({ x, y, s, tip: [x - 200, 900], L: 0, R: 0 });
export { between };
