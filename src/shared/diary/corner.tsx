import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { Prop } from '../cast/figure';
import type { Play } from '../cast/moves';
import { n1 } from '../cast/rig';
import type { Side } from '../cast/rig';
import { Goat, GOAT_HEAD, goatHeadPoint, GoatState } from '../ui/goat';
import { CalendarPage, WallCalendar } from '../ui/places';
import { Actor, personOf } from './actor';
import { BOOKS, FlatBook } from './books';
import { CopyPile } from './copybook';
import { HandsOver, SHOWN } from './desks';
import { INK, Layer, useSide } from './stage';

/**
 * The teacher's corner: the side wall of the classroom, her desk against it on
 * the left, and past the desk a window, wide open on the courtyard, whose sill
 * is at the height of a goat's chin. A tear-off calendar hangs in between, so
 * that a scene says its date without a word.
 *
 * She sits behind her desk; whoever has something to explain stands at the end
 * of it, the window right behind them.
 */
export const DESK = { x: 345, y: 1262, w: 640, depth: 86 };
export const WIN = { x: 640, y: 486, w: 376, h: 446 };
const FLOOR_Y = 1668;
/** Her size at the desk, and where the middle of her face is. */
export const HER = { x: 345, s: 1.3 };
const her = personOf('fatimetou').build;
export const HER_FACE: [number, number] = [HER.x, DESK.y - HER.s * (her.torso * SHOWN + her.headUp)];
const HER_FEET: [number, number] = [HER.x, DESK.y + HER.s * (her.hipY + her.torso * (1 - SHOWN))];
/** Where a pupil stands to be asked, and their size: clear of the desk, their hair no higher than the window's sill. */
export const ASKED = { x: 800, y: 1850, s: 1.3 };
const CALENDAR = { x: 482, y: 628, w: 128 };
/** Her diary's cover, for a book lying open on the desk. */
const DIARY = { cover: '#f6c445', spine: '#d9962a' };

/** The courtyard, from inside: what is behind it stands in it. */
const Outside: React.FC<{ id: string; children?: React.ReactNode }> = ({ id, children }) => {
  const { x, y, w, h } = WIN;
  return (
    <g clipPath={`url(#o${id})`}>
      <rect x={x} y={y} width={w} height={h} fill={`url(#s${id})`} />
      <circle cx={x + 74} cy={y + 78} r="34" fill="#fff7df" />
      <path d={`M ${x + 150} ${y + 96} q 18 -30 56 -14 q 34 -26 62 8 q 34 0 30 26 H ${x + 146} q -8 -14 4 -20 Z`} fill="#fff" opacity="0.8" />
      <rect x={x} y={y + 268} width={w} height={h} fill="#f0d6a6" />
      <rect x={x} y={y + 214} width={w} height="62" fill="#e9c99a" />
      <rect x={x} y={y + 206} width={w} height="12" fill="#f6e2be" />
      <rect x={x + 306} y={y + 150} width="18" height="136" fill="#8a5a34" />
      <path d={`M ${x + 232} ${y + 146} Q ${x + 214} ${y + 62} ${x + 300} ${y + 54} Q ${x + 404} ${y + 40} ${x + 412} ${y + 128} Q ${x + 392} ${y + 186} ${x + 310} ${y + 178} Q ${x + 246} ${y + 184} ${x + 232} ${y + 146} Z`} fill="#5d9b59" />
      {children}
    </g>
  );
};

/** The goat at the window, `up` of the way (0: not there; 1: her chin on the sill, chewing). */
const GOAT_K = 0.94;
export const GOAT_FACE: [number, number] = [WIN.x + WIN.w / 2 + 14, WIN.y + 222];
export const WindowGoat: React.FC<{ up: number; state?: GoatState }> = ({ up, state = {} }) => {
  const [hx, hy] = goatHeadPoint(GOAT_HEAD);
  if (up <= 0) return null;
  return (
    <g transform={`translate(${n1(GOAT_FACE[0] - hx * GOAT_K)} ${n1(GOAT_FACE[1] - hy * GOAT_K + (1 - up) * 440)}) scale(${GOAT_K})`}>
      <Goat width={600} shadow={false} state={state} />
    </g>
  );
};

const Wall: React.FC<{ outside?: React.ReactNode }> = ({ outside }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const { x, y, w, h } = WIN;
  return (
    <Layer>
      <defs>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7dfb3" /><stop offset="1" stopColor="#ebc68f" /></linearGradient>
        <linearGradient id={`d${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3aa39a" /><stop offset="1" stopColor="#257a76" /></linearGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc6e8" /><stop offset="1" stopColor="#dff1f2" /></linearGradient>
        <clipPath id={`o${id}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <rect x="-900" y="-500" width="2900" height="1700" fill={`url(#w${id})`} />
      <rect x="-900" y="1092" width="2900" height="600" fill={`url(#d${id})`} />
      <rect x="-900" y="1080" width="2900" height="15" fill="#fff4dc" opacity="0.85" />
      <rect x="-900" y={FLOOR_Y - 26} width="2900" height="30" fill="#1f625f" />
      <rect x="-900" y={FLOOR_Y} width="2900" height="1100" fill="#d9b184" />
      {[0, 1, 2].map((k) => <path key={k} d={`M -900 ${FLOOR_Y + 60 + k * k * 34 + k * 70} H 2000`} stroke="#c39a6b" strokeWidth={3 + k} />)}
      {Array.from({ length: 13 }, (_, k) => <path key={k} d={`M ${540 + (k - 6) * 190} ${FLOOR_Y} L ${540 + (k - 6) * 330} 2700`} stroke="#c39a6b" strokeWidth="3.5" />)}
      {/* A shelf of old books behind her. */}
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const { cover } = BOOKS[(k * 2 + 3) % 7];
          const bh = 108 + ((k * 37) % 5) * 9;
          return <rect key={k} x={-150 + k * 33} y={760 - bh} width="31" height={bh} rx="3" fill={cover} />;
        })}
        <path d="M 116 760 l 34 -106 l 28 9 l -30 97 Z" fill={BOOKS[1].cover} />
        <rect x="-170" y="760" width="372" height="19" rx="4" fill="#b67c48" stroke="#744a26" />
      </g>
      {/* The window: its frame, the courtyard, the two leaves folded back into the room. */}
      <rect x={x - 20} y={y - 20} width={w + 40} height={h + 40} rx="7" fill="#2f6f8f" stroke="#1f4f68" strokeWidth="3.4" />
      <Outside id={id}>{outside}</Outside>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#1f4f68" strokeWidth="4" />
      {([[x - 16, -1], [x + w + 16, 1]] as const).map(([hx, d]) => (
        <g key={d} strokeLinejoin="round">
          <path d={`M ${hx} ${y - 8} L ${hx + d * 46} ${y - 34} V ${y + h + 38} L ${hx} ${y + h + 10} Z`} fill="#3f86a8" stroke="#1f4f68" strokeWidth="3.4" />
          <path d={`M ${hx + d * 11} ${y + 8} L ${hx + d * 36} ${y - 5} V ${y + h * 0.46} L ${hx + d * 11} ${y + h * 0.46} Z M ${hx + d * 11} ${y + h * 0.54} L ${hx + d * 36} ${y + h * 0.54} V ${y + h + 10} L ${hx + d * 11} ${y + h - 6} Z`} fill="#cfe9f2" stroke="#1f4f68" strokeWidth="2.4" />
        </g>
      ))}
      <rect x={x - 34} y={y + h + 10} width={w + 68} height="24" rx="5" fill="#fff4dc" stroke="#d9b184" strokeWidth="3" />
      {/* The sun comes in past whoever stands there. */}
      <path d={`M ${x + 20} ${y + h + 34} L ${x + w} ${y + h + 34} L ${x + w - 190} 2300 L ${x - 420} 2300 Z`} fill="#fff8e2" opacity="0.2" />
    </Layer>
  );
};

const WOOD = { top: '#c98d55', far: '#dca46b', front: '#9a6538', dark: '#744a26' };
const TeacherDesk: React.FC = () => {
  const { x, y, w, depth } = DESK;
  const [l, r] = [x - w / 2, x + w / 2];
  return (
    <g strokeLinejoin="round">
      <path d={`M ${l + 14} ${y + depth} H ${r - 14} V 2200 H ${l + 14} Z`} fill={WOOD.front} stroke={WOOD.dark} strokeWidth="4" />
      <path d={`M ${l + 48} ${y + depth + 46} H ${x - 24} V 2140 H ${l + 48} Z M ${x + 24} ${y + depth + 46} H ${r - 48} V ${y + depth + 190} H ${x + 24} Z M ${x + 24} ${y + depth + 220} H ${r - 48} V 2140 H ${x + 24} Z`} fill={WOOD.dark} opacity="0.22" />
      <circle cx={(x + r) / 2 - 12} cy={y + depth + 118} r="12" fill="#f6c445" stroke={WOOD.dark} strokeWidth="3" />
      <path d={`M ${l + 26} ${y} H ${r - 26} L ${r} ${y + depth} H ${l} Z`} fill={WOOD.top} stroke={WOOD.dark} strokeWidth="4" />
      <path d={`M ${l + 28} ${y + 4} H ${r - 28}`} stroke={WOOD.far} strokeWidth="7" />
      <path d={`M ${l} ${y + depth - 2} H ${r} V ${y + depth + 18} H ${l} Z`} fill={WOOD.far} stroke={WOOD.dark} strokeWidth="4" />
    </g>
  );
};

/** A tin of pencils. */
const Pencils: React.FC = () => (
  <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
    <path d="M -13 -50 L -21 -96 L -12 -101 L -4 -50 Z" fill="#ffcf5c" />
    <path d="M 0 -50 L 2 -110 L 11 -110 L 9 -50 Z" fill="#2f6fc4" />
    <path d="M 10 -50 L 22 -92 L 29 -87 L 17 -48 Z" fill="#3f9a5a" />
    <path d="M -25 -58 H 25 L 22 0 H -22 Z" fill="#d9e2e8" />
    <path d="M -24 -40 H 24" stroke="#d6322c" strokeWidth="7" />
  </g>
);

export type CornerProps = {
  f: number;
  /** What she does, and what is in her hands. */
  her: Play;
  hold?: Partial<Record<Side, Prop>>;
  /** The day: one leaf, or several and how many are torn off. */
  leaves: CalendarPage[];
  flip?: number;
  /** In the window, behind whoever stands in front of it: a <WindowGoat>. */
  outside?: React.ReactNode;
  /** Her diary on the desk: open, a page on its way over (`leaf`), shut, or not there. */
  diary?: { leaf?: number; shut?: boolean } | null;
  /** How many copybooks are in. */
  pile?: number;
  /** On the desk, in front of her hands. */
  onDesk?: React.ReactNode;
  /** Whoever stands at the end of the desk. */
  children?: React.ReactNode;
};
export const Corner: React.FC<CornerProps> = ({ f, her: play, hold = {}, leaves, flip, outside, diary = {}, pile = 9, onDesk, children }) => {
  const side = useSide();
  return (
    <AbsoluteFill>
      <Wall outside={outside} />
      <WallCalendar pages={leaves} flip={flip} x={side(CALENDAR.x, CALENDAR.w)} y={CALENDAR.y} width={CALENDAR.w} />
      <Layer>
        <Actor who="fatimetou" f={f} play={play} at={HER_FEET} s={HER.s} shadow={false} holdL={hold.L} holdR={hold.R} />
        <TeacherDesk />
        <g transform={`translate(${DESK.x - 208} ${DESK.y + 58}) scale(0.92)`}><CopyPile n={pile} /></g>
        <g transform={`translate(${DESK.x + 236} ${DESK.y + 44})`}><Pencils /></g>
        {diary ? <g transform={`translate(${DESK.x} ${DESK.y + 74}) scale(1.06)`}><FlatBook look={DIARY} leaf={diary.leaf} shut={diary.shut} /></g> : null}
        <g transform={`translate(${HER_FEET[0]} ${HER_FEET[1]}) scale(${HER.s})`}><HandsOver who="fatimetou" play={play} f={f} hold={hold} /></g>
        {onDesk}
        {children}
      </Layer>
    </AbsoluteFill>
  );
};
