import React from 'react';
import { act, Cue, FACE, Move, Play } from '../cast/moves';
import { Actor, personOf, Role } from './actor';

/**
 * The class on its feet, in front of the board: six of them in a row, facing
 * us. At their desks, seen from the board, they are in desks.tsx.
 */

/** Six of the class, nearer to us than the board, from the first row's left to its right: two leads we met, one we know, three we do not. */
export const CLASS: Role[] = ['sidi', 2, 'mariem', 5, 'coumba', 0];
/** Their places: three either side of whoever stands in the middle. */
export const IN_CLASS = [84, 234, 384, 696, 846, 996] as const;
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

/** One of the class right in front of us, from the chest up: where their feet are for the middle of the face to be at (x, y). */
export const NEAR_S = 2.1;
export const near = (who: Role, x: number, y = 1470, s = NEAR_S): [number, number] => {
  const b = personOf(who).build;
  return [x, y + (b.hipY + b.torso + b.headUp) * s];
};
