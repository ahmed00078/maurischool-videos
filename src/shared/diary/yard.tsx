import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { Prop } from '../cast/figure';
import { act, FACE, Play, read } from '../cast/moves';
import { tea } from '../cast/props';
import { n1 } from '../cast/rig';
import { Actor, personOf } from './actor';
import { openBook } from './books';
import { WallClock } from './desks';
import { INK, Layer } from './stage';

/**
 * The school seen from its courtyard: two floors of windows, a class behind
 * each, the clock on the roof, the tree, and under it Ammi Mahmoud on his
 * chair, who sees everything.
 */
/** The windows, left to right, the upper floor first: the corner of each. */
export const WINDOWS: [number, number][] = [0, 1].flatMap((r) => [0, 1, 2, 3].map((c): [number, number] => [92 + c * 232, 690 + r * 268]));
const WIN = { w: 186, h: 176 };
export const GROUND = 1270;
export const TREE = { x: 214, y: 1210 };
/** Where Ammi Mahmoud sits. */
export const CHAIR = { x: 262, y: 1500, s: 0.62 };

const PAIRS: [number, number][] = [[0, 3], [4, 1], [6, 7], [2, 5], [1, 6], [5, 0], [3, 2], [7, 4]];
/** A class behind its window: two of them, and their books going up at `open`. */
const Behind: React.FC<{ i: number; f: number; open: number }> = ({ i, f, open }) => {
  const plays = React.useMemo(() => PAIRS[i].map((who, k): Play => act(personOf(who).build, [
    { at: -60, do: [FACE.calm, { yaw: k ? -0.3 : 0.3, lx: k ? -0.5 : 0.5 }] },
    { at: open + k * 4, dur: 14, ease: 'lively', do: [read('R', 0.42), FACE.happy, { open: 0, yaw: 0, pitch: 0.24 }] },
  ], { seed: i * 5 + k })), [i, open]);
  return (
    <>
      {PAIRS[i].map((who, k) => {
        const b = personOf(who).build;
        return <Actor key={k} who={who} f={f} play={plays[k]} at={[50 + k * 88, WIN.h + 0.4 * (b.hipY + b.torso * 0.3)]} s={0.4} shadow={false} holdR={f > open + k * 4 + 2 ? openBook((i * 2 + k * 3) % 7) : undefined} />;
      })}
    </>
  );
};

export const School: React.FC<{ f: number; minutes: number; open?: (i: number) => number; children?: React.ReactNode }> = ({ f, minutes, open = () => 1e6, children }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <AbsoluteFill>
      <Layer>
        <defs>
          <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc6e8" /><stop offset="1" stopColor="#e6f3ee" /></linearGradient>
          <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8e2b8" /><stop offset="1" stopColor="#ecc992" /></linearGradient>
          <clipPath id={`c${id}`}><rect width={WIN.w} height={WIN.h} /></clipPath>
        </defs>
        <rect x="-900" y="-700" width="2900" height="2000" fill={`url(#s${id})`} />
        <circle cx="926" cy="498" r="54" fill="#fff4cf" />
        <path d="M 560 380 q 30 -44 84 -20 q 50 -40 92 8 q 56 0 50 40 H 540 q -8 -22 20 -28 Z M 80 470 q 26 -34 66 -16 q 40 -30 74 8 q 40 0 38 32 H 62 q -6 -18 18 -24 Z" fill="#fff" opacity="0.8" />
        {/* the roof's edge, the two floors, the plinth */}
        <rect x="30" y="600" width="1020" height={GROUND - 600} fill={`url(#f${id})`} stroke="#c79a5e" strokeWidth="4" />
        <rect x="12" y="586" width="1056" height="34" rx="5" fill="#2f6f8f" stroke={INK} strokeWidth="3.4" />
        <rect x="30" y="906" width="1020" height="15" fill="#fff4dc" />
        <rect x="30" y={GROUND - 62} width="1020" height="62" fill="#2f8f88" />
        <path d="M 432 588 V 486 Q 540 416 648 486 V 588 Z" fill="#f8e2b8" stroke="#c79a5e" strokeWidth="4" />
        <WallClock x={540} y={522} r={50} minutes={minutes} />
        {WINDOWS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x="-13" y="-13" width={WIN.w + 26} height={WIN.h + 26} rx="5" fill="#2f6f8f" stroke="#1f4f68" strokeWidth="3" />
            <rect width={WIN.w} height={WIN.h} fill="#476f86" />
            <rect width={WIN.w} height={WIN.h * 0.5} fill="#3a5f76" />
            <g clipPath={`url(#c${id})`}><Behind i={i} f={f} open={open(i)} /></g>
            <path d={`M 8 ${WIN.h * 0.5} L 60 8 H 84 L 8 ${WIN.h * 0.78} Z`} fill="#fff" opacity="0.13" />
            <rect x="-21" y={WIN.h + 10} width={WIN.w + 42} height="13" rx="3" fill="#fff4dc" stroke="#d9b184" strokeWidth="2.4" />
          </g>
        ))}
        <rect x="-900" y={GROUND} width="2900" height="1400" fill="#eccd9a" />
        <rect x="-900" y={GROUND} width="2900" height="18" fill="#d8b276" />
        <path d="M 300 1420 q 60 -10 130 0 M 720 1370 q 60 -8 120 0 M 560 1610 q 80 -12 170 0 M 90 1720 q 70 -10 140 0" stroke="#d3ab6e" strokeWidth="7" fill="none" strokeLinecap="round" />
        {children}
      </Layer>
    </AbsoluteFill>
  );
};

/** The tree of the courtyard. `shake` is how much its leaves tremble. */
export const Tree: React.FC<{ f: number; shake?: number }> = ({ f, shake = 0 }) => {
  const q = Math.sin(f * 1.9) * shake * 9 + Math.sin(f / 26) * 4;
  return (
    <g strokeLinejoin="round">
      <ellipse cx={TREE.x + 40} cy="1530" rx="300" ry="34" fill="#b98f55" opacity="0.4" />
      <path d={`M ${TREE.x - 66} 1500 Q ${TREE.x - 40} 1300 ${TREE.x - 70} 1090 L ${TREE.x - 20} 1080 Q ${TREE.x - 6} 1300 ${TREE.x + 2} 1504 Z`} fill="#8a5a34" stroke="#5c391c" strokeWidth="4" />
      <path d={`M ${TREE.x - 40} 1180 Q ${TREE.x + 30} 1120 ${TREE.x + 90} 1070`} stroke="#8a5a34" strokeWidth="24" fill="none" strokeLinecap="round" />
      <g transform={`translate(${n1(q)} ${n1(Math.cos(f * 2.3) * shake * 5)})`} stroke="#33683a" strokeWidth="4">
        <path d={`M ${TREE.x - 310} 1040 Q ${TREE.x - 330} 930 ${TREE.x - 210} 910 Q ${TREE.x - 170} 800 ${TREE.x - 40} 820 Q ${TREE.x + 70} 760 ${TREE.x + 140} 860 Q ${TREE.x + 262} 870 ${TREE.x + 256} 984 Q ${TREE.x + 264} 1090 ${TREE.x + 130} 1094 Q ${TREE.x + 30} 1150 ${TREE.x - 90} 1106 Q ${TREE.x - 250} 1150 ${TREE.x - 310} 1040 Z`} fill="#5d9b59" />
        <path d={`M ${TREE.x - 306} 1046 Q ${TREE.x - 200} 1100 ${TREE.x - 90} 1040 Q ${TREE.x + 40} 1096 ${TREE.x + 130} 1030 Q ${TREE.x + 210} 1040 ${TREE.x + 252} 1000 Q ${TREE.x + 250} 1088 ${TREE.x + 130} 1092 Q ${TREE.x + 30} 1148 ${TREE.x - 90} 1104 Q ${TREE.x - 246} 1146 ${TREE.x - 306} 1046 Z`} fill="#4b8449" stroke="none" />
        <path d={`M ${TREE.x - 190} 926 Q ${TREE.x - 150} 826 ${TREE.x - 40} 836 Q ${TREE.x + 60} 780 ${TREE.x + 126} 868 Q ${TREE.x + 40} 850 ${TREE.x - 20} 890 Q ${TREE.x - 110} 870 ${TREE.x - 190} 926 Z`} fill="#77b26f" stroke="none" />
        <path d={`M ${TREE.x - 200} 960 q 40 -60 110 -30 M ${TREE.x + 10} 900 q 60 -30 100 20 M ${TREE.x - 60} 1040 q 60 30 120 -10 M ${TREE.x + 130} 1010 q 40 10 60 -30`} fill="none" stroke="#7fb876" strokeWidth="9" strokeLinecap="round" />
      </g>
    </g>
  );
};

/** One bird, its wings at `flap` (radians), about 80 across. */
export const Bird: React.FC<{ x: number; y: number; s?: number; flap: number; rot?: number }> = ({ x, y, s = 1, flap, rot = 0 }) => {
  const w = Math.sin(flap);
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${s})`} stroke="#33302c" strokeWidth="3" strokeLinejoin="round">
      <path d={`M 2 -2 Q 6 ${-30 * w - 6} -14 ${-52 * w - 4} Q -22 ${-24 * w} -16 2 Z`} fill="#9b8f80" />
      <path d="M -40 2 L -62 -8 L -56 10 Z" fill="#6f665b" />
      <path d="M -44 4 Q -20 -18 14 -12 Q 34 -14 34 0 Q 20 20 -10 18 Q -34 16 -44 4 Z" fill="#cfc3b2" />
      <path d="M 33 -4 L 50 0 L 33 5 Z" fill="#f0a63a" />
      <path d={`M 6 0 Q 10 ${-34 * w - 4} -8 ${-58 * w - 2} Q -20 ${-26 * w} -14 4 Z`} fill="#b3a797" />
      <circle cx="22" cy="-5" r="2.6" fill="#1d1a2b" stroke="none" />
    </g>
  );
};

/** Ammi Mahmoud's glass, and what is in it `up` pixels above its rim, all in one piece, before it falls back in. */
export const teaUp = (up: number): Prop => (o) => {
  const glass = tea(o);
  if (up <= 1) return glass;
  return {
    under: (
      <>
        {glass.under}
        <g transform={o.level}>
          <path d="M -14 -24 L -12 15 Q 0 20 12 15 L 14 -24 Z" fill="#e9eef0" />
          <g transform={`translate(0 ${n1(-up)}) translate(0 -44) scale(1.5) translate(0 44)`} fill="#b4601d" stroke="#7c3d0d" strokeWidth="2">
            <path d="M -15 -34 Q -20 -56 -4 -60 Q 6 -72 14 -56 Q 22 -40 12 -28 Q -4 -18 -15 -34 Z" />
            <circle cx="-22" cy="-66" r="4.4" /><circle cx="24" cy="-74" r="5.4" />
          </g>
        </g>
      </>
    ),
  };
};

/** The plastic chair of every guard. Its seat is at 0,0. */
export const Chair: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#e9edf0" stroke="#8d99a5" strokeWidth="4" strokeLinejoin="round">
    <path d="M -108 -250 Q 0 -286 108 -250 L 96 14 H -96 Z" />
    <path d="M -60 -230 V -30 M -20 -238 V -26 M 20 -238 V -26 M 60 -230 V -30" stroke="#b9c3cc" strokeWidth="9" />
    <path d="M -112 6 H 112 L 122 40 H -122 Z" />
    <path d="M -112 40 L -126 214 H -104 L -86 40 Z M 112 40 L 126 214 H 104 L 86 40 Z" />
  </g>
);
