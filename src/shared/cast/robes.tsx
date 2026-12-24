import React from 'react';
import { kneePush, neckOf, trousers } from './clothes';
import type { ArmLook, Outfit, Rig } from './figure';
import type { Print } from './hair';
import { Cloth, SIDES, Side, Skin, V2, add, at, blend, clamp01, curve, lerp, lerpV, limb, n1, ribbon, sgn } from './rig';

/** The robes: the men's daraa, the women's melhfa and boubou. Long widths of cloth, hung on the shoulders and following late. */

/** How much the elbow is folded, 0 to 1: a wide sleeve then hangs down over it. */
const bent = (j: Rig['j'], s: Side) => { const q = clamp01((Math.abs(((j.pose[`b${s}`] + 540) % 360) - 180) - 40) / 60); return q * q * (3 - 2 * q); };

// ── the daraa ──

const Spiral: React.FC<{ x: number; y: number; r: number; dir?: 1 | -1; color: string; w: number }> = ({ x, y, r, dir = 1, color, w }) => {
  const pts: V2[] = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 25) * Math.PI * 4.2;
    const q = r * (1 - i / 29);
    return [x + Math.cos(a) * q * dir, y + Math.sin(a) * q];
  });
  return <path d={curve(pts)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
};

/** An eight-pointed embroidered rosette. */
const Rosette: React.FC<{ x: number; y: number; r: number; gold: string; dark: string; rot?: number; sx?: number }> = ({ x, y, r, gold, dark, rot = 0, sx = 1 }) => (
  <g transform={`translate(${n1(x)} ${n1(y)}) scale(${n1(sx * 100) / 100} 1) rotate(${rot})`}>
    <path d={Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const q = i % 2 ? r * 0.56 : r * (i % 4 ? 0.86 : 1.1); return `${i ? 'L' : 'M'} ${n1(Math.sin(a) * q)} ${n1(-Math.cos(a) * q)}`; }).join(' ') + ' Z'} fill={gold} stroke={dark} strokeWidth="2" strokeLinejoin="round" />
    {[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a + 45})`}><Spiral x={0} y={-r * 0.38} r={r * 0.22} color={dark} w={2.2} /></g>)}
    <circle r={r * 0.12} fill={dark} />
  </g>
);

export type DaraaLook = { cloth: Cloth; gold: string; goldDark: string; under: Cloth; trousers: Cloth; sandal: string; skin: Skin };

/**
 * The daraa: a single width of cloth with a hole for the head, open down both
 * sides, its extra width folded up on the shoulders so the forearms are free.
 * Broad embroidery down the neck, the great pocket on the chest, a rosette on
 * the shoulder; a shirt and a sirwal under it. Raise an arm and the side of
 * the robe opens like a wing.
 */
export const daraa = ({ cloth: c, gold, goldDark, under, trousers: leg, sandal, skin }: DaraaLook): Outfit => {
  const HEM = 98;
  const geo = (r: Rig) => {
    const { j, lag } = r;
    const b = j.build;
    const u = b.shoulder / 104;
    const wide = lerp(1, j.cos, 0.45);
    const side = (s: Side) => {
      const d = sgn(s);
      const { pts, k } = limb(j.S[s], j.E[s], j.W[s], 0.12);
      const i = k.findIndex((v) => v >= 0.4);
      const q = pts[i];
      const lift = clamp01((j.pose[`a${s}`] - 14) / 90);
      const sl = lag.sleeve[s];
      const neck = j.t(d * 32 * u, -b.torso - 10);
      const cap: V2 = [j.S[s][0] + d * 9 * u, j.S[s][1] - 22 * u];
      // the cloth lies over the arm: its edge is a hand's breadth outside it
      const o: V2 = [q[0] + d * lerp(34, 6, lift) * u, q[1] - lerp(0, 24, lift) * u];
      const hem: V2 = [j.pelvis[0] + d * ((150 + 10 * b.belly) * u * wide + kneePush(r, s, 146 * u * wide)) + lag.hem[0] * 1.1 + j.sin * 6, -HEM * (b.hipY / 402) + lag.hem[1] * 0.2 + j.pose.y];
      const mid: V2 = [lerp(o[0], hem[0], 0.34) + d * lerp(14, -8, lift) * u + sl[0] * 0.35, lerp(o[1], hem[1], lerp(0.44, 0.5, lift)) + lift * 34 + sl[1] * 0.2];
      return { neck, cap, o, hem, mid, q, lift, sl };
    };
    return { L: side('L'), R: side('R'), u, wide };
  };
  type Geo = ReturnType<typeof geo>;
  const panel = (g: Geo, grow = 0) => {
    const A = g.L;
    const B = g.R;
    const dip = 15 * g.u;
    return [
      `M ${at(A.neck)} Q ${n1(lerp(A.neck[0], A.cap[0], 0.6))} ${n1(A.neck[1] + 1)} ${at(A.cap)}`,
      `Q ${n1(lerp(A.cap[0], A.o[0], 0.8) - 7 * g.u)} ${n1(lerp(A.cap[1], A.o[1], 0.3))} ${n1(A.o[0] - grow)} ${n1(A.o[1])}`,
      `Q ${n1(A.mid[0] - grow)} ${n1(A.mid[1])} ${n1(A.hem[0] - grow)} ${n1(A.hem[1])}`,
      `Q ${n1(lerp(A.hem[0], B.hem[0], 0.5))} ${n1(Math.max(A.hem[1], B.hem[1]) + dip * 2)} ${n1(B.hem[0] + grow)} ${n1(B.hem[1])}`,
      `Q ${n1(B.mid[0] + grow)} ${n1(B.mid[1])} ${n1(B.o[0] + grow)} ${n1(B.o[1])}`,
      `Q ${n1(lerp(B.cap[0], B.o[0], 0.8) + 7 * g.u)} ${n1(lerp(B.cap[1], B.o[1], 0.3))} ${at(B.cap)}`,
      `Q ${n1(lerp(B.neck[0], B.cap[0], 0.6))} ${n1(B.neck[1] + 1)} ${at(B.neck)} Z`,
    ].join(' ');
  };
  const fold = (from: V2, to: V2, bow: number, w: number, color: string, o: number, key: string) => (
    <path key={key} d={ribbon([from, [lerp(from[0], to[0], 0.4) + bow, lerp(from[1], to[1], 0.42)], [lerp(from[0], to[0], 0.75) + bow * 0.7, lerp(from[1], to[1], 0.74)], to], [0.5, w * 0.7, w, 0.6])} fill={color} opacity={o} />
  );
  const arm: ArmLook = { r: [30, 25, 20], to: 0.93, from: 0.24, fill: under.base, line: under.line, shade: under.shade, cuff: under.base };
  return {
    arm,
    back: (r) => {
      const g = geo(r);
      return <path d={panel(g, 9 * g.u)} transform={`translate(${n1(-r.j.sin * 10)} 9)`} fill={blend(c.shade, c.line, 0.45)} />;
    },
    legs: trousers(leg, { color: sandal, kind: 'sandal' }, skin, { r: [46, 42, 36], to: 0.93 }),
    body: (r) => {
      const { j, lag, id } = r;
      const g = geo(r);
      const b = j.build;
      const { L: A, R: B, u } = g;
      const top = -b.torso;
      const cx = j.across(0, 62 * u);
      const neckL = j.t(cx * 0.55 - 27 * u, top - 6);
      const neckR = j.t(cx * 0.55 + 27 * u, top - 6);
      const vee = j.t(cx, top + 96 * u);
      const tip = j.t(cx, top + 142 * u);
      const pk = j.t(j.across(0.12, 74 * u), top + 176 * u);
      const pw = 46 * u * lerp(1, j.cos, 0.5);
      const hemAt = (k: number): V2 => [lerp(A.hem[0], B.hem[0], k), lerp(A.hem[1], B.hem[1], k) + 14 * u * Math.sin(k * Math.PI)];
      const rose = j.t(j.across(-0.5, 96 * u), top + 104 * u);
      return (
        <g>
          <defs>
            <linearGradient id={`${id}d`} x1="0.1" y1="0" x2="0.9" y2="1">
              <stop offset="0" stopColor={c.light} />
              <stop offset="0.4" stopColor={c.base} />
              <stop offset="1" stopColor={blend(c.base, c.shade, 0.6)} />
            </linearGradient>
            <pattern id={`${id}z`} width="46" height="46" patternUnits="userSpaceOnUse" patternTransform={`translate(${n1(j.pelvis[0])} 0) rotate(45) scale(0.72)`}>
              <path d="M 23 6 Q 30 16 23 23 Q 16 16 23 6 Z M 23 40 Q 30 30 23 23 Q 16 30 23 40 Z M 6 23 Q 16 30 23 23 Q 16 16 6 23 Z M 40 23 Q 30 30 23 23 Q 30 16 40 23 Z" fill="#fff" opacity="0.1" />
            </pattern>
            <clipPath id={`${id}c`}><path d={panel(g)} /></clipPath>
          </defs>
          <path d={panel(g)} fill={`url(#${id}d)`} stroke={c.line} strokeWidth="3.2" strokeLinejoin="round" />
          <g clipPath={`url(#${id}c)`}>
            <path d={panel(g)} fill={`url(#${id}z)`} />
            {fold(lerpV(A.cap, A.o, 0.7), hemAt(0.12), -6 + lag.hem[0] * 0.3, 11, c.shade, 0.55, 'a')}
            {fold(j.t(-66 * u, top + 70), hemAt(0.27), 10 + lag.hem[0] * 0.3, 9, c.shade, 0.5, 'b')}
            {fold(j.t(-30 * u, top + 190), hemAt(0.42), -4 + lag.hem[0] * 0.3, 7, c.shade, 0.42, 'c')}
            {fold(j.t(44 * u, top + 236), hemAt(0.6), 6 + lag.hem[0] * 0.3, 8, c.shade, 0.45, 'e')}
            {fold(j.t(80 * u, top + 90), hemAt(0.76), -8 + lag.hem[0] * 0.3, 11, c.shade, 0.55, 'f')}
            {fold(lerpV(B.cap, B.o, 0.7), hemAt(0.9), 4 + lag.hem[0] * 0.3, 14, c.shade, 0.6, 'g')}
            {fold(j.t(-84 * u, top + 60), hemAt(0.19), 4 + lag.hem[0] * 0.3, 5, c.light, 0.75, 'h')}
            {fold(j.t(62 * u, top + 210), hemAt(0.68), 2 + lag.hem[0] * 0.3, 4, c.light, 0.6, 'i')}
            {/* the wing under a lifted arm */}
            {SIDES.map((s) => { const q = g[s]; return q.lift > 0.15 ? fold(lerpV(q.cap, q.o, 0.6), [lerp(q.mid[0], q.hem[0], 0.5), lerp(q.mid[1], q.hem[1], 0.5)], 0, 12, c.shade, 0.55 * q.lift, `w${s}`) : null; })}
            <path d={`${curve([hemAt(0), hemAt(0.25), hemAt(0.5), hemAt(0.75), hemAt(1)])}`} fill="none" stroke={c.shade} strokeWidth="7" opacity="0.6" transform="translate(0 -9)" />
          </g>
          {neckOf(skin, 28, 1.2)(r)}
          {/* the shirt in the opening */}
          <path d={`M ${at(neckL)} Q ${at(lerpV(neckL, vee, 0.55))} ${at(vee)} Q ${at(lerpV(neckR, vee, 0.55))} ${at(neckR)} Z`} fill={under.base} />
          <path d={`M ${at(j.t(cx * 0.6, top + 4))} L ${at(vee)}`} stroke={under.shade} strokeWidth="2.6" />
          {/* the embroidered band and the great pocket */}
          <path d={`M ${at(neckL)} L ${at(vee)} L ${at(neckR)}`} fill="none" stroke={goldDark} strokeWidth={n1(29 * u)} strokeLinejoin="round" />
          <path d={`M ${at(neckL)} L ${at(vee)} L ${at(neckR)}`} fill="none" stroke={gold} strokeWidth={n1(24 * u)} strokeLinejoin="round" />
          <path d={`M ${at(neckL)} L ${at(vee)} L ${at(neckR)}`} fill="none" stroke={goldDark} strokeWidth="2.6" strokeLinejoin="round" strokeDasharray="7 5" />
          <path d={`M ${n1(vee[0] - 14 * u)} ${n1(vee[1] + 4)} L ${n1(tip[0])} ${n1(tip[1] + 8)} L ${n1(vee[0] + 14 * u)} ${n1(vee[1] + 4)} Z`} fill={gold} stroke={goldDark} strokeWidth="2.6" />
          <g transform={`translate(${at(pk)}) rotate(${n1(j.pose.lean)})`}>
            <path d={`M ${n1(-pw)} ${n1(-40 * u)} H ${n1(pw)} V ${n1(38 * u)} Q ${n1(pw)} ${n1(52 * u)} ${n1(pw * 0.72)} ${n1(52 * u)} H ${n1(-pw * 0.72)} Q ${n1(-pw)} ${n1(52 * u)} ${n1(-pw)} ${n1(38 * u)} Z`} fill={gold} stroke={goldDark} strokeWidth="3" />
            <g transform={`scale(${n1((pw / 46) * 100) / 100} ${n1(u * 100) / 100})`}>
              <rect x="-38" y="-32" width="76" height="76" rx="6" fill="none" stroke={goldDark} strokeWidth="2.4" />
              <Spiral x={-19} y={-12} r={13} color={goldDark} w={2.8} />
              <Spiral x={19} y={-12} r={13} dir={-1} color={goldDark} w={2.8} />
              <Spiral x={-19} y={24} r={13} dir={1} color={goldDark} w={2.8} />
              <Spiral x={19} y={24} r={13} dir={-1} color={goldDark} w={2.8} />
              <path d="M 0 -6 L 8 6 L 0 18 L -8 6 Z" fill={goldDark} />
              <path d="M -46 -40 H 46" stroke={blend(gold, '#ffffff', 0.35)} strokeWidth="4" />
            </g>
          </g>
          <Rosette x={rose[0]} y={rose[1]} r={27 * u} gold={gold} dark={goldDark} rot={12} sx={Math.max(0.35, lerp(1, j.cos + j.sin * 0.4, 0.8))} />
        </g>
      );
    },
    // the folds gathered on each shoulder, over the top of the arm
    sleeve: ({ j, lag }, s, part) => {
      if (part !== 'upper') return null;
      const d = sgn(s);
      const u = j.build.shoulder / 104;
      const sl = lag.sleeve[s];
      const inner = j.t(d * 48 * u, -j.build.torso - 7);
      const S = j.S[s];
      const E = lerpV(S, j.E[s], 0.84 + 0.34 * bent(j, s));
      const dir: V2 = [E[0] - S[0], E[1] - S[1]];
      const l = Math.hypot(dir[0], dir[1]) || 1;
      const nx = (d * dir[1]) / l; // out from the arm: sideways when it hangs, upwards when it is raised
      const ny = (-d * dir[0]) / l;
      const out = 33 * u;
      const P = (t: number, o: number): V2 => [lerp(S[0], E[0], t) + nx * o + sl[0] * 0.14 * t, lerp(S[1], E[1], t) + ny * o + sl[1] * 0.14 * t];
      const top: V2 = [S[0] + d * 2 * u + nx * 4, S[1] - 25 * u];
      const e: V2[] = [P(0.84, out + 5), P(0.98, out * 0.42), P(1, -out * 0.3), P(0.9, -out - 9)];
      const sag = (a: V2, b: V2, q: number): V2 => [lerp(a[0], b[0], 0.5) + (dir[0] / l) * q, lerp(a[1], b[1], 0.5) + (dir[1] / l) * q];
      const under = P(0.12, -out - 10);
      const shape = `M ${at(inner)} Q ${n1(lerp(inner[0], top[0], 0.62))} ${n1(Math.min(inner[1], top[1]) - 1)} ${at(top)} Q ${at(P(0.22, out + 12))} ${at(e[0])} Q ${at(sag(e[0], e[1], 13 * u))} ${at(e[1])} Q ${at(sag(e[1], e[2], 16 * u))} ${at(e[2])} Q ${at(sag(e[2], e[3], 15 * u))} ${at(e[3])} Q ${at(under)} ${at(inner)} Z`;
      // pleats, from the neck round the shoulder to the hanging edge
      const pleat = (from: V2, via: V2, to: V2, w: number, key: number) => {
        const line: V2[] = [from, lerpV(lerpV(from, via, 0.5), lerpV(via, to, 0.5), 0.5), to];
        return (
          <g key={key}>
            <path d={ribbon([line[0], add(line[1], [nx * -3, ny * -3]), line[2]], [0.4, w, 1.2])} fill={c.shade} opacity="0.62" />
            <path d={curve(line)} fill="none" stroke={c.line} strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
          </g>
        );
      };
      return (
        <g>
          <path d={shape} fill={blend(c.base, c.shade, 0.5)} transform={`translate(${n1((dir[0] / l) * 13 * u)} ${n1((dir[1] / l) * 13 * u)})`} stroke={c.line} strokeWidth="2.8" strokeLinejoin="round" />
          <path d={shape} fill={blend(c.base, c.light, 0.32)} stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
          {pleat(lerpV(inner, top, 0.86), P(0.3, out * 0.95), e[1], 7 * u, 0)}
          {pleat(lerpV(inner, top, 0.52), P(0.26, out * 0.35), e[2], 8 * u, 1)}
          {pleat(lerpV(inner, top, 0.2), P(0.16, -out * 0.5), lerpV(e[2], e[3], 0.86), 6 * u, 2)}
          <path d={curve([add(top, [d * 4, 5]), P(0.3, out + 1), P(0.66, out - 2)])} fill="none" stroke={c.light} strokeWidth={n1(5 * u)} strokeLinecap="round" opacity="0.85" />
        </g>
      );
    },
  };
};

// ── the melhfa ──

export type MelhfaLook = { cloth: Cloth; print?: Print; under: Cloth; sandal: string; skin: Skin; bangle?: string };

/**
 * The melhfa: one light veil some four metres long, tied at the shoulders,
 * passed over the head and thrown across the chest. What is drawn of it here:
 * the long fall to the ankles, the width crossing from one shoulder to the
 * other hip, and the cloth over each upper arm, which slides back as the arm
 * goes up. The part round the head is `hood` (hair.tsx), in the same print.
 */
export const melhfa = ({ cloth: c, print, under, sandal, skin, bangle }: MelhfaLook): Outfit => {
  const geo = (r: Rig) => {
    const { j, lag } = r;
    const b = j.build;
    const u = b.shoulder / 86;
    const wide = lerp(1, j.cos, 0.45);
    const side = (s: Side) => {
      const d = sgn(s);
      const { pts, k } = limb(j.S[s], j.E[s], j.W[s], 0.12);
      const q = pts[k.findIndex((v) => v >= 0.42)];
      const lift = clamp01((j.pose[`a${s}`] - 14) / 90);
      const sl = lag.sleeve[s];
      const neck = j.t(d * 30 * u, -b.torso - 8);
      const cap: V2 = [j.S[s][0] + d * 7 * u, j.S[s][1] - 18 * u];
      const o: V2 = [q[0] + d * lerp(19, 2, lift) * u, q[1] - lerp(0, 18, lift) * u];
      const push = kneePush(r, s, 97 * u * wide);
      const hem: V2 = [j.pelvis[0] + d * (92 * u * wide + push * 1.05) + lag.hem[0] * 1.15 + j.sin * 4, -30 * (b.hipY / 392) + lag.hem[1] * 0.12 + j.pose.y];
      const hipW: V2 = add(j.t(d * lerp(104, 98, lift) * u * wide, -8), [d * push * 0.25, 0]);
      const mid: V2 = [lerp(o[0], hipW[0], 0.6) + d * lerp(8, -4, lift) * u + sl[0] * 0.3, lerp(o[1], hipW[1], 0.62) + sl[1] * 0.15];
      return { neck, cap, o, hem, hipW, mid, lift, sl, push };
    };
    return { L: side('L'), R: side('R'), u, wide };
  };
  type Geo = ReturnType<typeof geo>;
  const outline = ({ L: A, R: B, u }: Geo) =>
    `M ${at(A.neck)} Q ${n1(lerp(A.neck[0], A.cap[0], 0.55))} ${n1(A.neck[1] + 4)} ${at(A.cap)} Q ${n1(A.o[0] - 3)} ${n1(lerp(A.cap[1], A.o[1], 0.35))} ${at(A.o)} Q ${at(A.mid)} ${at(A.hipW)} Q ${n1(A.hipW[0] - 4 - A.push * 0.66)} ${n1(lerp(A.hipW[1], A.hem[1], 0.5))} ${at(A.hem)} Q ${n1(lerp(A.hem[0], B.hem[0], 0.5))} ${n1(Math.max(A.hem[1], B.hem[1]) + 24 * u)} ${at(B.hem)} Q ${n1(B.hipW[0] + 4 + B.push * 0.66)} ${n1(lerp(B.hipW[1], B.hem[1], 0.5))} ${at(B.hipW)} Q ${at(B.mid)} ${at(B.o)} Q ${n1(B.o[0] + 3)} ${n1(lerp(B.cap[1], B.o[1], 0.35))} ${at(B.cap)} Q ${n1(lerp(B.neck[0], B.cap[0], 0.55))} ${n1(B.neck[1] + 4)} ${at(B.neck)} Z`;
  const soft = (pts: V2[], w: number, o: number, key: string, color = c.shade) => <path key={key} d={ribbon(pts, pts.map((_, i) => (i === 0 || i === pts.length - 1 ? 0.5 : w)))} fill={color} opacity={o} />;
  return {
    arm: { r: [28, 23, 17.5], to: 0.93, from: 0.22, fill: under.base, line: under.line, shade: under.shade, cuff: blend(under.base, under.light, 0.3) },
    back: (r) => <path d={outline(geo(r))} transform={`translate(${n1(-r.j.sin * 9)} 6)`} fill={blend(c.shade, c.line, 0.5)} />,
    legs: trousers({ base: under.base, light: under.light, shade: under.shade, line: under.line }, { color: sandal, kind: 'sandal' }, skin, { r: [34, 26, 21], to: 0.94 }),
    body: (r) => {
      const { j, lag, id } = r;
      const g = geo(r);
      const { L: A, R: B, u, wide } = g;
      const b = j.build;
      const top = -b.torso;
      const hemAt = (k: number): V2 => [lerp(A.hem[0], B.hem[0], k), lerp(A.hem[1], B.hem[1], k) + 11 * u * Math.sin(k * Math.PI)];
      const h = lag.hem[0];
      // the width thrown across the chest: from the right shoulder to the left hip and round
      const s0 = add(B.cap, [6 * u, 4]);
      const s1 = j.t(-104 * u * wide, -44 * u);
      const s2: V2 = add(j.t(-100 * u * wide, 64 * u), [h * 0.3, 0]);
      const s3 = j.t(104 * u * wide, top + 150 * u);
      const swath = `M ${at(B.neck)} C ${at(j.t(34 * u, top + 34 * u))} ${at(j.t(-52 * u * wide, top + 96 * u))} ${at(s1)} L ${at(s2)} C ${at(add(j.t(-20 * u, 70 * u), [h * 0.3, 0]))} ${at(j.t(84 * u * wide, 6 * u))} ${at(s3)} L ${at(s0)} Z`;
      return (
        <g>
          <defs>
            {print?.(`${id}mp`)}
            <linearGradient id={`${id}mg`} x1="0.05" y1="0" x2="0.95" y2="0.9">
              <stop offset="0" stopColor={blend(c.base, c.light, 0.7)} />
              <stop offset="0.45" stopColor={c.base} />
              <stop offset="1" stopColor={blend(c.base, c.shade, 0.8)} />
            </linearGradient>
            <clipPath id={`${id}mc`}><path d={outline(g)} /></clipPath>
            <clipPath id={`${id}ms`}><path d={swath} /></clipPath>
          </defs>
          <path d={outline(g)} fill={`url(#${id}mg)`} stroke={c.line} strokeWidth="3.2" strokeLinejoin="round" />
          {print ? <path d={outline(g)} fill={`url(#${id}mp)`} /> : null}
          <g clipPath={`url(#${id}mc)`}>
            {soft([j.t(-60 * u, 40), add(j.t(-72 * u, 150 * u), [h * 0.3, 0]), hemAt(0.16)], 8, 0.6, 'a')}
            {soft([j.t(-10 * u, 56 * u), add(j.t(-22 * u, 190 * u), [h * 0.4, 0]), hemAt(0.4)], 7, 0.5, 'b')}
            {soft([j.t(40 * u, 40 * u), add(j.t(44 * u, 180 * u), [h * 0.4, 0]), hemAt(0.64)], 9, 0.55, 'c')}
            {soft([j.t(84 * u, 0), add(j.t(82 * u, 150 * u), [h * 0.3, 0]), hemAt(0.88)], 10, 0.62, 'd')}
            {soft([j.t(-36 * u, 60 * u), add(j.t(-46 * u, 190 * u), [h * 0.4, 0]), hemAt(0.27)], 4, 0.7, 'e', c.light)}
            <path d={swath} fill={c.shade} opacity="0.5" transform="translate(3 13)" />
            <path d={swath} fill={blend(c.base, c.light, 0.5)} />
            {print ? <path d={swath} fill={`url(#${id}mp)`} /> : null}
            <g clipPath={`url(#${id}ms)`}>
              {soft([s0, j.t(20 * u, top + 96 * u), j.t(-70 * u, top + 180 * u), s1], 6, 0.6, 'f')}
              {soft([s0, j.t(48 * u, top + 124 * u), j.t(-30 * u, top + 214 * u), s2], 7, 0.55, 'g')}
              {soft([s0, j.t(80 * u, top + 140 * u), j.t(26 * u, top + 232 * u), j.t(-50 * u, 56 * u)], 6, 0.5, 'h')}
              {soft([s0, j.t(34 * u, top + 104 * u), j.t(-54 * u, top + 196 * u), lerpV(s1, s2, 0.4)], 3, 0.8, 'i', c.light)}
            </g>
            <path d={swath} fill="none" stroke={c.line} strokeWidth="2.8" strokeLinejoin="round" opacity="0.75" />
            <path d={curve([hemAt(0), hemAt(0.25), hemAt(0.5), hemAt(0.75), hemAt(1)])} fill="none" stroke={c.shade} strokeWidth="6" opacity="0.6" transform="translate(0 -7)" />
          </g>
          {neckOf(skin, 21, 1.3)(r)}
        </g>
      );
    },
    sleeve: ({ j, lag, id }, s, part) => {
      const d = sgn(s);
      const u = j.build.shoulder / 86;
      if (part === 'fore') {
        if (!bangle) return null;
        const p = lerpV(j.E[s], j.W[s], 0.97);
        return <g transform={`translate(${at(p)}) rotate(${n1(-j.foreAng[s])})`}><rect x={-15 * u} y="-5" width={30 * u} height="7" rx="3.5" fill={bangle} stroke="#00000066" strokeWidth="1.6" /></g>;
      }
      const lift = clamp01((j.pose[`a${s}`] - 20) / 100);
      const S = j.S[s];
      const E = lerpV(S, j.E[s], lerp(1.04, 0.74, lift) + lerp(0.12, 0.42, lift) * bent(j, s));
      const sl = lag.sleeve[s];
      const dir: V2 = [E[0] - S[0], E[1] - S[1]];
      const l = Math.hypot(dir[0], dir[1]) || 1;
      const nx = (d * dir[1]) / l;
      const ny = (-d * dir[0]) / l;
      const out = 27 * u;
      const P = (t: number, o: number): V2 => [lerp(S[0], E[0], t) + nx * o + sl[0] * 0.18 * t, lerp(S[1], E[1], t) + ny * o + sl[1] * 0.18 * t];
      const inner = j.t(d * 40 * u, -j.build.torso - 5);
      const cap: V2 = [S[0] + d * 2 * u + nx * 3, S[1] - 21 * u];
      const e1 = P(0.98, out + 3);
      const tip: V2 = add(P(1.1, -out * 0.55), [sl[0] * 0.14, 16 * u * (0.4 + lift)]);
      const e2 = P(0.72, -out - 12);
      const shape = `M ${at(inner)} Q ${n1(lerp(inner[0], cap[0], 0.6))} ${n1(Math.min(inner[1], cap[1]))} ${at(cap)} Q ${at(P(0.3, out + 9))} ${at(e1)} Q ${at(add(P(1.12, out * 0.3), [0, 6]))} ${at(tip)} Q ${at(P(0.92, -out - 2))} ${at(e2)} Q ${at(P(0.2, -out - 8))} ${at(inner)} Z`;
      return (
        <g>
          <path d={shape} fill={blend(c.base, c.light, s === 'R' ? 0.42 : 0.2)} />
          {print ? <path d={shape} fill={`url(#${id}mp)`} /> : null}
          {soft([lerpV(inner, cap, 0.7), P(0.45, out * 0.4), P(0.96, out * 0.35)], 6 * u, 0.62, 'a')}
          {soft([lerpV(inner, cap, 0.35), P(0.4, -out * 0.35), P(1.02, -out * 0.4)], 7 * u, 0.55, 'b')}
          {soft([cap, P(0.4, out + 1), P(0.88, out - 3)], 3 * u, 0.85, 'c', c.light)}
          <path d={shape} fill="none" stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    },
  };
};

// ── the boubou ──

/** A straight printed boubou with wide short sleeves, worn with a headwrap. */
export const boubou = ({ cloth: c, print, trim, sandal, skin, bangle }: { cloth: Cloth; print?: Print; trim: string; sandal: string; skin: Skin; bangle?: string }): Outfit => {
  const body = (r: Rig) => {
    const { j, lag } = r;
    const b = j.build;
    const u = b.shoulder / 86;
    const wide = lerp(1, j.cos, 0.42);
    const top = -b.torso;
    const push = { L: kneePush(r, 'L', 100 * u * wide), R: kneePush(r, 'R', 100 * u * wide) };
    const side = (d: number, s: Side) => ({
      n: j.t(d * 31 * u, top - 5), s: add(j.S[s], [d * 8 * u, -19 * u]), a: j.t(d * 86 * u * wide, top + 74 * u), w: j.t(d * 76 * u * wide, top * 0.44), h: j.t(d * 97 * u * wide, 8),
      p: push[s],
      e: [j.pelvis[0] + d * (104 * u * wide + push[s] * 1.05) + lag.hem[0] * 1.1 + j.sin * 4, -40 + lag.hem[1] * 0.12 + j.pose.y] as V2,
    });
    const L = side(-1, 'L');
    const R = side(1, 'R');
    const d = `M ${at(L.n)} Q ${at(lerpV(L.n, L.s, 0.5))} ${at(L.s)} L ${at(L.a)} Q ${n1(L.w[0])} ${n1(L.w[1] - 24)} ${at(L.w)} C ${n1(L.w[0])} ${n1(L.w[1] + 40)} ${n1(L.h[0])} ${n1(L.h[1] - 40)} ${at(L.h)} Q ${n1(lerp(L.h[0], L.e[0], 0.5) - L.p * 0.5)} ${n1(lerp(L.h[1], L.e[1], 0.5))} ${at(L.e)} Q ${n1(lerp(L.e[0], R.e[0], 0.5))} ${n1(Math.max(L.e[1], R.e[1]) + 24 * u)} ${at(R.e)} Q ${n1(lerp(R.h[0], R.e[0], 0.5) + R.p * 0.5)} ${n1(lerp(R.h[1], R.e[1], 0.5))} ${at(R.h)} C ${n1(R.h[0])} ${n1(R.h[1] - 40)} ${n1(R.w[0])} ${n1(R.w[1] + 40)} ${at(R.w)} Q ${n1(R.w[0])} ${n1(R.w[1] - 24)} ${at(R.a)} L ${at(R.s)} Q ${at(lerpV(R.n, R.s, 0.5))} ${at(R.n)} Z`;
    return { d, L, R, u, wide, top };
  };
  return {
    arm: { r: [22, 18, 13], to: 0.1, fill: skin.base, line: skin.line, shade: skin.shade },
    legs: trousers({ base: c.shade, light: c.base, shade: c.line, line: c.line }, { color: sandal, kind: 'sandal' }, skin, { r: [30, 24, 20], to: 0.7 }),
    body: (r) => {
      const { j, id, lag } = r;
      const k = body(r);
      const { u, wide, top } = k;
      const hemAt = (q: number): V2 => [lerp(k.L.e[0], k.R.e[0], q), lerp(k.L.e[1], k.R.e[1], q) + 11 * u * Math.sin(q * Math.PI)];
      const v = j.t(j.across(0, 60 * u), top + 52 * u);
      const nl = add(k.L.n, [2, -4]);
      const nr = add(k.R.n, [-2, -4]);
      const f = (a: V2, m: V2, z: V2, w: number, o: number, key: string, col = c.shade) => <path key={key} d={ribbon([a, m, z], [0.5, w, w * 0.7])} fill={col} opacity={o} />;
      const h = lag.hem[0] * 0.4;
      return (
        <g>
          <defs>
            {print?.(`${id}mp`)}
            <linearGradient id={`${id}bg`} x1="0.05" y1="0" x2="1" y2="0.8"><stop offset="0" stopColor={blend(c.base, c.light, 0.6)} /><stop offset="0.5" stopColor={c.base} /><stop offset="1" stopColor={blend(c.base, c.shade, 0.75)} /></linearGradient>
            <clipPath id={`${id}bc`}><path d={k.d} /></clipPath>
          </defs>
          <path d={k.d} fill={`url(#${id}bg)`} stroke={c.line} strokeWidth="3.2" strokeLinejoin="round" />
          {print ? <path d={k.d} fill={`url(#${id}mp)`} /> : null}
          <g clipPath={`url(#${id}bc)`}>
            {f(j.t(-46 * u, -20), add(j.t(-60 * u, 170 * u), [h, 0]), hemAt(0.18), 8, 0.5, 'a')}
            {f(j.t(4 * u, 10), add(j.t(0, 190 * u), [h, 0]), hemAt(0.48), 7, 0.4, 'b')}
            {f(j.t(56 * u, -20), add(j.t(64 * u, 170 * u), [h, 0]), hemAt(0.82), 10, 0.55, 'c')}
            {f(k.R.a, j.t(40 * u * wide, top + 122 * u), j.t(-10 * u, top + 146 * u), 5, 0.5, 'd')}
            <path d={curve([hemAt(0), hemAt(0.25), hemAt(0.5), hemAt(0.75), hemAt(1)])} fill="none" stroke={trim} strokeWidth={n1(17 * u)} transform="translate(0 -14)" />
          </g>
          {neckOf(skin, 22)(r)}
          <path d={`M ${at(nl)} Q ${n1(lerp(nl[0], v[0], 0.2))} ${n1(v[1])} ${at(v)} Q ${n1(lerp(nr[0], v[0], 0.2))} ${n1(v[1])} ${at(nr)}`} fill={skin.base} stroke={c.line} strokeWidth={n1(15 * u)} strokeLinecap="round" />
          <path d={`M ${at(nl)} Q ${n1(lerp(nl[0], v[0], 0.2))} ${n1(v[1])} ${at(v)} Q ${n1(lerp(nr[0], v[0], 0.2))} ${n1(v[1])} ${at(nr)}`} fill="none" stroke={trim} strokeWidth={n1(10 * u)} strokeLinecap="round" />
        </g>
      );
    },
    sleeve: ({ j, lag, id }, s, part) => {
      const d = sgn(s);
      const u = j.build.shoulder / 86;
      if (part === 'fore') {
        if (!bangle) return null;
        const p = lerpV(j.E[s], j.W[s], 0.95);
        return <g transform={`translate(${at(p)}) rotate(${n1(-j.foreAng[s])})`}>{[0, 9].map((y) => <rect key={y} x={-15 * u} y={-5 - y} width={30 * u} height="6.5" rx="3.2" fill={bangle} stroke="#00000066" strokeWidth="1.6" />)}</g>;
      }
      const { pts, k } = limb(j.S[s], j.E[s], j.W[s], 0.12);
      const E = pts[Math.max(0, k.findIndex((v) => v >= 0.36))];
      const S = j.S[s];
      const sl = lag.sleeve[s];
      const dir: V2 = [E[0] - S[0], E[1] - S[1]];
      const l = Math.hypot(dir[0], dir[1]) || 1;
      const nx = (d * dir[1]) / l;
      const ny = (-d * dir[0]) / l;
      const P = (t: number, o: number): V2 => [lerp(S[0], E[0], t) + nx * o + sl[0] * 0.15 * t, lerp(S[1], E[1], t) + ny * o + sl[1] * 0.15 * t];
      const cap: V2 = [S[0] + d * 3 * u + nx * 3, S[1] - 21 * u];
      const inner = j.t(d * 46 * u, -j.build.torso + 2);
      const e1 = P(1, 40 * u);
      const e2 = P(0.94, -36 * u);
      const shape = `M ${at(inner)} Q ${n1(lerp(inner[0], cap[0], 0.6))} ${n1(Math.min(inner[1], cap[1]) + 2)} ${at(cap)} Q ${at(P(0.4, 30 * u))} ${at(e1)} Q ${at(add(lerpV(e1, e2, 0.5), [(dir[0] / l) * 16, (dir[1] / l) * 16]))} ${at(e2)} Q ${at(P(0.3, -28 * u))} ${at(inner)} Z`;
      const edge = `M ${at(e1)} Q ${at(add(lerpV(e1, e2, 0.5), [(dir[0] / l) * 16, (dir[1] / l) * 16]))} ${at(e2)}`;
      return (
        <g>
          <path d={shape} fill={blend(c.base, c.light, s === 'L' ? 0.3 : 0.05)} />
          {print ? <path d={shape} fill={`url(#${id}mp)`} /> : null}
          <path d={ribbon([cap, P(0.5, 8 * u), P(0.96, 10 * u)], [0.5, 6, 2])} fill={c.shade} opacity="0.5" />
          <path d={edge} fill="none" stroke={trim} strokeWidth={n1(9 * u)} />
          <path d={shape} fill="none" stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    },
  };
};

/** Prints. Small, and never a picture: a real melhfa is dyed, knotted and dipped. */
export const PRINTS = {
  stars: (color: string): Print => (id) => (
    <pattern id={id} width="58" height="58" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)">
      <circle cx="14" cy="14" r="3.2" fill={color} />
      <path d="M 40 32 l 3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill={color} />
    </pattern>
  ),
  knots: (color: string, deep: string): Print => (id) => (
    <pattern id={id} width="86" height="86" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
      {[[22, 22, 1], [66, 62, 0.8]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`} opacity="0.8">
          <circle r="16" fill="none" stroke={color} strokeWidth="4.5" strokeDasharray="6 4.2" />
          <circle r="8" fill={deep} opacity="0.5" />
          <circle r="4" fill={color} />
        </g>
      ))}
      <circle cx="66" cy="18" r="3" fill={color} opacity="0.7" /><circle cx="20" cy="64" r="3" fill={color} opacity="0.7" />
    </pattern>
  ),
  dots: (color: string): Print => (id) => (
    <pattern id={id} width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <circle cx="10" cy="10" r="2.6" fill={color} opacity="0.85" /><circle cx="30" cy="30" r="2.6" fill={color} opacity="0.85" />
    </pattern>
  ),
  wax: (a: string, b: string): Print => (id) => (
    <pattern id={id} width="76" height="76" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <circle cx="38" cy="38" r="25" fill="none" stroke={a} strokeWidth="7" />
      <circle cx="38" cy="38" r="12" fill={b} />
      <circle cx="38" cy="38" r="5" fill={a} />
      {[[0, 0], [76, 0], [0, 76], [76, 76]].map(([x, y]) => <path key={`${x}${y}`} d={`M ${x} ${y - 13} L ${x + 13} ${y} L ${x} ${y + 13} L ${x - 13} ${y} Z`} fill={b} />)}
    </pattern>
  ),
};
