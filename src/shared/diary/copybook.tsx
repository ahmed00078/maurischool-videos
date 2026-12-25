import React from 'react';
import type { Prop } from '../cast/figure';
import { blend, n1 } from '../cast/rig';
import type { Bi } from '../lang';
import { useBi, useLang } from '../lang';
import { chalkFont } from '../ui/Chalkboard';
import { BOOKS } from './books';
import { PENS } from './marks';

/**
 * A pupil's copybook: orange, squared paper, a white label with a name on it.
 * Shut, open on finished homework, flat on a desk, and with a neat goat-sized
 * bite out of its corner; and what the goat keeps of it.
 */
const COVER = { base: '#ee7f2d', spine: '#b9560f', line: '#5e2c0a' };
const GRID = '#a9c4e4';

/** Handwriting inside a drawing: it reads the right way round on a stage mirrored in Arabic. Its middle is at (x, y). */
export const Word: React.FC<{ text: Bi; x: number; y: number; size: number; fill?: string }> = ({ text, x, y, size, fill = PENS.blue }) => {
  const bi = useBi();
  const { lang, rtl } = useLang();
  return <text transform={`translate(${x} ${y})${rtl ? ' scale(-1 1)' : ''}`} textAnchor="middle" fontFamily={chalkFont(lang)} fontWeight="700" fontSize={size} fill={fill} direction={rtl ? 'rtl' : 'ltr'} stroke="none">{bi(text)}</text>;
};

/** Little squares in a w × h box. */
const Squares: React.FC<{ w: number; h: number; step?: number; ink?: string }> = ({ w, h, step = 12, ink = GRID }) => {
  let d = '';
  for (let x = step; x < w; x += step) d += `M ${x} 0 V ${h} `;
  for (let y = step; y < h; y += step) d += `M 0 ${y} H ${w} `;
  return <path d={d} stroke={ink} strokeWidth="1.5" fill="none" opacity="0.85" />;
};

/** The edge a goat leaves, from (w - a, 0) round to (w, b): four bites, one after the other. */
const bitten = (w: number, a: number, b: number) => {
  const p = [[w - a, 0], [w - a * 0.86, b * 0.42], [w - a * 0.52, b * 0.72], [w - a * 0.2, b * 0.86], [w, b]];
  return p.slice(1).map(([x, y], i) => { const r = Math.hypot(x - p[i][0], y - p[i][1]) * 0.56; return `A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ');
};

/** Shut, its cover to us, w × h with its corner at 0,0. */
export const CopyCover: React.FC<{ w?: number; h?: number; name?: Bi }> = ({ w = 116, h = 150, name }) => (
  <g strokeLinejoin="round">
    <rect x="5" y="5" width={w} height={h} rx="6" fill="#fffaf0" stroke={COVER.line} strokeWidth="2.4" />
    <rect width={w} height={h} rx="6" fill={COVER.base} stroke={COVER.line} strokeWidth="3" />
    <rect width={w * 0.13} height={h} rx="4" fill={COVER.spine} stroke={COVER.line} strokeWidth="2.2" />
    <rect x={w * 0.24} y={h * 0.2} width={w * 0.64} height={h * 0.32} rx="5" fill="#fffaf0" stroke={COVER.line} strokeOpacity="0.5" strokeWidth="1.8" />
    {name ? <Word text={name} x={w * 0.56} y={h * 0.43} size={h * 0.24} /> : null}
    <path d={`M ${w * 0.3} ${h * 0.72} H ${w * 0.82} M ${w * 0.3} ${h * 0.82} H ${w * 0.66}`} stroke="#fff" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" />
  </g>
);

/** Open on two pages of finished homework, 212 × 136, its middle at 0,0. `bite`: the far corner is gone. */
export const CopyOpen: React.FC<{ bite?: boolean }> = ({ bite }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const [w, h] = [106, 136];
  const edge = (k: number, m: number) => (bite ? `M 0 0 H ${w + m - 54 * k} ${bitten(w + m, 54 * k, 60 * k)} V ${h} H 0 Z` : `M 0 0 H ${w + m} V ${h} H 0 Z`);
  return (
    <g transform={`translate(0 ${-h / 2})`} strokeLinejoin="round">
      <defs><clipPath id={id}><path d={edge(1, 0)} /></clipPath></defs>
      <path d={`M 0 -5 H ${-w - 7} V ${h + 5} H 0 Z`} fill={COVER.base} stroke={COVER.line} strokeWidth="3" />
      <path d={bite ? `M 0 -5 H ${w - 45} ${bitten(w + 7, 52, 62)} V ${h + 5} H 0 Z` : `M 0 -5 H ${w + 7} V ${h + 5} H 0 Z`} fill={COVER.base} stroke={COVER.line} strokeWidth="3" />
      <path d={`M 0 0 H ${-w} V ${h} H 0 Z`} fill="#fffdf6" stroke="#9aa6bb" strokeWidth="1.8" />
      <g transform={`translate(${-w} 0)`}><Squares w={w} h={h} /></g>
      <path d={edge(1, 0)} fill="#fffdf6" stroke="#9aa6bb" strokeWidth="1.8" />
      <g clipPath={`url(#${id})`}>
        <Squares w={w} h={h} />
        <path d="M 10 30 q 8 -9 15 0 t 15 0 t 15 0 t 15 0 M 10 54 q 8 -9 15 0 t 15 0 t 15 0 t 15 0 t 15 0 M 10 78 q 8 -9 15 0 t 15 0 t 15 0 t 15 0 M 10 102 q 8 -9 15 0 t 15 0 t 15 0 t 15 0 t 15 0" fill="none" stroke={PENS.blue} strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M -96 30 q 8 -9 15 0 t 15 0 t 15 0 t 15 0 t 15 0 M -96 54 q 8 -9 15 0 t 15 0 t 15 0 t 15 0 M -96 78 q 8 -9 15 0 t 15 0 t 15 0 t 15 0 t 15 0 M -96 102 q 8 -9 15 0 t 15 0 t 15 0" fill="none" stroke={PENS.blue} strokeWidth="4" strokeLinecap="round" />
      <path d="M -100 14 H -40" stroke={PENS.red} strokeWidth="3.4" strokeLinecap="round" />
      <path d={`M 0 -4 V ${h + 4}`} stroke={COVER.line} strokeOpacity="0.55" strokeWidth="3" />
    </g>
  );
};

/** Held in a hand, upright: open on the homework, or shut. `dx` slides it along its lower edge: held by a corner. */
export const copybook = (o: { bite?: boolean; shut?: boolean; k?: number; rot?: number; dx?: number; name?: Bi } = {}): Prop => ({ level }) => {
  const { bite, shut, k = 1, rot = 0, dx = 0, name } = o;
  return { behind: <g transform={level}><g transform={`rotate(${n1(rot)}) scale(${k}) translate(${n1(dx)} -58)`}>{shut ? <g transform="translate(-58 -75)"><CopyCover name={name} /></g> : <CopyOpen bite={bite} />}</g></g> };
};

/** Shut and flat on a desk, seen from in front of it: the label reads upside up. The middle of its near edge is at 0,0. */
export const FlatCopy: React.FC<{ name?: Bi }> = ({ name }) => (
  <g strokeLinejoin="round">
    <path d="M -92 0 L -78 -56 H 78 L 92 0 V 12 H -92 Z" fill="#fffaf0" stroke={COVER.line} strokeWidth="2.6" />
    <path d="M -92 0 L -78 -56 H 78 L 92 0 Z" fill={COVER.base} stroke={COVER.line} strokeWidth="2.8" />
    <path d="M -92 0 L -78 -56 H -64 L -75 0 Z" fill={COVER.spine} />
    <path d="M -52 -8 L -46 -46 H 58 L 66 -8 Z" fill="#fffaf0" stroke={COVER.line} strokeOpacity="0.5" strokeWidth="1.8" />
    {name ? <g transform="translate(8 -15) scale(1 0.72)"><Word text={name} x={0} y={0} size={46} /></g> : null}
  </g>
);

/** The pile on her desk, `n` copybooks high, each a little out of line. The middle of its foot is at 0,0. */
export const CopyPile: React.FC<{ n: number }> = ({ n }) => (
  <g strokeLinejoin="round">
    {Array.from({ length: n }, (_, i) => {
      const { cover } = BOOKS[(i * 3 + 1) % 7];
      const dx = [0, 5, -4, 3, -6, 2, 6, -3][i % 8];
      const y = -i * 13;
      const w = 74 + ((i * 5) % 3) * 3;
      return (
        <g key={i} transform={`translate(${dx} ${y})`}>
          <path d={`M ${-w} 0 V -13 H ${w} V 0 Z`} fill="#fffaf0" stroke={blend(cover, '#160d1c', 0.55)} strokeWidth="2.4" />
          <path d={`M ${-w} -9 V -13 H ${w} V -9 Z M ${-w} 0 V -4 H ${w} V 0 Z`} fill={cover} />
          {i === n - 1 ? <path d={`M ${-w} -13 L ${-w + 16} -46 H ${w - 16} L ${w} -13 Z`} fill={cover} stroke={blend(cover, '#160d1c', 0.55)} strokeWidth="2.6" /> : null}
        </g>
      );
    })}
  </g>
);

/** Squared paper in the goat's mouth: bitten on at 0,0, `left` (0 to 1) of it still sticking out. */
export const Scrap: React.FC<{ left?: number }> = ({ left = 1 }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const w = 14 + 96 * left;
  const d = `M -6 -20 L ${w - 14} -26 l 8 8 l -7 9 l 12 7 l -9 10 l 9 9 L ${w - 18} 26 L -6 22 Z`;
  return (
    <g strokeLinejoin="round">
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill="#fffdf6" stroke="#8d97ab" strokeWidth="2.4" />
      <g clipPath={`url(#${id})`}>
        <g transform="translate(-6 -28)"><Squares w={130} h={60} step={11} /></g>
        <path d="M 8 -4 q 7 -8 13 0 t 13 0 t 13 0 t 13 0 t 13 0 t 13 0 M 6 14 q 7 -8 13 0 t 13 0 t 13 0 t 13 0" fill="none" stroke={PENS.blue} strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
  );
};
