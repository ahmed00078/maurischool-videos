import React from 'react';
import type { Prop } from '../cast/figure';
import { book } from '../cast/props';
import { blend } from '../cast/rig';

/**
 * Seven school books: seven colours, and a picture on each cover instead of a
 * title, so that they are told apart at a glance, in both cuts and with no word
 * on a stage that is mirrored in Arabic. Closed and held up (`schoolBook`),
 * open in somebody's hand (`openBook`), or flat on a desk (<FlatBook>).
 */
type Cover = { cover: string; spine: string; pic: React.ReactNode };
const ink = '#22304a';
const line = { stroke: ink, strokeWidth: 3.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** Each picture is centred on 0,0, about 64 across. */
export const BOOKS: Cover[] = [
  { cover: '#dc4a3d', spine: '#a52e26', pic: <g {...line}><path d="M -24 20 L 4 -26 L 28 20 Z" fill="#ffd45e" /><circle cx="-13" cy="-13" r="12" fill="#7cc4f0" /></g> },
  { cover: '#3f9a5a', spine: '#2a6f40', pic: <g {...line}><path d="M -24 24 C -30 -12 2 -30 28 -26 C 30 4 10 28 -24 24 Z" fill="#a9dc6c" /><path d="M -24 24 L 14 -14 M -8 8 L -8 -8 M 2 -2 L 16 0" fill="none" /></g> },
  { cover: '#2f6fc4', spine: '#1f4d8f', pic: <g {...line}><circle r="27" fill="#8fd3f4" /><path d="M -20 -14 Q -8 -24 2 -16 Q 6 -6 -6 -2 Q -14 8 -20 -2 Z M 6 4 Q 20 -2 22 8 Q 14 22 6 18 Z" fill="#7cc06a" strokeWidth="2.4" /></g> },
  { cover: '#f08a24', spine: '#bd6413', pic: <g {...line}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-17" rx="10" ry="13" fill="#fff3d0" transform={`rotate(${a})`} />)}<circle r="9" fill="#f6c445" /></g> },
  { cover: '#7a4bb0', spine: '#56308a', pic: <g {...line}><path d="M -9 -26 H 9 V -14 C 30 -4 24 26 8 28 H -8 C -24 26 -30 -4 -9 -14 Z" fill="#f0b878" /><path d="M -21 2 l 8 7 l 8 -7 l 8 7 l 8 -7 l 9 7" fill="none" /></g> },
  { cover: '#1fa5a8', spine: '#127679', pic: <g {...line}><path d="M 12 0 L 30 -15 V 15 Z" fill="#ffb84d" /><path d="M -30 0 C -20 -22 8 -22 18 0 C 8 22 -20 22 -30 0 Z" fill="#ffd45e" /><circle cx="-16" cy="-4" r="2.4" fill={ink} /></g> },
  { cover: '#d9568f', spine: '#a5366a', pic: <g {...line}><path d="M -19 -2 V 25 H 19 V -2 Z" fill="#fff3d0" /><path d="M -28 0 L 0 -27 L 28 0 Z" fill="#e8604c" /><path d="M -6 25 V 8 H 6 V 25" fill="#8a5a34" /></g> },
];

/** Closed, its cover to us, held in a hand. The picture is above the fingers. */
export const schoolBook = (i: number, k = 1): Prop => {
  const { cover, spine, pic } = BOOKS[i];
  const [w, h] = [128 * k, 168 * k];
  return book({ cover, spine, w, h, rot: 0, mark: <g transform={`translate(${w * 0.57} ${h * 0.37}) scale(${k})`}><circle r="41" fill="#fffaf0" stroke={blend(cover, '#160d1c', 0.4)} strokeWidth="2.6" />{pic}</g> });
};

/** Open, seen from behind: both covers, the back between them, a hint of the pages over the top. */
export const openBook = (i: number): Prop => {
  const { cover, spine, pic } = BOOKS[i];
  const edge = blend(cover, '#160d1c', 0.55);
  return ({ level }) => ({
    behind: (
      <g transform={level}>
        <g transform="translate(0 -104)" strokeLinejoin="round">
          <path d="M -92 -8 Q -46 -22 0 -6 Q 46 -22 92 -8 V 12 H -92 Z" fill="#fffaf0" stroke={edge} strokeWidth="2.4" />
          <path d="M -7 4 L -98 -6 V 130 L -7 144 Z M 7 4 L 98 -6 V 130 L 7 144 Z" fill={cover} stroke={edge} strokeWidth="3" />
          <path d="M -9 3 H 9 V 145 H -9 Z" fill={spine} stroke={edge} strokeWidth="2.4" />
          <g transform="translate(54 54) scale(0.72)"><circle r="41" fill="#fffaf0" stroke={edge} strokeWidth="2.6" />{pic}</g>
        </g>
      </g>
    ),
  });
};

/**
 * Open and flat on a desk, seen from the board: the pages lie back, and only
 * the rim of the cover shows its colour. `leaf` (0 to 1) is a page on its way
 * from one side to the other. The middle of the near edge is at 0,0. `look`
 * gives it another cover than one of the seven.
 */
export const FlatBook: React.FC<{ i?: number; look?: { cover: string; spine: string }; leaf?: number; shut?: boolean }> = ({ i = 0, look, leaf, shut }) => {
  const { cover, spine } = look ?? BOOKS[i];
  const edge = blend(cover, '#160d1c', 0.55);
  if (shut) {
    return (
      <g strokeLinejoin="round">
        <path d="M -56 0 L -48 -40 H 48 L 56 0 V 11 H -56 Z" fill="#fffaf0" stroke={edge} strokeWidth="2.4" />
        <path d="M -56 0 L -48 -40 H 48 L 56 0 Z" fill={cover} stroke={edge} strokeWidth="2.6" />
        <path d="M -56 0 L -48 -40 H -38 L -44 0 Z" fill={spine} />
      </g>
    );
  }
  const a = (leaf ?? 0) * Math.PI;
  const [tx, ty] = [-Math.cos(a) * 78, -Math.sin(a) * 62];
  return (
    <g strokeLinejoin="round">
      <path d="M -94 8 L -78 -48 H 78 L 94 8 Z" fill={cover} stroke={edge} strokeWidth="2.8" />
      <path d="M 0 0 Q -44 -12 -86 1 L -72 -43 Q -36 -54 0 -44 Q 36 -54 72 -43 L 86 1 Q 44 -12 0 0 Z" fill="#fffaf0" stroke="#a99f8a" strokeWidth="2.2" />
      <path d="M 0 0 V -44" stroke="#b9ab8e" strokeWidth="2.6" />
      <path d="M -66 -8 Q -40 -16 -14 -8 M -62 -20 Q -38 -28 -14 -20 M -58 -32 Q -36 -40 -14 -32 M 66 -8 Q 40 -16 14 -8 M 62 -20 Q 38 -28 14 -20" stroke="#a9b1c6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <rect x="18" y="-41" width="36" height="12" rx="2" fill={blend(cover, '#ffffff', 0.6)} transform="skewX(-6)" />
      {leaf !== undefined && leaf > 0 && leaf < 1 ? <path d={`M 0 0 Q ${tx * 0.45} ${ty * 1.05 - 8} ${tx} ${ty} L ${tx * 0.86} ${ty - 42} Q ${tx * 0.4} ${ty * 1.05 - 52} 0 -44 Z`} fill="#ffffff" stroke="#a99f8a" strokeWidth="2.2" /> : null}
    </g>
  );
};
