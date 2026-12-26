import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { Play } from '../cast/moves';
import { drift } from '../cast/moves';
import { clamp01, lerp, n1 } from '../cast/rig';
import { Actor, ActorProps, personOf, Role } from './actor';
import { Desk, HandsOver, OnDesk, SHOWN } from './desks';
import { INK, Layer } from './stage';

/**
 * M. Brahim's classroom, seen from the board: the window with its two wooden
 * shutters in the wall behind the class, the doorway at the other end of that
 * wall, one row of three desks under it, whose third is the one by the window,
 * and a nearer row whose heads come up at the bottom of the frame.
 *
 * The window is the subject. `open` swings each shutter on its hinge, 0 (shut)
 * to 1 (folded back into the room), and the light in the room follows. The
 * weather comes in through it: `weather` changes the sky, <Gust>, <Rain> and
 * <Heat> come into the room. `past` is the same room, faded.
 *
 * Between the wall and the desks there is room for a man to walk: whoever
 * stands there goes in `aisle`, feet on AISLE.y.
 */
export const PANE = { x: 540, y: 440, w: 360, h: 520 };
export const AISLE = { y: 1700, s: 1.3 };
/** The row under the window, left to right, and the nearer one. */
export const ROW = { y: 1392, s: 1.3, xs: [110, 350, 590] } as const;
export const NEARER = { y: 1990, s: 1.55, xs: [176, 500, 824] } as const;
/** The place by the window. */
export const THIRD = 2;
/** The doorway, off the left of the frame: its near post is at the frame's edge. */
export const DOORWAY = { x: -380, y: 420, w: 390 };
const FLOOR_Y = 1668;

/** Somebody at a desk: where their feet would be, `shown` torsos of them above it. */
export const seatFeet = (who: Role, x: number, row: { y: number; s: number }, shown = SHOWN): [number, number] => {
  const b = personOf(who).build;
  return [x, row.y + row.s * (b.hipY + b.torso * (1 - shown))];
};
/** The middle of their face. */
export const seatFace = (who: Role, x: number, row: { y: number; s: number }, shown = SHOWN): [number, number] => {
  const b = personOf(who).build;
  return [x, row.y - row.s * (b.torso * shown + b.headUp)];
};

// ── the window ──

export type Weather = 'clear' | 'heat' | 'sand' | 'rain';
const SKIES: Record<Weather, { top: string; low: string; wall: string; ground: string; tree: string; rim: string }> = {
  clear: { top: '#5fb4e2', low: '#d8eff4', wall: '#e9c99a', rim: '#f6e2be', ground: '#f0d6a6', tree: '#5d9b59' },
  heat: { top: '#f2b04a', low: '#ffe9ad', wall: '#eab566', rim: '#ffe2a0', ground: '#f7cf83', tree: '#8f9f4a' },
  sand: { top: '#c98238', low: '#e5ad62', wall: '#cd9148', rim: '#dda75f', ground: '#d39c52', tree: '#a98944' },
  rain: { top: '#64788c', low: '#a8b8c2', wall: '#b3a48c', rim: '#c9bda6', ground: '#a8977c', tree: '#4d7a5a' },
};

const Outside: React.FC<{ id: string; weather: Weather; f: number; children?: React.ReactNode }> = ({ id, weather, f, children }) => {
  const { x, y, w, h } = PANE;
  const c = SKIES[weather];
  const g = y + h * 0.8;
  return (
    <g clipPath={`url(#o${id})`}>
      <rect x={x} y={y} width={w} height={h} fill={`url(#s${id})`} />
      {weather === 'heat' ? [0, 1, 2].map((k) => <circle key={k} cx={x + w * 0.4} cy={y + 150} r={64 + k * 34 + 5 * Math.sin(f / 9 + k)} fill="#fffbe6" opacity={k ? 0.26 / k : 1} />) : null}
      {weather === 'clear' ? (
        <g fill="#fff" opacity="0.85">
          <path d={`M ${x + 28 + f * 0.05} ${y + 190} q 14 -30 52 -16 q 32 -28 62 6 q 36 -2 32 26 H ${x + 24 + f * 0.05} q -8 -10 4 -16 Z`} />
          <path d={`M ${x + 214 + f * 0.03} ${y + 92} q 12 -22 38 -12 q 26 -20 48 6 q 26 0 22 18 H ${x + 210 + f * 0.03} q -6 -8 4 -12 Z`} opacity="0.7" />
        </g>
      ) : null}
      {weather === 'rain' ? (
        <g fill="#4f6274" opacity="0.85">
          <path d={`M ${x - 40} ${y + 70} q 30 -60 110 -34 q 60 -50 130 0 q 90 -30 110 30 q 60 6 50 -90 H ${x - 60} Z`} />
        </g>
      ) : null}
      <rect x={x} y={g} width={w} height={h * 0.3} fill={c.ground} />
      <rect x={x} y={g - 40} width={w} height="46" fill={c.wall} />
      <rect x={x} y={g - 48} width={w} height="11" fill={c.rim} />
      <g transform={weather === 'sand' ? `rotate(${n1(-9 + 3 * Math.sin(f / 5))} ${x + 300} ${g + 20})` : undefined}>
        <rect x={x + 292} y={g - 78} width="16" height="100" fill="#8a5a34" />
        <path d={`M ${x + 236} ${g - 92} Q ${x + 220} ${g - 160} ${x + 292} ${g - 166} Q ${x + 372} ${g - 176} ${x + 384} ${g - 104} Q ${x + 366} ${g - 58} ${x + 300} ${g - 64} Q ${x + 248} ${g - 60} ${x + 236} ${g - 92} Z`} fill={c.tree} />
      </g>
      {children}
      {weather === 'sand' ? <rect x={x} y={y} width={w} height={h} fill="#d9964a" opacity="0.34" /> : null}
    </g>
  );
};

const PAINT = { face: '#3f86a8', slat: '#5a9fbe', deep: '#2f6f8f', line: '#1f4f68' };
/** How far back a shutter folds, in degrees from shut. */
const FOLD = 152;
/** The free edge of the shutter on side `d` (-1 the left one), at height `v` (0 the top, 1 the foot): where a finger goes. */
export const leafEdge = (d: -1 | 1, open: number, v = 0.5): [number, number] => {
  const { x, y, w, h } = PANE;
  const a = (open * FOLD * Math.PI) / 180;
  const out = 40 * Math.sin(a);
  return [(d < 0 ? x : x + w) - d * (w / 2) * Math.cos(a), lerp(y - out, y + h + out, v)];
};
const Leaf: React.FC<{ d: -1 | 1; open: number }> = ({ d, open }) => {
  const { x, y, w, h } = PANE;
  const hx = d < 0 ? x : x + w;
  const [ex, ty] = leafEdge(d, open, 0);
  const by = leafEdge(d, open, 1)[1];
  const p = (u: number, v: number) => `${n1(hx + (ex - hx) * u)} ${n1(lerp(lerp(y, ty, u), lerp(y + h, by, u), v))}`;
  const box = (u0: number, v0: number, u1: number, v1: number) => `M ${p(u0, v0)} L ${p(u1, v0)} L ${p(u1, v1)} L ${p(u0, v1)} Z`;
  const n = 11;
  return (
    <g strokeLinejoin="round">
      <path d={box(0, 0, 1, 1)} fill={PAINT.face} stroke={PAINT.line} strokeWidth="3.6" />
      {[[0.05, 0.47], [0.53, 0.95]].map(([a, b], k) => (
        <g key={k}>
          <path d={box(0.12, a, 0.88, b)} fill={PAINT.deep} stroke={PAINT.line} strokeWidth="2.4" />
          {Array.from({ length: n }, (_, i) => {
            const v = lerp(a, b, (i + 0.12) / n);
            const v1 = lerp(a, b, (i + 0.86) / n);
            return <path key={i} d={box(0.13, v, 0.87, v1)} fill={PAINT.slat} />;
          })}
            </g>
      ))}
      {/* Old paint, gone at the corners. */}
      <path d={`M ${p(0.02, 0.985)} L ${p(0.16, 0.985)} L ${p(0.1, 0.965)} L ${p(0.02, 0.955)} Z M ${p(0.98, 0.2)} L ${p(0.92, 0.215)} L ${p(0.98, 0.25)} Z`} fill="#c7a77c" />
      <circle cx={n1(hx + (ex - hx) * 0.93)} cy={n1(lerp(ty, by, 0.5))} r="7" fill="#e8c06a" stroke={PAINT.line} strokeWidth="2.4" />
      {[0.12, 0.88].map((v) => <path key={v} d={`M ${p(0, v - 0.012)} L ${p(0.09, v)} L ${p(0, v + 0.012)} Z`} fill="#22353f" />)}
    </g>
  );
};

/** Shut, the day still shows between the slats, and in the middle. Over the dark, so not where somebody stands in front of it: `hidden`, from what height to what height, of the left shutter only or of both. */
const Slits: React.FC<{ open: [number, number]; hidden?: { from: number; to: number; both?: boolean } }> = ({ open, hidden }) => {
  const { x, y, w, h } = PANE;
  const n = 11;
  return (
    <g stroke="#fff0b8" strokeLinecap="round">
      {open.map((o, k) => {
        const shut = clamp01(1 - o * 5);
        if (shut <= 0) return null;
        const x0 = x + (k * w) / 2;
        return (
          <g key={k} opacity={shut}>
            {[[0.05, 0.47], [0.53, 0.95]].map(([a, b]) => Array.from({ length: n }, (_, i) => {
              const ly = y + h * lerp(a, b, (i + 0.94) / n);
              if (hidden && ly > hidden.from && ly < hidden.to && (k === 0 || hidden.both)) return null;
              return <path key={`${a}${i}`} d={`M ${x0 + w * 0.07} ${n1(ly)} h ${w * 0.36}`} strokeWidth="4" opacity={0.7 + 0.3 * ((i * 7) % 3) / 2} />;
            }))}
          </g>
        );
      })}
      {open[0] < 0.05 && open[1] < 0.05 ? <path d={hidden ? `M ${x + w / 2} ${y + 4} V ${hidden.from} M ${x + w / 2} ${Math.min(y + h - 4, hidden.to)} V ${y + h - 4}` : `M ${x + w / 2} ${y + 4} V ${y + h - 4}`} strokeWidth="5" /> : null}
    </g>
  );
};

/** A plane, very far and very small, and the line it leaves: `t` from one side of the window (0) to the other (1), right to left. Goes in `outside`. */
export const FarPlane: React.FC<{ t: number; k?: number; y?: number }> = ({ t, k = 1, y = 0.24 }) => {
  if (t <= -0.2 || t >= 1.4) return null;
  const px = PANE.x + PANE.w * (1.08 - 1.16 * t);
  const py = PANE.y + PANE.h * (y - 0.06 * t);
  return (
    <g transform={`translate(${n1(px)} ${n1(py)}) rotate(3) scale(${k})`}>
      <path d="M 26 0 L 330 6 L 330 11 L 26 4 Z" fill="#fff" opacity="0.75" />
      <path d="M -30 1 Q -26 -6 -12 -6 H 22 L 34 -19 H 40 L 36 -2 Q 34 5 24 5 H -20 Q -28 5 -30 1 Z" fill="#fff" stroke="#4a6b86" strokeWidth="2" strokeLinejoin="round" />
      <path d="M -6 0 L 14 17 H 22 L 12 0 Z" fill="#dfe8ee" stroke="#4a6b86" strokeWidth="2" strokeLinejoin="round" />
    </g>
  );
};

/** The shadow of a plane going over the class, `t` 0 to 1 across the frame, right to left. */
export const PlaneShadow: React.FC<{ t: number; y?: number; k?: number }> = ({ t, y = 1370, k = 1 }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <g transform={`translate(${n1(1500 - 1900 * t)} ${n1(y - 40 + 80 * t)}) skewX(-24) scale(${k} ${k * 0.52})`} fill="#1a1630" opacity="0.3" style={{ mixBlendMode: 'multiply' }}>
      <path d="M -330 0 Q -318 -34 -262 -36 H -86 L 62 -330 H 128 L 66 -38 H 206 L 262 -122 H 306 L 280 0 L 306 122 H 262 L 206 38 H 66 L 128 330 H 62 L -86 36 H -262 Q -318 34 -330 0 Z" />
    </g>
  );
};

// ── what comes in ──

const TAU = Math.PI * 2;
/** Where each loose page goes from the window, in turns (0 to the door's other side, a quarter down): none to where he stands, on the left of it. */
const WAYS = [0.37, 0.03, 0.3, 0.655, 0.95, 0.24, 0.1, 0.7, 0.335, 0.87, 0.99, 0.17, 0.64, 0.39, 0.06, 0.78];
/** A storm coming in: sand in streaks, and the pages of a dozen copybooks. `power` 0 to 1; `from` where in the storm frame 0 is. */
export const Gust: React.FC<{ f: number; power?: number; pages?: number; from?: number }> = ({ f, power = 1, pages = 15, from = 0 }) => {
  const [cx, cy] = [PANE.x + PANE.w / 2, PANE.y + PANE.h * 0.5];
  const t0 = f + from;
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <g opacity={power}>
      <defs><radialGradient id={`g${id}`}><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.95" /><stop offset="0.35" stopColor="#f0a94e" stopOpacity="0.62" /><stop offset="1" stopColor="#d98d3a" stopOpacity="0" /></radialGradient></defs>
      <rect x="-900" y="-500" width="2900" height="3000" fill="#dd9b4c" opacity="0.16" />
      <ellipse cx={cx} cy={cy + 60} rx={n1(620 + 24 * Math.sin(t0 / 8))} ry={n1(560 + 24 * Math.sin(t0 / 6))} fill={`url(#g${id})`} opacity="0.62" />
      {Array.from({ length: 110 }, (_, i) => {
        const every = 20 + ((i * 7) % 13);
        const t = ((t0 + i * 11.3) % every) / every;
        const a = ((i * 0.381966) % 1) * TAU;
        const r = 90 + t * t * 1250;
        const len = 26 + t * 170;
        const [c, s] = [Math.cos(a), Math.sin(a) * 0.86 + 0.16];
        return <path key={i} d={`M ${n1(cx + c * r)} ${n1(cy + s * r)} L ${n1(cx + c * (r + len))} ${n1(cy + s * (r + len))}`} stroke={i % 3 ? '#ffe3a6' : '#a8692a'} strokeWidth={n1(2 + t * 6.4)} strokeLinecap="round" opacity={0.8 * Math.sin(Math.PI * Math.min(1, t * 1.15))} />;
      })}
      {Array.from({ length: pages }, (_, i) => {
        const every = 62 + ((i * 13) % 21);
        const t = ((t0 + i * 29.7 + 14) % every) / every;
        const a = WAYS[i % WAYS.length] * TAU;
        const r = 120 + 1150 * t ** 1.35;
        const px = cx + Math.cos(a) * r + 46 * Math.sin(t * 7 + i);
        const py = cy + Math.sin(a) * r * 0.9 + 60 * Math.sin(t * 5 + i * 2);
        const k = 0.4 + 1.35 * t;
        const flip = Math.cos(t * 9 + i * 1.7);
        return (
          <g key={i} transform={`translate(${n1(px)} ${n1(py)}) rotate(${n1(i * 47 + t * 260)}) skewY(${n1(14 * Math.sin(t * 8 + i))}) scale(${n1(k * 100) / 100} ${(k * (0.35 + 0.65 * Math.abs(flip))).toFixed(3)})`} opacity={clamp01(t * 9)}>
            <LoosePage back={flip < 0} />
          </g>
        );
      })}
    </g>
  );
};
/** One page torn out of a copybook, its middle at 0,0. */
export const LoosePage: React.FC<{ back?: boolean }> = ({ back }) => (
  <g strokeLinejoin="round">
    <path d="M -58 -74 Q 0 -86 58 -74 L 62 72 Q 4 62 -56 76 Z" fill={back ? '#f1ead9' : '#fffdf6'} stroke="#8d97ab" strokeWidth="2.6" />
    <path d="M -50 -48 Q 0 -58 52 -48 M -50 -24 Q 0 -34 53 -24 M -50 0 Q 0 -10 54 0 M -50 24 Q 0 14 55 24 M -50 48 Q 0 38 56 48" fill="none" stroke="#a9c4e4" strokeWidth="2" />
    {back ? null : <path d="M -36 -52 q 7 -9 14 0 t 14 0 t 14 0 t 14 0 M -36 -28 q 7 -9 14 0 t 14 0 t 14 0 t 14 0 t 14 0 M -36 -4 q 7 -9 14 0 t 14 0 t 14 0 M -36 20 q 7 -9 14 0 t 14 0 t 14 0 t 14 0 t 14 0" fill="none" stroke="#26357f" strokeWidth="4" strokeLinecap="round" />}
  </g>
);

/** Rain blown in: it falls outside, and slants into the room under the window. Two parts: `out` for the pane, the rest for the room. */
export const Rain: React.FC<{ f: number; out?: boolean }> = ({ f, out }) => {
  const { x, y, w, h } = PANE;
  return (
    <g stroke={out ? '#dfeaf2' : '#c3dcec'} strokeLinecap="round" opacity={out ? 0.75 : 0.85}>
      {Array.from({ length: out ? 34 : 46 }, (_, i) => {
        const every = 13 + (i % 5);
        const t = ((f + i * 5.7) % every) / every;
        const u = (i * 0.618) % 1;
        if (out) return <path key={i} d={`M ${n1(x - 30 + u * (w + 90) - t * 60)} ${n1(y - 60 + t * (h + 90))} l -11 46`} strokeWidth="3.4" />;
        // Into the room: from the pane, down and to the left, faster and bigger.
        const sx = x + u * w;
        const sy = y + ((i * 0.37) % 1) * h * 0.8;
        const [dx, dy] = [-250 - ((i * 53) % 240), 480 + ((i * 91) % 330)];
        return <path key={i} d={`M ${n1(sx + dx * t)} ${n1(sy + dy * t)} l ${n1(dx * 0.1)} ${n1(dy * 0.1)}`} strokeWidth={n1(2.4 + 3.4 * t)} opacity={Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.05))} />;
      })}
    </g>
  );
};

/** The air trembling over the desks. */
export const Heat: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x="-900" y="-500" width="2900" height="3000" fill="#ff9d2e" opacity="0.13" />
    {Array.from({ length: 9 }, (_, i) => {
      const t = ((f + i * 13) % 66) / 66;
      const px = 60 + i * 118;
      const py = 1330 - t * 330;
      return <path key={i} d={`M ${px} ${n1(py)} q ${n1(18 * Math.sin(f / 7 + i))} -26 0 -52 t 0 -52 t 0 -52`} fill="none" stroke="#fff3cf" strokeWidth="7" strokeLinecap="round" opacity={0.5 * Math.sin(Math.PI * t)} />;
    })}
  </g>
);

/** A small dune, on a desk or wherever the wind has put it: its foot is at 0,0, `k` how far it has grown. */
export const Dune: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <g transform={`scale(1 ${k.toFixed(3)})`} strokeLinejoin="round">
    <path d="M -104 8 Q -62 -6 -34 -48 Q -8 -92 16 -84 Q 30 -40 62 -20 Q 88 -4 106 8 Q 0 20 -104 8 Z" fill="#ecc27d" stroke="#a26f31" strokeWidth="3.4" />
    <path d="M 16 -84 Q 30 -40 62 -20 Q 88 -4 106 8 Q 40 14 -6 11 Q 34 -20 16 -84 Z" fill="#cf9a52" />
    <path d="M -66 -4 q 22 -8 34 -24 M -30 2 q 22 -12 30 -30" fill="none" stroke="#cf9a52" strokeWidth="3.4" strokeLinecap="round" />
  </g>
);

/** A puddle on a desk, a paper boat on it. */
export const Puddle: React.FC<{ f: number }> = ({ f }) => (
  <g strokeLinejoin="round">
    <path d="M -92 0 Q -86 -26 -30 -27 Q 40 -36 82 -20 Q 104 -4 74 10 Q 0 24 -66 14 Q -92 10 -92 0 Z" fill="#8fbcd6" stroke="#4d7f9c" strokeWidth="3" />
    <path d="M -58 -8 q 20 -9 44 -7 M 26 6 q 20 2 36 -5" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
    <g transform={`translate(${n1(4 + 9 * Math.sin(f / 13))} ${n1(-8 + 2.5 * Math.sin(f / 6))}) rotate(${n1(5 * Math.sin(f / 9))})`} stroke="#7d879b" strokeWidth="3">
      <path d="M -50 -22 L 0 -84 L 50 -22 Z" fill="#fffdf6" />
      <path d="M -66 -36 L -38 4 H 38 L 66 -36 L 0 -20 Z" fill="#fffdf6" />
      <path d="M 0 -84 V -20" fill="none" strokeWidth="2" />
    </g>
  </g>
);

/** Dust standing in the light of a window, in an old afternoon. */
const Motes: React.FC<{ f: number }> = ({ f }) => (
  <g fill="#fffbe6">
    {Array.from({ length: 34 }, (_, i) => {
      const u = (i * 0.618) % 1;
      const v = (i * 0.383) % 1;
      const px = 330 + u * 560 + 34 * drift(f, i, 60) - v * 120;
      const py = 620 + v * 860 + 26 * drift(f, i + 50, 70) + ((f * 0.22 + i * 9) % 60);
      return <circle key={i} cx={n1(px)} cy={n1(py)} r={n1(2.2 + (i % 4) * 1.3)} opacity={n1(10 * (0.35 + 0.3 * Math.sin(f / 17 + i * 2))) / 10} />;
    })}
  </g>
);

// ── the room ──

export type Sitter = { who: Role; play: Play; desk?: OnDesk; /** How much of them the desk lets show: a grown-up at a child's desk shows more. */ shown?: number; k?: number; over?: React.ReactNode } & Partial<Pick<ActorProps, 'holdL' | 'holdR' | 'behind'>>;
export type RoomProps = {
  /** The scene's own frame: the people in the rows play on it. */
  f: number;
  /** Frames the clouds are ahead by, so that they are not where the last scene had them. */
  sky?: number;
  /** Both shutters, or [left, right]: 0 shut, 1 folded back. */
  open?: number | [number, number];
  weather?: Weather;
  /** Seen through the window: a <FarPlane>, <Rain out>. */
  outside?: React.ReactNode;
  /** Between the wall and the desks. */
  aisle?: React.ReactNode;
  /** The three places of the row, left to right; null: nobody there. */
  row: (Sitter | null)[];
  /** On the empty place's desk, or in front of whoever sits there. */
  onDesk?: (i: number) => React.ReactNode;
  /** The nearer row, or none. */
  nearer?: (Sitter | null)[];
  /** Over the row, under the light: the weather in the room. */
  children?: React.ReactNode;
  /** 1998: the colours gone, dust in the light. 0 to 1. */
  past?: number;
  /** How far the light is down, whatever the shutters do. */
  dark?: number;
  /** Where somebody is in front of the light between the slats. */
  slits?: { from: number; to: number; both?: boolean };
};

const Seated: React.FC<{ f: number; s: Sitter | null; x: number; row: { y: number; s: number }; book: number; onDesk?: React.ReactNode }> = ({ f, s, x, row, book, onDesk }) => {
  const shown = s?.shown ?? SHOWN;
  const k = s?.k ?? 1;
  const feet = s ? seatFeet(s.who, x, { y: row.y, s: row.s * k }, shown) : [x, row.y] as const;
  return (
    <g>
      {s ? <Actor who={s.who} f={f} play={s.play} at={[feet[0], feet[1]]} s={row.s * k} shadow={false} holdL={s.holdL} holdR={s.holdR} behind={s.behind} /> : null}
      <g transform={`translate(${x} ${row.y}) scale(${row.s})`}><Desk on={s ? (s.desk ?? {}) : { none: true }} book={book} /></g>
      {onDesk ? <g transform={`translate(${x} ${row.y + row.s * 44})`}>{onDesk}</g> : null}
      {s ? <g transform={`translate(${n1(feet[0])} ${n1(feet[1])}) scale(${row.s * k})`}><HandsOver who={s.who} play={s.play} f={f} hold={{ L: s.holdL, R: s.holdR }} shown={shown} /></g> : null}
      {s?.over}
    </g>
  );
};

/** An old picture: brown, warm, a little pale. `k` 0 to 1. */
export const faded = (k: number) => `saturate(${(1 - 0.36 * k).toFixed(3)}) sepia(${(0.5 * k).toFixed(3)}) hue-rotate(${(-13 * k).toFixed(2)}deg) contrast(${(1 + 0.08 * k).toFixed(3)}) brightness(${(1 - 0.06 * k).toFixed(3)})`;

export const OldRoom: React.FC<RoomProps> = ({ f, sky = 0, open = 1, weather = 'clear', outside, aisle, row, onDesk, nearer, children, past = 0, dark = 0, slits }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const { x, y, w, h } = PANE;
  const [ol, or] = typeof open === 'number' ? [open, open] : open;
  // What each shutter lets in: nothing until it is off the window.
  const lit = (o: number) => clamp01(1 - Math.max(0, Math.cos((o * FOLD * Math.PI) / 180)));
  const light = ((lit(ol) + lit(or)) / 2) * (1 - dark);
  const c = SKIES[weather];
  const grey = { clear: 0, heat: 0, sand: 0.12, rain: 0.34 }[weather];
  const room = (
    <Layer>
      <defs>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7dfb3" /><stop offset="1" stopColor="#ebc68f" /></linearGradient>
        <linearGradient id={`d${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3aa39a" /><stop offset="1" stopColor="#257a76" /></linearGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.top} /><stop offset="1" stopColor={c.low} /></linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd0ea" /><stop offset="1" stopColor="#dff1f2" /></linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d2" stopOpacity="0.15" /><stop offset="0.4" stopColor="#fff6d2" stopOpacity="0.9" /><stop offset="1" stopColor="#fff6d2" stopOpacity="0.35" /></linearGradient>
        <clipPath id={`o${id}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
        <clipPath id={`e${id}`}><rect x={DOORWAY.x} y={DOORWAY.y} width={DOORWAY.w} height={FLOOR_Y - DOORWAY.y} /></clipPath>
      </defs>
      <rect x="-1200" y="-600" width="3400" height="1800" fill={`url(#w${id})`} />
      <rect x="-1200" y="1092" width="3400" height="600" fill={`url(#d${id})`} />
      <rect x="-1200" y="1080" width="3400" height="15" fill="#fff4dc" opacity="0.85" />
      <rect x="-1200" y={FLOOR_Y - 26} width="3400" height="30" fill="#1f625f" />
      <rect x="-1200" y={FLOOR_Y} width="3400" height="1200" fill="#d9b184" />
      {[0, 1, 2].map((k) => <path key={k} d={`M -1200 ${FLOOR_Y + 60 + k * k * 34 + k * 70} H 2200`} stroke="#c39a6b" strokeWidth={3 + k} />)}
      {Array.from({ length: 15 }, (_, k) => <path key={k} d={`M ${540 + (k - 7) * 190} ${FLOOR_Y} L ${540 + (k - 7) * 330} 2700`} stroke="#c39a6b" strokeWidth="3.5" />)}

      {/* The doorway, onto the gallery and the courtyard. */}
      <g clipPath={`url(#e${id})`}>
        <rect x={DOORWAY.x} y={DOORWAY.y} width={DOORWAY.w} height="760" fill={`url(#h${id})`} />
        <rect x={DOORWAY.x} y="1010" width={DOORWAY.w} height="120" fill="#e9c99a" />
        <rect x={DOORWAY.x} y="1000" width={DOORWAY.w} height="14" fill="#f6e2be" />
        <rect x={DOORWAY.x} y="1130" width={DOORWAY.w} height="700" fill="#f0d6a6" />
        <rect x={DOORWAY.x + 60} y={DOORWAY.y} width="44" height="1300" fill="#f7e6c6" stroke="#d9b184" strokeWidth="3" />
      </g>
      <path d={`M ${DOORWAY.x - 28} ${FLOOR_Y} V ${DOORWAY.y - 28} H ${DOORWAY.x + DOORWAY.w + 28} V ${FLOOR_Y} H ${DOORWAY.x + DOORWAY.w} V ${DOORWAY.y} H ${DOORWAY.x} V ${FLOOR_Y} Z`} fill="#2f6f8f" stroke="#1f4f68" strokeWidth="3" />

      {/* The window, and its shutters. */}
      <rect x={x - 22} y={y - 22} width={w + 44} height={h + 44} rx="7" fill="#2f6f8f" stroke="#1f4f68" strokeWidth="3.4" />
      <Outside id={id} weather={weather} f={f + sky}>{outside}</Outside>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#1f4f68" strokeWidth="4" />
      <rect x={x - 40} y={y + h + 14} width={w + 80} height="26" rx="5" fill="#fff4dc" stroke="#d9b184" strokeWidth="3" />
      <path d={`M ${x - 30} ${y + h + 40} h ${w + 60} l -14 18 h ${-w - 32} Z`} fill="#b98a55" opacity="0.3" />
      <Leaf d={-1} open={ol} />
      <Leaf d={1} open={or} />

      {aisle}
      {ROW.xs.map((px, i) => <Seated key={i} f={f} s={row[i]} x={px} row={ROW} book={[1, 2, 5][i]} onDesk={onDesk?.(i)} />)}
      {/* The day on the desks. */}
      <path d={`M ${x + 6} ${y + h + 26} L ${x + w - 6} ${y + h + 26} L ${x + w + 40} 2300 L ${x - 420} 2300 Z`} fill={`url(#b${id})`} opacity={(0.62 - 0.1 * past) * light * (1 - grey * 1.6)} style={{ mixBlendMode: 'soft-light' }} />
      <path d={`M ${x + 6} ${y + h + 26} L ${x + w - 6} ${y + h + 26} L ${x + w + 40} 2300 L ${x - 420} 2300 Z`} fill="#fff6d2" opacity={0.12 * light * (1 - grey * 1.6)} />
      {past > 0 ? <g opacity={past * light}><Motes f={f} /></g> : null}
      {children}
      {nearer ? NEARER.xs.map((px, i) => <Seated key={i} f={f} s={nearer[i]} x={px} row={NEARER} book={[5, 0, 4][i]} />) : null}
      {/* Shut, the room goes the colour of an afternoon behind closed shutters: all but the window. */}
      {light < 1 || grey ? <rect x="-1200" y="-600" width="3400" height="3600" fill="#4b4468" opacity={0.54 * (1 - light) + grey} style={{ mixBlendMode: 'multiply' }} /> : null}
      <Slits open={[ol, or]} hidden={slits} />
    </Layer>
  );
  if (past <= 0) return <AbsoluteFill>{room}</AbsoluteFill>;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: faded(past) }}>{room}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A grown-up's knees, up on either side of a child's desk: `x` its middle, in the row by the window. */
export const Knees: React.FC<{ x: number; cloth: string; line: string; k?: number }> = ({ x, cloth, line, k = 1 }) => (
  <g transform={`translate(${x} ${ROW.y + 74}) scale(1.3 ${1.3 * k})`} stroke={line} strokeWidth="3.4" strokeLinejoin="round">
    {[-1, 1].map((d) => (
      <g key={d} transform={`scale(${d} 1)`}>
        {/* A black shoe, the shin up to the knee, the thigh going back behind the desk. */}
        <path d="M 104 352 Q 100 384 118 390 H 182 Q 190 372 166 362 L 152 346 Z" fill="#1b1a22" stroke="#0b0a10" />
        <path d="M 92 -6 C 84 -34 92 -66 116 -74 C 146 -82 166 -58 164 -24 C 162 60 158 200 156 352 H 106 C 108 230 112 110 104 36 Z" fill={cloth} />
        <path d="M 104 -50 Q 124 -66 146 -52 M 136 -30 C 142 60 138 200 134 340" fill="none" strokeOpacity="0.5" strokeWidth="3" />
      </g>
    ))}
  </g>
);

/** An umbrella over somebody's head, its handle's grip at 0,0. */
export const Umbrella: React.FC<{ h?: number; r?: number }> = ({ h = 380, r = 190 }) => (
  <g strokeLinejoin="round" stroke={INK}>
    <path d={`M 0 26 V ${-h}`} stroke="#5a3a22" strokeWidth="9" strokeLinecap="round" />
    <path d={`M 0 20 v 14 q 0 16 -15 16 q -13 0 -13 -13`} fill="none" stroke="#8a5a34" strokeWidth="11" strokeLinecap="round" />
    <path d={`M ${-r} ${-h + 86} Q ${-r * 0.86} ${-h - 34} 0 ${-h - 42} Q ${r * 0.86} ${-h - 34} ${r} ${-h + 86} Q ${r * 0.82} ${-h + 58} ${r * 0.62} ${-h + 84} Q ${r * 0.34} ${-h + 52} 0 ${-h + 82} Q ${-r * 0.34} ${-h + 52} ${-r * 0.62} ${-h + 84} Q ${-r * 0.82} ${-h + 58} ${-r} ${-h + 86} Z`} fill="#33405f" strokeWidth="4" />
    <path d={`M 0 ${-h - 42} Q ${-r * 0.5} ${-h} ${-r * 0.62} ${-h + 84} M 0 ${-h - 42} V ${-h + 82} M 0 ${-h - 42} Q ${r * 0.5} ${-h} ${r * 0.62} ${-h + 84}`} fill="none" stroke="#55648a" strokeWidth="4" />
    <path d={`M 0 ${-h - 42} v -18`} strokeWidth="7" strokeLinecap="round" />
  </g>
);
