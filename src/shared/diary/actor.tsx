import React from 'react';
import { EXTRAS } from '../cast/extras';
import { Figure, FigureProps, Person } from '../cast/figure';
import type { Play } from '../cast/moves';
import { CAST, Who } from '../cast/people';
import { Build, HAND, mixPose, Pose, reach, reachArm, reachNear, Side, sgn, solve, V2 } from '../cast/rig';
import { useLang } from '../lang';

/**
 * The cast (shared/cast) on the classroom's stage (stage.tsx).
 *
 * An <Actor> stands with its feet at a point of the stage, inside a <Layer>:
 * it is placed and posed in the French order, and in Arabic the Layer turns
 * the staging round while the person keeps their own left and right.
 */

/** Somebody by name, one of the class's background pupils by number, or a person drawn for one episode (cast/guests.tsx). */
export type Role = Who | number | Person;
export const personOf = (who: Role): Person => (typeof who === 'object' ? who : typeof who === 'number' ? EXTRAS[who] : CAST[who].person);

export type ActorProps = Omit<FigureProps, 'who' | 'mirrored'> & { who: Role; at: V2; s: number; opacity?: number };
export const Actor: React.FC<ActorProps> = ({ who, at: [x, y], s, opacity, ...figure }) => {
  const { rtl } = useLang();
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})`} opacity={opacity}>
      <Figure who={personOf(who)} mirrored={rtl} {...figure} />
    </g>
  );
};

/** The end of props.tsx's `chalk`, from the wrist, in the hand's own frame. */
const TIP: V2 = [-17.6, 66.6];
/** Which way a hand writing on a board points: up and a little outwards, in degrees from straight down. */
const AIM = 150;
/** From the wrist to the end of the chalk, outwards and up, for that hand. */
export const gripOf = (b: Build): V2 => {
  const t = (AIM * Math.PI) / 180;
  return [b.hand * (TIP[0] * Math.cos(t) + TIP[1] * Math.sin(t)), b.hand * (TIP[0] * Math.sin(t) - TIP[1] * Math.cos(t))];
};

/**
 * A pose with the end of the chalk held in hand `s` at `tip` (from the feet,
 * in the figure's units), `k` of the way there from what the arm was doing.
 */
export const chalkAt = (b: Build, p: Pose, s: Side, tip: V2, k = 1): Pose => {
  if (k <= 0) return p;
  const d = sgn(s);
  const up = { ...p, [`sh${s}`]: 7 } as Pose;
  const S = solve(b, up).S[s];
  const [gx, gy] = gripOf(b);
  const r = reach(b, d * (tip[0] - S[0]) - gx, tip[1] - S[1] + gy, 1);
  const w = ((AIM - (r.a + r.b) + 540) % 360) - 180;
  return mixPose(p, { [`a${s}`]: r.a + d * 0.6 * p.lean, [`b${s}`]: r.b, [`u${s}`]: 1, [`k${s}`]: 1, [`w${s}`]: w, [`flip${s}`]: 1, [`h${s}`]: HAND.pinch, [`sh${s}`]: 7 } as Partial<Pose>, Math.min(1, k));
};

/**
 * A pose with the wrist of hand `s` at `target` (from the feet, in the
 * figure's units), `k` of the way there from what the arm was doing. `flex` is
 * which way the elbow gives when the arm is stretched.
 */
export const wristAt = (b: Build, p: Pose, s: Side, target: V2, o: { k?: number; flex?: 1 | -1; h?: number[]; w?: number; flip?: number; out?: number } = {}): Pose => {
  const { k = 1, flex = -1, h = HAND.flat, w = 0, flip = 1, out = 24 } = o;
  if (k <= 0) return p;
  const d = sgn(s);
  const S = solve(b, p).S[s];
  const [x, y] = [d * (target[0] - S[0]), target[1] - S[1]];
  const r = (Math.hypot(x, y) > 0.66 * (b.upper + b.fore) ? reachArm(b, s, x, y, flex) : reachNear(b, s, x, y, out, 1, flex > 0)) as Record<string, number>;
  return mixPose(p, { ...r, [`a${s}`]: r[`a${s}`] + d * 0.6 * p.lean, [`w${s}`]: w, [`h${s}`]: h, [`flip${s}`]: flip } as Partial<Pose>, Math.min(1, k));
};

/** A play carried on by another: `add` changes the pose of each frame. */
export const then = (play: Play, add: (p: Pose, f: number) => Pose): Play => {
  const seen = new Map<number, Pose>();
  return (f) => {
    const hit = seen.get(f);
    if (hit) return hit;
    const p = add(play(f), f);
    seen.set(f, p);
    return p;
  };
};
