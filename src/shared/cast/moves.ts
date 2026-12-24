import { Build, HAND, Pose, PoseKey, REST, Side, between, clamp01, jointX, jointY, lerp, mixValue, reachArm, reachNear, sgn, toBody, toFace } from './rig';

/**
 * How the cast moves.
 *
 * A figure is given cues (« at frame 40, wave »); `act` turns them into a pose
 * for any frame. What makes the result look alive rather than moved about:
 *  - nothing starts together. The eyes go first, then the head, the shoulders,
 *    the elbow, the wrist, and the fingers last (LEAD);
 *  - moves settle like springs: a little past the mark, then back; a big one
 *    can wind up first (`wind`);
 *  - a body at rest breathes, blinks, shifts its weight and looks about.
 */
export type Move = Partial<Pose> | ((t: number, b: Build) => Partial<Pose>);
export type Ease = 'soft' | 'lively' | 'calm' | 'snap';
export type Cue = { at: number; dur?: number; ease?: Ease; wind?: number; do: Move | Move[] };
export type Play = (f: number) => Pose;

const LEAD: Partial<Record<PoseKey, number>> = {
  lx: -3, ly: -3, lid: -2, brow: -2, browD: -2, inner: -2, yaw: -0.5, pitch: 0, tilt: 1.5,
  crouch: 0, sway: 0, y: 0, turn: 1, lean: 1.5, shL: 1, shR: 1,
  aL: 1, aR: 1, uL: 1, uR: 1, bL: 2.6, bR: 2.6, kL: 2.6, kR: 2.6, wL: 5, wR: 5, flipL: 2.6, flipR: 2.6, hL: 4, hR: 4,
};

const springStep = (x: number, z: number, w: number) => {
  if (x <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
};
const smooth = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
const EASE: Record<Ease, (x: number) => number> = {
  soft: (x) => springStep(x, 0.82, 6.6),
  lively: (x) => springStep(x, 0.56, 8.4),
  snap: (x) => springStep(x, 0.7, 11),
  calm: smooth,
};
/** The way from one pose to the next, 0 to 1, with a wind-up the other way first. */
const progress = (t: number, dur: number, ease: Ease, wind: number) => {
  if (wind <= 0) return EASE[ease](t / dur);
  const w = 0.36;
  const x = t / dur;
  return x < w ? -wind * Math.sin((Math.max(0, x) / w) * Math.PI) ** 2 : EASE[ease]((x - w) / (1 - w * 0.4));
};

/** Smooth noise from -1 to 1, a different one per seed. */
export const drift = (f: number, seed: number, slow = 40) => (Math.sin(f / slow + seed * 2.1) + Math.sin(f / (slow * 0.62) + seed * 5.3) * 0.6 + Math.sin(f / (slow * 1.7) + seed) * 0.5) / 2.1;

export const blinkAt = (f: number, seed: number) => {
  const every = 84 + ((seed * 37) % 40);
  const k = (f + seed * 53) % every;
  const one = (q: number) => (q >= 0 && q < 7 ? Math.sin((q / 7) * Math.PI) ** 0.7 : 0);
  return Math.max(one(k), seed % 3 === 1 ? one(k - 10) : 0);
};

/** Cues to a pose at any frame. `alive` is how much the body does by itself (0 to freeze it). */
export const act = (b: Build, cues: Cue[], o: { seed?: number; base?: Move; alive?: number } = {}): Play => {
  const { seed = 1, base = {}, alive = 1 } = o;
  const list = cues.map((c) => ({ ...c, moves: Array.isArray(c.do) ? c.do : [c.do] })).sort((x, y) => x.at - y.at);
  const cache = new Map<number, Pose>();
  return (f) => {
    const hit = cache.get(f);
    if (hit) return hit;
    const read = (m: Move, t: number) => (typeof m === 'function' ? m(t, b) : m);
    const out = { ...REST, ...read(base, f) } as Record<string, number | number[]>;
    for (const c of list) {
      if (f < c.at - 4) break;
      const target = Object.assign({}, ...c.moves.map((m) => read(m, Math.max(0, f - c.at)))) as Record<string, number | number[]>;
      // a forearm that swings a long way round comes towards us on the way: it shortens instead of sweeping out at full length
      const near: Partial<Record<Side, number>> = {};
      for (const s of ['L', 'R'] as const) {
        const to = target[`b${s}`] as number | undefined;
        if (to === undefined) continue;
        const p = clamp01(progress(f - c.at - 2.6, c.dur ?? 18, c.ease ?? 'soft', c.wind ?? 0));
        near[s] = 1 - 0.5 * Math.sin(p * Math.PI) * clamp01((Math.abs(to - (out[`b${s}`] as number)) - 60) / 80);
      }
      for (const key of Object.keys(target)) {
        const t = f - c.at - (LEAD[key as PoseKey] ?? 0);
        if (t <= 0) continue;
        const p = progress(t, c.dur ?? 18, c.ease ?? 'soft', c.wind ?? 0);
        // a face and fingers do not overshoot: a mouth past « open » is a hole
        const face = key === 'open' || key === 'round' || key === 'teeth' || key === 'low' || key === 'lid' || key[0] === 'h';
        out[key] = mixValue(out[key] as number, target[key] as number, face ? clamp01(p) : p);
      }
      for (const s of ['L', 'R'] as const) if (near[s] !== undefined) out[`k${s}`] = (out[`k${s}`] as number) * near[s]!;
    }
    const p = out as unknown as Pose;
    if (alive) {
      const breath = Math.sin(f / 15 + seed * 1.7) * alive;
      p.shL += breath * 1.5;
      p.shR += breath * 1.5;
      p.pitch += Math.sin(f / 15 + seed * 1.7 - 0.6) * 0.02 * alive;
      p.sway += drift(f, seed, 46) * 2.4 * alive;
      p.lean += drift(f, seed + 3, 52) * 0.7 * alive;
      p.tilt += drift(f, seed + 7, 38) * 1.3 * alive;
      p.yaw += drift(f, seed + 5, 44) * 0.045 * alive;
      p.aL += drift(f, seed + 9, 42) * 1.2 * alive;
      p.aR += drift(f, seed + 11, 42) * 1.2 * alive;
      p.lid *= 1 - blinkAt(f, seed);
    }
    cache.set(f, p);
    return p;
  };
};

/** One pose for ever, still breathing. */
export const still = (b: Build, base: Move, seed = 1): Play => act(b, [], { base, seed });

// ── faces ──

export const FACE = {
  calm: { smile: 0.35, open: 0, round: 0, brow: 0.1, inner: 0.16, browD: 0, lid: 1, low: 0, wide: 0, skew: 0, blush: 0, sweat: 0 },
  happy: { smile: 0.95, open: 0.3, round: 0, brow: 0.35, inner: 0.15, browD: 0, lid: 0.95, low: 0.4, wide: 0.15, skew: 0, blush: 0.4, sweat: 0 },
  laughing: { smile: 1, open: 0.85, round: 0, brow: 0.55, inner: 0.2, browD: 0, lid: 0.16, low: 0.95, wide: 0.25, skew: 0, blush: 0.6, sweat: 0 },
  surprised: { smile: -0.05, open: 0.72, round: 1, brow: 1, inner: 0.35, browD: 0, lid: 1.25, low: 0, wide: -0.1, skew: 0, blush: 0, sweat: 0 },
  worried: { smile: -0.45, open: 0.06, round: 0, brow: 0.35, inner: 1, browD: 0, lid: 1.05, low: 0.1, wide: 0.05, skew: 0.2, blush: 0, sweat: 0.7 },
  sad: { smile: -0.75, open: 0, round: 0, brow: -0.05, inner: 1, browD: 0, lid: 0.74, low: 0.12, wide: -0.15, skew: 0, blush: 0, sweat: 0 },
  stern: { smile: -0.3, open: 0, round: 0, brow: -0.4, inner: -0.6, browD: 0, lid: 0.86, low: 0.22, wide: 0, skew: 0, blush: 0, sweat: 0 },
  doubt: { smile: -0.05, open: 0, round: 0, brow: 0.2, inner: -0.1, browD: 0.75, lid: 0.86, low: 0.2, wide: -0.1, skew: 0.7, blush: 0, sweat: 0 },
  sleepy: { smile: 0.05, open: 0, round: 0, brow: 0.15, inner: 0.3, browD: 0, lid: 0.42, low: 0, wide: -0.1, skew: 0, blush: 0, sweat: 0 },
  proud: { smile: 0.7, open: 0, round: 0, brow: 0.3, inner: 0, browD: 0, lid: 0.72, low: 0.4, wide: 0.1, skew: 0.25, blush: 0.2, sweat: 0 },
  shy: { smile: 0.45, open: 0, round: 0, brow: 0.2, inner: 0.7, browD: 0, lid: 0.8, low: 0.3, wide: -0.2, skew: 0.2, blush: 1, sweat: 0 },
} satisfies Record<string, Partial<Pose>>;

// ── speech ──

/** A mouth speaking: syllables of uneven length and shape, closing between words. */
export const speech = (t: number, seed = 0): Partial<Pose> => {
  const s = t * 0.62 + seed;
  const beat = Math.abs(Math.sin(s)) * (0.62 + 0.38 * Math.sin(s * 0.37 + 1.3));
  const gap = Math.sin(t * 0.105 + seed * 1.9) > 0.9 ? 0.15 : 1;
  return { open: clamp01(0.08 + beat * 0.55) * gap, round: clamp01(0.5 + 0.62 * Math.sin(s * 0.5 + seed)) * 0.75, wide: 0.1 * Math.sin(s * 0.31) };
};
/** Speaking with the whole head; add a hand with `beat`. */
export const say = (o: { seed?: number; mood?: Partial<Pose> } = {}): Move => (t) => ({
  ...(o.mood ?? {}),
  ...speech(t, o.seed ?? 0),
  pitch: (o.mood?.pitch ?? 0) + 0.12 * Math.sin(t * 0.31 + 0.4) * Math.sin(t * 0.09),
  tilt: (o.mood?.tilt ?? 0) + 2.4 * Math.sin(t * 0.13 + (o.seed ?? 0)),
  brow: (o.mood?.brow ?? 0.15) + 0.28 * Math.max(0, Math.sin(t * 0.17 + 1)),
});

// ── the hands ──

const arm = (s: Side, k: Partial<Record<'a' | 'b' | 'w' | 'u' | 'k' | 'flip', number>>, h?: number[]): Partial<Pose> => {
  const out: Record<string, number | number[]> = {};
  for (const [q, v] of Object.entries(k)) out[`${q}${s}`] = v as number;
  if (h) out[`h${s}`] = h;
  return out as Partial<Pose>;
};
const other = (s: Side): Side => (s === 'L' ? 'R' : 'L');

/** An arm back at the side. */
export const down = (s: Side): Partial<Pose> => arm(s, { a: 8, b: -13, w: -3, u: 1, k: 1, flip: 1 }, HAND.relax);
export const bothDown: Partial<Pose> = { ...down('L'), ...down('R'), shL: 0, shR: 0 };

export const wave = (s: Side, v = 1): Move => (t) => arm(s, { a: 52 + 5 * Math.sin(t * 0.27), b: 98 + 17 * v * Math.sin(t * 0.54), w: 15 * v * Math.sin(t * 0.54 - 0.9), u: 0.96, k: 1, flip: -1 }, HAND.open);

/** The whole arm up, a finger high: « Madame ! ». It strains and bounces. */
export const raise = (s: Side, v = 1): Move => (t) => ({ ...arm(s, { a: 158 + 2.4 * v * Math.sin(t * 0.55), b: 12 + 4 * v * Math.sin(t * 0.55 - 0.7), w: 5 * v * Math.sin(t * 0.55 - 1.3), u: 1, k: 1, flip: -1 }, HAND.point), [`sh${s}`]: 13 + 3 * v * Math.sin(t * 0.55) } as Partial<Pose>);

/** Points at something: `x` outwards, `y` down, from the shoulder, in arm's lengths. */
export const point = (s: Side, x = 0.9, y = -0.15): Move => (_, b) => ({ ...reachArm(b, s, x * (b.upper + b.fore), y * (b.upper + b.fore), y < 0 ? 1 : -1), [`w${s}`]: 0, [`h${s}`]: HAND.point, [`flip${s}`]: 1 } as Partial<Pose>);

/** Points at somebody close by: the arm stays straight and shortens, so the finger still goes at them. */
export const pointNear = (s: Side, x = 0.5, y = 0.1): Move => (_, b) => {
  const k = between(Math.hypot(x, y) * 1.04, 0.42, 1);
  return { ...reachArm(b, s, x * (b.upper + b.fore), y * (b.upper + b.fore), -1, k, k), [`w${s}`]: 0, [`h${s}`]: HAND.point, [`flip${s}`]: 1 } as Partial<Pose>;
};

/** An open hand offered while explaining; it beats time with the words. */
export const beat = (s: Side, seed = 0, v = 1): Move => (t) => arm(s, { a: 24 + 6 * v * Math.sin(t * 0.16 + seed), b: 74 + 15 * v * Math.sin(t * 0.32 + seed), w: 22 + 12 * v * Math.sin(t * 0.32 + seed - 0.9), u: 0.92, k: 0.82, flip: -1 }, HAND.flat);
/** The same towards the chest: smaller, for a calm speaker. */
export const beatIn = (s: Side, seed = 0, v = 1): Move => (t) => arm(s, { a: 20 + 4 * v * Math.sin(t * 0.15 + seed), b: -98 + 12 * v * Math.sin(t * 0.3 + seed), w: -14 + 12 * v * Math.sin(t * 0.3 + seed - 0.9), u: 0.9, k: 0.72, flip: 1 }, HAND.flat);

export const shrug: Partial<Pose> = { ...arm('L', { a: 22, b: 66, w: 38, u: 0.86, k: 0.8, flip: -1 }, HAND.flat), ...arm('R', { a: 22, b: 66, w: 38, u: 0.86, k: 0.8, flip: -1 }, HAND.flat), shL: 17, shR: 17, brow: 0.9, inner: 0.5, smile: -0.25, skew: 0.5, tilt: 7, pitch: 0.1 };

/**
 * A hand to a point of the face: where the WRIST goes, about the middle of the
 * face, in the head's units (x towards the hand's own side). `out` is how far
 * the elbow stands off the body.
 */
export const toHead = (s: Side, x: number, y: number, o: { h?: number[]; w?: number; out?: number; flip?: number; round?: boolean } = {}): ((t: number, b: Build) => Partial<Pose>) => (_, b) => {
  const [px, py] = toFace(b, x, y);
  return { ...reachNear(b, s, px, py, o.out ?? 16, 1, o.round), [`h${s}`]: o.h ?? HAND.relax, [`w${s}`]: o.w ?? 0, [`flip${s}`]: o.flip ?? 1 } as Partial<Pose>;
};
/** « Chut »: a finger on the lips. */
export const hush = (s: Side): Move => (t, b) => ({ ...toHead(s, 24, 128, { h: HAND.point, w: 8 })(t, b), pitch: 0.1, round: 0.9, open: 0.06, smile: 0, brow: 0.5, inner: -0.25 } as Partial<Pose>);
export const think = (s: Side): Move => (t, b) => ({ ...toHead(s, 40, 146, { h: HAND.pinch, w: 6 })(t, b), ly: -0.75, lx: -sgn(s) * 0.55, tilt: sgn(s) * -5, browD: 0.35, brow: 0.35, smile: 0.05, skew: 0.35, open: 0 });
/** Hand over the mouth: caught, or a giggle. */
export const cover = (s: Side): Move => toHead(s, 43, 98, { h: HAND.flat, w: 42 });

export const onHip = (s: Side): Move => (_, b) => { const [x, y] = toBody(b, b.shoulder * 0.98, b.torso * 0.98); return { ...reachArm(b, s, x, y - 14, -1, 1, 0.88), [`w${s}`]: -46, [`h${s}`]: HAND.fist } as Partial<Pose>; };
/** Hands one over the other in front: patience, politeness. */
export const folded: Move = (_, b) => ({ ...reachArm(b, 'L', -jointX(b) + 10, b.torso * 0.72, -1, 0.94, 0.92), ...reachArm(b, 'R', -jointX(b) + 4, b.torso * 0.66, -1, 0.94, 0.92), wL: -22, wR: -20, hL: HAND.relax, hR: HAND.relax });
export const crossed: Move = (_, b) => ({ ...reachArm(b, 'L', -jointX(b) - b.shoulder * 0.34, b.torso * 0.4, -1, 0.9, 1), ...reachArm(b, 'R', -jointX(b) - b.shoulder * 0.34, b.torso * 0.46, -1, 0.9, 1), wL: -8, wR: -8, hL: HAND.flat, hR: HAND.fist });
/** Holding a book or a list against the chest. */
export const hug = (s: Side, y = 0.52): Move => (_, b) => ({ ...reachNear(b, s, -jointX(b) + b.shoulder * 0.34, b.torso * y, 12, 0.94), [`w${s}`]: -6, [`h${s}`]: HAND.hold } as Partial<Pose>);
/** Something held up at reading height in front, looked down at. */
export const read = (s: Side, y = 0.36): Move => (_, b) => ({ ...reachNear(b, s, -b.shoulder * 0.42, b.torso * y, 16, 0.9), [`w${s}`]: -14, [`h${s}`]: HAND.hold, pitch: 0.45, ly: 0.85, lx: -sgn(s) * 0.15 } as Partial<Pose>);
/** Something held out for all to see. */
export const show = (s: Side): Move => (_, b) => ({ ...reachNear(b, s, b.shoulder * 0.7, -b.torso * 0.06, 34, 0.98, true), [`w${s}`]: 6, [`h${s}`]: HAND.hold, [`flip${s}`]: 1 } as Partial<Pose>);

/** A glass to the lips and back, once every `every` frames. */
export const sip = (s: Side, every = 90): Move => (t, b) => {
  const k = between(Math.sin((Math.min(t, 1e9) % every) / every * Math.PI) * 2.2 - 0.75, 0, 1);
  const e = k * k * (3 - 2 * k);
  const low = reachNear(b, s, -b.shoulder * 0.3, b.torso * 0.36, 14, 0.8) as Record<string, number>;
  const [px, py] = toFace(b, 44, 122);
  const up = reachNear(b, s, px, py, 26) as Record<string, number>;
  const out: Record<string, number | number[]> = { [`h${s}`]: HAND.hold, [`w${s}`]: lerp(-4, -20, e), pitch: -0.2 * e, lid: lerp(1, 0.35, e), low: lerp(0, 0.5, e), smile: lerp(0.5, 0.2, e) };
  for (const q of Object.keys(low)) out[q] = lerp(low[q], up[q], e);
  return out as Partial<Pose>;
};

/** Writing on something in front, at (x, y) from the shoulder in arm's lengths: small strokes, the line moving on. */
export const write = (s: Side, x = 0.5, y = -0.5, span = 0.3, every = 46): Move => (t, b) => {
  const L = b.upper + b.fore;
  const k = (t % every) / every;
  return { ...reachArm(b, s, (x + span * (k - 0.5)) * L + Math.sin(t * 1.1) * 5, y * L + Math.cos(t * 1.45) * 9, y < -0.1 ? 1 : -1, 0.98, 0.96), [`h${s}`]: HAND.pinch, [`w${s}`]: 18 + 5 * Math.sin(t * 1.1), [`flip${s}`]: 1 } as Partial<Pose>;
};

/** The right hand on the heart: thank you, peace on you. */
export const heart = (s: Side): Move => (_, b) => ({ ...reachNear(b, s, -jointX(b) + b.shoulder * 0.46, b.torso * 0.26, 15, 0.94), [`w${s}`]: 4, [`h${s}`]: HAND.flat, pitch: 0.2 } as Partial<Pose>);
/** Straightening a tie, the chin up out of the way. */
export const tieFix = (s: Side): Move => (t, b) => ({ ...reachNear(b, s, -jointX(b) + b.shoulder * (0.36 + 0.05 * Math.sin(t * 0.5)), b.torso * 0.16, 18, 0.94), [`w${s}`]: 8, [`h${s}`]: HAND.pinch, pitch: -0.22, tilt: 3 * Math.sin(t * 0.25) } as Partial<Pose>);
/** A phone held to the ear. */
export const call = (s: Side): Move => (t, b) => ({ ...toHead(s, 97, 80, { h: HAND.hold, w: 10, out: 34, round: true })(t, b), tilt: sgn(s) * 4 });
/** Fingers to the temple, or to the peak of a cap. */
export const salute = (s: Side): Move => (t, b) => ({ ...toHead(s, 138, 8, { h: HAND.flat, w: 48, out: 74, round: true })(t, b), pitch: -0.06 });
/** Ticking off a line on what the other hand holds up. */
export const tick = (s: Side): Move => (t, b) => ({ ...reachNear(b, s, -jointX(b) + b.shoulder * 0.42 + 4 * Math.sin(t * 0.9), b.torso * (0.4 + 0.05 * Math.sin(t * 0.21)) + 5 * Math.cos(t * 0.9), 18, 0.96), [`w${s}`]: 10, [`h${s}`]: HAND.pinch } as Partial<Pose>);
/** Both arms thrown up. */
export const cheer: Move = (t) => ({ ...arm('L', { a: 138 + 6 * Math.sin(t * 0.6), b: 16 + 7 * Math.sin(t * 0.6 - 0.8), w: 5 * Math.sin(t * 0.6 - 1.4), u: 1, k: 1, flip: -1 }, HAND.open), ...arm('R', { a: 138 + 6 * Math.sin(t * 0.6 + 0.5), b: 16 + 7 * Math.sin(t * 0.6 - 0.3), w: 5 * Math.sin(t * 0.6 - 0.9), u: 1, k: 1, flip: -1 }, HAND.open), shL: 11, shR: 11 });

// ── the whole body ──

/** Jumping on the spot, `h` high, one jump every `every` frames: down on the knees, a push, a flight, and the knees again. */
export const hop = (h = 40, every = 16): Move => (t) => {
  const k = (t % every) / every;
  const ground = 0.38;
  if (k < ground) return { y: 0, crouch: (5 + h * 0.32) * Math.sin((k / ground) * Math.PI) };
  const u = (k - ground) / (1 - ground);
  return { y: -h * 4 * u * (1 - u), crouch: 0 };
};
/** Out of breath: arrived just in time, or not. */
export const pant: Move = (t) => ({ open: 0.42 + 0.2 * Math.sin(t * 0.62), round: 0.3, smile: 0, brow: 0.3, inner: 0.9, lid: 0.85, sweat: 1, blush: 0.5, shL: 6 + 6 * Math.sin(t * 0.62), shR: 6 + 6 * Math.sin(t * 0.62), crouch: 12 + 3 * Math.sin(t * 0.62), lean: 3, pitch: 0.2 + 0.08 * Math.sin(t * 0.62) });

export const laugh: Move = (t) => ({ ...FACE.laughing, open: 0.62 + 0.26 * Math.sin(t * 0.85), shL: 6 + 5 * Math.sin(t * 0.85), shR: 6 + 5 * Math.sin(t * 0.85 + 0.3), lean: -3 + 1.2 * Math.sin(t * 0.42), pitch: -0.35 + 0.12 * Math.sin(t * 0.85), crouch: 5 + 3 * Math.sin(t * 0.85) });
/** A start: a small jump, the hands flying up. Give it a short `dur` and `ease: 'lively'`. */
export const startle: Move = (t) => ({ ...FACE.surprised, y: -26 * Math.max(0, Math.sin(between(t / 11, 0, 1) * Math.PI)), crouch: t > 10 ? 8 * Math.exp(-(t - 10) / 6) : 0, ...arm('L', { a: 34, b: 92, w: 14, u: 0.88, k: 0.8, flip: -1 }, HAND.open), ...arm('R', { a: 34, b: 92, w: 14, u: 0.88, k: 0.8, flip: -1 }, HAND.open), shL: 14, shR: 14, lean: -3, pitch: -0.15 });
export const yawn = (s: Side): Move => (t, b) => {
  const k = Math.sin(between(t / 46, 0, 1) * Math.PI) ** 0.8;
  return { ...toHead(s, 66, 126, { h: HAND.flat, w: 26 })(t, b), open: 0.9 * k, round: 0.85, smile: -0.1, wide: 0.1, lid: lerp(0.42, 0.04, k), low: 0.1, brow: 0.8 * k, inner: 0.4, pitch: -0.4 * k, tilt: 5 * k, shL: 12 * k, shR: 12 * k } as Partial<Pose>;
};
export const nod = (t: number): number => 0.42 * Math.sin(t * 0.42) * Math.exp(-t / 60);
export const nodding: Move = (t) => ({ pitch: 0.1 + nod(t) });
export const shaking: Move = (t) => ({ yaw: 0.4 * Math.sin(t * 0.42) * Math.exp(-t / 50), pitch: 0.08 });

/**
 * The gesture of every man in a daraa: a sweep of the arm that gathers the
 * falling side of the robe and throws it back up on the shoulder.
 */
export const daraaToss = (s: Side): Move => (t) => {
  const k = t / 34;
  const up = Math.sin(between(k / 0.62, 0, 1) * Math.PI * 0.5);
  const back = between((k - 0.62) / 0.38, 0, 1);
  const e = back * back * (3 - 2 * back);
  return { ...arm(s, { a: lerp(lerp(16, 84, up), 20, e), b: lerp(lerp(20, 118, up), -60, e), w: lerp(-28 * up, -8, e), u: lerp(1, 0.94, up), k: lerp(1, 0.78, up), flip: lerp(1, -1, clamp01(up * 1.4) * (1 - e)) }, up > 0.55 && e < 0.2 ? HAND.open : HAND.fist), [`sh${s}`]: 10 * up * (1 - e), tilt: -sgn(s) * 5 * up * (1 - e), yaw: sgn(s) * 0.32 * up * (1 - e) } as Partial<Pose>;
};
/** Drawing the edge of a melhfa forward over the hair. */
export const veil = (s: Side): Move => (t, b) => {
  const k = Math.sin(between(t / 40, 0, 1) * Math.PI);
  return { ...toHead(s, lerp(104, 86, k), 40 - 44 * k, { h: HAND.pinch, w: 34, out: 50, round: true })(t, b), tilt: -sgn(s) * 5 * k, pitch: 0.12 * k, lid: 1 - 0.35 * k };
};
/** A finger pushing the glasses up. */
export const specs = (s: Side): Move => (t, b) => ({ ...toHead(s, 84, 62 - 9 * Math.sin(between(t / 16, 0, 1) * Math.PI), { h: HAND.pinch, w: 16, out: 40, round: true })(t, b), pitch: 0.1 });

// ── walking and sitting ──

export type Gait = { stride?: number; period?: number; bounce?: number; lift?: number; arms?: number; turn?: number; lean?: number };
/** Late. */
export const RUN: Gait = { period: 18, stride: 0.42, bounce: 1.7, lift: 2.1, arms: 1.9, lean: 8, turn: 0.8 };
const STANCE = 0.58;
export const gaitOf = (b: Build, g: Gait = {}) => ({ stride: (g.stride ?? 0.27) * (b.thigh + b.shin), period: g.period ?? 30, bounce: g.bounce ?? 1, lift: g.lift ?? 1, arms: g.arms ?? 1, turn: g.turn ?? 0.62, lean: g.lean ?? 2.6 });
/** How far a walker goes in a frame, for the feet to stay where they land. */
export const pace = (b: Build, g: Gait = {}) => { const { stride, period } = gaitOf(b, g); return (2 * stride) / (STANCE * period); };

/** A step cycle, going to `dir` (1 right, -1 left). Move the figure by `pace` × `dir` a frame. `arms: 0` leaves the arms to other cues. */
export const walk = (dir: 1 | -1, g: Gait = {}): Move => (t, b) => {
  const { stride, period, bounce, lift, arms, turn, lean } = gaitOf(b, g);
  const ph = t / period;
  const leg = b.thigh + b.shin;
  const out: Record<string, number> = { turn: turn * dir, yaw: turn * 0.72 * dir, lean: lean * dir };
  for (const s of ['L', 'R'] as const) {
    const p = (((ph + (s === 'L' ? 0 : 0.5)) % 1) + 1) % 1;
    if (p < STANCE) {
      const k = p / STANCE;
      out[`fx${s}`] = dir * lerp(stride, -stride, k);
      out[`fy${s}`] = k > 0.78 ? ((k - 0.78) / 0.22) ** 2 * leg * 0.035 : 0;
      out[`fr${s}`] = k < 0.16 ? lerp(-17, 0, k / 0.16) : k > 0.72 ? lerp(0, 30, (k - 0.72) / 0.28) : 0;
    } else {
      const k = (p - STANCE) / (1 - STANCE);
      const e = k * k * (3 - 2 * k);
      out[`fx${s}`] = dir * lerp(-stride, stride, e);
      out[`fy${s}`] = (Math.sin(k * Math.PI) * 0.062 * lift + (1 - k) ** 3 * 0.035) * leg;
      out[`fr${s}`] = lerp(30, -17, e);
    }
    if (arms) {
      const swing = 23 * arms * Math.cos(ph * 2 * Math.PI + (s === 'L' ? Math.PI : 0));
      out[`a${s}`] = sgn(s) * dir * (swing + 2);
      out[`b${s}`] = sgn(s) * dir * (20 + 13 * arms * Math.cos(ph * 2 * Math.PI + (s === 'L' ? Math.PI : 0) - 0.5));
      out[`w${s}`] = 0;
    }
  }
  const c = Math.cos(ph * 4 * Math.PI);
  out.crouch = leg * 0.004 + leg * 0.0175 * bounce * (1 + c);
  out.sway = 3 * Math.sin(ph * 2 * Math.PI) * bounce;
  out.tilt = 1.5 * Math.sin(ph * 2 * Math.PI + 0.8);
  out.pitch = 0.05 * Math.cos(ph * 4 * Math.PI + 0.7);
  return out as Partial<Pose>;
};
/** Both feet back under the body, facing us. */
export const stop: Partial<Pose> = { turn: 0, yaw: 0, lean: 0, fxL: 0, fxR: 0, fyL: 0, fyR: 0, frL: 0, frR: 0, crouch: 0, sway: 0, ...bothDown };
/**
 * Walking on to a mark: the walk to give `act` as its base, the cue that stops
 * it, and how far from the mark the figure still is at each frame.
 */
export const arrive = (b: Build, dir: 1 | -1, by: number, g: Gait = {}): { base: Move; cue: Cue; off: (f: number) => number } => ({
  base: walk(dir, g),
  cue: { at: by - 6, dur: 15, do: stop },
  off: (f) => { const t = Math.max(0, by - f); return -dir * pace(b, g) * (t - 3 * (1 - Math.exp(-t / 3))); },
});
/** Walking off from a mark at `at`, the other way round from `arrive`: the cue, and how far from the mark the figure is. `keep` is what the arms go on doing. */
export const depart = (b: Build, dir: 1 | -1, at: number, g: Gait = {}, keep: Move[] = []): { cue: Cue; off: (f: number) => number } => ({
  cue: { at, dur: 12, do: [walk(dir, g), ...keep] },
  off: (f) => { const t = Math.max(0, f - at - 2); return dir * pace(b, g) * (t - 4 * (1 - Math.exp(-t / 4))); },
});
/** Weight on one leg, the other knee easy. */
export const lounge = (s: Side): Partial<Pose> => ({ sway: sgn(s) * 9, lean: -sgn(s) * 2.4, crouch: 3, [`fx${other(s)}`]: -sgn(s) * 9, [`sh${s}`]: -2 }) as Partial<Pose>;
export const sit: Move = (_, b) => ({ sit: 1, ...reachArm(b, 'L', -jointX(b) + b.hip + 22, b.torso - jointY(b) + 2, -1, 0.94, 0.96), ...reachArm(b, 'R', -jointX(b) + b.hip + 22, b.torso - jointY(b) + 2, -1, 0.94, 0.96), hL: HAND.relax, hR: HAND.relax, wL: -8, wR: -8 });
