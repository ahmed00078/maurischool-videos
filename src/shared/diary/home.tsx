import React from 'react';
import { AbsoluteFill } from 'remotion';
import { n1 } from '../cast/rig';
import { useLang } from '../lang';
import { Goat, GoatState } from '../ui/goat';
import { Courtyard } from '../ui/places';
import { INK, Layer } from './stage';

/**
 * Sidi's home: the family courtyard of « La chèvre a encore frappé » (the same
 * goat lives there), with its washing on the line. Placed in the French
 * order and mirrored in Arabic, like the rest of the diary's stage.
 */
export const HomeYard: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { rtl } = useLang();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: rtl ? '-1 1' : undefined }}><Courtyard /></AbsoluteFill>
      <Layer>{children}</Layer>
    </AbsoluteFill>
  );
};

/** The goat standing in the yard, her hooves on `y`, `w` wide. */
export const YardGoat: React.FC<{ x: number; y: number; w: number; state?: GoatState }> = ({ x, y, w, state }) => (
  <g transform={`translate(${n1(x)} ${n1(y - (580 / 600) * w)})`}><Goat width={w} state={state} /></g>
);

/** Where the line is tied, and how low it hangs in the middle. */
const LINE = { x0: -260, y0: 700, x1: 1340, y1: 690, sag: 66 };
export const lineAt = (x: number) => {
  const t = (x - LINE.x0) / (LINE.x1 - LINE.x0);
  return LINE.y0 + (LINE.y1 - LINE.y0) * t + LINE.sag * 4 * t * (1 - t);
};
const Peg: React.FC<{ x: number; y: number }> = ({ x, y }) => <path d={`M ${x - 5} ${y - 17} h 10 l 3 38 h -5 l -3 -22 l -3 22 h -5 Z`} fill="#e9c06a" stroke="#7b5518" strokeWidth="2.4" strokeLinejoin="round" />;

/**
 * Washing on a line across the yard: a boubou, a towel, a melhfa and a small
 * shirt. `wind` (0 to 1) moves it; at 0 it hangs as if it were painted.
 */
export const Washing: React.FC<{ f: number; wind?: number }> = ({ f, wind = 0 }) => {
  const swing = (k: number) => n1(Math.sin(f / 9 + k * 1.7) * 7 * wind);
  const hang = (x: number, k: number, w: number, node: React.ReactNode) => (
    <g key={k}>
      <g transform={`translate(${x} ${n1(lineAt(x))}) rotate(${swing(k)})`} stroke={INK} strokeWidth="3.6" strokeLinejoin="round">{node}</g>
      <Peg x={x - w} y={lineAt(x - w)} />
      <Peg x={x + w} y={lineAt(x + w)} />
    </g>
  );
  return (
    <g>
      <path d={`M ${LINE.x0} ${LINE.y0} Q ${(LINE.x0 + LINE.x1) / 2} ${(LINE.y0 + LINE.y1) / 2 + LINE.sag * 2} ${LINE.x1} ${LINE.y1}`} fill="none" stroke="#6b5a48" strokeWidth="5" />
      {hang(128, 0, 104, (
        <>
          <path d="M -150 6 L -96 -4 Q 0 26 96 -4 L 150 6 L 150 196 Q 118 208 104 188 L 108 386 Q 0 404 -108 386 L -104 188 Q -118 208 -150 196 Z" fill="#6fb1e2" />
          <path d="M -44 8 Q 0 40 44 8 M 0 28 V 150 M -58 62 h 38 v 52 h -38 Z" fill="none" stroke="#f2d27a" strokeWidth="6" />
          <path d="M -72 180 V 384 M -26 210 V 392 M 26 210 V 392 M 72 180 V 384" fill="none" stroke="#4c8fc4" strokeWidth="4" />
        </>
      ))}
      {hang(408, 1, 58, (
        <>
          <path d="M -80 0 Q 0 6 80 0 V 236 Q 0 242 -80 236 Z" fill="#fff6e4" />
          <path d="M -80 176 H 80 M -80 198 H 80" stroke="#d6322c" strokeWidth="9" />
        </>
      ))}
      {hang(676, 2, 104, (
        <>
          <path d="M -132 2 Q 0 16 132 -2 V 404 Q 66 416 0 404 T -132 408 Z" fill="#c2456b" />
          <path d="M -92 10 V 400 M -38 12 V 402 M 30 10 V 404 M 88 4 V 402" fill="none" stroke="#9b3052" strokeWidth="4" />
          {[[-104, 70], [-60, 150], [-12, 78], [48, 168], [102, 84], [-108, 238], [-20, 262], [60, 306], [106, 226], [-66, 336], [14, 372]].map(([x, y], i) => <path key={i} d={`M ${x} ${y - 14} l 4 10 l 10 4 l -10 4 l -4 10 l -4 -10 l -10 -4 l 10 -4 Z`} fill="#ffd9a8" stroke="none" />)}
        </>
      ))}
      {hang(934, 3, 46, (
        <>
          <path d="M -48 -2 Q 0 16 48 -2 L 92 30 L 70 74 L 52 62 V 178 H -52 V 62 L -70 74 L -92 30 Z" fill="#fffdf6" />
          <path d="M -52 92 H 52 M -52 116 H 52" stroke="#e2553f" strokeWidth="10" />
        </>
      ))}
    </g>
  );
};

/** A paper windmill on a stick in the sand. `turn` in degrees. */
export const Windmill: React.FC<{ x: number; y: number; s?: number; turn?: number }> = ({ x, y, s = 1, turn = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth="3.4" strokeLinejoin="round">
    <ellipse cx="6" cy="2" rx="44" ry="9" fill="#b98f55" stroke="none" opacity="0.5" />
    <path d="M -5 0 V -210 H 5 V 0 Z" fill="#fff6e4" />
    <g transform={`translate(0 -214) rotate(${n1(turn)})`}>
      {['#e2553f', '#ffcf5c', '#2f8f5b', '#2f6fc4'].map((c, k) => <path key={c} d="M 0 0 L 0 -82 Q 46 -70 50 -30 Z" fill={c} transform={`rotate(${k * 90})`} />)}
      <circle r="9" fill="#fff" />
    </g>
  </g>
);

/** One small feather; its middle at (x, y). */
export const Feather: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${s})`} strokeLinejoin="round">
    <path d="M -34 4 Q -14 -20 34 -12 Q 20 16 -22 12 Z" fill="#fffaf0" stroke="#8d8273" strokeWidth="2.8" />
    <path d="M -48 9 Q -10 2 28 -9 M -4 0 l 7 -11 M 8 -3 l 8 -9 M -12 3 l 10 7 M 2 0 l 11 6" fill="none" stroke="#8d8273" strokeWidth="2.4" strokeLinecap="round" />
  </g>
);
