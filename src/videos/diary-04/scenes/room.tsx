import React from 'react';
import * as M from '../../../shared/cast/moves';
import type { Side, V2 } from '../../../shared/cast/rig';
import { HAND } from '../../../shared/cast/rig';
import { personOf, Role, then, wristAt } from '../../../shared/diary/actor';
import { handsDown } from '../../../shared/diary/desks';
import { AISLE, Sitter } from '../../../shared/diary/oldroom';

/** M. Brahim's class in ép. 4: who sits where, today, and how a hand gets onto a shutter. */
const { FACE } = M;
export const buildOf = (who: Role) => personOf(who).build;

/** The row under the window. Its third place is empty. */
export const ROW_WHO = ['mariem', 'coumba'] as const;
export const NEAR_WHO = ['sidi', 5, 'amadou'] as const;
/** Where he stands: between the door and the window, within reach of a shutter. */
export const HIS: V2 = [245, AISLE.y];
/** Where his wrist is when his hand is flat on it, and how the hand lies. */
export const HOLD: V2 = [488, 822];
export const FLAT = { w: -14, out: 24 } as const;
/** The hand's shade on the shutter, so that it touches it: behind him, in the aisle. */
export const Touch: React.FC<{ k?: number }> = ({ k = 1 }) => (k <= 0 ? null : <path d={`M ${HOLD[0] - 14} ${HOLD[1] + 26} q -6 -46 22 -78 q 22 -34 44 -26 q 22 10 6 44 q -16 40 -34 66 Z`} fill="#123549" opacity={0.42 * k} />);

/** A play for somebody at a desk: hands on it, a face at rest. */
export const seated = (who: Role, cues: M.Cue[], seed: number, base: M.Move = FACE.calm) => M.act(buildOf(who), [{ at: -90, do: handsDown }, ...cues], { seed, base });

type More = (i: number) => Partial<Sitter>;
/** The two rows, each playing its cues: `cues(i)` 0–1 the row's, 2–4 the nearer one's. */
export const useClass = (cues: (i: number) => M.Cue[], deps: React.DependencyList, more: More = () => ({})): { row: (Sitter | null)[]; nearer: Sitter[] } => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const plays = React.useMemo(() => [...ROW_WHO, ...NEAR_WHO].map((who, i) => seated(who, cues(i), i * 3 + 4)), deps);
  return {
    row: [...ROW_WHO.map((who, i) => ({ who, play: plays[i], ...more(i) })), null],
    nearer: NEAR_WHO.map((who, i) => ({ who, play: plays[i + 2], ...more(i + 2) })),
  };
};

/** A hand kept at a point of the stage, for somebody whose feet are at `at`: `to` where, `k` how much of the way there it is. */
export const holding = (who: Role, play: M.Play, side: Side, at: V2 | ((f: number) => V2), to: V2 | ((f: number) => V2), o: { k?: (f: number) => number; s?: number; h?: number[]; w?: number; flex?: 1 | -1; flip?: number } = {}): M.Play =>
  then(play, (p, f) => {
    const [ax, ay] = typeof at === 'function' ? at(f) : at;
    const [tx, ty] = typeof to === 'function' ? to(f) : to;
    const s = o.s ?? AISLE.s;
    return wristAt(buildOf(who), p, side, [(tx - ax) / s, (ty - ay) / s], { k: o.k?.(f) ?? 1, h: o.h ?? HAND.flat, w: o.w ?? FLAT.w, flex: o.flex ?? -1, flip: o.flip ?? 1 });
  });
