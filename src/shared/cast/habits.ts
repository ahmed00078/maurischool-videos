import type { Prop } from './figure';
import type { Who } from './people';
import type { Side } from './rig';
import * as M from './moves';
import * as P from './props';

/**
 * What each of them does that nobody else does: how they walk, what they
 * carry, and one gesture (some ninety frames of it) that says who they are
 * with the sound off. An episode takes the gait and the props as they are, and
 * the gesture whenever a face is seen for the first time.
 *
 * Tea, greetings, the pen and the raised finger belong to the RIGHT hand: `r`
 * is the side where a figure facing us has it, L, or R on a stage that is
 * mirrored (Arabic).
 */
export type Habit = {
  /** What it says about them. */
  what: string;
  gait?: M.Gait;
  /** Frames of the gesture spent walking on to the mark; none: already there. */
  walk?: number;
  holdL?: Prop;
  holdR?: Prop;
  /** From before the first frame: what the arms do while walking. */
  carry?: M.Move[];
  cues: M.Cue[];
};

export const habitOf = (who: Who, r: Side): Habit => {
  const l: Side = r === 'L' ? 'R' : 'L';
  const hold = (right?: Prop, left?: Prop) => (r === 'L' ? { holdL: right, holdR: left } : { holdL: left, holdR: right });
  const habits: Record<Who, Habit> = {
  fatimetou: {
    what: 'calm: the edge of her melhfa, then a small smile; nothing surprises her',
    gait: { period: 34, stride: 0.23, bounce: 0.6, arms: 0.7 }, walk: 26, ...hold(undefined, P.diary), carry: [M.hug(l)],
    cues: [{ at: 30, dur: 14, do: M.veil(r) }, { at: 58, do: [M.down(r), M.FACE.calm, { smile: 0.8, tilt: 4, pitch: 0.05 }] }],
  },
  brahim: {
    what: 'the veteran: glasses up, a long look, and the register never leaves him',
    gait: { period: 38, stride: 0.2, bounce: 0.8, arms: 0.7 }, walk: 26, ...hold(undefined, P.register), carry: [M.hug(l)],
    cues: [{ at: 28, dur: 15, do: M.specs(r) }, { at: 50, do: [M.down(r), M.FACE.stern, { yaw: -0.45, pitch: 0.16, lx: -0.5 }] }, { at: 70, do: [M.FACE.proud, { yaw: 0, pitch: 0, lx: 0 }] }],
  },
  aissata: {
    what: 'explains with both hands, and enjoys it',
    gait: { period: 30, stride: 0.25, bounce: 0.9 }, walk: 24,
    cues: [{ at: 24, do: [M.beat(r), M.say({ mood: { ...M.FACE.happy, smile: 0.7 } })] }, { at: 40, do: M.beat(l, 1.6) }, { at: 72, do: [M.folded, M.FACE.happy, { pitch: 0 }] }],
  },
  diallo: {
    what: 'the headteacher: the tie first, then a word from the hip',
    gait: { period: 30, stride: 0.29 }, walk: 26,
    cues: [{ at: 28, do: [M.tieFix(r), M.FACE.proud] }, { at: 54, do: [M.down(r), M.onHip(l), M.FACE.calm, { pitch: 0.05, tilt: 0, browD: 0.7, lid: 0.9, smile: 0.4 }] }],
  },
  mahmoud: {
    what: 'the guard: his tea, and all the time in the world; he saw everything',
    ...hold(P.tea), carry: [M.lounge(l), M.sip(r, 84)],
    cues: [{ at: 62, do: [M.show(r), M.FACE.happy, { pitch: 0 }] }],
  },
  sidi: {
    what: 'an excuse for everything: the shoulders go up before the question',
    gait: { period: 26, stride: 0.26, bounce: 1.4 }, walk: 22,
    cues: [{ at: 22, dur: 15, ease: 'lively', do: M.shrug }, { at: 42, do: [M.beat(r), M.beat(l, 1.2), M.say({ seed: 2, mood: { ...M.FACE.worried, smile: -0.1 } }), { shL: 6, shR: 6 }] }, { at: 74, do: [M.bothDown, M.FACE.happy, { tilt: -5, pitch: 0 }] }],
  },
  coumba: {
    what: 'one more question: the hand up, on her toes, before the end of the sentence',
    cues: [{ at: 4, dur: 30, wind: 0.06, do: [M.raise(r, 1.4), M.FACE.surprised, { round: 0.3, smile: 0.6 }] }, { at: 22, dur: 8, do: M.hop(20, 14) }, { at: 59, dur: 10, do: { y: 0, crouch: 0 } }, { at: 62, do: [M.think(r)] }],
  },
  amadou: {
    what: 'the class rep: everything is on his list, and he ticks it',
    ...hold(P.redPen, P.list), carry: [M.read(l, 0.46)],
    cues: [{ at: 6, do: M.tick(r) }, { at: 58, do: [M.down(r), M.hug(l, 0.5), M.FACE.proud, { pitch: -0.12, ly: 0, lx: 0 }] }],
  },
  yahya: {
    what: 'late: he comes in running, and yawns',
    gait: M.RUN, walk: 20,
    cues: [{ at: 20, dur: 10, do: M.pant }, { at: 44, do: [{ sweat: 0, lean: 0, crouch: 0 }, M.yawn(r)] }, { at: 84, do: [M.FACE.sleepy, M.down(r)] }],
  },
  mariem: {
    what: '« Chuuut ! »: a look left, a look right, a finger on the lips',
    carry: [M.folded],
    cues: [{ at: 6, dur: 12, do: { yaw: -0.6, lx: -0.6, ...M.FACE.stern } }, { at: 24, dur: 12, do: { yaw: 0.6, lx: 0.6 } }, { at: 42, dur: 12, ease: 'snap', do: [M.hush(r), M.down(l), { yaw: 0, lx: 0, crouch: 6 }] }],
  },
  moctar: {
    what: 'the father: the side of the daraa thrown back on the shoulder, then the hand on the heart',
    gait: { period: 36, stride: 0.23, bounce: 0.8, arms: 0.8 }, walk: 24,
    cues: [{ at: 24, dur: 12, do: [M.daraaToss(r), M.FACE.proud] }, { at: 60, do: [M.heart(r), M.FACE.happy, { open: 0, yaw: 0, tilt: 0 }] }],
  },
  khadijetou: {
    what: 'the mother: always somebody on the phone, and she has already guessed',
    gait: { period: 32, stride: 0.22, bounce: 0.7, arms: 0.6 }, walk: 26, ...hold(P.phone(), P.handbag('#7d4a2c')), carry: [M.call(r), M.say({ seed: 4, mood: { ...M.FACE.happy } })],
    cues: [{ at: 46, do: [M.FACE.surprised, { yaw: 0.1 }] }, { at: 64, do: [M.down(r), M.FACE.doubt, { tilt: 0, pitch: 0.1 }] }],
  },
  jedda: {
    what: 'the grandmother: small steps, and the copybook that proves it',
    gait: { period: 40, stride: 0.13, bounce: 0.8, arms: 0.5 }, walk: 28, ...hold(P.oldBook),
    cues: [{ at: 28, dur: 20, do: [M.show(r), M.FACE.proud] }, { at: 62, do: M.laugh }],
  },
  zahra: {
    what: 'the little sister: she repeats everything, jumping',
    gait: { ...M.RUN, period: 16, stride: 0.34, lean: 4 }, walk: 18,
    cues: [{ at: 16, dur: 20, do: [M.cheer, M.FACE.laughing, { lid: 1, low: 0.3 }] }, { at: 20, dur: 6, do: M.hop(44, 15) }, { at: 64, dur: 8, do: { y: 0, crouch: 0 } }, { at: 64, do: [M.down(l), M.cover(r), M.FACE.laughing] }],
  },
  pilot: {
    what: 'the former pupil: two fingers to the cap',
    gait: { period: 30, stride: 0.28 }, walk: 26,
    cues: [{ at: 27, dur: 22, ease: 'snap', do: [M.salute(r), M.FACE.proud] }, { at: 58, dur: 26, do: [M.crossed, M.FACE.happy, { open: 0, pitch: 0 }] }],
  },
  };
  return habits[who];
};

/** A habit played from its frame 0: the pose at any frame, and how far from its mark the figure still is. */
export const perform = (who: Who, b: Parameters<typeof M.act>[0], o: { dir?: 1 | -1; seed?: number; right?: Side } = {}): Habit & { play: M.Play; off: (f: number) => number } => {
  const h = habitOf(who, o.right ?? 'L');
  const seed = o.seed ?? who.length * 3 + who.charCodeAt(0);
  const carry: M.Cue[] = h.carry ? [{ at: -90, do: h.carry }] : [];
  if (!h.walk) return { ...h, play: M.act(b, [...carry, ...h.cues], { seed, base: M.FACE.calm }), off: () => 0 };
  const a = M.arrive(b, o.dir ?? 1, h.walk, h.gait);
  const base: M.Move = (t, q) => ({ ...M.FACE.calm, ...(a.base as (t: number, b: typeof q) => object)(t, q) });
  // stopping puts both arms down: what they carry is taken up again with it
  const again: M.Cue[] = h.carry ? [{ at: h.walk - 6, dur: 1, do: h.carry }] : [];
  return { ...h, play: M.act(b, [...carry, a.cue, ...again, ...h.cues], { seed, base }), off: a.off };
};
