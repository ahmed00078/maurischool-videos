import React from 'react';
import type { Prop } from './figure';
import { blend } from './rig';

/**
 * What the cast holds. Each stays upright in the hand (`level`), its grip at
 * 0,0, at the figure's scale. No writing on any of them: the whole stage is
 * mirrored in the Arabic cut.
 */
export const book = (o: { cover: string; spine: string; w?: number; h?: number; rot?: number; mark?: React.ReactNode; ribbon?: string }): Prop => ({ level }) => {
  const { cover, spine, w = 118, h = 150, rot = -5, mark, ribbon } = o;
  const line = blend(cover, '#160d1c', 0.55);
  return {
    behind: (
      <g transform={level}>
        <g transform={`rotate(${rot}) translate(${-w * 0.42} ${-h * 0.72})`}>
          <rect x="5" y="5" width={w} height={h} rx="7" fill="#fffaf0" stroke={line} strokeWidth="2.6" />
          <rect width={w} height={h} rx="7" fill={cover} stroke={line} strokeWidth="3" />
          <rect width={w * 0.15} height={h} rx="5" fill={spine} stroke={line} strokeWidth="2.4" />
          <path d={`M ${w * 0.24} 9 H ${w - 9} V ${h * 0.4}`} stroke="#fff" strokeWidth="3.4" opacity="0.35" fill="none" strokeLinecap="round" />
          {ribbon ? <path d={`M ${w * 0.82} 0 V ${h + 15} l -6 -7 l -6 7 V 0 Z`} fill={ribbon} stroke={line} strokeWidth="1.6" /> : null}
          {mark}
        </g>
      </g>
    ),
  };
};
const label = (x: number, y: number, w: number, h: number, ink: string) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill="#fffaf0" stroke={ink} strokeOpacity="0.4" strokeWidth="1.6" />
    <path d={`M ${x + 9} ${y + h * 0.38} h ${w - 18} M ${x + 9} ${y + h * 0.68} h ${w * 0.5}`} stroke={ink} strokeWidth="3.4" strokeLinecap="round" opacity="0.75" />
  </g>
);

/** Mme Fatimetou's diary: chalk yellow, a rose ribbon. */
export const diary = book({ cover: '#f6c445', spine: '#d9962a', w: 112, h: 142, ribbon: '#c2456b', mark: label(30, 28, 66, 40, '#4a2f12') });
/** M. Brahim's register: green cloth, a red spine, the corners worn. */
export const register = book({ cover: '#2b6b50', spine: '#7a2a20', w: 134, h: 172, rot: 4, mark: <g>{label(38, 34, 76, 46, '#33251a')}<path d="M 134 0 l -20 0 l 20 20 Z M 134 172 l -20 0 l 20 -20 Z" fill="#c79a4b" stroke="#6a4c1c" strokeWidth="1.6" /></g> });
/** The grandmother's old copybook, its cover gone brown. */
export const oldBook = book({ cover: '#b58a58', spine: '#8c6338', w: 104, h: 136, rot: -3, mark: <g>{label(26, 26, 62, 36, '#4a3219')}<path d="M 24 84 q 30 8 64 -2 M 20 112 q 40 -8 70 4" stroke="#8c6338" strokeWidth="2.4" fill="none" opacity="0.7" /></g> });

/** Amadou's list, on its board, a tick or two already in it. */
export const list: Prop = ({ level }) => ({
  behind: (
    <g transform={level}>
      <g transform="rotate(-4) translate(-46 -112)">
        <rect width="104" height="140" rx="8" fill="#a9713f" stroke="#573415" strokeWidth="3" />
        <rect x="8" y="14" width="88" height="118" rx="3" fill="#fffdf6" stroke="#b9ab8e" strokeWidth="1.6" />
        <rect x="32" y="-5" width="40" height="20" rx="6" fill="#c9ced6" stroke="#5b6470" strokeWidth="2.4" />
        {[34, 54, 74, 94, 114].map((y, i) => (
          <g key={y}>
            <path d={`M 34 ${y} H ${[84, 74, 88, 70, 80][i]}`} stroke="#5b6074" strokeWidth="4" strokeLinecap="round" />
            {i < 3 ? <path d={`M 15 ${y - 2} l 5 6 l 9 -11`} stroke="#c8372f" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <rect x="15" y={y - 6} width="12" height="12" rx="3" fill="none" stroke="#8b90a3" strokeWidth="2.6" />}
          </g>
        ))}
      </g>
    </g>
  ),
});

/** A marked paper. `red` draws the teacher's big tick. */
export const paper = (red = true): Prop => ({ level }) => ({
  behind: (
    <g transform={level}>
      <g transform="rotate(5) translate(-40 -118)">
        <path d="M 0 0 H 96 V 116 Q 96 128 84 128 H 0 Z" fill="#fffdf6" stroke="#8d93a5" strokeWidth="2.6" strokeLinejoin="round" />
        {[30, 48, 66, 84, 102].map((y, i) => <path key={y} d={`M 14 ${y} H ${[80, 72, 82, 60, 76][i]}`} stroke="#a9b1c6" strokeWidth="3.4" strokeLinecap="round" />)}
        {red ? <g fill="none" stroke="#d6322c" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><circle cx="74" cy="22" r="15" /><path d="M 66 22 l 6 7 l 11 -13" /></g> : null}
      </g>
    </g>
  ),
});

/** A small glass of tea, its foam on top. */
export const tea: Prop = ({ level }) => ({
  under: (
    <g transform={level}>
      <path d="M -17 -34 L -12 18 Q 0 23 12 18 L 17 -34 Z" fill="#fff" opacity="0.4" />
      <path d="M -15.6 -16 L -12 16 Q 0 21 12 16 L 15.6 -16 Z" fill="#b4601d" />
      <path d="M -16.4 -25 L -15.6 -15 Q 0 -10 15.6 -15 L 16.4 -25 Q 0 -31 -16.4 -25 Z" fill="#f6e6c4" />
      <path d="M -17 -34 L -12 18 Q 0 23 12 18 L 17 -34" fill="none" stroke="#5d6f7c" strokeWidth="2.6" strokeLinejoin="round" />
      <ellipse cx="0" cy="-34" rx="17" ry="4" fill="none" stroke="#5d6f7c" strokeWidth="2.4" />
      <path d="M -9 -22 L -7 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    </g>
  ),
});

/** A phone, its back to us or its lit screen. */
export const phone = (screen = false): Prop => ({ level }) => ({
  under: (
    <g transform={level}>
      <g transform="rotate(-6)">
        <rect x="-26" y="-68" width="52" height="98" rx="10" fill="#171a2c" stroke="#06070f" strokeWidth="2.4" />
        {screen ? <rect x="-21" y="-62" width="42" height="86" rx="6" fill="#bfe3ff" /> : <><rect x="-21" y="-62" width="42" height="86" rx="6" fill="#2a3050" /><circle cx="-11" cy="-50" r="6" fill="#0b0d18" stroke="#59618a" strokeWidth="2" /></>}
      </g>
    </g>
  ),
});

/** Along the fingers: the red pen, a stick of chalk. */
const stick = (color: string, tip: string, l: number, w: number): Prop => () => ({
  under: (
    <g transform="translate(-14 52) rotate(14)">
      <rect x={-w / 2} y={-l * 0.62} width={w} height={l * 0.86} rx={w * 0.4} fill={color} stroke={blend(color, '#160d1c', 0.5)} strokeWidth="2" />
      <path d={`M ${-w / 2} ${l * 0.22} L 0 ${l * 0.4} L ${w / 2} ${l * 0.22} Z`} fill={tip} stroke={blend(color, '#160d1c', 0.5)} strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),
});
export const redPen = stick('#d6322c', '#2a1d1a', 78, 10);
export const chalk = stick('#fffdf4', '#fffdf4', 38, 11);
/** What comes off the red pen before she writes. */
export const penCap = stick('#8f1f1b', '#8f1f1b', 34, 14);

/** The guard's ring of keys: they jingle under the hand. */
export const keys: Prop = ({ level }) => ({
  behind: (
    <g transform={level}>
      <circle cx="0" cy="20" r="17" fill="none" stroke="#8d939c" strokeWidth="4.6" />
      {[-24, 2, 27].map((a, i) => (
        <g key={a} transform={`translate(0 34) rotate(${a})`}>
          <circle cx="0" cy="7" r="8" fill={i === 1 ? '#d8a93c' : '#aeb5bf'} stroke="#4b525c" strokeWidth="2.2" />
          <path d="M 0 14 V 42 M 0 34 h 8 M 0 41 h 7" stroke={i === 1 ? '#b98a26' : '#8d95a1'} strokeWidth="5" strokeLinecap="round" />
        </g>
      ))}
    </g>
  ),
});

export const handbag = (color: string): Prop => ({ level }) => ({
  behind: (
    <g transform={level}>
      <path d="M -26 34 C -26 -10 26 -10 26 34" fill="none" stroke={blend(color, '#160d1c', 0.4)} strokeWidth="7" />
      <path d="M -52 32 Q 0 24 52 32 L 60 98 Q 0 112 -60 98 Z" fill={color} stroke={blend(color, '#160d1c', 0.55)} strokeWidth="3" strokeLinejoin="round" />
      <path d="M -53 40 Q 0 72 53 40" fill={blend(color, '#ffffff', 0.18)} stroke={blend(color, '#160d1c', 0.55)} strokeWidth="2.6" />
      <circle cx="0" cy="58" r="6.5" fill="#f0c04c" stroke="#7d5a14" strokeWidth="2" />
    </g>
  ),
});

/** A pilot's cap, off its head: seen from in front, its middle at 0,0. */
export const PilotCap: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M -74 4 C -104 -34 -66 -62 0 -62 C 66 -62 104 -34 74 4 Z" fill="#f7f6f1" stroke="#5d6478" strokeWidth="3" />
    <path d="M -72 -34 Q -30 -54 34 -54" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
    <path d="M -76 -12 Q 0 -32 76 -12 L 74 14 Q 0 -6 -74 14 Z" fill="#18223f" stroke="#0b1226" strokeWidth="2.6" />
    <path d="M -60 9 Q 0 -8 60 9 Q 46 34 0 35 Q -46 34 -60 9 Z" fill="#121a33" stroke="#080d1c" strokeWidth="2.6" />
    <path d="M -40 24 Q 0 32 40 24" fill="none" stroke="#e6b84a" strokeWidth="4" strokeLinecap="round" />
    <g transform="translate(0 -24)"><path d="M 0 0 L -27 -9 L -20 3 L -7 7 Z M 0 0 L 27 -9 L 20 3 L 7 7 Z" fill="#e6b84a" stroke="#7d5a14" strokeWidth="1.8" /><circle r="8.5" fill="#e6b84a" stroke="#7d5a14" strokeWidth="2" /></g>
  </g>
);
/** The same in a hand, held by its rim. `dx` and `dy` place it about the grip. */
export const pilotCap = (dx = 0, dy = -6): Prop => ({ level }) => ({ behind: <g transform={level}><g transform={`translate(${dx} ${dy}) scale(0.86)`}><PilotCap /></g></g> });

/** Round glasses, off the nose, held by one arm. */
export const spectacles: Prop = ({ level }) => ({
  over: (
    <g transform={level}>
      <g transform="translate(14 -22) rotate(-8) scale(1.3)" fill="none" stroke="#3a2a22" strokeWidth="4.4" strokeLinecap="round">
        <path d="M -20 0 L -34 16 M 72 0 L 80 14" />
        <circle cx="0" cy="0" r="20" fill="#eaf6fb" fillOpacity="0.75" />
        <circle cx="52" cy="0" r="20" fill="#eaf6fb" fillOpacity="0.75" />
        <path d="M 20 -4 Q 26 -11 32 -4" />
        <path d="M -8 -9 l 9 -4 M 44 -9 l 9 -4" stroke="#ffffff" strokeWidth="4" />
      </g>
    </g>
  ),
});
