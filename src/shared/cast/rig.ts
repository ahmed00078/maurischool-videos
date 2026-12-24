/**
 * The skeleton of the cast: what a body is made of (Build), what it is doing
 * (Pose), where that puts its joints (solve), and the few drawing helpers
 * every limb and garment uses.
 *
 * Units: one figure stands on y = 0 and grows upwards (y is negative), an
 * adult about 860 tall. `L` and `R` are the screen's left and right.
 *
 * A pose is joint ANGLES, not hand positions: mixing two poses then swings the
 * hand along an arc, as an arm does, instead of sliding it along a line.
 */

export type V2 = readonly [number, number];
export type Side = 'L' | 'R';
export const SIDES: Side[] = ['L', 'R'];
export const sgn = (s: Side) => (s === 'L' ? -1 : 1);

export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
export const between = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpV = (a: V2, b: V2, t: number): V2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
export const dist = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const n1 = (n: number) => Math.round(n * 10) / 10;
export const at = (p: V2) => `${n1(p[0])} ${n1(p[1])}`;

// ── the body ──

export type Build = {
  /** Hip height above the ground, and hip to the base of the neck. */
  hipY: number;
  torso: number;
  /** Half-widths of the shoulders and of the hips. */
  shoulder: number;
  hip: number;
  upper: number;
  fore: number;
  /** Radii of the bare arm at the shoulder, the elbow and the wrist. */
  arm: [number, number, number];
  thigh: number;
  shin: number;
  /** Scales of the hands, the head and the feet. */
  hand: number;
  head: number;
  foot: number;
  /** How far the head's middle is above the base of the neck. */
  headUp: number;
  /** Belly: 0 slim, 1 round. */
  belly: number;
};

export const MAN: Build = { hipY: 402, torso: 246, shoulder: 104, hip: 40, upper: 140, fore: 126, arm: [27, 21, 15], thigh: 198, shin: 186, hand: 1, head: 0.88, foot: 1, headUp: 109, belly: 0.2 };
export const WOMAN: Build = { hipY: 392, torso: 232, shoulder: 86, hip: 40, upper: 130, fore: 118, arm: [21, 17, 12.5], thigh: 193, shin: 181, hand: 0.88, head: 0.86, foot: 0.88, headUp: 107, belly: 0.12 };
export const TEEN: Build = { hipY: 312, torso: 188, shoulder: 74, hip: 31, upper: 105, fore: 95, arm: [19, 15, 11], thigh: 153, shin: 143, hand: 0.82, head: 0.88, foot: 0.82, headUp: 101, belly: 0.1 };
export const CHILD: Build = { hipY: 214, torso: 148, shoulder: 58, hip: 26, upper: 78, fore: 70, arm: [15, 12.5, 9.5], thigh: 104, shin: 96, hand: 0.68, head: 0.84, foot: 0.7, headUp: 93, belly: 0.25 };

// ── the pose ──

/**
 * A hand: thumb, index, middle, ring, little finger, each [angle from the
 * hand's axis, length, bend at the middle joint]. Numbers, so that a fist can
 * open instead of being replaced by an open hand.
 */
export type HandShape = number[];
const hand = (...f: [number, number, number][]): HandShape => f.flat();
export const HAND = {
  relax: hand([-38, 25, 26], [-5, 31, 14], [1, 34, 12], [6, 31, 10], [12, 25, 8]),
  open: hand([-58, 30, -8], [-17, 36, -2], [-3, 40, 0], [11, 37, 2], [27, 29, 4]),
  flat: hand([-44, 27, 6], [-5, 37, 0], [0, 40, 0], [5, 37, 0], [10, 30, 0]),
  point: hand([-20, 22, 58], [-2, 42, 0], [4, 15, 24], [9, 14, 20], [14, 12, 16]),
  fist: hand([-16, 23, 62], [-5, 15, 10], [1, 16, 8], [7, 15, 6], [13, 13, 4]),
  hold: hand([-34, 25, 52], [-9, 23, 26], [-1, 24, 24], [7, 23, 20], [14, 19, 16]),
  pinch: hand([-26, 30, 22], [-19, 31, 16], [-3, 27, 26], [6, 25, 26], [14, 20, 24]),
} satisfies Record<string, HandShape>;

type ArmKeys = 'a' | 'b' | 'w' | 'u' | 'k' | 'flip' | 'fx' | 'fy' | 'fr';

/**
 * Everything that moves, as numbers.
 *
 * Arms: `a` swings the upper arm out from the side (0 hangs, 90 level, 180
 * up), `b` turns the forearm on from there (positive outwards and up, negative
 * across the body), `w` the wrist. `u` and `k` shorten the upper arm and the
 * forearm as they point at the viewer. `flip` shows the other side of the hand.
 * Feet: `fx`, `fy` from where they stand (fy up), `fr` the angle of the sole.
 */
export type Pose = Record<`${ArmKeys}${Side}`, number> & {
  x: number;
  y: number;
  /** Which way the body faces: -1 to 1, 0 at the viewer. */
  turn: number;
  lean: number;
  sway: number;
  crouch: number;
  sit: number;
  shL: number;
  shR: number;
  yaw: number;
  pitch: number;
  tilt: number;
  lx: number;
  ly: number;
  hL: HandShape;
  hR: HandShape;
  // the face
  brow: number;
  inner: number;
  browD: number;
  lid: number;
  low: number;
  smile: number;
  open: number;
  round: number;
  wide: number;
  teeth: number;
  skew: number;
  blush: number;
  sweat: number;
};

export const REST: Pose = {
  x: 0, y: 0, turn: 0, lean: 0, sway: 0, crouch: 0, sit: 0, shL: 0, shR: 0,
  yaw: 0, pitch: 0, tilt: 0, lx: 0, ly: 0,
  aL: 8, bL: -13, wL: -3, uL: 1, kL: 1, flipL: 1, fxL: 0, fyL: 0, frL: 0,
  aR: 8, bR: -13, wR: -3, uR: 1, kR: 1, flipR: 1, fxR: 0, fyR: 0, frR: 0,
  hL: HAND.relax, hR: HAND.relax,
  brow: 0.1, inner: 0.16, browD: 0, lid: 1, low: 0, smile: 0.25, open: 0, round: 0, wide: 0, teeth: 0.6, skew: 0, blush: 0, sweat: 0,
};
export type PoseKey = keyof Pose;

export const mixValue = <T extends number | number[]>(a: T, b: T, t: number): T =>
  (typeof a === 'number' ? lerp(a, b as number, t) : (a as number[]).map((v, i) => lerp(v, (b as number[])[i], t))) as T;

export const mixPose = (a: Pose, b: Partial<Pose>, t: number): Pose => {
  const out = { ...a } as Record<string, number | number[]>;
  for (const k of Object.keys(b) as PoseKey[]) out[k] = mixValue(a[k] as number, b[k] as number, t);
  return out as unknown as Pose;
};

const TURNED = ['x', 'turn', 'lean', 'sway', 'yaw', 'tilt', 'lx', 'browD', 'skew'] as const;
/** The same pose seen in a mirror: left for right, and every sideways lean the other way. */
export const mirrorPose = (p: Pose): Pose => {
  const from = p as unknown as Record<string, number | number[]>;
  const out = { ...from };
  for (const key of ['a', 'b', 'w', 'u', 'k', 'flip', 'fx', 'fy', 'fr', 'sh', 'h']) {
    out[`${key}L`] = from[`${key}R`];
    out[`${key}R`] = from[`${key}L`];
  }
  for (const key of [...TURNED, 'fxL', 'fxR']) out[key] = -(out[key] as number);
  return out as unknown as Pose;
};

/**
 * The angles that put a hand at (x outwards, y down) from its shoulder, in the
 * figure's units. `flex` says which way the elbow gives: -1 with the forearm
 * coming back across the body, 1 with it going up and out.
 */
export const reach = (b: Build, x: number, y: number, flex: 1 | -1 = -1, u = 1, k = 1) => {
  const p = b.upper * u;
  const q = b.fore * k;
  const d = between(Math.hypot(x, y), Math.abs(p - q) + 1, p + q - 0.5);
  const dir = deg(Math.atan2(x, y));
  const inA = deg(Math.acos(between((p * p + d * d - q * q) / (2 * p * d), -1, 1)));
  const inE = deg(Math.acos(between((p * p + q * q - d * d) / (2 * p * q), -1, 1)));
  return { a: dir - flex * inA, b: flex * (180 - inE) };
};

/** The same for one named arm, ready to spread into a pose. */
export const reachArm = (b: Build, side: Side, x: number, y: number, flex: 1 | -1 = -1, u = 1, k = 1): Partial<Pose> => {
  const r = reach(b, x, y, flex, u, k);
  return { [`a${side}`]: r.a, [`b${side}`]: r.b, [`u${side}`]: u, [`k${side}`]: k };
};

/**
 * The same for a point close by (the face, the chest), where a real elbow
 * comes forward: the upper arm hangs `out` degrees from the side and shortens
 * towards us until the forearm just reaches. `round`: the hand comes to it from
 * the outside, past the shoulder, instead of up the chest.
 */
export const reachNear = (b: Build, side: Side, x: number, y: number, out = 20, k = 1, round = false): Partial<Pose> => {
  const ux = Math.sin(rad(out)) * b.upper;
  const uy = Math.cos(rad(out)) * b.upper;
  const q = b.fore * k;
  // the u for which the elbow is exactly a forearm away from the point
  const A = ux * ux + uy * uy;
  const B = -2 * (ux * x + uy * y);
  const C = x * x + y * y - q * q;
  const disc = B * B - 4 * A * C;
  const u = between(disc < 0 ? -B / (2 * A) : (-B + Math.sqrt(disc)) / (2 * A), 0.3, 1);
  const ex = ux * u;
  const ey = uy * u;
  const len = Math.hypot(x - ex, y - ey);
  let turn = deg(Math.atan2(x - ex, y - ey)) - out;
  if (round) turn = turn < 0 ? turn + 360 : turn;
  else if (turn > 20) turn -= 360;
  return { [`a${side}`]: out, [`b${side}`]: turn, [`u${side}`]: u, [`k${side}`]: between(len / b.fore, 0.55, 1.18) };
};

/** How far out the shoulder joints are: inside the shoulder's edge, so that a sleeve grows out of the trunk. */
export const jointX = (b: Build) => b.shoulder * 0.88;
export const jointY = (b: Build) => 22 + b.arm[0] * 0.8;

/** Where a point near the face or the body is, from a shoulder at rest: for a finger on the lips, a hand on the chin or the hip. */
export const toFace = (b: Build, x: number, y: number): V2 => [x - jointX(b), y * b.head - b.headUp - jointY(b)];
export const toBody = (b: Build, x: number, y: number): V2 => [x - jointX(b), y - jointY(b)];

// ── the joints ──

export type Joints = {
  pose: Pose;
  build: Build;
  /** Yaw of the body, in radians, with its sine and cosine. */
  sin: number;
  cos: number;
  /** A point of the trunk (x across, y up from the hips, negative) in the figure's space. */
  t: (x: number, y: number) => V2;
  /** x of a thing on the chest's surface, `u` from -1 to 1 across it, at half-width `w`: it slides round as the body turns. */
  across: (u: number, w: number) => number;
  pelvis: V2;
  neck: V2;
  S: Record<Side, V2>;
  E: Record<Side, V2>;
  W: Record<Side, V2>;
  /** Screen angle of each forearm: 0 points down, positive to the right. */
  foreAng: Record<Side, number>;
  hip: Record<Side, V2>;
  K: Record<Side, V2>;
  A: Record<Side, V2>;
  head: V2;
  headRot: number;
};

const down = (angle: number, len: number): V2 => [Math.sin(rad(angle)) * len, Math.cos(rad(angle)) * len];

export const solve = (b: Build, p: Pose): Joints => {
  const th = rad(p.turn * 52);
  const sin = Math.sin(th);
  const cos = Math.cos(th);
  const seat = b.shin + 34;
  // legs as long as the hips are high, so that a standing knee is straight
  const legK = (b.hipY - 2 - 22 * b.foot) / (b.thigh + b.shin);
  const thigh = b.thigh * legK;
  const shin = b.shin * legK;
  const pelvis: V2 = [p.x + p.sway, p.y - lerp(b.hipY - p.crouch, seat, p.sit)];
  // off the ground the feet go up with the body, a little further: the knees tuck
  const air = Math.min(0, p.y) * 1.22;
  const lr = rad(p.lean);
  const t = (x: number, y: number): V2 => [pelvis[0] + x * Math.cos(lr) - y * Math.sin(lr), pelvis[1] + x * Math.sin(lr) + y * Math.cos(lr)];
  const across = (u: number, w: number) => w * Math.sin(Math.asin(between(u, -1, 1)) * 0.92 + th);
  const neck = t(sin * 6, -b.torso);
  const S = {} as Record<Side, V2>;
  const E = {} as Record<Side, V2>;
  const W = {} as Record<Side, V2>;
  const foreAng = {} as Record<Side, number>;
  const hip = {} as Record<Side, V2>;
  const K = {} as Record<Side, V2>;
  const A = {} as Record<Side, V2>;
  for (const s of SIDES) {
    const d = sgn(s);
    S[s] = t(d * jointX(b) * lerp(1, cos, 0.72) - sin * 4, -b.torso + jointY(b) - p[`sh${s}`]);
    // A forearm crossing from one side to the other passes in front of the body: it shortens on the way.
    const bend = p[`b${s}`];
    const near = 1 - 0.3 * Math.exp(-((bend / 26) ** 2)) * between(Math.abs(p[`a${s}`] - 9) / 60, 0, 1) * (Math.abs(p[`a${s}`]) < 78 ? 1 : 0);
    const upAng = d * p[`a${s}`] - p.lean * 0.6;
    E[s] = add(S[s], down(upAng, b.upper * p[`u${s}`]));
    foreAng[s] = upAng + d * bend;
    W[s] = add(E[s], down(foreAng[s], b.fore * p[`k${s}`] * near));
    // legs
    hip[s] = t(d * b.hip * lerp(1, cos, 0.8), 4);
    const standing: V2 = [d * (b.hip + 8) * lerp(1, cos, 0.55), 0];
    const ankle: V2 = [standing[0] + p[`fx${s}`] + p.x * (p.sit ? 1 : 0), air - 22 * b.foot - p[`fy${s}`]];
    const seated: V2 = [p.x + d * (b.hip + 26), -22 * b.foot - p[`fy${s}`]];
    A[s] = lerpV(ankle, [seated[0] + p[`fx${s}`], seated[1]], p.sit);
    const face = Math.abs(p.turn) > 0.25 ? Math.sign(p.turn) : d * 0.4;
    const dd = between(dist(hip[s], A[s]), 1, thigh + shin - 0.5);
    const inA = Math.acos(between((thigh ** 2 + dd ** 2 - shin ** 2) / (2 * thigh * dd), -1, 1));
    const dir = Math.atan2(A[s][0] - hip[s][0], A[s][1] - hip[s][1]);
    const kn: V2 = [hip[s][0] + Math.sin(dir + face * inA) * thigh, hip[s][1] + Math.cos(dir + face * inA) * thigh];
    K[s] = lerpV(kn, [A[s][0] + d * 4, hip[s][1] + 16], p.sit);
  }
  const headRot = p.lean * 0.55 + p.tilt;
  return { pose: p, build: b, sin, cos, t, across, pelvis, neck, S, E, W, foreAng, hip, K, A, head: neck, headRot };
};

// ── drawing helpers ──

/** A smooth open curve through points, as a path. `move` false goes on from where the path is. */
export const curve = (pts: V2[], move = true) => {
  let d = move ? `M ${at(pts[0])}` : `L ${at(pts[0])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${n1(p1[0] + (p2[0] - p0[0]) / 6)} ${n1(p1[1] + (p2[1] - p0[1]) / 6)} ${n1(p2[0] - (p3[0] - p1[0]) / 6)} ${n1(p2[1] - (p3[1] - p1[1]) / 6)} ${at(p2)}`;
  }
  return d;
};

/** The two edges of a ribbon round a centre line, `r` its half-width at each point. */
export const edges = (pts: V2[], r: number[]): [V2[], V2[]] => {
  const a: V2[] = [];
  const b: V2[] = [];
  pts.forEach((p, i) => {
    const q0 = pts[Math.max(0, i - 1)];
    const q1 = pts[Math.min(pts.length - 1, i + 1)];
    const l = dist(q0, q1) || 1;
    const nx = -(q1[1] - q0[1]) / l;
    const ny = (q1[0] - q0[0]) / l;
    a.push([p[0] + nx * r[i], p[1] + ny * r[i]]);
    b.push([p[0] - nx * r[i], p[1] - ny * r[i]]);
  });
  return [a, b];
};

/** A ribbon of varying width: a lock of hair, a brow, a fold. Pointed where its radius is 0. */
export const ribbon = (pts: V2[], r: number[]) => {
  const [a, b] = edges(pts, r);
  return `${curve(a)} ${curve([...b].reverse(), false)} Z`;
};

/** `n` points along a two-bone limb, rounded at the joint, with how far along each is (0 to 1; the joint at 0.5). */
export const limb = (a: V2, j: V2, c: V2, round = 0.3, n = 7): { pts: V2[]; k: number[] } => {
  const p1 = lerpV(a, j, 1 - round);
  const p2 = lerpV(j, c, round);
  const pts: V2[] = [];
  const k: number[] = [];
  for (let i = 0; i < n; i++) {
    const u = i / n;
    pts.push(lerpV(a, p1, u));
    k.push(u * 0.5 * (1 - round));
  }
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    pts.push(lerpV(lerpV(p1, j, u), lerpV(j, p2, u), u));
    k.push(0.5 * (1 - round) + u * round);
  }
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    pts.push(lerpV(p2, c, u));
    k.push(0.5 + 0.5 * round + u * 0.5 * (1 - round));
  }
  return { pts, k };
};

/** Reads a [start, joint, end] triple (or longer, evenly spread) at k from 0 to 1. */
export const along = (values: number[], k: number) => {
  const x = clamp01(k) * (values.length - 1);
  const i = Math.min(values.length - 2, Math.floor(x));
  return lerp(values[i], values[i + 1], x - i);
};

// ── colours ──

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const blend = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `#${A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join('')}`;
};
export type Skin = { base: string; light: string; shade: string; line: string; lip: string; blush: string };
export const skinOf = (base: string, lip?: string): Skin => ({
  base,
  light: blend(base, '#ffdcae', 0.3),
  shade: blend(base, '#4d1a18', 0.3),
  line: blend(base, '#2a0d0c', 0.6),
  lip: lip ?? blend(base, '#8f2f3a', 0.42),
  blush: blend(base, '#e2452f', 0.5),
});
export type Cloth = { base: string; light: string; shade: string; line: string };
export const clothOf = (base: string, o: Partial<Cloth> = {}): Cloth => ({
  base,
  light: blend(base, '#ffffff', 0.22),
  shade: blend(base, '#17123a', 0.24),
  line: blend(base, '#120c2c', 0.52),
  ...o,
});
