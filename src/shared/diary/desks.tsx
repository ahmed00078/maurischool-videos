import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { Prop } from '../cast/figure';
import type { Cue, Move, Play } from '../cast/moves';
import { act, FACE } from '../cast/moves';
import { HandArt } from '../cast/hand';
import { Build, HAND, jointX, n1, reachNear, sgn, SIDES, solve } from '../cast/rig';
import type { Pose, Side } from '../cast/rig';
import { useLang } from '../lang';
import { Actor, ActorProps, personOf, Role } from './actor';
import { FlatBook } from './books';
import { INK, Layer } from './stage';

/**
 * The other side of the classroom: the class at its desks, seen from the board,
 * as the teacher sees it. Two rows of seven in all, the back wall, its windows
 * and its clock.
 *
 * Yahya's place is the middle of the back row: when he is late, it is empty
 * (`away`). Everybody's book is flat on the desk, its rim showing its colour
 * from the first shot to the last.
 */
export type Seat = { who: Role; x: number; row: 0 | 1; book: number };
/** The front row first, left to right, then the back one. Seven pupils, seven books. */
export const SEATS: Seat[] = [
  { who: 'sidi', x: 150, row: 0, book: 5 },
  { who: 'mariem', x: 398, row: 0, book: 1 },
  { who: 'coumba', x: 646, row: 0, book: 2 },
  { who: 2, x: 894, row: 0, book: 3 },
  { who: 5, x: 262, row: 1, book: 0 },
  { who: 'yahya', x: 530, row: 1, book: 6 },
  { who: 'amadou', x: 798, row: 1, book: 4 },
];
export const seatOf = (who: Role) => SEATS.findIndex((s) => s.who === who);
/** The far edge of each row's desks, and the size of who sits there. */
export const ROWS = [{ y: 1392, s: 1.3 }, { y: 936, s: 1.06 }] as const;
/** How much of the body shows above the desk, in torsos. */
export const SHOWN = 0.62;
/** Where the feet of somebody sitting there would be: behind the desk, nobody sees them. */
export const feetAt = (i: number): [number, number] => {
  const { who, x, row } = SEATS[i];
  const b = personOf(who).build;
  return [x, ROWS[row].y + ROWS[row].s * (b.hipY + b.torso * (1 - SHOWN))];
};
/** The middle of the face of whoever sits there, when they sit up. */
export const faceAt = (i: number): [number, number] => {
  const { who, x, row } = SEATS[i];
  const b = personOf(who).build;
  return [x, ROWS[row].y - ROWS[row].s * (b.torso * SHOWN + b.headUp)];
};

/** Both hands flat on the open book, the eyes in it. */
export const onBook: Move = (_, b) => ({ ...hands(b), pitch: 0.42, ly: 0.9 }) as Partial<Pose>;
const hands = (b: Build): Partial<Pose> => ({ ...reachNear(b, 'L', -jointX(b) + b.shoulder * 0.86, b.torso * SHOWN - 20, 14), ...reachNear(b, 'R', -jointX(b) + b.shoulder * 0.86, b.torso * SHOWN - 20, 14), hL: HAND.flat, hR: HAND.flat, wL: 0, wR: 0, flipL: 1, flipR: 1 }) as Partial<Pose>;
export const handsDown: Move = (_, b) => hands(b);

/** What lies on a desk: the open book and the page on its way over, a shut one, or a school bag being emptied (`dig` 0 to 1). */
export type OnDesk = { leaf?: number; shut?: boolean; none?: boolean; bag?: number };

const WOOD = { top: '#c98d55', far: '#dca46b', front: '#9a6538', dark: '#744a26' };
/** One pupil's desk, seen from in front of it, the middle of its far edge at 0,0. */
export const Desk: React.FC<{ on: OnDesk; book: number }> = ({ on, book }) => (
  <g strokeLinejoin="round">
    <path d="M -110 62 H 110 V 450 H -110 Z" fill={WOOD.front} stroke={WOOD.dark} strokeWidth="3" />
    <path d="M -84 102 H 84 V 216 H -84 Z M -84 246 H 84 V 400 H -84 Z" fill={WOOD.dark} opacity="0.22" />
    <path d="M -98 0 H 98 L 116 62 H -116 Z" fill={WOOD.top} stroke={WOOD.dark} strokeWidth="3" />
    <path d="M -96 3 H 96" stroke={WOOD.far} strokeWidth="5" />
    <path d="M -116 60 H 116 V 74 H -116 Z" fill={WOOD.far} stroke={WOOD.dark} strokeWidth="3" />
    {on.none || on.bag !== undefined ? null : <g transform="translate(0 50) scale(0.86)"><FlatBook i={book} leaf={on.leaf} shut={on.shut} /></g>}
  </g>
);

const BAGS = ['#e0564a', '#2f6fc4', '#3f9a5a', '#f08a24', '#7a4bb0', '#1fa5a8', '#d9568f'];
/** A school bag on the desk, wide open: `shake` moves it about while somebody digs in it. */
export const Bag: React.FC<{ color: string; shake: number }> = ({ color, shake }) => (
  <g transform={`translate(${n1(Math.sin(shake * 1.3) * 5)} 58) rotate(${n1(Math.sin(shake) * 3)})`} strokeLinejoin="round" stroke={INK} strokeWidth="3.4">
    <path d="M -78 -112 Q 0 -146 78 -112 L 70 -92 H -70 Z" fill="#2a2440" />
    <path d="M -84 -104 Q 0 -78 84 -104 L 76 -6 Q 0 8 -76 -6 Z" fill={color} />
    <path d="M -46 -58 H 46 V -14 H -46 Z" fill={color} />
    <path d="M -46 -46 H 46" fill="none" />
    <path d="M -60 -92 Q -64 -40 -58 -4 M 60 -92 Q 64 -40 58 -4" fill="none" stroke="#fff" strokeOpacity="0.4" />
  </g>
);

/** What of an arm lies on the desk: the hand again, with what it holds, over the desk that hides it. */
export const HandsOver: React.FC<{ who: Role; play: Play; f: number; hold?: Partial<Record<Side, Prop>>; shown?: number }> = ({ who, play, f, hold = {}, shown = SHOWN }) => {
  const { build, skin } = personOf(who);
  const p = play(f);
  const j = solve(build, p);
  const edge = -(build.hipY + build.torso * (1 - shown));
  return (
    <>
      {SIDES.map((s) => {
        const [x, y] = j.W[s];
        // Only when the wrist is at the desk, and not beside the body or up in the air.
        if (y < edge - 42 || y > edge + 14 || Math.abs(x) > build.shoulder * 1.3) return null;
        return (
          <g key={s} transform={`translate(${n1(x)} ${n1(y)}) rotate(${n1(-j.foreAng[s] - sgn(s) * (p[`w${s}`] as number))}) scale(${n1(sgn(s) * build.hand * 100) / 100} ${build.hand})`}>
            <HandArt shape={p[`h${s}`]} skin={skin} under={hold[s]?.({ skin, side: s, level: '' }).under} />
          </g>
        );
      })}
    </>
  );
};

/** A clock with no numbers. Its hands go the right way round in both cuts. `minutes` after eight. */
export const WallClock: React.FC<{ x: number; y: number; r: number; minutes: number; second?: number }> = ({ x, y, r, minutes, second }) => {
  const { rtl } = useLang();
  const hand = (deg: number, l: number, w: number, color: string) => <path d={`M 0 ${l * 0.16} V ${-l}`} stroke={color} strokeWidth={w} strokeLinecap="round" transform={`rotate(${n1(deg)})`} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${rtl ? -r / 100 : r / 100} ${r / 100})`}>
      <circle cx="4" cy="9" r="106" fill="#5a3a18" opacity="0.25" />
      <circle r="106" fill="#2f6f8f" stroke={INK} strokeWidth="5" />
      <circle r="90" fill="#fffdf4" stroke={INK} strokeWidth="3.4" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M 0 -80 V ${i % 3 ? -70 : -60}`} stroke={INK} strokeWidth={i % 3 ? 5 : 8} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
      {hand(240 + minutes / 2, 44, 11, INK)}
      {hand(minutes * 6, 66, 8, INK)}
      {second !== undefined ? hand(second * 6, 70, 3.4, '#d6322c') : null}
      <circle r="8" fill="#d6322c" stroke={INK} strokeWidth="2.4" />
    </g>
  );
};
export const CLOCK = { x: 530, y: 516, r: 64 };

const Window: React.FC<{ x: number; y: number; w: number; h: number; id: string }> = ({ x, y, w, h, id }) => (
  <g>
    <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} rx="6" fill="#2f6f8f" stroke="#1f4f68" strokeWidth="3" />
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
    <path d={`M ${x + w * 0.1} ${y + h} q 20 -60 70 -46 q 30 -40 66 -8 q 46 -14 50 54 Z`} fill="#6faa62" />
    <path d={`M ${x + w / 2} ${y} V ${y + h} M ${x} ${y + h * 0.42} H ${x + w}`} stroke="#2f6f8f" strokeWidth="11" />
    <rect x={x - 26} y={y + h + 14} width={w + 52} height="16" rx="4" fill="#fff4dc" stroke="#d9b184" strokeWidth="2.4" />
  </g>
);

/** The back of the classroom: its wall, two windows, the clock (when it is given the time) and the floor. Inside a <Layer>. */
export const BackWall: React.FC<{ minutes?: number; second?: number }> = ({ minutes, second }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <>
      <defs>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7dfb3" /><stop offset="1" stopColor="#ebc68f" /></linearGradient>
        <linearGradient id={`d${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3aa39a" /><stop offset="1" stopColor="#257a76" /></linearGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ea" /><stop offset="1" stopColor="#dff1f2" /></linearGradient>
      </defs>
      <rect x="-900" y="-500" width="2900" height="1400" fill={`url(#w${id})`} />
      <rect x="-900" y="800" width="2900" height="330" fill={`url(#d${id})`} />
      <rect x="-900" y="790" width="2900" height="13" fill="#fff4dc" opacity="0.85" />
      <rect x="-900" y="1108" width="2900" height="24" fill="#1f625f" />
      <rect x="-900" y="1130" width="2900" height="1400" fill="#d9b184" />
      {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M -900 ${1180 + k * 74 + k * k * 22} H 2000`} stroke="#c39a6b" strokeWidth={3 + k * 0.8} />)}
      {Array.from({ length: 13 }, (_, k) => <path key={k} d={`M ${540 + (k - 6) * 150} 1130 L ${540 + (k - 6) * 330} 2500`} stroke="#c39a6b" strokeWidth="3.5" />)}
      <Window x={70} y={462} w={262} h={236} id={`s${id}`} />
      <Window x={728} y={462} w={262} h={236} id={`s${id}`} />
      {minutes === undefined ? null : <WallClock {...CLOCK} minutes={minutes} second={second} />}
    </>
  );
};

export type ClassProps = {
  f: number;
  plays: Play[];
  desk?: (i: number) => OnDesk;
  /** What somebody holds, or how they are drawn otherwise. */
  with?: (i: number) => Partial<ActorProps>;
  /** Seats nobody is on. Their book is not there either. */
  away?: readonly number[];
  /** Minutes after eight, and the second hand if it is seen running. */
  minutes: number;
  second?: number;
  /** Walking between the two rows. */
  aisle?: React.ReactNode;
  /** In front of the first one. */
  children?: React.ReactNode;
  /** How bright the sun is on the desks. */
  sun?: number;
};
export const ClassAtDesks: React.FC<ClassProps> = ({ f, plays, desk, with: given, away = [], minutes, second, aisle, children, sun = 0.3 }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const row = (r: 0 | 1) => (
    <>
      {SEATS.map((s, i) => {
        if (s.row !== r) return null;
        const { y, s: k } = ROWS[r];
        const on = away.includes(i) ? { none: true } : (desk?.(i) ?? {});
        return (
          <g key={i}>
            {away.includes(i) ? null : <Actor who={s.who} f={f} play={plays[i]} at={feetAt(i)} s={k} shadow={false} {...given?.(i)} />}
            <g transform={`translate(${s.x} ${y}) scale(${k})`}>
              <Desk on={on} book={s.book} />
              {on.bag !== undefined ? <Bag color={BAGS[(i * 3 + 1) % 7]} shake={on.bag} /> : null}
            </g>
            {away.includes(i) || on.bag !== undefined ? null : (
              <g transform={`translate(${feetAt(i)[0]} ${feetAt(i)[1]}) scale(${k})`}>
                <HandsOver who={s.who} play={plays[i]} f={f} />
              </g>
            )}
          </g>
        );
      })}
    </>
  );
  return (
    <AbsoluteFill>
      <Layer>
        <defs>
          <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d2" stopOpacity="0" /><stop offset="0.45" stopColor="#fff6d2" /><stop offset="1" stopColor="#fff6d2" stopOpacity="0.5" /></linearGradient>
        </defs>
        <BackWall minutes={minutes} second={second} />
        {row(1)}
        {aisle}
        {row(0)}
        {children}
        {/* The sun, over everything, from the windows to the first row. */}
        <path d="M 90 700 L 344 700 L 760 1560 L 250 1560 Z M 740 700 L 984 700 L 1420 1560 L 960 1560 Z" fill={`url(#b${id})`} opacity={sun} style={{ mixBlendMode: 'soft-light' }} />
      </Layer>
    </AbsoluteFill>
  );
};

/** A play for each seat, on a face at rest, the hands on the book. */
export const deskPlays = (cues: (i: number) => Cue[]): Play[] =>
  SEATS.map(({ who }, i) => act(personOf(who).build, [{ at: -90, do: handsDown }, ...cues(i)], { seed: i * 3 + 4, base: FACE.calm }));
