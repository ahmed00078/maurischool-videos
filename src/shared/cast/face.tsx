import React from 'react';
import { Pose, Skin, V2, along, at, between, blend, clamp01, lerp, n1, rad, ribbon, sgn } from './rig';

/**
 * A head: the shape of the skull and the jaw, and a face made of numbers, so
 * one expression turns into the next through every state between. The features
 * sit on a rounded surface: `yaw` and `pitch` slide them round it, the far
 * eye narrows, an ear comes into view, and the head really turns.
 *
 * Its own units: 0,0 is between the eyes, the skull about 82 wide each side,
 * the chin 100 below.
 */
export type HeadLook = {
  skin: Skin;
  /** Half-width at the cheekbones, top of the skull, chin. */
  W: number;
  top: number;
  chin: number;
  /** Half-widths of the jaw's corner and of the chin, as parts of W, and how low the corner is. */
  jaw: number;
  chinW: number;
  jawY: number;
  eye: { w: number; h: number; u: number; y: number; iris?: string; lash?: number; slant?: number; bag?: number };
  brow: { t: number; y: number; color: string; arch?: number; len?: number };
  nose: { w: number; y: number };
  mouth: { w: number; y: number; full?: number };
  ear?: number;
  /** 0 smooth, 1 deeply lined. */
  age?: number;
  /** A gap in the teeth, for a small child. */
  gap?: boolean;
  /** Behind the head, on the skin under the features, and over everything. */
  back?: HeadPart;
  under?: HeadPart;
  over?: HeadPart;
  /** No ears drawn: covered by cloth. */
  covered?: boolean;
};
export type Sway = { x: number; y: number };
export type HeadPart = (v: HeadView, sway: Sway) => React.ReactNode;

export type HeadView = {
  look: HeadLook;
  p: Pose;
  yaw: number;
  /** x of the point at `u` (-1 to 1 across the face), `out` times the head's radius. */
  x: (u: number, out?: number) => number;
  /** How wide a thing at `u` still looks: 1 facing us, less as it goes round. */
  s: (u: number) => number;
  y: (y: number, depth?: number) => number;
  outline: string;
  id: string;
};

const TURN = 40;

export const headView = (look: HeadLook, p: Pose, id: string): HeadView => {
  const yaw = between(p.yaw, -1.1, 1.1);
  const th = rad(yaw * TURN);
  const x = (u: number, out = 1) => look.W * out * Math.sin(Math.asin(between(u, -1, 1)) + th);
  const s = (u: number) => between(Math.cos(Math.asin(between(u, -1, 1)) + th) / Math.cos(Math.asin(between(u, -0.95, 0.95))), 0.32, 1.12);
  const y = (v: number, depth = 1) => v + p.pitch * 15 * depth;
  return { look, p, yaw, x, s, y, outline: skull(look, p, yaw), id };
};

/** The head's outline, chin and jaw going with the turn, the jaw dropping as the mouth opens. */
const skull = ({ W, top, chin, jaw, chinW, jawY }: HeadLook, p: Pose, k: number) => {
  const cx = k * W * 0.2;
  const py = p.pitch * 7;
  const c = chin + p.open * 9 + py;
  const sideOf = (d: number) => {
    const front = d * k; // > 0: the side we see less of
    const w = W * (1 - 0.05 * Math.max(0, front) + 0.02 * Math.max(0, -front));
    return { w: d * w, j: d * W * jaw * (1 - 0.1 * Math.max(0, front)) + cx * 0.75, c: d * W * chinW + cx };
  };
  const R = sideOf(1);
  const L = sideOf(-1);
  const t = -top + py * 0.4;
  const tx = -k * 5;
  return [
    `M ${n1(tx)} ${n1(t)}`,
    `C ${n1(R.w * 0.6 + tx)} ${n1(t)} ${n1(R.w)} ${n1(t * 0.62)} ${n1(R.w)} -8`,
    `C ${n1(R.w)} 26 ${n1(lerp(R.w, R.j, 0.55))} ${n1(jawY - 22 + py)} ${n1(R.j)} ${n1(jawY + py)}`,
    `C ${n1(lerp(R.j, R.c, 0.42))} ${n1(lerp(jawY + py, c, 0.62))} ${n1(R.c + W * 0.1)} ${n1(c)} ${n1(lerp(R.c, L.c, 0.5))} ${n1(c)}`,
    `C ${n1(L.c - W * 0.1)} ${n1(c)} ${n1(lerp(L.j, L.c, 0.42))} ${n1(lerp(jawY + py, c, 0.62))} ${n1(L.j)} ${n1(jawY + py)}`,
    `C ${n1(lerp(L.w, L.j, 0.55))} ${n1(jawY - 22 + py)} ${n1(L.w)} 26 ${n1(L.w)} -8`,
    `C ${n1(L.w)} ${n1(t * 0.62)} ${n1(L.w * 0.6 + tx)} ${n1(t)} ${n1(tx)} ${n1(t)} Z`,
  ].join(' ');
};

const Ear: React.FC<{ v: HeadView; side: -1 | 1; front: boolean }> = ({ v, side, front }) => {
  const { look } = v;
  const z = -side * v.yaw;
  if (look.covered || z > 0.02 !== front) return null;
  const e = look.ear ?? 1;
  const x = side * look.W * (z > 0 ? lerp(1, 0.6, Math.min(1, z)) : 1 - 0.1 * -z);
  const w = 17 * e * (z > 0 ? 1 + z * 0.25 : 1);
  const y = v.y(10, -0.5);
  const { skin } = look;
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) rotate(${side * 8}) scale(${side} 1)`}>
      <path d={`M -4 -24 C ${w} -34 ${w + 6} -4 ${w * 0.62} 14 C ${w * 0.45} 26 2 26 -4 18 Z`} fill={skin.base} stroke={skin.line} strokeWidth="2.6" strokeOpacity="0.75" />
      <path d={`M 2 -14 C ${w * 0.8} -20 ${w * 0.8} 0 ${w * 0.4} 8`} fill="none" stroke={skin.line} strokeWidth="2.6" strokeLinecap="round" opacity="0.5" />
    </g>
  );
};

const Eye: React.FC<{ v: HeadView; side: -1 | 1 }> = ({ v, side }) => {
  const { look, p, id } = v;
  const { eye, skin } = look;
  const u = side * eye.u;
  const x = v.x(u);
  const s = v.s(u);
  const w = eye.w * s;
  const y = v.y(eye.y);
  const open = clamp01(p.lid / 1.25) * 1.25;
  const h = eye.h;
  // where a shut eye's line lies: hanging when it sleeps, arched when it laughs
  const shut = lerp(h * 0.62, -h * 0.75, clamp01(p.low * 1.3));
  const k = Math.min(1, open);
  const up = lerp(shut, -h * 1.34 * Math.max(1, open), k);
  const lo = lerp(shut, h * 0.98 * (1 - p.low * 1.05), k);
  const slant = (eye.slant ?? 2) * side;
  const inn = -side * w;
  const out = side * w;
  const yi = 2;
  const yo = -Math.abs(slant) * 0.8;
  const top = `C ${n1(inn * 0.52)} ${n1(up + 1)} ${n1(out * 0.5)} ${n1(up - Math.abs(slant) * 0.5)} ${n1(out)} ${n1(yo)}`;
  const shape = `M ${n1(inn)} ${yi} ${top} C ${n1(out * 0.62)} ${n1(lo)} ${n1(inn * 0.5)} ${n1(lo + 1)} ${n1(inn)} ${yi} Z`;
  const r = h * 0.9;
  const ix = p.lx * w * 0.42;
  const iy = p.ly * h * 0.34 - h * 0.06;
  const cid = `${id}e${side > 0 ? 'r' : 'l'}`;
  const iris = eye.iris ?? '#4b2a17';
  const lash = eye.lash ?? 0;
  const lid = '#24120f';
  return (
    <g transform={`translate(${n1(x)} ${n1(y)})`}>
      <clipPath id={cid}>
        <path d={shape} />
      </clipPath>
      {/* the hollow of the eye, and the bag under a tired or an old one */}
      <ellipse cx="0" cy={-h * 0.4} rx={w * 1.25} ry={h * 1.5} fill={skin.shade} opacity="0.26" />
      {eye.bag ? <path d={`M ${n1(inn * 0.8)} ${n1(h * 0.95)} Q 0 ${n1(h * 1.75)} ${n1(out * 0.85)} ${n1(h * 0.9)}`} fill="none" stroke={skin.line} strokeWidth="2.4" strokeLinecap="round" opacity={0.42 * eye.bag} /> : null}
      <path d={shape} fill="#fffaf3" />
      <g clipPath={`url(#${cid})`}>
        <ellipse cx={ix} cy={iy} rx={r * Math.min(1, s * 1.04)} ry={r} fill={iris} />
        <ellipse cx={ix} cy={iy + r * 0.4} rx={r * 0.7 * Math.min(1, s)} ry={r * 0.5} fill={blend(iris, '#d98a4a', 0.42)} opacity="0.75" />
        <ellipse cx={ix} cy={iy} rx={r * 0.55 * Math.min(1, s)} ry={r * 0.55} fill="#120a09" />
        <ellipse cx="0" cy={n1(up * 0.76)} rx={w * 1.15} ry={h * 0.62} fill="#3a1d1a" opacity="0.26" />
        <circle cx={ix - r * 0.32} cy={iy - r * 0.36} r={r * 0.27} fill="#fff" />
        <circle cx={ix + r * 0.36} cy={iy + r * 0.34} r={r * 0.13} fill="#fff" opacity="0.8" />
      </g>
      {/* the crease above, the lower lid, then the lash line */}
      <path d={`M ${n1(inn * 0.82)} ${n1(up * 0.76 - 5)} Q ${n1(out * 0.15)} ${n1(Math.min(up, -h * 0.5) * 1.02 - 8)} ${n1(out * 1.02)} ${n1(yo - 6)}`} fill="none" stroke={skin.line} strokeWidth="2.3" strokeLinecap="round" opacity={0.5} />
      <path d={`M ${n1(out * 0.96)} ${n1(yo + 1)} C ${n1(out * 0.62)} ${n1(lo)} ${n1(inn * 0.5)} ${n1(lo + 1)} ${n1(inn * 0.86)} ${yi}`} fill="none" stroke={skin.line} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d={`M ${n1(inn)} ${yi} ${top}`} fill="none" stroke={lid} strokeWidth={4.4 + lash * 1.4} strokeLinecap="round" />
      {lash ? (
        <path d={`M ${n1(out * 0.96)} ${n1(yo)} l ${n1(side * 7 * s * lash)} ${n1(-6 * lash)} M ${n1(out * 0.74)} ${n1(lerp(yo, up * 0.76, 0.62))} l ${n1(side * 5 * s * lash)} ${n1(-7 * lash)}`} stroke={lid} strokeWidth="3.4" strokeLinecap="round" />
      ) : null}
    </g>
  );
};

const Brow: React.FC<{ v: HeadView; side: -1 | 1 }> = ({ v, side }) => {
  const { look, p } = v;
  const { brow, eye } = look;
  const len = (brow.len ?? 1) * 0.3;
  const raise = (p.brow + p.browD * side) * 10;
  const y0 = brow.y - raise;
  const arch = brow.arch ?? 5;
  const pts: V2[] = [-1, -0.45, 0.1, 0.6, 1].map((k, i) => {
    const u = side * (eye.u + k * len);
    const lift = [-p.inner * 11, -p.inner * 5, -Math.max(0, p.brow) * 2, p.inner * 1.5, p.inner * 4][i];
    return [v.x(u, 1.01), v.y(y0 + lift - arch * (1 - ((k - 0.3) / 1.45) ** 2), 0.8)];
  });
  return <path d={ribbon(pts, [brow.t * 0.26, brow.t * 0.5, brow.t * 0.5, brow.t * 0.34, 0.5])} fill={brow.color} />;
};

const Nose: React.FC<{ v: HeadView }> = ({ v }) => {
  const { look, yaw } = v;
  const { nose, skin } = look;
  const w = nose.w;
  const x = v.x(0) * 1.06 + yaw * 7;
  const y = v.y(nose.y, 1.3);
  const bridge = v.x(0) * 0.8;
  const far = yaw >= 0 ? 1 : -1;
  const wl = w * (1 - 0.35 * Math.max(0, -yaw));
  const wr = w * (1 - 0.35 * Math.max(0, yaw));
  return (
    <g>
      {/* the shaded flank of the bridge, on the side the head turns to */}
      <path
        d={`M ${n1(bridge + far * 5)} ${n1(v.y(look.eye.y - 6))} Q ${n1(x + far * 3)} ${n1(y - 16)} ${n1(x + far * w * 0.8)} ${n1(y - 2)} Q ${n1(x)} ${n1(y + 2)} ${n1(x - far * 1)} ${n1(y - 12)} Q ${n1(bridge + far * 1)} ${n1(y - 26)} ${n1(bridge + far * 5)} ${n1(v.y(look.eye.y - 6))} Z`}
        fill={skin.shade}
        opacity="0.5"
      />
      <ellipse cx={n1(x)} cy={n1(y + 8)} rx={w * 0.95} ry="6" fill={skin.shade} opacity="0.5" />
      <path d={`M ${n1(x - wl)} ${n1(y)} Q ${n1(x - wl - 1)} ${n1(y - 9)} ${n1(x - wl * 0.4)} ${n1(y - 10)} Q ${n1(x)} ${n1(y - 14)} ${n1(x + wr * 0.4)} ${n1(y - 10)} Q ${n1(x + wr + 1)} ${n1(y - 9)} ${n1(x + wr)} ${n1(y)} Q ${n1(x + wr * 0.6)} ${n1(y + 7)} ${n1(x)} ${n1(y + 8)} Q ${n1(x - wl * 0.6)} ${n1(y + 7)} ${n1(x - wl)} ${n1(y)} Z`} fill={skin.base} />
      <ellipse cx={n1(x - 2)} cy={n1(y - 7)} rx={w * 0.3} ry="3.8" fill={skin.light} opacity="0.7" />
      <path
        d={`M ${n1(x - wl * 0.94)} ${n1(y - 7)} C ${n1(x - wl - 5)} ${n1(y + 6)} ${n1(x - wl * 0.7)} ${n1(y + 8)} ${n1(x - wl * 0.42)} ${n1(y + 5)} Q ${n1(x)} ${n1(y + 13)} ${n1(x + wr * 0.42)} ${n1(y + 5)} C ${n1(x + wr * 0.7)} ${n1(y + 8)} ${n1(x + wr + 5)} ${n1(y + 6)} ${n1(x + wr * 0.94)} ${n1(y - 7)}`}
        fill="none"
        stroke={skin.line}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.78"
      />
    </g>
  );
};

const MouthArt: React.FC<{ v: HeadView }> = ({ v }) => {
  const { look, p, id } = v;
  const { mouth, skin } = look;
  const x = v.x(0) * 1.02;
  const s = lerp(1, v.s(0), 0.9);
  const y = v.y(mouth.y, 1.1);
  const open = clamp01(p.open);
  const round = clamp01(p.round);
  const w = mouth.w * (1 + p.wide * 0.5 + Math.max(0, p.smile) * 0.2) * lerp(1, 0.56, round) * s;
  const lift = p.smile * 11.5;
  const L: V2 = [-w, -lift - p.skew * 6];
  const R: V2 = [w, -lift + p.skew * 6];
  const mid = p.smile * 4.6;
  const T: V2 = [0, mid - open * 6 * (1 + round * 0.6)];
  const B: V2 = [0, mid + open * lerp(33, 26, round)];
  const kt = lerp(0.52, 1, round);
  const kb = lerp(0.66, 1, Math.max(round, open * 0.5));
  const top = `M ${at(L)} Q ${n1(L[0] * kt)} ${n1(T[1] - (round * open * 1.5))} ${at(T)} Q ${n1(R[0] * kt)} ${n1(T[1] - (round * open * 1.5))} ${at(R)}`;
  const shape = `${top} Q ${n1(R[0] * kb)} ${n1(B[1])} ${at(B)} Q ${n1(L[0] * kb)} ${n1(B[1])} ${at(L)} Z`;
  const full = mouth.full ?? 1;
  const up = 5.2 * full;
  const lo = 7.4 * full;
  const upper = `${top} Q ${n1(w * 0.55)} ${n1(lerp(R[1], T[1], 0.7) - up * 0.8)} ${n1(w * 0.2)} ${n1(T[1] - up)} Q 0 ${n1(T[1] - up * 0.45)} ${n1(-w * 0.2)} ${n1(T[1] - up)} Q ${n1(-w * 0.55)} ${n1(lerp(L[1], T[1], 0.7) - up * 0.8)} ${at(L)} Z`;
  const lower = `M ${n1(L[0] * 0.9)} ${n1(lerp(L[1], B[1], 0.2))} Q ${n1(L[0] * kb * 0.9)} ${n1(B[1])} ${at(B)} Q ${n1(R[0] * kb * 0.9)} ${n1(B[1])} ${n1(R[0] * 0.9)} ${n1(lerp(R[1], B[1], 0.2))} Q ${n1(w * 0.55)} ${n1(B[1] + lo * 1.25)} 0 ${n1(B[1] + lo)} Q ${n1(-w * 0.55)} ${n1(B[1] + lo * 1.25)} ${n1(L[0] * 0.9)} ${n1(lerp(L[1], B[1], 0.2))} Z`;
  const show = clamp01(open * 9);
  const crease = clamp01((Math.abs(p.smile) - 0.3) * 1.7);
  const age = look.age ?? 0;
  const fold = clamp01((p.smile - 0.35) * 1.2 + age * 0.75);
  return (
    <g>
      {fold > 0.02
        ? ([-1, 1] as const).map((d) => {
            const fx = v.x(d * 0.34);
            const fs = v.s(d * 0.4);
            return (
              <path
                key={d}
                d={`M ${n1(fx)} ${n1(v.y(look.nose.y + 2, 1.1))} Q ${n1(fx + d * 15 * fs)} ${n1(v.y(mouth.y - 14))} ${n1(x + d * (w + 11 * fs))} ${n1(v.y(mouth.y + 3))}`}
                fill="none"
                stroke={skin.line}
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity={0.42 * fold}
              />
            );
          })
        : null}
      <g transform={`translate(${n1(x)} ${n1(y)})`}>
        <ellipse cx="0" cy={n1(B[1] + lo + 7)} rx={w * 0.5} ry="4" fill={skin.shade} opacity="0.45" />
        <path d={upper} fill={skin.lip} />
        <path d={lower} fill={blend(skin.lip, skin.light, 0.18)} />
        <ellipse cx="0" cy={n1(B[1] + lo * 0.52)} rx={w * 0.34} ry={lo * 0.2} fill="#fff" opacity="0.2" />
        {show > 0 ? (
          <g opacity={show}>
            <clipPath id={`${id}m`}>
              <path d={shape} />
            </clipPath>
            <path d={shape} fill="#451019" />
            <g clipPath={`url(#${id}m)`}>
              <ellipse cx="0" cy={n1(B[1] + 1)} rx={w * 0.62} ry={open * 13} fill="#c4525b" />
              <path d={`M ${n1(-w)} ${n1(T[1] - 12 - lift)} H ${n1(w)} V ${n1(T[1] + 8.5 * p.teeth)} Q 0 ${n1(T[1] + 11 * p.teeth)} ${n1(-w)} ${n1(T[1] + 8.5 * p.teeth)} Z`} fill="#fffaf0" />
              {look.gap ? <rect x="1" y={n1(T[1] - 6)} width="8.5" height="18" fill="#451019" /> : null}
            </g>
          </g>
        ) : null}
        <path d={top} fill="none" stroke={blend(skin.line, '#2a0a10', 0.4)} strokeWidth="3" strokeLinecap="round" />
        {crease > 0
          ? [L, R].map((q, i) => <path key={i} d={`M ${n1(q[0] - (i ? -1 : 1) * 1)} ${n1(q[1] - 4)} q ${i ? 5 : -5} 4 ${i ? 1 : -1} 9`} fill="none" stroke={skin.line} strokeWidth="2.6" strokeLinecap="round" opacity={0.6 * crease} />)
          : null}
      </g>
    </g>
  );
};

/** The lines of age: forehead, crow's feet, a frown's furrow. They deepen with the brows. */
const Lines: React.FC<{ v: HeadView }> = ({ v }) => {
  const { look, p } = v;
  const age = look.age ?? 0;
  const { skin, eye, brow } = look;
  const raised = clamp01(p.brow * 1.1 + p.inner * 0.4) * (0.25 + age * 0.75);
  const still = age * 0.4;
  const frown = clamp01(-p.inner * 1.2) * 0.7;
  const row = (y: number, w: number, o: number) => (
    <path key={y} d={`M ${n1(v.x(-w))} ${n1(v.y(y + 3, 0.6))} Q ${n1(v.x(0))} ${n1(v.y(y - 4, 0.6))} ${n1(v.x(w))} ${n1(v.y(y + 3, 0.6))}`} opacity={o} />
  );
  const top = brow.y - 22 - Math.max(0, p.brow) * 8;
  return (
    <g fill="none" stroke={skin.line} strokeWidth="2.4" strokeLinecap="round">
      {raised + still > 0.05 ? [row(top, 0.42, 0.5 * (raised + still)), row(top - 11, 0.34, 0.4 * (raised + still))] : null}
      {frown > 0 ? <path d={`M ${n1(v.x(-0.07))} ${n1(v.y(brow.y + 2))} l 2 -11 M ${n1(v.x(0.07))} ${n1(v.y(brow.y + 2))} l -2 -11`} opacity={0.6 * frown} /> : null}
      {age > 0.3
        ? ([-1, 1] as const).map((d) => {
            const x = v.x(d * (eye.u + 0.3));
            const s = v.s(d * 0.7);
            const y = v.y(eye.y);
            return <path key={d} d={`M ${n1(x)} ${n1(y - 5)} l ${n1(d * 9 * s)} -6 M ${n1(x + d * 1)} ${n1(y + 1)} l ${n1(d * 11 * s)} 0 M ${n1(x)} ${n1(y + 7)} l ${n1(d * 9 * s)} 5`} opacity={(0.22 + 0.4 * clamp01(p.low + p.smile * 0.4)) * age} />;
          })
        : null}
    </g>
  );
};

/** The whole head, about the point between its eyes. */
export const HeadArt: React.FC<{ look: HeadLook; p: Pose; id: string; sway: Sway }> = ({ look, p, id, sway }) => {
  const v = headView(look, p, id);
  const { skin, W } = look;
  const cheek = 0.3 + clamp01(p.blush) * 0.5 + clamp01(p.smile) * 0.12;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1={-W * 0.7} y1={-60} x2={W * 1.05} y2={70}>
          <stop offset="0" stopColor={skin.light} />
          <stop offset="0.42" stopColor={skin.base} />
          <stop offset="0.8" stopColor={blend(skin.base, skin.shade, 0.55)} />
          <stop offset="1" stopColor={skin.shade} />
        </linearGradient>
        <radialGradient id={`${id}b`}>
          <stop offset="0" stopColor={skin.blush} stopOpacity="0.75" />
          <stop offset="1" stopColor={skin.blush} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}h`}>
          <path d={v.outline} />
        </clipPath>
      </defs>
      {look.back?.(v, sway)}
      <Ear v={v} side={-1} front={false} />
      <Ear v={v} side={1} front={false} />
      <path d={v.outline} fill={`url(#${id}s)`} stroke={skin.line} strokeWidth="2.8" strokeOpacity="0.7" />
      <g clipPath={`url(#${id}h)`}>
        {([-1, 1] as const).map((d) => (
          <ellipse key={d} cx={n1(v.x(d * 0.6))} cy={n1(v.y(look.nose.y + 6))} rx={n1(24 * v.s(d * 0.6))} ry="17" fill={`url(#${id}b)`} opacity={cheek} />
        ))}
        {/* a crisp shadow along the far jaw */}
        <path d={`M ${n1(W * 1.1)} -30 C ${n1(W * 0.86 + v.yaw * 6)} 20 ${n1(W * 0.72 + v.yaw * 8)} 62 ${n1(v.yaw * W * 0.2 + 8)} ${n1(look.chin + p.open * 9 - 3)} L ${n1(W * 1.2)} ${look.chin + 30} Z`} fill={skin.shade} opacity="0.42" />
        {look.under?.(v, sway)}
      </g>
      <Ear v={v} side={-1} front />
      <Ear v={v} side={1} front />
      <Lines v={v} />
      <MouthArt v={v} />
      <Nose v={v} />
      <Eye v={v} side={-1} />
      <Eye v={v} side={1} />
      <Brow v={v} side={-1} />
      <Brow v={v} side={1} />
      {look.over?.(v, sway)}
      {p.sweat > 0.01 ? (
        <path d={`M ${n1(v.x(-0.82))} ${n1(-40 + p.sweat * 26)} q -9 14 0 18 q 9 -4 0 -18 Z`} fill="#8fd3ff" stroke="#4aa3dd" strokeWidth="1.6" opacity={clamp01(p.sweat * 2)} />
      ) : null}
    </g>
  );
};

/** A lock or strand from a point of the scalp, for hair drawn over the head. */
export const strand = (pts: V2[], r: number) => ribbon(pts, pts.map((_, i) => along([r, r * 0.9, 0], i / (pts.length - 1))));
