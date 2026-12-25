import React from 'react';
import type { Play } from '../cast/moves';
import * as P from '../cast/props';
import { Build, jointX, jointY } from '../cast/rig';
import { Actor, ActorProps, chalkAt, gripOf, personOf, then } from './actor';
import { FLOOR, PLATFORM } from './stage';

/**
 * Writing on the board: where somebody stands to have the end of their chalk
 * at a point of it, and them doing it.
 */
type Pt = [number, number];

/** Where their feet are, their size, where the end of their chalk is, and how much each arm is up there with it. */
export type Spot = { x: number; y: number; s: number; tip: Pt; L: number; R: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Changing hands, one comes off the board before the other goes up to it. */
const handOver = (a: number, b: number, t: number) => (a === b ? a : a * Math.max(0, 1 - 2 * t) + b * Math.max(0, (t - 0.7) / 0.3));
export const between = (a: Spot, b: Spot, t: number): Spot => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  s: lerp(a.s, b.s, t),
  // Each hand keeps to its own end of the way: following the other's, it would cross the face.
  tip: a.L !== b.L && a.R !== b.R ? (t < 0.5 ? a.tip : b.tip) : [lerp(a.tip[0], b.tip[0], t), lerp(a.tip[1], b.tip[1], t)],
  L: handOver(a.L, b.L, t),
  R: handOver(a.R, b.R, t),
});

/**
 * Where one stands to have the chalk at `tip`: on its right, writing with the
 * arm on that side (`L`), or on its left (`R`). The first lines are written
 * from the platform, the last ones from the floor.
 */
export const spotFor = (tip: Pt, side: 'L' | 'R', s = 1.25, feet?: number, b: Build = personOf('amadou').build): Spot => {
  const [gx, gy] = gripOf(b);
  const REACH = b.upper + b.fore;
  const SHOULDER = b.hipY + b.torso - jointY(b);
  const ideal = tip[1] + s * (gy + REACH * 0.92 + SHOULDER);
  const y = feet ?? (tip[1] < 980 ? Math.min(ideal, PLATFORM.y) : FLOOR);
  const up = (y - SHOULDER * s - tip[1]) / s - gy;
  const out = Math.min(0.8 * REACH, Math.max(0.3 * REACH, Math.sqrt(Math.max(0, (0.9 * REACH) ** 2 - up ** 2))));
  return { x: tip[0] + (side === 'L' ? 1 : -1) * s * (jointX(b) + out + gx), y, s, tip, L: side === 'L' ? 1 : 0, R: side === 'R' ? 1 : 0 };
};

/** Amadou (or the teacher, `who`): `spot` puts them somewhere and their chalk on the board, `play` does the rest. */
export const Writer: React.FC<{ f: number; spot: (f: number) => Spot; play: Play; opacity?: number; empty?: boolean; who?: 'amadou' | 'fatimetou'; other?: ActorProps['holdR'] }> = ({ f, spot, play, opacity, empty, who = 'amadou', other }) => {
  const q = spot(f);
  const build = personOf(who).build;
  const writes = then(play, (p, g) => {
    const w = spot(g);
    const tip: Pt = [(w.tip[0] - w.x) / w.s, (w.tip[1] - w.y) / w.s];
    return chalkAt(build, chalkAt(build, p, 'L', tip, w.L), 'R', tip, w.R);
  });
  // The chalk stays in the hand that wrote once it is down; what the other hand holds, it keeps.
  const right = other ? q.R > q.L : q.R >= q.L;
  return <Actor who={who} f={f} play={writes} at={[q.x, q.y]} s={q.s} opacity={opacity} shadow={false} holdL={!empty && !right ? P.chalk : undefined} holdR={!empty && right ? P.chalk : other} />;
};
