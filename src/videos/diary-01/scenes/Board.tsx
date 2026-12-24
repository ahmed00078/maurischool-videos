import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { HAND, jointX, Pose, reachNear } from '../../../shared/cast/rig';
import { Actor, personOf } from '../../../shared/diary/actor';
import { DiaryTag } from '../../../shared/diary/marks';
import { Strip } from '../../../shared/diary/narrator';
import { useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Bubble, cellAt, ChalkPuff, Classroom, FLOOR, Layer, popUp, StageCam, tipOf, useClock } from '../../../shared/diary/stage';
import { Shot, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { clamp, EASE_IN_OUT, tween } from '../../../shared/tokens';
import { NAMES, TWICE } from '../copy';
import { between, List, Spot, spotFor, twicePos, writing, Writer } from '../stage';

const { FACE } = M;
const buildOf = (who: Parameters<typeof personOf>[0]) => personOf(who).build;

/** On the board: `x` of the stage at `screenX` of the frame, the top of the board at `y`. Arabic keeps clear of the right-hand buttons. */
const useBoardShot = () => {
  const { rtl } = useLang();
  return (at: number, zoom: number, x: number, screenX: number, y: number): Shot => ({ at, zoom, focus: [x, 430], to: [screenX + (rtl ? 32 : 0), y] });
};
/** Under a strip of one or two lines, the first row of names. */
const TOP = 428;

/** One of the class right in front of us, from the chest up: the middle of the face at (x, 1470). */
const NEAR_S = 2.1;
const near = (who: Parameters<typeof personOf>[0], x: number): [number, number] => {
  const b = buildOf(who);
  return [x, 1470 + (b.hipY + b.torso + b.headUp) * NEAR_S];
};

/** « Moi ? »: a finger on one's own chest. */
const me = (s: 'L' | 'R'): M.Move => (_, b) => ({ ...reachNear(b, s, -jointX(b) + b.shoulder * 0.5, b.torso * 0.16, 24, 0.94), [`w${s}`]: 4, [`h${s}`]: HAND.point }) as Partial<Pose>;

/**
 * The cover, and the whole trouble in one sentence. Frame 0: « Les bavards »
 * and one name already, Sidi's, though he has not opened his mouth; the teacher
 * has not even left. She sees it. She lets it go.
 */
export const HookScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const { lang, rtl } = useLang();
  const shot = useBoardShot();
  // Arabic lines are taller: the board hangs a little lower.
  const top = rtl ? 600 : 570;
  const [never, already] = [said('never'), said('already')];
  // « Il avait déjà un nom. »: the second half of the sentence, and we are on the name.
  const named = already.at + (already.end - already.at) * 0.5;

  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.hug('R'), FACE.calm, { turn: -0.15, yaw: -0.5, lx: -0.7, ly: -0.1 }] },
    { at: never.end - 4, dur: 14, do: { yaw: 0.15, lx: 0.2, smile: 0.5 } },
    // One name. Already.
    { at: already.at + 12, dur: 14, do: [FACE.doubt, { turn: -0.25, yaw: -0.65, lx: -0.9, ly: -0.55, pitch: -0.1 }] },
    { at: already.end - 26, dur: 16, do: [FACE.calm, { brow: 0.9, browD: 0, yaw: 0, lx: 0, ly: 0, pitch: 0.02, tilt: 4 }] },
  ], { seed: 2, base: FACE.calm }), [never.end, already.at, already.end]);

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: -60, do: [FACE.stern, { yaw: -0.4, lx: -0.7, ly: -0.6, tilt: 3 }] },
    { at: 7, do: [FACE.proud, { yaw: 0.1, lx: 0.1, ly: 0.2, tilt: -3, pitch: 0.06 }] },
    { at: 58, dur: 14, do: [FACE.stern, { yaw: 0.35, lx: 0.6, ly: 0.6, pitch: 0.14, tilt: 2 }] },
    { at: already.at + 10, dur: 14, do: [FACE.proud, { yaw: 0.5, lx: 0.8, ly: -0.1, pitch: 0, tilt: 0 }] },
    { at: already.end - 30, dur: 10, do: M.nodding },
  ], { seed: 5 }), [already.at, already.end]);

  const sidi = React.useMemo(() => M.act(buildOf('sidi'), [
    { at: -60, do: [FACE.surprised, { yaw: 0.25, lx: 0.3, ly: -1, pitch: -0.24, tilt: -5 }] },
    { at: 14, dur: 14, do: [FACE.worried, me('L'), { sweat: 0, open: 0.05, round: 0.2, yaw: 0, lx: 0, ly: 0.05, pitch: 0, brow: 1, inner: 0.8, tilt: -4 }] },
    { at: never.end - 6, dur: 14, do: { yaw: 0.5, lx: 0.7, ly: -0.7, pitch: -0.12, tilt: 4 } },
    { at: already.at + 20, dur: 16, do: [M.down('L'), { yaw: 0.1, lx: 0.2, ly: -1, pitch: -0.2, tilt: -4 }] },
    { at: already.end - 34, dur: 14, do: { yaw: 0, lx: 0, ly: 0, pitch: 0.04, smile: -0.5, brow: 0.8, inner: 1, tilt: 6 } },
    { at: end - 14, dur: 12, do: { yaw: 0.45, lx: 0.7, ly: -0.5, pitch: -0.06 } },
  ], { seed: 1 }), [never.end, already.at, already.end, end]);

  const spot = React.useMemo(() => {
    const name = tipOf(NAMES[0], cellAt(0), 1, lang);
    const from: Spot = { ...spotFor(name, 'L'), tip: [name[0] + (rtl ? 15 : 6), name[1]] };
    return (t: number): Spot => {
      // A full stop after the name, on the first frames; then the hand comes off the board.
      const tap = t < 8 ? Math.sin((Math.max(0, t) / 8) * Math.PI) : 0;
      return { ...from, tip: [from.tip[0] + tap * 5, from.tip[1] + tap * 8], L: 1 - tween(t, [12, 26], [0, 1], EASE_IN_OUT) };
    };
  }, [lang, rtl]);

  const first = tipOf(NAMES[0], cellAt(0), 1, lang);
  return (
    <AbsoluteFill>
      <StageCam move={end} shots={[{ at: 0, zoom: 1, focus: [0, top] }, { at: end + 10, zoom: 1.06, focus: [0, top] }]}>
        <StageCam move={12} shots={[shot(0, 1.2, 30, 18, top), shot(named + 12, 1.8, 86, 66, top - 105)]}>
          <Classroom>
            <List upTo={1} />
          </Classroom>
          <Layer>
            <Writer f={f} spot={spot} play={amadou} />
            <Actor who="fatimetou" f={f} play={teacher} at={[748, FLOOR + 40]} s={1.15} holdR={P.diary} />
          </Layer>
          <ChalkPuff x={first[0] + 8} y={first[1] + 8} at={3} />
        </StageCam>
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        <Actor who="sidi" f={f} play={sidi} at={near('sidi', 262)} s={NEAR_S} shadow={false} />
      </Layer>
      <DiaryTag out={already.at - 12} />
      <Strip lines={[never]} out={already.at - 12} top={314} size={rtl ? 74 : 92} still />
      <Strip lines={[already]} out={end + 20} top={rtl ? 300 : 306} />
      <Sfx at={2} name="chalk-tap" volume={0.7} />
      <Sfx at={named} name="whoosh" volume={0.3} />
    </AbsoluteFill>
  );
};

/** « J'ai rien dit ! » That is talking: « × 2 ». */
export const SidiScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const shot = useBoardShot();
  const [nothing, isTrue, until] = [said('nothing'), said('true'), said('until')];
  const twice = React.useMemo(() => ({ at: isTrue.end + 8, dur: 12 }), [isTrue.end]);
  const caught = twice.at + 5;

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: -60, do: [FACE.stern, { yaw: -0.15, lx: -0.2, ly: 0.35, lid: 0.7, pitch: 0.12 }] },
    { at: 8, dur: 10, do: [FACE.doubt, { yaw: -0.4, lx: -0.7, ly: 0.8, pitch: 0.2 }] },
    { at: twice.at - 9, dur: 12, do: [FACE.stern, { yaw: -0.4, lx: -0.7, ly: -0.7, pitch: -0.05 }] },
    { at: twice.at + twice.dur + 4, do: [FACE.proud, { yaw: -0.3, lx: -0.6, ly: 0.75, pitch: 0.16, tilt: 4 }] },
  ], { seed: 5 }), [twice]);

  const sidi = React.useMemo(() => M.act(buildOf('sidi'), [
    { at: -30, do: [M.cover('L'), { ...FACE.worried, open: 0, blush: 1, lid: 1.2, shL: 12, shR: 12 }] },
    { at: nothing.at - 4, dur: 14, ease: 'lively', do: [M.shrug, M.say({ seed: 1, mood: { brow: 0.9, inner: 0.8, smile: -0.1, blush: 0.4 } }), { yaw: 0.35, lx: 0.5, ly: -0.6, crouch: 0 }] },
    { at: nothing.end, do: [M.bothDown, FACE.worried, { sweat: 0, yaw: 0.35, lx: 0.4, ly: -0.7, smile: 0.1 }] },
    { at: caught, dur: 10, ease: 'lively', do: [FACE.surprised, { yaw: 0.2, lx: 0.3, ly: -1, pitch: -0.2 }] },
    { at: until.at + 14, dur: 13, ease: 'lively', do: [M.cover('R'), { ...FACE.worried, open: 0, lid: 1.2 }, { yaw: 0, lx: 0, ly: 0, pitch: 0.06, tilt: -3 }] },
  ], { seed: 1 }), [nothing, caught, until.at]);

  const spot = React.useMemo(() => {
    const pos = twicePos(lang);
    // He has stepped aside: her words, and his, need the room.
    const to = spotFor(tipOf(TWICE, pos, 1, lang), 'L');
    const from: Spot = { ...to, L: 0 };
    return (t: number): Spot => {
      const p = interpolate(t, [twice.at, twice.at + twice.dur], [0, 1], clamp);
      const q = between(from, { ...to, tip: tipOf(TWICE, pos, p, lang) }, tween(t, [twice.at - 14, twice.at], [0, 1], EASE_IN_OUT));
      return { ...q, L: q.L * (1 - tween(t, [twice.at + twice.dur + 5, twice.at + twice.dur + 18], [0, 1], EASE_IN_OUT)) };
    };
  }, [lang, twice]);

  const last = tipOf(TWICE, twicePos(lang), 1, lang);
  return (
    <AbsoluteFill>
      <StageCam move={20} shots={[shot(0, 1.7, 30, 8, TOP + 40), shot(twice.at + 2, 1.8, 30, 4, TOP + 30)]}>
        <Classroom>
          <List upTo={1} twice={twice} />
        </Classroom>
        <Layer>
          <Writer f={f} spot={spot} play={amadou} />
        </Layer>
        <ChalkPuff x={last[0]} y={last[1]} at={twice.at + twice.dur} />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        <Actor who="sidi" f={f} play={sidi} at={near('sidi', 262)} s={NEAR_S} shadow={false} />
      </Layer>
      <Bubble text={bi(nothing.text)} at={nothing.at - 2} out={nothing.end + 7} x={rtl ? 142 : 64} y={rtl ? 800 : 820} w={rtl ? 540 : 600} size={rtl ? 74 : 76} tip={[285, 1252]} />
      <Sfx at={nothing.at - 2} name="pop" volume={0.35} />
      <Sfx at={twice.at} name="chalk" volume={0.75} length={twice.dur} />
      <Sfx at={twice.at + twice.dur} name="chalk-tap" volume={0.7} />
    </AbsoluteFill>
  );
};

/** Coumba defends him, a finger up: written. */
export const CoumbaScene: React.FC = () => {
  const { f, fps } = useClock();
  const said = useSaid();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const shot = useBoardShot();
  const [defends, right] = [said('defends'), said('right')];
  const one = React.useMemo(() => ({ at: defends.end + 10, dur: 12 }), [defends.end]);

  const spot = React.useMemo(() => {
    // Beside the next free place already, the hand down, the chalk in it.
    const from = { ...writing(1, 0, lang), L: 0 };
    return (t: number): Spot =>
      t < one.at ? between(from, writing(1, 0, lang), tween(t, [one.at - 18, one.at], [0, 1], EASE_IN_OUT)) : { ...writing(1, interpolate(t, [one.at, one.at + one.dur], [0, 1], clamp), lang), L: 1 - tween(t, [one.at + one.dur + 5, one.at + one.dur + 17], [0, 1], EASE_IN_OUT) };
  }, [lang, one]);

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: 6, do: [FACE.doubt, { yaw: -0.35, lx: -0.6, ly: 0.8, pitch: 0.18 }] },
    { at: one.at - 7, dur: 12, do: [FACE.stern, { yaw: -0.45, lx: -0.7, ly: -0.6, pitch: -0.05 }] },
    { at: one.at + one.dur + 2, dur: 12, do: [FACE.proud, { yaw: -0.2, ly: 0.6, pitch: 0.1 }] },
    { at: right.at + 40, dur: 14, do: { yaw: 0.2, lx: 0.4, ly: 0.2, pitch: 0, tilt: -4 } },
  ], { seed: 5, base: FACE.proud }), [one, right.at]);

  const coumba = React.useMemo(() => M.act(buildOf('coumba'), [
    { at: -40, do: [FACE.calm, { yaw: 0.35, lx: 0.5, ly: -0.5 }] },
    { at: 3, dur: 14, ease: 'lively', do: M.raise('R') },
    { at: defends.at, do: M.say({ seed: 3, mood: { smile: 0.5, brow: 0.7 } }) },
    { at: defends.end, do: { ...FACE.happy, open: 0, pitch: 0 } },
    { at: one.at + 6, dur: 10, ease: 'lively', do: [FACE.surprised, { yaw: 0.45, lx: 0.5, ly: -1, pitch: -0.2 }] },
    // The arm comes down as slowly as it can.
    { at: right.at + 8, dur: Math.max(30, right.end - right.at - 24), ease: 'calm', do: [M.down('R'), { yaw: 0, lx: 0, ly: 0, pitch: 0 }] },
    { at: right.at + 12, dur: 18, do: [FACE.shy, { blush: 0.5 }] },
    { at: right.end - 24, dur: 16, do: { ...FACE.worried, sweat: 0, smile: -0.25, tilt: 5 } },
  ], { seed: 4 }), [defends, one, right]);

  const c = popUp(f, fps, 0, 760);
  const [cx, cy] = near('coumba', 262);
  const tail = tipOf(NAMES[1], cellAt(1), 1, lang);
  return (
    <AbsoluteFill>
      <StageCam move={16} shots={[shot(0, 1.6, 398, rtl ? 290 : 262, TOP + 20), shot(one.at + 6, 1.6, 398, 150, TOP + 20)]}>
        <Classroom>
          <List upTo={1} twice stroke={(i) => (i === 1 ? one : undefined)} />
        </Classroom>
        <Layer>
          <Writer f={f} spot={spot} play={amadou} />
        </Layer>
        <ChalkPuff x={tail[0]} y={tail[1]} at={one.at + one.dur} />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        <Actor who="coumba" f={f} play={coumba} at={[cx, cy + c.y]} s={NEAR_S} shadow={false} />
      </Layer>
      <Bubble text={bi(defends.text)} at={defends.at - 2} out={defends.end} x={rtl ? 108 : 40} y={rtl ? 790 : 800} w={rtl ? 400 : 490} size={rtl ? 62 : 58} tip={[285, 1262]} />
      <Sfx at={0} name="soft-whoosh" volume={0.4} />
      <Sfx at={defends.at - 2} name="pop" volume={0.35} />
      <Sfx at={one.at} name="chalk" volume={0.75} length={one.dur} />
      <Sfx at={one.at + one.dur} name="chalk-tap" volume={0.7} />
    </AbsoluteFill>
  );
};

/** Mariem wants silence, and says so: written, her finger still on her lips. */
export const MariemScene: React.FC = () => {
  const { f, fps } = useClock();
  const said = useSaid();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const shot = useBoardShot();
  const [hush, asked, aloud] = [said('hush'), said('asked'), said('aloud')];
  const two = React.useMemo(() => ({ at: asked.end - 4, dur: 12 }), [asked.end]);

  const spot = React.useMemo(() => {
    const from = { ...writing(2, 0, lang), L: 0, R: 0 };
    // Written: the hand comes down, or it hides half of the name (all of it in Arabic).
    return (t: number): Spot =>
      t < two.at ? between(from, writing(2, 0, lang), tween(t, [two.at - 20, two.at], [0, 1], EASE_IN_OUT)) : { ...writing(2, interpolate(t, [two.at, two.at + two.dur], [0, 1], clamp), lang), R: 1 - tween(t, [two.at + two.dur + 5, two.at + two.dur + 17], [0, 1], EASE_IN_OUT) };
  }, [lang, two]);

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: hush.at + 4, dur: 12, do: [FACE.doubt, { yaw: 0.35, lx: 0.5, ly: 0.8, pitch: 0.18 }] },
    { at: two.at - 7, dur: 10, do: [FACE.stern, { yaw: 0.45, lx: 0.75, ly: -0.6, pitch: -0.05 }] },
    { at: two.at + two.dur + 2, dur: 12, do: [FACE.proud, { yaw: 0.2, lx: 0.3, ly: 0.7, pitch: 0.1 }] },
  ], { seed: 5, base: FACE.proud }), [hush.at, two]);

  const mariem = React.useMemo(() => M.act(buildOf('mariem'), [
    { at: -20, do: [FACE.stern, { yaw: -0.4, lx: -0.7 }] },
    { at: hush.at - 2, dur: 12, ease: 'lively', do: [M.hush('L'), { yaw: -0.35, lx: -0.6, browD: 0 }] },
    { at: hush.end + 6, dur: 14, do: { yaw: 0.3, lx: 0.6 } },
    // Written, her finger still on her lips.
    { at: two.at + 5, dur: 10, ease: 'lively', do: { lid: 1.25, brow: 1, inner: 0.4, yaw: -0.25, lx: -0.4, ly: -1, pitch: -0.12, shL: 8, shR: 8 } },
    { at: aloud.at + 4, dur: 12, do: { yaw: 0, lx: 0, ly: 0.05, pitch: 0.05, inner: 0.9 } },
  ], { seed: 7 }), [hush, two.at, aloud.at]);

  const m = popUp(f, fps, 0, 900);
  const [mx, my] = near('mariem', 770);
  const tail = tipOf(NAMES[2], cellAt(2), 1, lang);
  return (
    <AbsoluteFill>
      <StageCam move={14} shots={[shot(0, 1.7, 710, 420, TOP + 20)]}>
        <Classroom>
          <List upTo={2} twice stroke={(i) => (i === 2 ? two : undefined)} />
        </Classroom>
        <Layer>
          <Writer f={f} spot={spot} play={amadou} />
        </Layer>
        <ChalkPuff x={tail[0]} y={tail[1]} at={two.at + two.dur} />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        <Actor who="mariem" f={f} play={mariem} at={[mx, my + m.y]} s={NEAR_S} shadow={false} />
      </Layer>
      <Bubble text={bi(hush.text)} at={hush.at} out={hush.end + 5} x={rtl ? 540 : 570} y={860} w={rtl ? 400 : 340} size={rtl ? 62 : 68} tip={[765, 1240]} />
      <Sfx at={0} name="soft-whoosh" volume={0.45} rate={1.15} />
      <Sfx at={hush.at} name="hush" volume={0.8} />
      <Sfx at={two.at} name="chalk" volume={0.8} length={two.dur} rate={1.1} />
      <Sfx at={two.at + two.dur} name="chalk-tap" volume={0.75} />
    </AbsoluteFill>
  );
};
