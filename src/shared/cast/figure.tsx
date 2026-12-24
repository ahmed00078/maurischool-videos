import React from 'react';
import { HandArt } from './hand';
import { HeadArt, HeadLook, Sway } from './face';
import { Build, Joints, Pose, Side, Skin, SIDES, V2, along, at, blend, clamp01, curve, dist, edges, lerp, lerpV, mirrorPose, n1, sgn, solve } from './rig';

/**
 * One figure: a build, a head, and an outfit drawn on its joints. The outfit
 * is a set of layers, back to front; the figure slots the arms and the head
 * between them. What hangs (sleeves, hems, plaits) gets `lag`: how far behind
 * the body it still is, worked out from the last second of the same movement.
 */
export type Lag = {
  /** How far a hem, a sleeve or a plait trails, in units, left-right and up-down. */
  hem: V2;
  sleeve: Record<Side, V2>;
  head: Sway;
};
export type Rig = { j: Joints; lag: Lag; id: string; f: number };
export type Layer = (r: Rig) => React.ReactNode;
export type ArmLook = {
  /** Half-widths of the sleeve at the shoulder, the elbow and the end, and how far down the arm it goes (0 to 1). */
  r: number[];
  to: number;
  /** Where it starts, when something else covers the shoulder. */
  from?: number;
  fill: string;
  line: string;
  shade: string;
  cuff?: string;
};
export type Outfit = {
  /** Behind everything: a robe's back, a bag. */
  back?: Layer;
  legs?: Layer;
  body: Layer;
  /** Over the upper arms, under the head: a drape on the shoulders. */
  shoulders?: Layer;
  /** What is round the neck, over the upper arms and under the chin. */
  neck?: Layer;
  /** Over the head and under the forearms. */
  front?: Layer;
  arm: ArmLook | ((s: Side) => ArmLook);
  /** Cloth on an arm, over it: a wide sleeve. `part` is the half being drawn. The forearm comes out of it: what of it lies behind the elbow is drawn again over the forearm. */
  sleeve?: (r: Rig, s: Side, part: 'upper' | 'fore') => React.ReactNode;
};
export type Person = { build: Build; skin: Skin; head: HeadLook; outfit: Outfit };
/**
 * What a hand holds, in the hand's own space (the grip is about 0,40). Wrap a
 * thing in `level` to have it stay upright and at the figure's scale however
 * the arm turns, its origin in the grip.
 */
export type Prop = (o: { skin: Skin; level: string; side: Side }) => { behind?: React.ReactNode; under?: React.ReactNode; over?: React.ReactNode };

/** A trailing spring: how far behind `signal` a hanging thing is at `f`. */
export const trail = (signal: (f: number) => number, f: number, stiff = 0.09, damp = 0.24, back = 34) => {
  let y = signal(f - back);
  let v = 0;
  for (let i = f - back; i < f; i += 1) {
    const s = signal(Math.min(f, i + 1));
    v += (s - y) * stiff - v * damp;
    y += v;
  }
  return y - signal(f);
};

const Arm: React.FC<{ r: Rig; side: Side; look: ArmLook; skin: Skin; part: 'upper' | 'fore'; prop?: Prop; mirrored: boolean }> = ({ r, side, look, skin, part, prop, mirrored }) => {
  const { j } = r;
  const b = j.build;
  const S = j.S[side];
  const E = j.E[side];
  const W = j.W[side];
  const inner = side === 'L' ? -1 : 1; // which edge of the arm faces the body when it hangs
  const unit = (p: V2, q: V2): V2 => { const l = dist(p, q) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const dU = unit(S, E);
  const dF = unit(E, W);
  const perp = (d: V2, k: number): V2 => [-d[1] * k, d[0] * k];
  /** One bone's worth of arm or sleeve, `from` to `to` along the whole arm (the elbow at 0.5), its half-widths read from `radii` over 0 to `stop`. */
  const bone = (from: number, to: number, radii: number[], stop: number, fill: string, line: string, hem: boolean) => {
    if (to - from < 0.01) return null;
    const up = part === 'upper';
    const [A, d] = up ? [S, dU] : [E, dF];
    const l = up ? dist(S, E) : dist(E, W);
    const ks = [0, 0.25, 0.5, 0.75, 1].map((q) => lerp(from, to, q));
    const pt = (k: number): V2 => { const q = (up ? k : k - 0.5) * 2 * l; return [A[0] + d[0] * q, A[1] + d[1] * q]; };
    // a forearm and a filled sleeve swell a little past the joint
    const rs = ks.map((k) => along(radii, k / stop) * (1 + 0.05 * Math.sin(Math.max(0, (k - 0.5) * 2) * Math.PI)));
    const line0 = ks.map(pt);
    const cap = up && from < 0.01;
    if (cap) for (const q of [0.5, 0.86, 1]) { line0.unshift([S[0] - d[0] * rs[rs.length - 5] * q * 0.6, S[1] - d[1] * rs[rs.length - 5] * q * 0.6]); rs.unshift(q === 1 ? 0.1 : rs[rs.length - 5] * Math.sqrt(1 - q * q)); }
    const [a, z] = edges(line0, rs);
    // nearly straight, the two halves share one edge at the elbow; well bent, each keeps its own and the elbow rounds
    const bendCos = dU[0] * dF[0] + dU[1] * dF[1];
    const share = clamp01((bendCos - 0.45) / 0.35);
    const own = perp(up ? dU : dF, 1);
    const both = unit([0, 0], [-(dU[1] + dF[1]), dU[0] + dF[0]]);
    const joinN: V2 = lerpV(own, both, share);
    if (up ? to > 0.49 : from < 0.51) {
      const i = up ? a.length - 1 : 0;
      const w = rs[i];
      a[i] = [E[0] + joinN[0] * w, E[1] + joinN[1] * w];
      z[i] = [E[0] - joinN[0] * w, E[1] - joinN[1] * w];
    }
    const [body, out] = inner > 0 ? [a, z] : [z, a];
    const elbow = up ? to > 0.49 : from < 0.51;
    const r1 = along(radii, 0.5 / stop);
    const cross = dU[0] * dF[1] - dU[1] * dF[0];
    const o = cross < 0 ? 1 : -1;
    const lean = (d: V2): V2 => { const q = lerpV(perp(d, 1), both, share); return [q[0] * o * r1, q[1] * o * r1]; };
    const p0 = lean(dU);
    const p1 = lean(dF);
    return (
      <g>
        <path d={`${curve(a)} ${curve([...z].reverse(), false)} Z`} fill={fill} />
        {elbow ? <circle cx={n1(E[0])} cy={n1(E[1])} r={n1(r1)} fill={fill} /> : null}
        <g fill="none" stroke={blend(line, fill, 0.12)} strokeWidth="2.8" strokeLinecap="round">
          <path d={curve(out)} />
          <path d={curve(body.slice(cap ? 4 : 0))} />
          {cap ? <path d={curve(body.slice(1, 5))} strokeWidth="2.2" opacity="0.3" /> : null}
          {hem ? <path d={`M ${at(a[a.length - 1])} L ${at(z[z.length - 1])}`} /> : null}
          {elbow && !up && share < 0.98 ? <path d={`M ${n1(E[0] + p0[0])} ${n1(E[1] + p0[1])} A ${n1(r1)} ${n1(r1)} 0 0 ${cross < 0 ? 0 : 1} ${n1(E[0] + p1[0])} ${n1(E[1] + p1[1])}`} /> : null}
        </g>
        {/* the crease in the crook of the arm */}
        {elbow && !up && Math.abs(cross) > 0.35 ? <path d={`M ${n1(E[0] - p0[0] * 0.75)} ${n1(E[1] - p0[1] * 0.75)} L ${n1(E[0] - p0[0] * 0.1 - p1[0] * 0.1)} ${n1(E[1] - p0[1] * 0.1 - p1[1] * 0.1)}`} stroke={line} strokeWidth="2.6" strokeLinecap="round" opacity={0.5 * Math.abs(cross)} /> : null}
      </g>
    );
  };
  const [lo, hi] = part === 'upper' ? [0, 0.5] : [0.5, 1];
  // sleeves are cut for a grown man and taken in for the others
  const cutR = look.r.map((v) => v * lerp(1, b.shoulder / 104, 0.8));
  // skin only where no sleeve covers it: two edges on top of each other show as a seam
  const bareFrom = look.to < 0.12 ? 0 : look.to - 0.1;
  const bare = look.to < 0.98 && bareFrom < hi ? bone(Math.max(lo, bareFrom), hi, b.arm, 1, skin.base, skin.line, false) : null;
  const cloth = look.to > lo ? bone(Math.max(lo, look.from ?? 0), Math.min(hi, look.to), cutR, look.to, look.fill, look.line, look.to < hi && !look.cuff) : null;
  const end = lerpV(E, W, Math.max(0, (look.to - 0.5) * 2));
  const ang = j.foreAng[side];
  const pose = j.pose;
  const flip = pose[`flip${side}`];
  const w = pose[`w${side}`];
  const handRot = -ang - sgn(side) * w;
  // turning over, a hand never gets thinner than its own edge
  const sx = sgn(side) * b.hand * (Math.abs(flip) < 0.45 ? 0.45 * Math.sign(flip || 1) : flip);
  const held = prop?.({ skin, side, level: `translate(0 40) scale(${1 / sx} ${1 / b.hand}) rotate(${n1(-handRot)})${mirrored ? ' scale(-1 1)' : ''}` });
  return (
    <g>
      {part === 'fore' ? (
        <g transform={`translate(${at(j.W[side])}) rotate(${n1(handRot)}) scale(${n1(sx * 100) / 100} ${b.hand})`}>
          {held?.behind}
          <HandArt shape={pose[`h${side}`]} skin={skin} under={held?.under} />
          {held?.over}
        </g>
      ) : null}
      {bare}
      {cloth}
      {look.cuff && part === 'fore' && look.to > 0.6 ? (
        <g transform={`translate(${at(end)}) rotate(${n1(-ang)})`}>
          <rect x={-cutR[cutR.length - 1] - 1.5} y="-13" width={cutR[cutR.length - 1] * 2 + 3} height="15" rx="4" fill={look.cuff} stroke={look.line} strokeWidth="2.4" strokeOpacity="0.8" />
        </g>
      ) : null}
    </g>
  );
};

/** Keeps of a wide sleeve only what is behind the elbow, seen from the forearm. */
const Mouth: React.FC<{ r: Rig; s: Side; children: React.ReactNode }> = ({ r, s, children }) => {
  const { S, E, W } = r.j;
  const l1 = dist(S[s], E[s]) || 1;
  const l2 = dist(E[s], W[s]) || 1;
  const d: V2 = [(W[s][0] - E[s][0]) / l2, (W[s][1] - E[s][1]) / l2];
  const straight = Math.max(0, (d[0] * (E[s][0] - S[s][0]) + d[1] * (E[s][1] - S[s][1])) / l1);
  const u = r.j.build.shoulder / 95;
  const c: V2 = [E[s][0] + d[0] * 46 * u * straight ** 2, E[s][1] + d[1] * 46 * u * straight ** 2];
  const R = 66 * u;
  const p: V2 = [c[0] - d[1] * R, c[1] + d[0] * R];
  const q: V2 = [c[0] + d[1] * R, c[1] - d[0] * R];
  const id = `${r.id}m${s}`;
  return (
    <g>
      <defs><clipPath id={id}><path d={`M ${at(p)} A ${n1(R)} ${n1(R)} 0 0 1 ${at(q)} Z`} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
};

/** Which arms pass over the face: the fingers above the chin. */
const highHand = (j: Joints, s: Side) => {
  const a = ((j.foreAng[s] + sgn(s) * j.pose[`w${s}`]) * Math.PI) / 180;
  const l = 74 * j.build.hand;
  const tip = [j.W[s][0] + Math.sin(a) * l, j.W[s][1] + Math.cos(a) * l];
  return Math.min(tip[1], j.W[s][1]) < j.neck[1] - 14 && Math.min(Math.abs(j.W[s][0] - j.neck[0]), Math.abs(tip[0] - j.neck[0])) < j.build.shoulder * 1.6;
};

export type FigureProps = {
  who: Person;
  /** The pose at any frame: the figure also reads the frames before this one, for what trails. */
  play: (f: number) => Pose;
  f: number;
  /** What each hand holds. */
  holdL?: Prop;
  holdR?: Prop;
  /** Arms drawn behind the body. */
  behind?: Side[];
  shadow?: boolean;
  /**
   * On a mirrored stage (Arabic): the pose is mirrored with it, but not the
   * person. A daraa keeps its pocket and a melhfa its shoulder; what is in the
   * hand turns with the stage, a book then opens from the right.
   */
  mirrored?: boolean;
};

export const Figure: React.FC<FigureProps> = ({ who, play: played, f, mirrored = false, shadow = true, ...o }) => {
  const play = mirrored ? (g: number) => mirrorPose(played(g)) : played;
  const [holdL, holdR] = mirrored ? [o.holdR, o.holdL] : [o.holdL, o.holdR];
  const behind = (o.behind ?? []).map((s): Side => (mirrored ? (s === 'L' ? 'R' : 'L') : s));
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const { build, skin, head, outfit } = who;
  const p = play(f);
  const j = solve(build, p);
  const seen = new Map<number, Joints>();
  const jointsAt = (g: number) => {
    const hit = seen.get(g);
    if (hit) return hit;
    const r = solve(build, play(g));
    seen.set(g, r);
    return r;
  };
  const lag: Lag = {
    hem: [trail((g) => jointsAt(g).pelvis[0], f, 0.07, 0.2), trail((g) => jointsAt(g).pelvis[1], f, 0.1, 0.24)],
    sleeve: {
      L: [trail((g) => jointsAt(g).W.L[0], f, 0.1, 0.26), trail((g) => jointsAt(g).W.L[1], f, 0.12, 0.3)],
      R: [trail((g) => jointsAt(g).W.R[0], f, 0.1, 0.26), trail((g) => jointsAt(g).W.R[1], f, 0.12, 0.3)],
    },
    head: {
      x: trail((g) => { const q = jointsAt(g); return q.head[0] + q.headRot * 2.4 + q.pose.yaw * 26; }, f, 0.12, 0.2),
      y: trail((g) => { const q = jointsAt(g); return q.head[1] + q.pose.pitch * 10; }, f, 0.12, 0.22),
    },
  };
  const r: Rig = { j, lag, id, f };
  const armLook = (s: Side) => (typeof outfit.arm === 'function' ? outfit.arm(s) : outfit.arm);
  const hold = { L: holdL, R: holdR };
  const arm = (s: Side, part: 'upper' | 'fore') => (
    <React.Fragment key={`${s}${part}`}>
      <Arm r={r} side={s} look={armLook(s)} skin={skin} part={part} prop={hold[s]} mirrored={mirrored} />
      {part === 'fore' && outfit.sleeve ? <Mouth r={r} s={s}>{outfit.sleeve(r, s, 'upper')}</Mouth> : null}
      {outfit.sleeve?.(r, s, part)}
    </React.Fragment>
  );
  // the arm on the far side of a turned body goes behind it, unless its elbow is bent to hold something in front
  const far = (s: Side) => sgn(s) * j.sin > 0.36 && p[`b${s}`] > -50 && !highHand(j, s);
  const hidden = (s: Side) => behind.includes(s) || far(s);
  const back = SIDES.filter(hidden);
  const fore = SIDES.filter((s) => !hidden(s));
  const high = fore.filter((s) => highHand(j, s));
  const low = fore.filter((s) => !highHand(j, s));
  // the shadow draws in under somebody who jumps
  const grounded = 1 - clamp01(-j.pose.y / 130);
  return (
    <g transform={mirrored ? 'scale(-1 1)' : undefined}>
      {shadow ? <ellipse cx={n1(j.pelvis[0])} cy="4" rx={n1(build.shoulder * 1.35 * grounded)} ry={n1(build.shoulder * 0.17 * grounded)} fill="#1d1a2b" opacity="0.16" /> : null}
      {outfit.back?.(r)}
      {back.map((s) => [arm(s, 'upper'), arm(s, 'fore')])}
      {outfit.legs?.(r)}
      {outfit.body(r)}
      {fore.map((s) => arm(s, 'upper'))}
      {outfit.neck?.(r)}
      {outfit.shoulders?.(r)}
      {low.map((s) => arm(s, 'fore'))}
      <g transform={`translate(${at(j.head)}) rotate(${n1(j.headRot)}) translate(${n1(j.sin * 9 + p.yaw * 3)} ${n1(-build.headUp)}) scale(${build.head})`}>
        <HeadArt look={head} p={p} id={`${id}h`} sway={lag.head} />
      </g>
      {outfit.front?.(r)}
      {high.map((s) => arm(s, 'fore'))}
    </g>
  );
};
