import React from 'react';
import { HandShape, Skin, V2, at, n1, rad } from './rig';

/**
 * A hand from its numbers (rig.ts, HandShape): the wrist at 0,0, the fingers
 * pointing down, the thumb on the left. `under` is drawn beneath the fingers
 * and over the palm: what the hand holds.
 */
const WIDTH = [12.5, 11, 11.4, 11, 9.6];
const BASE: V2[] = [[-11, 13], [-11, 33], [-3.6, 35.5], [4, 34.5], [11, 31]];

export const HandArt: React.FC<{ shape: HandShape; skin: Skin; under?: React.ReactNode }> = ({ shape, skin, under }) => {
  const finger = (i: number) => {
    const [a, l, bend] = [shape[i * 3], shape[i * 3 + 1], shape[i * 3 + 2]];
    const p0 = BASE[i];
    const p1: V2 = [p0[0] + Math.sin(rad(a)) * l * 0.54, p0[1] + Math.cos(rad(a)) * l * 0.54];
    // the thumb and a curling finger bend towards the palm
    const a2 = a + bend * (i === 0 ? 1 : i > 2 ? -1 : 1) * (i === 0 ? 1 : 0.9);
    const p2: V2 = [p1[0] + Math.sin(rad(a2)) * l * 0.46, p1[1] + Math.cos(rad(a2)) * l * 0.46];
    return `M ${at(p0)} L ${at(p1)} L ${at(p2)}`;
  };
  const palm = 'M -9 -4 C -17 6 -18 20 -16.5 33 C -13 40 12 40 16 32 C 18 18 14 4 9 -4 Z';
  const line = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const fingers = [4, 3, 2, 1];
  return (
    <g>
      <path d={palm} fill={skin.line} stroke={skin.line} strokeWidth="4.6" strokeLinejoin="round" />
      {fingers.map((i) => (
        <path key={i} d={finger(i)} {...line} stroke={skin.line} strokeWidth={WIDTH[i] + 4.6} />
      ))}
      <path d={palm} fill={skin.base} />
      {fingers.map((i) => (
        <React.Fragment key={i}>
          <path d={finger(i)} {...line} stroke={skin.shade} strokeWidth={WIDTH[i] + 2} />
          <path d={finger(i)} {...line} stroke={i === 4 ? skin.base : skin.base} strokeWidth={WIDTH[i] - 0.6} />
        </React.Fragment>
      ))}
      <path d="M -12 28 C -8 36 10 36 13 28 L 11 12 L -11 12 Z" fill={skin.base} />
      {under}
      <path d={finger(0)} {...line} stroke={skin.line} strokeWidth={WIDTH[0] + 4.2} opacity="0.85" />
      <path d={finger(0)} {...line} stroke={skin.base} strokeWidth={WIDTH[0]} />
      <ellipse cx={-8} cy={n1(15)} rx="8.5" ry="10" fill={skin.base} />
      <path d="M -2 20 Q 4 25 9 21" {...line} stroke={skin.shade} strokeWidth="2" opacity="0.6" />
    </g>
  );
};
