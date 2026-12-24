import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { useStoryFrame } from '../beat';
import { CameraPath, Shot } from '../fx';
import type { Bi, Lang } from '../lang';
import { useBi, useLang } from '../lang';
import { clamp, tween } from '../tokens';
import { CHALK, ChalkLine, WallBoard } from '../ui/Chalkboard';

/**
 * The classroom of « Le journal de Mme Fatimetou »: one continuous set, wider
 * than the frame (the board, then the door past its end), that every episode
 * is shot in, and what the cast needs to live in it.
 *
 * Everything here is placed in the French cut's coordinates, left to right.
 * In Arabic the whole set is mirrored (the board is read from the right, the
 * door is on the left), except the writing: <Layer>, <Actor> (actor.tsx), <Bubble>,
 * <StageCam> and the board do it themselves, so a scene is staged once.
 */

export const STAGE_W = 1080;
export const STAGE_H = 1920;
export const INK = '#1d1a2b';
export const NILA = '#2f3f9e';
export const YELLOW = '#ffcf5c';

/** A French-cut x (of a thing `w` wide) in the current cut: itself, or mirrored in Arabic. */
export const useSide = () => {
  const { rtl } = useLang();
  return (x: number, w = 0) => (rtl ? STAGE_W - x - w : x);
};

/** An SVG the size of the frame, drawn past its edges, mirrored in Arabic. */
export const Layer: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => {
  const { rtl } = useLang();
  return (
    <svg width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible', ...style }}>
      <g transform={rtl ? `translate(${STAGE_W} 0) scale(-1 1)` : undefined}>{children}</g>
    </svg>
  );
};

/** <CameraPath> in French-cut coordinates, with a shake (px) for a slammed door or a shout. */
export const StageCam: React.FC<{ shots: Shot[]; move?: number; shake?: number; children: React.ReactNode }> = ({ shots, move, shake = 0, children }) => {
  const frame = useCurrentFrame();
  const side = useSide();
  const at = ([x, y]: [number, number]): [number, number] => [side(x), y];
  return (
    <AbsoluteFill style={{ translate: shake ? `${Math.sin(frame * 2.3) * shake}px ${Math.cos(frame * 1.9) * shake}px` : undefined }}>
      <CameraPath move={move} shots={shots.map((s) => ({ ...s, focus: at(s.focus), to: at(s.to ?? s.focus) }))}>
        {children}
      </CameraPath>
    </AbsoluteFill>
  );
};

// ── the cast at work ──

/** A figure springing up from below: how far under its place it still is, and its stretch. */
export const popUp = (frame: number, fps: number, at: number, from = 700) => {
  const p = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 190, mass: 0.8 } });
  return { y: (1 - p) * from, squash: frame < at ? 0 : (p - 1) * 0.12 };
};

// ── the board ──

export const BOARD = { x: 30, y: 430, w: 1020, h: 790 };
const COLS = [86, 398, 710];
const ROW0 = 552;
const PITCH = 71;
/** The corner of the board's nth place for a name: three to a row, nine rows, in reading order. */
export const cellAt = (i: number): [number, number] => [COLS[i % 3], ROW0 + Math.floor(i / 3) * PITCH];
/** A word's chalk size: long names are written smaller, to stay in their place. */
export const chalkSize = (lang: Lang, word?: Word) => Math.min(lang === 'ar' ? 58 : 64, word ? 292 / word.em[lang] : 999);

/**
 * A word on the board. `em` is its width in ems in each cut's chalk font
 * (measured in the browser), so the hand that writes it knows where its end is.
 */
export type Word = { text: Bi; em: Bi<number> };

/** Where the chalk is, `p` (0 to 1) through a word starting at `[x, y]`. */
export const tipOf = (word: Word, [x, y]: [number, number], p: number, lang: Lang, size = chalkSize(lang, word)): [number, number] => [x + 4 + p * word.em[lang] * size, y + 44];

/** Chalk pressed hard: a class list is read from the back row. Lighter in Arabic, whose dots would close up. */
const pressed = (rtl: boolean) => ({ WebkitTextStroke: rtl ? '0.7px' : '1.8px' });

/** One word of chalk at a stage point, writing itself between `at` and `at + dur` (already there when `at` is well past). */
export const ChalkWord: React.FC<{ word: Word; pos: [number, number]; at: number; dur: number; color?: string; size?: number; tilt?: number }> = ({ word, pos: [x, y], at, dur, color, size, tilt = 0 }) => {
  const bi = useBi();
  const { lang, rtl } = useLang();
  const fs = size ?? chalkSize(lang, word);
  const lh = fs * (rtl ? 1.5 : 1.15);
  return (
    <div style={{ position: 'absolute', top: y - BOARD.y - 20 + 36 - lh / 2, insetInlineStart: x - BOARD.x - 20, rotate: `${rtl ? -tilt : tilt}deg`, transformOrigin: rtl ? 'right center' : 'left center' }}>
      <ChalkLine text={bi(word.text)} at={at} dur={dur} size={fs} weight={700} color={color} stick={false} style={pressed(rtl)} />
    </div>
  );
};

/** A heading crossed out, and what is written after it: when each is done, in frames. */
export type Retitled = { text: Bi; strike: { at: number; dur: number }; write: { at: number; dur: number } };

/**
 * The board's heading, underlined, at the start of its first line, and the
 * day's date at the end of it, as every morning. `now` crosses the heading out
 * and writes another beside it.
 */
export const BoardHeading: React.FC<{ title: Bi; date: Bi; now?: Retitled }> = ({ title, date, now }) => {
  const frame = useCurrentFrame();
  const bi = useBi();
  const { rtl } = useLang();
  const cross = now ? interpolate(frame, [now.strike.at, now.strike.at + now.strike.dur], [0, 1], clamp) : 0;
  return (
    <div style={{ position: 'absolute', top: rtl ? 2 : 16, insetInline: 36, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 38 }}>
        <div style={{ position: 'relative', borderBottom: `5px solid ${CHALK.yellow}${now ? '66' : 'cc'}`, borderRadius: 3, lineHeight: 1 }}>
          <div style={{ opacity: 1 - 0.5 * cross }}>
            <ChalkLine text={bi(title)} at={-200} dur={10} size={rtl ? 62 : 66} weight={700} color={CHALK.yellow} stick={false} style={pressed(rtl)} />
          </div>
          {cross > 0 ? <div style={{ position: 'absolute', top: rtl ? '58%' : '52%', insetInlineStart: -12, width: `calc((100% + 24px) * ${cross})`, height: 8, borderRadius: 4, background: CHALK.white, rotate: rtl ? '2deg' : '-2deg', transformOrigin: rtl ? 'right' : 'left', filter: 'url(#chalk-stroke)' }} /> : null}
        </div>
        {now ? (
          <div style={{ borderBottom: `5px solid ${CHALK.white}${frame >= now.write.at + now.write.dur ? 'dd' : '00'}`, borderRadius: 3, lineHeight: 1 }}>
            <ChalkLine text={bi(now.text)} at={now.write.at} dur={now.write.dur} size={rtl ? 62 : 70} weight={700} color={CHALK.white} stick={false} style={pressed(rtl)} />
          </div>
        ) : null}
      </div>
      <ChalkLine text={bi(date)} at={-200} dur={10} size={rtl ? 38 : 40} weight={600} color={CHALK.blue} stick={false} />
    </div>
  );
};

// ── the room ──

/** The doorway: past the end of the board. */
export const DOOR = { x: 1130, y: 470, w: 430 };
/** Where the wall meets the floor, and the top of the platform under the board. */
export const FLOOR = 1700;
export const PLATFORM = { x: -200, w: 1262, y: 1500 };

/**
 * The front wall in two-tone paint, the board, the doorway onto the courtyard
 * and its door (`door`: 0 shut to 1 wide open). `children` is what the board says.
 */
export const Classroom: React.FC<{ door?: number; children?: React.ReactNode }> = ({ door = 0, children }) => {
  const side = useSide();
  const { dir } = useLang();
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const a = (door * 80 * Math.PI) / 180;
  const hinge = DOOR.x + DOOR.w;
  const edge = hinge - DOOR.w * Math.cos(a);
  const inset = 46 * Math.sin(a);
  const panel = (t: number) => hinge + (edge - hinge) * t;
  return (
    <AbsoluteFill>
      <Layer>
        <defs>
          <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f7dfb3" />
            <stop offset="1" stopColor="#ebc68f" />
          </linearGradient>
          <linearGradient id={`d${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3aa39a" />
            <stop offset="1" stopColor="#257a76" />
          </linearGradient>
          <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fd0ea" />
            <stop offset="1" stopColor="#dff1f2" />
          </linearGradient>
          <clipPath id={`c${id}`}>
            <rect x={DOOR.x} y={DOOR.y} width={DOOR.w} height={FLOOR - DOOR.y} />
          </clipPath>
        </defs>
        <rect x="-900" y="-500" width="3200" height="1840" fill={`url(#w${id})`} />
        <rect x="-900" y="1330" width="3200" height="1200" fill={`url(#d${id})`} />
        <rect x="-900" y="1318" width="3200" height="16" fill="#fff4dc" opacity="0.85" />
        <rect x="-900" y={FLOOR - 26} width="3200" height="30" fill="#1f625f" />
        <rect x="-900" y={FLOOR} width="3200" height="1100" fill="#d9b184" />
        {[0, 1, 2, 3].map((k) => (
          <path key={k} d={`M -900 ${FLOOR + 60 + k * k * 34 + k * 70} H 2300`} stroke="#c39a6b" strokeWidth={3 + k} />
        ))}
        {Array.from({ length: 13 }, (_, k) => (
          <path key={k} d={`M ${540 + (k - 6) * 190} ${FLOOR} L ${540 + (k - 6) * 330} 2800`} stroke="#c39a6b" strokeWidth="3.5" />
        ))}
        {/* The sun through the high windows, across the wall. */}
        <path d="M -200 -100 L 320 -100 L 900 1318 L 300 1318 Z M 460 -100 L 640 -100 L 1230 1318 L 1010 1318 Z" fill="#fff8e2" opacity="0.32" />
        <g clipPath={`url(#c${id})`}>
          <rect x={DOOR.x} y={DOOR.y} width={DOOR.w} height="900" fill={`url(#s${id})`} />
          <circle cx={DOOR.x + 96} cy={DOOR.y + 110} r="46" fill="#fff7df" />
          <rect x={DOOR.x} y="1080" width={DOOR.w} height="130" fill="#e9c99a" />
          <rect x={DOOR.x} y="1068" width={DOOR.w} height="16" fill="#f6e2be" />
          <rect x={DOOR.x} y="1210" width={DOOR.w} height="1000" fill="#f0d6a6" />
          <rect x={DOOR.x + 300} y="900" width="26" height="330" fill="#8a5a34" />
          <path d={`M ${DOOR.x + 190} 900 Q ${DOOR.x + 170} 760 ${DOOR.x + 300} 740 Q ${DOOR.x + 460} 730 ${DOOR.x + 470} 860 Q ${DOOR.x + 440} 950 ${DOOR.x + 310} 940 Q ${DOOR.x + 210} 950 ${DOOR.x + 190} 900 Z`} fill="#5d9b59" />
          <ellipse cx={DOOR.x + 310} cy="1238" rx="120" ry="16" fill="#d9b67c" />
        </g>
        {/* The leaf swings out into the courtyard on its far side. */}
        <path d={`M ${hinge} ${DOOR.y} L ${edge} ${DOOR.y + inset} L ${edge} ${FLOOR - inset * 0.6} L ${hinge} ${FLOOR} Z`} fill="#2f6f8f" />
        {[0, 1].map((k) => (
          <path key={k} d={`M ${panel(0.14)} ${DOOR.y + 60 + k * 470} L ${panel(0.86)} ${DOOR.y + 60 + inset * 0.8 + k * 470} L ${panel(0.86)} ${DOOR.y + 460 - inset * 0.3 + k * 470} L ${panel(0.14)} ${DOOR.y + 460 + k * 470} Z`} fill="#3f86a8" />
        ))}
        <circle cx={panel(0.9)} cy="1130" r={14 * Math.max(0.35, Math.cos(a))} fill="#f6c445" />
        <path d={`M ${DOOR.x - 28} ${FLOOR} V ${DOOR.y - 28} H ${hinge + 28} V ${FLOOR} H ${hinge} V ${DOOR.y} H ${DOOR.x} V ${FLOOR} Z`} fill="#6a4a2e" />
        <path d={`M ${DOOR.x - 28} ${DOOR.y - 28} H ${hinge + 28} v 8 H ${DOOR.x - 28} Z`} fill="#87623f" />
        {/* The platform the board is read from. */}
        <rect x={PLATFORM.x} y={PLATFORM.y + 26} width={PLATFORM.w - 14} height={FLOOR - PLATFORM.y - 10} fill="#8f5b32" />
        <path d={`M ${PLATFORM.x} ${PLATFORM.y + 90} H ${PLATFORM.x + PLATFORM.w - 14} M ${PLATFORM.x} ${PLATFORM.y + 150} H ${PLATFORM.x + PLATFORM.w - 14}`} stroke="#75471f" strokeWidth="5" opacity="0.7" />
        <rect x={PLATFORM.x} y={PLATFORM.y - 14} width={PLATFORM.w} height="42" rx="6" fill="#b67c48" />
        <rect x={PLATFORM.x} y={PLATFORM.y - 14} width={PLATFORM.w} height="10" rx="5" fill="#d19a63" />
      </Layer>
      <div dir={dir}>
        <WallBoard x={side(BOARD.x, BOARD.w)} y={BOARD.y} width={BOARD.w} height={BOARD.h}>
          {children}
        </WallBoard>
      </div>
    </AbsoluteFill>
  );
};

// ── speech ──

/**
 * What someone says: a rounded bubble `w` wide at (x, y) whose tail points at
 * `tip`, popping out of it at `at` and gone at `out`. `shout` is a yellow
 * burst `h` high with jagged edges, that trembles while it lasts.
 */
export const Bubble: React.FC<{
  text: string;
  at: number;
  out?: number;
  x: number;
  y: number;
  w: number;
  size: number;
  tip: [number, number];
  shout?: number;
}> = ({ text, at, out, x, y, w, size, tip, shout }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { font, dir, rtl } = useLang();
  const side = useSide();
  if (frame < at || (out !== undefined && frame > out + 6)) return null;
  const p = spring({ frame: frame - at + 2, fps, config: { damping: 13, stiffness: 220 } });
  const leave = out === undefined ? 0 : tween(frame, [out, out + 6]);
  const left = side(x, w);
  const [tx, ty] = [side(tip[0]), tip[1]];
  const [cx, cy] = [left + w / 2, y + (shout ? shout / 2 : 70)];
  // The tail's base, square to its direction, hidden under the bubble.
  const len = Math.hypot(tx - cx, ty - cy) || 1;
  const [nx, ny] = [(-(ty - cy) / len) * 44, ((tx - cx) / len) * 44];
  const fill = shout ? YELLOW : '#ffffff';
  const spikes = shout
    ? Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2;
        const r = i % 2 ? 0.8 : 1.02 + 0.06 * Math.sin(i * 2.4 + Math.floor(frame / 3));
        return `${cx + Math.cos(a) * (w / 2) * r},${cy + Math.sin(a) * (shout / 2) * r}`;
      }).join(' ')
    : '';
  const tremble = shout ? Math.sin(frame * 2.7) * 5 : 0;
  return (
    <AbsoluteFill
      style={{
        zIndex: 30,
        opacity: Math.min(1, p * 2) * (1 - leave),
        transformOrigin: `${tx}px ${ty}px`,
        scale: String((0.5 + 0.5 * p) * (1 - 0.15 * leave)),
        translate: `${tremble}px 0px`,
        filter: 'drop-shadow(0 10px 0 rgba(30,20,60,0.17))',
      }}
    >
      <svg width={STAGE_W} height={STAGE_H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <path d={`M ${cx + nx} ${cy + ny} L ${tx} ${ty} L ${cx - nx} ${cy - ny} Z`} fill={fill} />
        {shout ? <polygon points={spikes} fill={fill} /> : null}
      </svg>
      <div
        dir={dir}
        style={{
          position: 'absolute',
          left,
          top: y,
          width: w,
          height: shout,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: shout ? 0 : rtl ? '14px 30px 20px' : '22px 30px',
          borderRadius: 48,
          background: shout ? undefined : fill,
          color: INK,
          fontFamily: font,
          fontWeight: 800,
          fontSize: size,
          lineHeight: rtl ? 1.35 : 1.14,
          letterSpacing: rtl ? 0 : -0.5,
          textAlign: 'center',
          textWrap: 'balance' as never,
        }}
      >
        <span>{text}</span>
      </div>
    </AbsoluteFill>
  );
};

/** A puff of chalk dust from a point, at `at`: a full stop, a line finished. Stage coordinates, inside the camera. */
export const ChalkPuff: React.FC<{ x: number; y: number; at: number; power?: number }> = ({ x, y, at, power = 1 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 20) return null;
  return (
    <Layer style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4 + 0.5;
        const d = (1 - 0.86 ** t) * (34 + (i % 3) * 20) * power;
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.7 + t * t * 0.09} r={(3 + (i % 4) * 1.6) * power} fill="#fffef6" opacity={interpolate(t, [0, 20], [0.85, 0], clamp)} />;
      })}
    </Layer>
  );
};

/** The frame of the whole video and the current scene's, together: idle motion runs on the first, cues on the second. */
export const useClock = () => {
  const f = useCurrentFrame();
  const g = useStoryFrame();
  const { fps } = useVideoConfig();
  return { f, g, fps };
};
