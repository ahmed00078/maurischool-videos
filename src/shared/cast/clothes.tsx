import React from 'react';
import type { ArmLook, Layer, Outfit, Rig } from './figure';
import { Cloth, SIDES, Side, Skin, V2, add, along, at, blend, clamp01, curve, edges, lerp, lerpV, limb, n1, ribbon, sgn } from './rig';

/**
 * The wardrobe. Each garment is drawn on the joints of whoever wears it, so
 * the same daraa fits a father, a headteacher on a feast day or a guard; folds
 * and hems follow the body late (rig `lag`), which is what makes cloth of it.
 */

// ── legs and shoes ──

const Shoe: React.FC<{ r: Rig; s: Side; color: string; sole?: string; kind?: 'shoe' | 'sandal' | 'sneaker' | 'boot'; skin?: Skin }> = ({ r, s, color, sole = '#f4efe6', kind = 'shoe', skin }) => {
  const { j } = r;
  const f = j.build.foot;
  const ext = sgn(s) * 7 * (1 - Math.abs(j.sin)) + j.sin * 40;
  const dir = ext >= 0 ? 1 : -1;
  const e = Math.abs(ext);
  const line = blend(color, '#120c1c', 0.5);
  const top = `M -15 -10 C -18 4 -19 14 -17 19 L ${n1(e + 14)} 19 C ${n1(e + 24)} 18 ${n1(e + 21)} 2 ${n1(e + 7)} -1 C ${n1(e * 0.5 + 10)} -3 15 -6 14 -11 Z`;
  return (
    <g transform={`translate(${at(j.A[s])}) rotate(${n1(j.pose[`fr${s}`] * dir)}) scale(${dir * f} ${f})`}>
      {kind === 'sandal' && skin ? (
        <>
          <path d={top} fill={skin.base} stroke={skin.line} strokeWidth="2.8" strokeOpacity="0.8" />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${n1(e + 13 - i * 7)} 17 v -7`} stroke={skin.line} strokeWidth="2" opacity="0.6" />)}
          <path d={`M -16 6 Q ${n1(e * 0.4)} -8 ${n1(e + 8)} 8`} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" />
          <path d={`M ${n1(e * 0.45 - 2)} -4 L ${n1(e * 0.7 + 4)} 16`} fill="none" stroke={blend(color, '#ffffff', 0.12)} strokeWidth="7" strokeLinecap="round" />
          <rect x="-19" y="17" width={n1(e + 42)} height="6" rx="3" fill={blend(color, '#1a0f0a', 0.4)} />
        </>
      ) : (
        <>
          <path d={top} fill={color} stroke={line} strokeWidth="2.8" />
          <path d={`M ${n1(e * 0.3 - 6)} -4 Q ${n1(e * 0.6 + 2)} 0 ${n1(e + 12)} 5`} fill="none" stroke={blend(color, '#ffffff', 0.4)} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          {kind === 'sneaker' ? <path d={`M ${n1(e * 0.5 + 4)} -2 l 6 9 M ${n1(e * 0.5 - 4)} -5 l 6 9`} stroke="#fff" strokeWidth="3" strokeLinecap="round" /> : null}
          <rect x="-19" y="16" width={n1(e + 41)} height={kind === 'sneaker' ? 9 : 6} rx="3.5" fill={kind === 'sneaker' ? sole : line} stroke={line} strokeWidth="1.6" />
        </>
      )}
    </g>
  );
};

/** Trousers on two legs, `r` their half-widths at the hip, the knee and the hem. */
export const trousers = (c: Cloth, shoe: { color: string; kind?: 'shoe' | 'sandal' | 'sneaker' | 'boot'; sole?: string }, skin: Skin, o: { r?: number[]; to?: number } = {}): Layer => (rig) => {
  const { j } = rig;
  const k0 = j.build.hip / 40;
  const radii = (o.r ?? [40, 31, 25]).map((v) => v * k0);
  const to = o.to ?? 1;
  const far: Side = j.sin > 0 ? 'L' : 'R';
  const order: Side[] = Math.abs(j.sin) > 0.2 ? [far, far === 'L' ? 'R' : 'L'] : ['L', 'R'];
  const leg = (s: Side) => {
    const { pts, k } = limb(j.hip[s], j.K[s], j.A[s], 0.16);
    const idx = pts.map((_, i) => i).filter((i) => k[i] <= to + 0.01);
    const p = idx.map((i) => pts[i]);
    if (to === 1) p[p.length - 1] = add(p[p.length - 1], [0, -1]);
    const [a, z] = edges(p, idx.map((i) => along([radii[0], lerp(radii[1], radii[0] * 1.08, j.pose.sit), radii[2]], k[i])));
    // taken in at the waist, so that no corner shows beside a shirt's hem
    const outer = s === 'L' ? (a[0][0] < z[0][0] ? a : z) : a[0][0] > z[0][0] ? a : z;
    idx.forEach((_, i) => { const q = k[i]; if (q < 0.2) outer[i] = add(outer[i], [-sgn(s) * 13 * k0 * (1 - q / 0.2) ** 1.4 * (1 - j.pose.sit), 0]); });
    const shade = s === far && Math.abs(j.sin) > 0.2;
    const bare = edges(pts, pts.map((_, i) => along([24 * k0, 20 * k0, 11 * k0], k[i])));
    return (
      <g key={s}>
        {to < 0.96 ? <path d={`${curve(bare[0])} ${curve([...bare[1]].reverse(), false)} Z`} fill={skin.base} stroke={skin.line} strokeWidth="2.8" strokeOpacity="0.8" /> : null}
        <Shoe r={rig} s={s} color={shoe.color} kind={shoe.kind} sole={shoe.sole} skin={skin} />
        <path d={`${curve(a)} ${curve([...z].reverse(), false)} Z`} fill={shade ? c.shade : c.base} stroke={c.line} strokeWidth="2.8" strokeLinejoin="round" />
        <path d={ribbon([add(p[2], [radii[0] * 0.3, 0]), add(j.K[s], [radii[1] * 0.35, 0]), add(p[p.length - 1], [radii[2] * 0.2, -8])], [2, 5, 1])} fill={c.shade} opacity="0.55" />
      </g>
    );
  };
  return <g>{order.map(leg)}</g>;
};

/** How much further out a skirt or a robe must hang on side `s` for the knees to stay under it, `half` being how wide it is there. */
export const kneePush = ({ j }: Rig, s: Side, half: number) => {
  const d = sgn(s);
  const r = 30 * (j.build.hip / 40);
  const out = Math.max(...SIDES.flatMap((q) => [d * (j.K[q][0] - j.pelvis[0]) + r, d * (lerp(j.K[q][0], j.A[q][0], 0.6) - j.pelvis[0]) + r * 0.8]));
  // a soft knee in the cloth rather than a corner when the leg comes through
  const over = out - half + 18;
  return over <= 0 ? 0 : (over * over) / (over + 9);
};

// ── the trunk ──

/** A neck, from the collar up into the head. */
export const neckOf = (skin: Skin, w = 25, flare = 1.3): Layer => ({ j, id }) => {
  const b = j.build;
  const base = j.t(j.sin * 5, -b.torso + 14);
  const top: V2 = [j.head[0] + j.sin * 10 + j.pose.yaw * 3 + Math.sin((j.headRot * Math.PI) / 180) * 40, j.head[1] - 40];
  const k = b.shoulder / 104;
  const hw = w * lerp(1, k, 0.5);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}nk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.25" stopColor={blend(skin.shade, skin.line, 0.28)} />
          <stop offset="0.8" stopColor={skin.base} />
        </linearGradient>
      </defs>
      <path d={`M ${n1(top[0] - hw * 0.94)} ${n1(top[1])} C ${n1(top[0] - hw * 0.9)} ${n1(lerp(top[1], base[1], 0.6))} ${n1(base[0] - hw * 1.1)} ${n1(base[1] - 16)} ${n1(base[0] - hw * flare)} ${n1(base[1] - 7)} Q ${n1(base[0])} ${n1(base[1] + 22)} ${n1(base[0] + hw * flare)} ${n1(base[1] - 7)} C ${n1(base[0] + hw * 1.1)} ${n1(base[1] - 16)} ${n1(top[0] + hw * 0.9)} ${n1(lerp(top[1], base[1], 0.6))} ${n1(top[0] + hw * 0.94)} ${n1(top[1])} Z`} fill={`url(#${id}nk)`} stroke={skin.line} strokeWidth="2.6" strokeOpacity="0.55" />
    </g>
  );
};


/** The trunk of whoever wears it: its outline and where things sit on it. `w` pads it out, `len` is how far below the hips it hangs, `flare` opens the hem. */
export type TrunkCut = { pad?: number; len?: number; flare?: number; waist?: number };
export const trunk = ({ j, lag }: Rig, { pad = 6, len = 20, flare = 0, waist = 0.8 }: TrunkCut = {}) => {
  const b = j.build;
  const u = b.shoulder / 104;
  const wide = lerp(1, j.cos, 0.42);
  const top = -b.torso;
  const S = { L: add(j.S.L, [-pad * 0.5 - b.arm[0] * 0.3, -b.arm[0] * 0.66]), R: add(j.S.R, [pad * 0.5 + b.arm[0] * 0.3, -b.arm[0] * 0.66]) } as Record<Side, V2>;
  const half = b.shoulder * 0.86 * wide + pad;
  const mid = lerp(half * waist, half * 1.04, b.belly) + (j.sin * 0 + 0);
  const hip = Math.max(b.hip * 1.9, half * waist) * lerp(1, 1.06, b.belly) * lerp(1, j.cos, 0.3) + flare;
  const hem = (d: number): V2 => add(j.t(d * hip + j.sin * b.belly * 12, len), [lag.hem[0] * 0.35 * Math.min(1, len / 60 + 0.2), lag.hem[1] * 0.1]);
  const nk = 27 * lerp(1, u, 0.6);
  const N = { L: j.t(-nk + j.sin * 5, top - 5), R: j.t(nk + j.sin * 5, top - 5) } as Record<Side, V2>;
  const A = { L: j.t(-half * 0.98, top + 74 * u), R: j.t(half * 0.98, top + 74 * u) } as Record<Side, V2>;
  const M = { L: j.t(-mid + j.sin * b.belly * 14, top * 0.42), R: j.t(mid + j.sin * b.belly * 14, top * 0.42) } as Record<Side, V2>;
  const H = { L: hem(-1), R: hem(1) } as Record<Side, V2>;
  const dip = j.t(j.sin * 8, len + 10 * u);
  const path = `M ${at(N.L)} Q ${at(lerpV(N.L, S.L, 0.55))} ${at(S.L)} C ${n1(S.L[0] - 6)} ${n1(S.L[1] + 24 * u)} ${at(lerpV(S.L, A.L, 0.7))} ${at(A.L)} C ${at(lerpV(A.L, M.L, 0.5))} ${n1(M.L[0])} ${n1(M.L[1] - 24 * u)} ${at(M.L)} C ${n1(M.L[0])} ${n1(M.L[1] + 26 * u)} ${n1(H.L[0])} ${n1(H.L[1] - 34 * u)} ${at(H.L)} Q ${at(dip)} ${at(H.R)} C ${n1(H.R[0])} ${n1(H.R[1] - 34 * u)} ${n1(M.R[0])} ${n1(M.R[1] + 26 * u)} ${at(M.R)} C ${n1(M.R[0])} ${n1(M.R[1] - 24 * u)} ${at(lerpV(A.R, M.R, 0.5))} ${at(A.R)} C ${at(lerpV(S.R, A.R, 0.7))} ${n1(S.R[0] + 6)} ${n1(S.R[1] + 24 * u)} ${at(S.R)} Q ${at(lerpV(N.R, S.R, 0.55))} ${at(N.R)} Z`;
  /** A point on the chest: `k` across it (-1 to 1), `y` down from the neck. */
  const on = (k: number, y: number, w = 0.92): V2 => {
    // near the neck the front of the body is close to its axis: it slides less as the body turns
    const slip = j.across(0, half * w) * 0.78 * (1 - Math.min(1, Math.max(0, y / 130)));
    return j.t(j.across(k, half * w) - slip, top + y * u);
  };
  return { path, on, u, N, S, A, M, H, half, wide };
};
export type Trunk = ReturnType<typeof trunk>;

/** The body of a garment, with the shading every one of them gets: light on the left, folds at the armpits and the waist. */
export const Torso: React.FC<{ r: Rig; k: Trunk; c: Cloth; fill?: string; name?: string; folds?: boolean; children?: React.ReactNode }> = ({ r, k, c, fill, name = 't', folds = true, children }) => {
  const id = `${r.id}${name}`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0.55">
          <stop offset="0" stopColor={blend(c.base, c.light, 0.75)} />
          <stop offset="0.5" stopColor={c.base} />
          <stop offset="1" stopColor={blend(c.base, c.shade, 0.75)} />
        </linearGradient>
        <clipPath id={`${id}c`}><path d={k.path} /></clipPath>
      </defs>
      <path d={k.path} fill={fill ?? `url(#${id}g)`} stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
      <g clipPath={`url(#${id}c)`}>
        {folds ? (
          <g fill={c.shade} opacity="0.5">
            <path d={ribbon([k.A.L, add(lerpV(k.A.L, k.M.R, 0.22), [0, 4]), lerpV(k.A.L, k.M.R, 0.44)], [2, 5, 0.5])} />
            <path d={ribbon([k.A.R, add(lerpV(k.A.R, k.M.L, 0.22), [0, 4]), lerpV(k.A.R, k.M.L, 0.4)], [2, 6, 0.5])} />
            <path d={ribbon([k.M.R, add(lerpV(k.M.R, k.H.L, 0.3), [0, 5]), lerpV(k.M.R, k.H.L, 0.55)], [2, 6, 0.5])} />
            <path d={ribbon([k.M.L, add(lerpV(k.M.L, k.H.R, 0.2), [0, 5]), lerpV(k.M.L, k.H.R, 0.4)], [2, 5, 0.5])} />
          </g>
        ) : null}
        {children}
      </g>
    </g>
  );
};

/** A turned-down collar, open or buttoned up. */
export const Collar: React.FC<{ k: Trunk; r: Rig; c: Cloth; open?: number; size?: number }> = ({ k, r, c, open = 0.5, size = 1 }) => {
  const { u } = k;
  const { j } = r;
  const v = k.on(0, 6 + open * 34);
  const s = u * size;
  const nl = add(k.N.L, [2, -9 * u]);
  const nr = add(k.N.R, [-2, -9 * u]);
  const wing = (n: V2, d: number) => {
    const a = j.pose.lean;
    const p1: V2 = [v[0] + d * 4 * s, v[1]];
    const p2: V2 = [v[0] + d * 26 * s, v[1] + 20 * s];
    const p3: V2 = [n[0] + d * 13 * s, n[1] + 24 * s];
    return <path key={d} d={`M ${at(n)} Q ${n1(lerp(n[0], p1[0], 0.6))} ${n1(lerp(n[1], p1[1], 0.35))} ${at(p1)} L ${at(p2)} Q ${n1(lerp(p2[0], p3[0], 0.6) + d * 3)} ${n1(lerp(p2[1], p3[1], 0.4))} ${at(p3)} Z`} fill={c.base} stroke={c.line} strokeWidth="2.6" strokeLinejoin="round" transform={a ? undefined : undefined} />;
  };
  return <g>{[wing(nl, -1), wing(nr, 1)]}</g>;
};

/** The skin (or a shirt) in the opening of a neckline: a V `deep` units down. */
const Opening: React.FC<{ k: Trunk; deep: number; fill: string; line: string; round?: boolean }> = ({ k, deep, fill, line, round = false }) => {
  const v = k.on(0, deep);
  const nl = add(k.N.L, [1, -4]);
  const nr = add(k.N.R, [-1, -4]);
  return <path d={round ? `M ${at(nl)} Q ${n1(lerp(nl[0], v[0], 0.25))} ${n1(v[1])} ${at(v)} Q ${n1(lerp(nr[0], v[0], 0.25))} ${n1(v[1])} ${at(nr)}` : `M ${at(nl)} L ${at(v)} L ${at(nr)}`} fill={fill} stroke={line} strokeWidth="3" strokeLinejoin="round" />;
};

const Buttons: React.FC<{ k: Trunk; ys: number[]; color: string; at0?: number }> = ({ k, ys, color, at0 = 0 }) => <>{ys.map((y) => { const p = k.on(at0, y); return <circle key={y} cx={n1(p[0])} cy={n1(p[1])} r={n1(4.6 * k.u)} fill={color} stroke="#00000055" strokeWidth="1.2" />; })}</>;

const Tie: React.FC<{ k: Trunk; from: number; to: number; c: Cloth }> = ({ k, from, to, c }) => {
  const a = k.on(0, from);
  const m = k.on(0.02, from + 16);
  const z = k.on(0.03, to);
  const w = 12 * k.u * k.wide;
  return (
    <g fill={c.base} stroke={c.line} strokeWidth="2.4" strokeLinejoin="round">
      <path d={`M ${n1(m[0] - w * 0.45)} ${n1(m[1])} L ${n1(z[0] - w)} ${n1(z[1] - 14)} L ${at(z)} L ${n1(z[0] + w)} ${n1(z[1] - 14)} L ${n1(m[0] + w * 0.45)} ${n1(m[1])} Z`} />
      <path d={`M ${n1(a[0] - w * 0.8)} ${n1(a[1])} H ${n1(a[0] + w * 0.8)} L ${n1(m[0] + w * 0.5)} ${n1(m[1] + 2)} H ${n1(m[0] - w * 0.5)} Z`} />
      <path d={`M ${n1(lerp(m[0], z[0], 0.3) - w * 0.6)} ${n1(lerp(m[1], z[1], 0.36))} l ${n1(w * 1.5)} 9 M ${n1(lerp(m[0], z[0], 0.6) - w * 0.8)} ${n1(lerp(m[1], z[1], 0.62))} l ${n1(w * 1.8)} 10`} stroke={c.light} strokeWidth="3.4" fill="none" />
    </g>
  );
};

const sleeve = (c: Cloth, r: number[], to: number, cuff?: string): ArmLook => ({ r, to, fill: c.base, line: c.line, shade: c.shade, cuff });
const scaled = (j: Rig['j'], y: number) => y * (j.build.torso / 246) / (j.build.shoulder / 104);

/** A shirt: long or short sleeves, open collar or tie; epaulettes for the pilot. */
export const shirt = (o: { c: Cloth; pants: Cloth; shoe: string; shoeKind?: 'shoe' | 'sandal' | 'sneaker'; skin: Skin; tie?: Cloth; long?: boolean; tuck?: boolean; bars?: string; pocket?: boolean; arm?: number[]; print?: string }): Outfit => {
  const { c, pants, skin, tie, long = true, tuck = false, bars, pocket = true } = o;
  return {
    legs: trousers(pants, { color: o.shoe, kind: o.shoeKind }, skin),
    arm: sleeve(c, o.arm ?? (long ? [31, 25, 19] : [32, 30, 29]), long ? 0.95 : 0.42, long ? c.base : undefined),
    body: (r) => {
      const k = trunk(r, { len: tuck ? 6 : 30 });
      const end = scaled(r.j, tuck ? 244 : 262);
      return (
        <g>
          <Torso r={r} k={k} c={c}>
            <path d={curve([k.on(0, 30), k.on(0, end * 0.5), k.on(0, end)])} stroke={c.shade} strokeWidth="3" fill="none" />
            <Buttons k={k} ys={[0.3, 0.5, 0.7, 0.9].map((q) => q * end)} color={c.shade} />
            {pocket ? (() => { const p = k.on(0.52, 92); const w = 25 * k.u * k.wide; return <path d={`M ${n1(p[0] - w)} ${n1(p[1])} h ${n1(w * 2)} v ${n1(38 * k.u)} l ${n1(-w)} ${n1(9 * k.u)} l ${n1(-w)} ${n1(-9 * k.u)} Z`} fill={blend(c.base, c.shade, 0.14)} stroke={c.shade} strokeWidth="2.6" />; })() : null}
          </Torso>
          {tuck ? <path d={ribbon([k.H.L, r.j.t(0, 12), k.H.R], [8, 8, 8])} fill="#2a2430" stroke="#14101a" strokeWidth="2" /> : null}
          {tuck ? (() => { const p = r.j.t(r.j.sin * 20, 10); return <rect x={n1(p[0] - 9)} y={n1(p[1] - 8)} width="18" height="15" rx="3" fill="#d9b25a" stroke="#7d5f1e" strokeWidth="2" />; })() : null}
          {neckOf(skin)(r)}
          {tie ? <Tie k={k} from={14} to={scaled(r.j, 196)} c={tie} /> : <Opening k={k} deep={40} fill={skin.base} line={c.line} />}
          <Collar k={k} r={r} c={c} open={tie ? 0.1 : 0.9} />
        </g>
      );
    },
    // the bars of rank lie over the sleeve
    shoulders: bars ? (r) => { const k = trunk(r, {}); return <g>{SIDES.map((s) => { const p = lerpV(k.N[s], add(r.j.S[s], [sgn(s) * 6, -r.j.build.arm[0] * 1.02]), 0.76); return <g key={s} transform={`translate(${at(p)}) rotate(${n1(sgn(s) * 15 + r.j.pose.lean)})`}><rect x="-27" y="-9" width="54" height="18" rx="6" fill="#1c2a55" stroke="#0e1733" strokeWidth="2" />{[-13, -4, 5].map((x) => <rect key={x} x={x} y="-8" width="5" height="16" fill={bars} />)}</g>; })}</g>; } : undefined,
  };
};

/** A jacket over a shirt and a tie: the headteacher. */
export const suit = (o: { c: Cloth; shirt: Cloth; tie: Cloth; shoe: string; skin: Skin; hanky?: string }): Outfit => {
  const { c, tie, skin } = o;
  return {
    legs: trousers(c, { color: o.shoe }, skin, { r: [42, 33, 27] }),
    arm: sleeve(c, [34, 28, 22], 0.93, o.shirt.base),
    body: (r) => {
      const k = trunk(r, { pad: 10, len: 42, waist: 0.84 });
      const v = k.on(0.03, scaled(r.j, 158));
      const nl = add(k.N.L, [0, -3]);
      const nr = add(k.N.R, [0, -3]);
      const lapel = (n: V2, d: number) => {
        const w = 34 * k.u * lerp(1, k.wide, 0.6);
        const notch: V2 = [n[0] + d * (w * 0.95), lerp(n[1], v[1], 0.34)];
        return <path key={d} d={`M ${at(n)} L ${n1(n[0] + d * w * 0.55)} ${n1(n[1] + 13)} L ${n1(notch[0] + d * 5)} ${n1(notch[1] - 14)} L ${n1(notch[0] - d * 9)} ${n1(notch[1] - 2)} L ${n1(notch[0] + d * 7)} ${n1(notch[1] + 12)} Q ${n1(lerp(notch[0], v[0], 0.5) + d * 10)} ${n1(lerp(notch[1], v[1], 0.6))} ${at(v)} Q ${n1(lerp(n[0], v[0], 0.4))} ${n1(lerp(n[1], v[1], 0.6))} ${at(n)} Z`} fill={blend(c.base, c.light, 0.35)} stroke={c.line} strokeWidth="2.8" strokeLinejoin="round" />;
      };
      const pk = k.on(0.56, 104);
      const w = 23 * k.u * k.wide;
      const fl = [k.on(-0.55, scaled(r.j, 236)), k.on(0.55, scaled(r.j, 236))];
      return (
        <g>
          <Torso r={r} k={k} c={c}>
            {fl.map((q, i) => <path key={i} d={`M ${n1(q[0] - w)} ${n1(q[1])} h ${n1(w * 2)} v 11 h ${n1(-w * 2)} Z`} fill={c.shade} stroke={c.line} strokeWidth="2" opacity="0.85" />)}
          </Torso>
          {neckOf(skin)(r)}
          <path d={`M ${at(nl)} L ${at(v)} L ${at(nr)} Q ${n1(lerp(nl[0], nr[0], 0.5))} ${n1(nl[1] + 26)} ${at(nl)} Z`} fill={o.shirt.base} stroke={o.shirt.line} strokeWidth="2" />
          <Tie k={k} from={13} to={scaled(r.j, 160)} c={tie} />
          <Collar k={k} r={r} c={o.shirt} open={0.1} size={0.86} />
          {[lapel(nl, -1), lapel(nr, 1)]}
          <path d={curve([v, k.on(0.06, scaled(r.j, 214)), k.on(0.02, scaled(r.j, 282))])} stroke={c.line} strokeWidth="3" fill="none" />
          <Buttons k={k} ys={[scaled(r.j, 172), scaled(r.j, 212)]} at0={0.1} color={c.line} />
          <path d={`M ${n1(pk[0] - w)} ${n1(pk[1])} l ${n1(w * 2)} -4`} stroke={c.line} strokeWidth="4" strokeLinecap="round" />
          {o.hanky ? <path d={`M ${n1(pk[0] - w * 0.8)} ${n1(pk[1] - 2)} l ${n1(w * 0.4)} -13 l ${n1(w * 0.45)} 8 l ${n1(w * 0.45)} -9 l ${n1(w * 0.3)} 11 Z`} fill={o.hanky} stroke="#00000033" strokeWidth="1.5" strokeLinejoin="round" /> : null}
        </g>
      );
    },
  };
};

/** A knitted cardigan over a shirt, pens in its pocket: the veteran. */
export const cardigan = (o: { c: Cloth; shirt: Cloth; pants: Cloth; shoe: string; skin: Skin }): Outfit => {
  const { c, skin } = o;
  return {
    legs: trousers(o.pants, { color: o.shoe }, skin),
    arm: sleeve(c, [33, 28, 23], 0.92, blend(c.base, c.shade, 0.5)),
    body: (r) => {
      const k = trunk(r, { pad: 8, len: 34 });
      const v = k.on(0.02, scaled(r.j, 150));
      const nl = add(k.N.L, [-3, -2]);
      const nr = add(k.N.R, [3, -2]);
      const pk = k.on(0.54, 112);
      const w = 25 * k.u * k.wide;
      const rib = (n: V2) => [n, lerpV(n, v, 0.5), v, k.on(0.02, scaled(r.j, 220)), k.on(0.02, scaled(r.j, 276))];
      return (
        <g>
          <Torso r={r} k={k} c={c} />
          {neckOf(skin)(r)}
          <path d={`M ${at(nl)} L ${at(v)} L ${at(nr)} Z`} fill={o.shirt.base} stroke={o.shirt.line} strokeWidth="2" />
          <path d={`M ${at(k.on(0, 34))} L ${at(k.on(0.02, scaled(r.j, 140)))}`} stroke={o.shirt.shade} strokeWidth="2.8" />
          <Buttons k={k} ys={[56, 88]} color={o.shirt.shade} />
          <Collar k={k} r={r} c={o.shirt} open={0.35} />
          {[nl, nr].map((n, i) => <g key={i}><path d={curve(rib(n))} fill="none" stroke={c.line} strokeWidth={n1(20 * k.u)} strokeLinejoin="round" /><path d={curve(rib(n))} fill="none" stroke={blend(c.base, c.shade, 0.45)} strokeWidth={n1(15 * k.u)} strokeLinejoin="round" /><path d={curve(rib(n))} fill="none" stroke={c.line} strokeWidth={n1(13 * k.u)} strokeDasharray="2 6" opacity="0.4" /></g>)}
          <Buttons k={k} ys={[scaled(r.j, 172), scaled(r.j, 208), scaled(r.j, 244)]} at0={0.02} color="#e8d5b0" />
          <g>
            {[['#2456c9', -0.35], ['#c8372f', 0.1]].map(([col, q]) => <g key={col as string}><rect x={n1(pk[0] + w * (q as number) - 3)} y={n1(pk[1] - 20)} width="7" height="30" rx="3" fill={col as string} stroke="#00000055" strokeWidth="1.2" /></g>)}
            <path d={`M ${n1(pk[0] - w)} ${n1(pk[1])} h ${n1(w * 2)} v ${n1(42 * k.u)} q 0 6 -6 6 h ${n1(-w * 2 + 12)} q -6 0 -6 -6 Z`} fill={blend(c.base, c.shade, 0.22)} stroke={c.line} strokeWidth="2.6" />
          </g>
        </g>
      );
    },
  };
};

/** A sleeveless knitted vest over a white shirt: the class representative, buttoned to the top. */
export const vest = (o: { c: Cloth; shirt: Cloth; pants: Cloth; shoe: string; skin: Skin; badge?: string }): Outfit => {
  const { c, skin } = o;
  return {
    legs: trousers(o.pants, { color: o.shoe }, skin),
    arm: sleeve(o.shirt, [30, 26, 20], 0.94, o.shirt.base),
    body: (r) => {
      const k = trunk(r, { len: 20 });
      const v = k.on(0, 92);
      const nl = add(k.N.L, [-2, -2]);
      const nr = add(k.N.R, [2, -2]);
      const bd = k.on(0.5, 104);
      return (
        <g>
          <Torso r={r} k={k} c={c}>
            <path d={ribbon([k.H.L, r.j.t(0, 24), k.H.R], [13, 13, 13])} fill={c.shade} opacity="0.8" />
            {[0.34, 0.5].map((q) => <path key={q} d={curve([k.on(-1, scaled(r.j, 262 * q)), k.on(-0.3, scaled(r.j, 262 * q + 5)), k.on(0.3, scaled(r.j, 262 * q + 5)), k.on(1, scaled(r.j, 262 * q))])} fill="none" stroke={q === 0.5 ? c.light : c.shade} strokeWidth="5" opacity="0.55" transform="translate(0 26)" />)}
          </Torso>
          {neckOf(skin)(r)}
          <path d={`M ${at(nl)} L ${at(v)} L ${at(nr)} Z`} fill={o.shirt.base} stroke={c.line} strokeWidth="2.4" strokeLinejoin="round" />
          <path d={`M ${at(k.on(0, 24))} L ${at(k.on(0, 84))}`} stroke={o.shirt.shade} strokeWidth="2.6" />
          <Buttons k={k} ys={[44, 68]} color={o.shirt.shade} />
          <path d={`M ${at(nl)} L ${at(v)} L ${at(nr)}`} fill="none" stroke={c.line} strokeWidth={n1(13 * k.u)} strokeLinejoin="round" />
          <path d={`M ${at(nl)} L ${at(v)} L ${at(nr)}`} fill="none" stroke={c.light} strokeWidth={n1(8.5 * k.u)} strokeLinejoin="round" />
          <Collar k={k} r={r} c={o.shirt} open={0.05} />
          {o.badge ? <g transform={`translate(${at(bd)}) scale(${n1(k.wide * 100) / 100} 1)`}><circle r={n1(17 * k.u)} fill={o.badge} stroke={c.line} strokeWidth="2.6" /><path d="M -6 0 l 4 5 l 8 -10" transform={`scale(${n1(k.u * 100) / 100})`} fill="none" stroke="#fff" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" /></g> : null}
        </g>
      );
    },
  };
};

/** A hoodie, its hood down behind the neck, cords and a front pocket. */
export const hoodie = (o: { c: Cloth; pants: Cloth; shoe: string; skin: Skin; tee: string }): Outfit => {
  const { c, skin } = o;
  return {
    legs: trousers(o.pants, { color: o.shoe, kind: 'sneaker' }, skin, { r: [40, 33, 28] }),
    arm: sleeve(c, [36, 32, 25], 0.96, blend(c.base, c.shade, 0.4)),
    body: (r) => {
      const k = trunk(r, { pad: 11, len: 30, waist: 0.92 });
      const { u } = k;
      const p = [k.on(-0.5, scaled(r.j, 236)), k.on(-0.34, scaled(r.j, 172)), k.on(0.34, scaled(r.j, 172)), k.on(0.5, scaled(r.j, 236))];
      const v = k.on(0, 34);
      const cord = (d: number, l: number) => { const a = k.on(d * 0.2, 36); return <path key={d} d={`M ${at(a)} q ${n1(d * 4 + r.lag.hem[0] * 0.2)} ${n1(l * 0.5 * u)} ${n1(r.lag.hem[0] * 0.5 + d * 2)} ${n1(l * u)}`} stroke="#fff" strokeWidth="4.6" strokeLinecap="round" fill="none" />; };
      return (
        <g>
          <path d={`M ${n1(k.N.L[0] - 34 * u)} ${n1(k.N.L[1] + 22 * u)} C ${n1(k.N.L[0] - 44 * u)} ${n1(k.N.L[1] - 34 * u)} ${n1(k.N.R[0] + 44 * u)} ${n1(k.N.R[1] - 34 * u)} ${n1(k.N.R[0] + 34 * u)} ${n1(k.N.R[1] + 22 * u)} Z`} fill={c.shade} stroke={c.line} strokeWidth="3" />
          <Torso r={r} k={k} c={c}>
            <path d={ribbon([k.H.L, r.j.t(0, 34), k.H.R], [14, 14, 14])} fill={c.shade} opacity="0.75" />
            <path d={`M ${at(p[0])} L ${at(p[1])} L ${at(p[2])} L ${at(p[3])}`} fill={blend(c.base, c.shade, 0.2)} stroke={c.line} strokeWidth="2.6" strokeLinejoin="round" />
          </Torso>
          {neckOf(skin)(r)}
          <path d={`M ${at(k.N.L)} Q ${n1(k.N.L[0] + 4)} ${n1(v[1])} ${at(v)} Q ${n1(k.N.R[0] - 4)} ${n1(v[1])} ${at(k.N.R)}`} fill={o.tee} opacity="0.95" />
          <path d={`M ${n1(k.N.L[0] - 30 * u)} ${n1(k.N.L[1] + 8 * u)} Q ${n1(k.N.L[0] - 10 * u)} ${n1(k.N.L[1] - 22 * u)} ${n1(k.N.L[0] + 5 * u)} ${n1(k.N.L[1] - 10 * u)} Q ${n1(k.N.L[0] + 8 * u)} ${n1(v[1] - 4)} ${n1(v[0])} ${n1(v[1])} L ${n1(v[0])} ${n1(v[1] + 24 * u)} Q ${n1(k.N.L[0] - 18 * u)} ${n1(v[1] + 14 * u)} ${n1(k.N.L[0] - 30 * u)} ${n1(k.N.L[1] + 8 * u)} Z`} fill={blend(c.base, c.light, 0.4)} stroke={c.line} strokeWidth="2.8" strokeLinejoin="round" />
          <path d={`M ${n1(k.N.R[0] + 30 * u)} ${n1(k.N.R[1] + 8 * u)} Q ${n1(k.N.R[0] + 10 * u)} ${n1(k.N.R[1] - 22 * u)} ${n1(k.N.R[0] - 5 * u)} ${n1(k.N.R[1] - 10 * u)} Q ${n1(k.N.R[0] - 8 * u)} ${n1(v[1] - 4)} ${n1(v[0])} ${n1(v[1])} L ${n1(v[0])} ${n1(v[1] + 24 * u)} Q ${n1(k.N.R[0] + 18 * u)} ${n1(v[1] + 14 * u)} ${n1(k.N.R[0] + 30 * u)} ${n1(k.N.R[1] + 8 * u)} Z`} fill={blend(c.base, c.light, 0.15)} stroke={c.line} strokeWidth="2.8" strokeLinejoin="round" />
          {[cord(-1, 62), cord(1, 50)]}
        </g>
      );
    },
  };
};

/** A plain knitted or cotton top, round-necked, over trousers or a skirt; stripes or a motif on the chest. */
export const top = (o: { c: Cloth; pants?: Cloth; skirt?: Cloth; skirtLen?: number; shoe: string; shoeKind?: 'shoe' | 'sandal' | 'sneaker'; skin: Skin; stripes?: string; long?: boolean; len?: number; flare?: number; motif?: (k: Trunk) => React.ReactNode; collar?: Cloth }): Outfit => {
  const { c, skin, long = false, len = 24, flare = 0 } = o;
  return {
    legs: (r) => {
      const { j, lag } = r;
      const b = j.build;
      return (
        <g>
          {trousers(o.pants ?? { ...clothSkin(skin) }, { color: o.shoe, kind: o.shoeKind ?? 'sneaker' }, skin, o.pants ? undefined : { r: [30, 24, 14] })(r)}
          {o.skirt ? (() => {
            const w = b.hip * 1.95;
            const L = o.skirtLen ?? b.hipY * 0.62;
            const half = (w + 34 * (b.shoulder / 104)) * lerp(1, j.cos, 0.3);
            const push = { L: kneePush(r, 'L', half), R: kneePush(r, 'R', half) };
            const h = (q: number): V2 => add(j.t(q * half, L + 9 * Math.cos(q * 1.4)), [lag.hem[0] * 0.8 + (q < 0 ? push.L * q * q * -1 : push.R * q * q), lag.hem[1] * 0.15]);
            const s = o.skirt!;
            return (
              <g>
                <path d={`M ${at(j.t(-w * 0.82, -26))} Q ${at(j.t(-w * 1.05, 10))} ${at(h(-1))} ${curve([h(-1), h(-0.5), h(0), h(0.5), h(1)], false)} Q ${at(j.t(w * 1.05, 10))} ${at(j.t(w * 0.82, -26))} Z`} fill={s.base} stroke={s.line} strokeWidth="3" strokeLinejoin="round" />
                {[-0.55, -0.1, 0.35, 0.75].map((q) => <path key={q} d={ribbon([j.t(q * w * 0.7, 6), lerpV(j.t(q * w * 0.7, 6), h(q), 0.6), h(q)], [0.5, 5, 7])} fill={s.shade} opacity="0.5" />)}
              </g>
            );
          })() : null}
        </g>
      );
    },
    arm: sleeve(c, long ? [32, 27, 21] : [34, 33, 33], long ? 0.94 : 0.4),
    body: (r) => {
      const k = trunk(r, { len, flare });
      return (
        <g>
          <Torso r={r} k={k} c={c}>
            {o.stripes ? [70, 108, 146, 184, 222].map((y) => <path key={y} d={curve([k.on(-1, scaled(r.j, y), 1.1), k.on(-0.4, scaled(r.j, y + 7), 1.1), k.on(0.4, scaled(r.j, y + 7), 1.1), k.on(1, scaled(r.j, y), 1.1)])} fill="none" stroke={o.stripes} strokeWidth={n1(13 * k.u)} opacity="0.92" />) : null}
            {o.motif?.(k)}
          </Torso>
          {neckOf(skin, 25, 0.98)(r)}
          <Opening k={k} deep={26} round fill={skin.base} line={c.line} />
          <path d={(() => { const v = k.on(0, 27); const a = add(k.N.L, [0, -4]); const z = add(k.N.R, [0, -4]); return `M ${at(a)} Q ${n1(lerp(a[0], v[0], 0.25))} ${n1(v[1])} ${at(v)} Q ${n1(lerp(z[0], v[0], 0.25))} ${n1(v[1])} ${at(z)}`; })()} fill="none" stroke={c.light} strokeWidth={n1(8 * k.u)} strokeLinecap="round" />
          {o.collar ? <Collar k={k} r={r} c={o.collar} open={0.3} /> : null}
        </g>
      );
    },
  };
};
const clothSkin = (s: Skin): Cloth => ({ base: s.base, light: s.light, shade: s.shade, line: s.line });

/** A schoolbag's two straps over the front of any outfit, and the bag behind it. */
export const withBag = (outfit: Outfit, c: Cloth, one = false): Outfit => ({
  ...outfit,
  back: (r) => {
    const { j, lag } = r;
    const u = j.build.shoulder / 104;
    const p = j.t(-j.sin * 60 + (one ? 0 : 0), -j.build.torso * 0.48);
    const w = 92 * u;
    return (
      <g>
        <g transform={`translate(${n1(p[0] + lag.hem[0] * 0.4)} ${n1(p[1] + lag.hem[1] * 0.4)}) rotate(${n1(j.pose.lean)})`}>
          <rect x={-w} y={-108 * u} width={w * 2} height={210 * u} rx={34 * u} fill={c.base} stroke={c.line} strokeWidth="3" />
          <rect x={-w} y={-108 * u} width={w * 2} height={52 * u} rx={26 * u} fill={c.light} stroke={c.line} strokeWidth="2.6" />
        </g>
        {outfit.back?.(r)}
      </g>
    );
  },
  body: (r) => {
    const k = trunk(r, {});
    return (
      <g>
        {outfit.body(r)}
        {(one ? [1] : [-1, 1]).map((d) => {
          const s: Side = d < 0 ? 'L' : 'R';
          const a = lerpV(k.N[s], k.S[s], 0.3);
          const line: V2[] = [add(a, [0, -3]), k.on(d * 0.5, 50), k.on(d * 0.56, 104), k.on(d * 0.9, 176, 1)];
          return <g key={d}><path d={curve(line)} fill="none" stroke={c.line} strokeWidth={n1(23 * k.u)} strokeLinecap="round" /><path d={curve(line)} fill="none" stroke={c.base} strokeWidth={n1(17 * k.u)} strokeLinecap="round" /><path d={curve(line)} fill="none" stroke={c.light} strokeWidth="2" strokeDasharray="7 6" opacity="0.8" /></g>;
        })}
      </g>
    );
  },
});
