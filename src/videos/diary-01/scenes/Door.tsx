import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { useBeat } from '../../../shared/beat';
import { habitOf } from '../../../shared/cast/habits';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { HAND } from '../../../shared/cast/rig';
import { Actor, personOf } from '../../../shared/diary/actor';
import { ON_WALL } from '../../../shared/diary/marks';
import { Bubble, cellAt, ChalkPuff, Classroom, FLOOR, Layer, popUp, StageCam, tipOf, useClock } from '../../../shared/diary/stage';
import { Shot, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx, Top } from '../../../shared/rig';
import { clamp, EASE_IN_OUT, tween } from '../../../shared/tokens';
import { Headline } from '../../../shared/ui/Headline';
import { AMADOU, COPY, NAMES, YAHYA } from '../copy';
import { AT_BOARD, between, CLASS, CLASS_S, classPlays, List, nameSize, spotFor, Spot, writing, Writer, yahyaPos } from '../stage';

const { FACE } = M;
const buildOf = (who: Parameters<typeof personOf>[0]) => personOf(who).build;

/** The end of the board on one side, the doorway on the other. */
const DOORWAY: Shot = { at: 0, zoom: 1.25, focus: [1072, 1128], to: [540, 960] };
/** The same from further back: room for one more. */
const LATE: Shot = { at: 0, zoom: 1.1, focus: [1168, 1128], to: [540, 960] };
/** A stick of chalk held up beside the face: no word needed. */
const chalkUp: M.Move = (t) => ({ aR: 24, bR: 134, wR: 8 + 5 * Math.sin(t * 0.3), uR: 0.88, kR: 0.96, hR: HAND.pinch, flipR: 1 });
/** Her phone out beside the diary, her eyes on it. */
const onPhone: M.Move[] = [M.show('L'), { yaw: -0.4, lx: -0.7, ly: 0.35, pitch: 0.12, smile: 0.6 }];
/** Those of the class who are in that frame, nearer to us than the others: Mariem and Coumba, from the shoulders up. */
const FRONT = [
  { i: 2, x: 742, y: 2262 },
  { i: 4, x: 936, y: 2300 },
];
const FRONT_S = 1.3;

/** Amadou in front of his own name, his head exactly over it. */
const useHiding = (): Spot => {
  const { lang } = useLang();
  const [x, y] = cellAt(AMADOU);
  const b = buildOf('amadou');
  const s = 1.24;
  return { x: x + (NAMES[AMADOU].em[lang] * nameSize(AMADOU, lang)) / 2 + 6, y: y + 34 + (b.hipY + b.torso + b.headUp) * s, s, tip: [0, 0], L: 0, R: 0 };
};

/** The teacher is back. She is not angry: she reads the board, all of it, down to the name somebody is standing in front of, and finds it useful. */
export const DoorScene: React.FC = () => {
  const { f, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const hiding = useHiding();
  const [cx, cy] = cellAt(AMADOU);
  const stopAt = b(2);
  const peek = b(3.2);
  const sinks = b(3.7);
  const says = b(4.6);
  const phoneAt = b(6.5);

  const teacher = React.useMemo(() => {
    const T = buildOf('fatimetou');
    const gait = habitOf('fatimetou', 'L').gait;
    const a = M.arrive(T, -1, stopAt, gait);
    const play = M.act(T, [
      { at: -90, do: M.hug('R') },
      a.cue,
      { at: stopAt - 6, dur: 1, do: M.hug('R') },
      // Down the board, line by line.
      { at: stopAt, dur: 12, do: [FACE.calm, { brow: 0.4, turn: -0.3, yaw: -0.5, lx: -0.7, ly: -0.7, pitch: -0.1 }] },
      { at: b(2.35), dur: 8, do: { lx: -0.95, ly: -0.35 } },
      { at: b(2.6), dur: 8, do: { lx: -0.7, ly: 0 } },
      { at: b(2.85), dur: 8, do: { lx: -0.95, ly: 0.3, pitch: 0.05 } },
      // There is one she cannot see.
      { at: peek, dur: 15, do: [FACE.doubt, { tilt: -13, lean: -6, sway: -8, yaw: -0.55, lx: -0.9, ly: 0.35 }] },
      { at: b(4.2), dur: 16, do: [FACE.proud, { tilt: 0, lean: 0, sway: 0, yaw: -0.35, lx: -0.6, ly: 0.2, pitch: 0.12 }] },
      { at: says, do: [M.say({ seed: 2, mood: { smile: 0.6, brow: 0.4, lid: 0.85 } }), M.beatIn('L', 0.4, 0.7), { yaw: -0.3, lx: -0.5, ly: 0 }] },
      { at: b(6.1), do: [M.down('L'), FACE.calm, { smile: 0.7, turn: -0.1, yaw: 0, lx: 0, tilt: 0 }] },
      { at: phoneAt + 2, dur: 16, do: onPhone },
    ], { seed: 2, base: (t, q) => ({ ...FACE.calm, ...(a.base as (t: number, b: typeof q) => object)(t, q) }) });
    return { play, off: a.off };
  }, [b, stopAt, peek, says, phoneAt]);
  // From the courtyard: she grows as she comes.
  const come = tween(f, [b(0.4), stopAt], [0, 1], EASE_IN_OUT);
  const s = 1.14 + 0.2 * come;

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: -60, do: [FACE.worried, { yaw: 0.4, lx: 0.6 }] },
    { at: 3, dur: 9, ease: 'lively', do: [M.walk(1, { ...M.RUN, period: 12 }), FACE.surprised] },
    { at: 14, dur: 12, ease: 'lively', do: [M.stop, FACE.worried, { shL: 12, shR: 12, yaw: 0.35, lx: 0.95, ly: -0.2, sweat: 0.8 }] },
    { at: stopAt, do: { ...FACE.happy, open: 0.12, teeth: 1, smile: 0.8, inner: 1, brow: 0.6, sweat: 1, lid: 1.1, lx: 0.9 } },
    // He goes down like a sun, still smiling, his eyes on her.
    { at: sinks, dur: 26, ease: 'calm', do: { crouch: 92, ly: -0.9, smile: 0.35, open: 0.05, pitch: -0.05 } },
    { at: says + 6, do: { ...FACE.worried, open: 0.3, round: 0.6, sweat: 1, crouch: 88, ly: -0.7 } },
  ], { seed: 5 }), [stopAt, sinks, says]);
  const spot = React.useCallback((t: number): Spot => {
    const from = writing(AMADOU, 1, lang);
    const q = between(from, hiding, tween(t, [3, 14], [0, 1], EASE_IN_OUT));
    return { ...q, y: q.y + 82 * tween(t, [sinks, sinks + 24], [0, 1], EASE_IN_OUT), L: 0, R: 1 - tween(t, [0, 5]) };
  }, [lang, hiding, sinks]);

  const plays = React.useMemo(() => classPlays((i) => [
    { at: -60, do: [FACE.calm, { yaw: 0.4, lx: 0.9, ly: -0.3 }] },
    { at: 4, dur: 10, ease: 'lively', do: { ...FACE.surprised, open: 0, round: 0 } },
    // They know what is behind him.
    { at: peek + i * 2, do: [i % 2 ? FACE.proud : FACE.happy, { open: 0, yaw: -0.2, lx: i === 2 ? 0.4 : -0.7, ly: -0.5 }] },
    { at: says + 4, do: [FACE.calm, { brow: 0.9, yaw: 0.35, lx: 0.9, ly: -0.4 }] },
  ]), [peek, says]);

  const push = tween(f, [b(7.3), b(8)], [0, 1], (t) => t * t);
  return (
    <AbsoluteFill>
      <StageCam
        move={13}
        shots={[
          { at: 0, zoom: 1.6, focus: [cx + 90, cy + 36], to: [rtl ? 800 : 760, 760] },
          { ...DOORWAY, at: 16 },
          { ...DOORWAY, at: b(7.1) },
          { at: b(8), zoom: 2.3, focus: [1056, 1040], to: [530, 960] },
        ]}
      >
        <Classroom door={tween(f, [4, 18], [0, 1], EASE_IN_OUT)}>
          <List upTo={AMADOU + 1} twice />
        </Classroom>
        <Layer>
          {f >= 5 ? <Actor who="fatimetou" f={f} play={teacher.play} at={[1236 + teacher.off(f) * s * 0.82, FLOOR - 20 + 190 * come]} s={s} opacity={tween(f, [6, 12])} holdL={f >= phoneAt ? P.phone(true) : undefined} holdR={P.diary} /> : null}
          <Writer f={f} spot={spot} play={amadou} empty={f > 5} />
          {FRONT.map(({ i, x, y }, k) => <Actor key={i} who={CLASS[i]} f={f} play={plays[i]} at={[x, y + popUp(f, fps, 5 + k * 3, 800).y]} s={FRONT_S} shadow={false} />)}
        </Layer>
      </StageCam>
      <Vignette strength={0.18} />
      <AbsoluteFill style={{ background: '#eaf0ff', opacity: push * 0.85 }} />
      <Bubble text={bi(COPY.perfect)} at={says - 2} out={b(6.8)} x={250} y={rtl ? 236 : 250} w={680} size={rtl ? 70 : 72} tip={[725, rtl ? 545 : 540]} />
      <Sfx at={2} name="door-open" volume={0.7} />
      <Sfx at={says - 2} name="pop" volume={0.45} />
      <Sfx at={phoneAt} name="soft-whoosh" volume={0.45} />
    </AbsoluteFill>
  );
};

/** Yahya, late, out of breath. He looks for his name, and it is not there. */
export const YahyaScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { rtl } = useLang();
  const by = 17;
  const says = b(2.6);
  const heard = b(4.9);
  const raise = b(5.5);

  const yahya = React.useMemo(() => {
    const Y = buildOf('yahya');
    const a = M.arrive(Y, -1, by, M.RUN);
    const play = M.act(Y, [
      a.cue,
      { at: by - 2, dur: 16, ease: 'lively', do: [M.pant, { turn: -0.1, yaw: -0.2, lean: 9, lx: -0.5 }] },
      // His name: not in this line, nor in that one…
      { at: b(1.4), dur: 7, do: { yaw: -0.5, lx: -0.7, ly: -0.8, pitch: -0.12, lean: 0 } },
      { at: b(1.7), dur: 7, do: { lx: -0.95, ly: -0.4 } },
      { at: b(1.95), dur: 7, do: { lx: -0.65, ly: 0 } },
      { at: b(2.2), dur: 7, do: { lx: -0.95, ly: 0.35, pitch: 0 } },
      { at: says, dur: 12, ease: 'lively', do: [M.cheer, M.say({ seed: 3, mood: { ...FACE.happy, brow: 0.8, smile: 0.9 } }), M.hop(36, 18), { yaw: 0, lx: 0, ly: 0, sweat: 0.6, shL: 11, shR: 11 }] },
      // The arms stay up on their own.
      { at: heard, dur: 10, do: [{ ...FACE.surprised, open: 0.1, round: 0.4, y: 0, crouch: 0, sweat: 0.8 }, { yaw: -0.4, lx: -0.9, ly: 0 }] },
      { at: raise + 4, dur: 24, ease: 'calm', do: [FACE.worried, { aL: 116, aR: 116, bL: 34, bR: 34, shL: 8, shR: 8, yaw: -0.35, lx: -0.8 }] },
    ], { seed: 8, base: (t, q) => ({ ...FACE.worried, sweat: 1, open: 0.5, ...(a.base as (t: number, b: typeof q) => object)(t, q) }) });
    return { play, off: a.off };
  }, [b, says, heard, raise]);

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: -60, do: [FACE.worried, { yaw: 0.4, lx: 0.8, sweat: 0.4 }] },
    { at: says + 8, do: [FACE.calm, { brow: 0.7, yaw: 0.45, lx: 0.95, lid: 1.15 }] },
    // Every word of it.
    { at: heard, dur: 12, do: [FACE.doubt, { yaw: 0.45, lx: 0.95, lid: 0.7 }] },
    { at: raise, dur: 16, do: [chalkUp, FACE.proud, { yaw: 0.3, lx: 0.85, tilt: 5 }] },
    { at: b(6.3), dur: 10, do: { yaw: 0, lx: 0, ly: 0.05, tilt: -4 } },
  ], { seed: 5 }), [b, says, heard, raise]);
  const spot = React.useCallback((): Spot => ({ x: 836, y: 1960, s: 1.24, tip: [0, 0], L: 0, R: 0 }), []);

  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.hug('R'), ...onPhone, { turn: -0.2 }] },
    { at: 6, do: [FACE.calm, { brow: 0.7, yaw: -0.5, lx: -0.8, ly: 0, pitch: 0 }] },
    { at: says + 10, do: [FACE.happy, { open: 0, lid: 0.85 }] },
    { at: b(6), do: [...onPhone, { smile: 0.8 }] },
  ], { seed: 2 }), [b, says]);

  const plays = React.useMemo(() => classPlays((i) => [
    { at: -60, do: [FACE.calm, { brow: 0.7, yaw: 0.4, lx: 0.9, ly: -0.3 }] },
    { at: heard + i, do: [i === 4 ? M.cover('R') : {}, i === 4 ? FACE.happy : FACE.proud, { open: 0, yaw: i === 4 ? -0.25 : 0.2, lx: i === 4 ? -0.7 : 0.4, ly: -0.6 }] },
  ]), [heard]);

  const ys = 1.3;
  return (
    <AbsoluteFill>
      <StageCam move={16} shake={f > 3 && f < 13 ? (13 - f) * 0.7 : 0} shots={[LATE, { ...LATE, at: b(4.9) }, { at: b(6.1), zoom: 1.4, focus: [1000, 1150], to: [500, 1010] }]}>
        <Classroom door={1}>
          <List upTo={AMADOU + 1} twice />
        </Classroom>
        <Layer>
          <Actor who="yahya" f={f} play={yahya.play} at={[1138 + yahya.off(f) * ys, FLOOR + 100 + 90 * tween(f, [0, by], [0, 1], (t) => t)]} s={ys} />
          <Actor who="fatimetou" f={f} play={teacher} at={[1520, FLOOR + 240]} s={1.34} holdL={P.phone(true)} holdR={P.diary} />
          <Writer f={f} spot={spot} play={amadou} empty={f < raise - 4} />
          {FRONT.map(({ i, x, y }) => <Actor key={i} who={CLASS[i]} f={f} play={plays[i]} at={[x - 10, y + 60]} s={FRONT_S} shadow={false} />)}
        </Layer>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(COPY.saved)} at={says - 2} out={b(5.1)} x={180} y={rtl ? 430 : 440} w={680} size={rtl ? 66 : 68} tip={[508, rtl ? 770 : 775]} />
      <Sfx at={0} name="whoosh" volume={0.7} />
      <Sfx at={2} name="door-open" volume={0.5} rate={1.3} />
      <Sfx at={says - 2} name="pop" volume={0.5} />
      <Sfx at={raise + 8} name="chalk-tap" volume={0.6} />
    </AbsoluteFill>
  );
};

/** The class photo: the back row, then the front one. */
const BACK = [
  { i: 0, x: 62 },
  { i: 1, x: 276 },
  { i: 3, x: 490 },
  { i: 5, x: 704 },
  { i: 4, x: 916 },
];
const BACK_Y = 2060;
const FRONT_Y = 2312;

/** He has talked: his name goes up as well, squeezed in the last corner. The list is the whole class. */
export const FullScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const at = b(0.5);
  const dur = 13;
  const size = nameSize(YAHYA, lang);
  const pos = yahyaPos(lang);
  const tip = React.useCallback((t: number): [number, number] => {
    const [x, y] = tipOf(NAMES[YAHYA], pos, t, lang, size);
    return [x, y - 6 * t];
  }, [pos, lang, size]);
  const end = tip(1);
  const done = at + dur;
  const gather = b(1.9);
  const placed = b(3);
  const group = tween(f, [gather, placed], [0, 1], EASE_IN_OUT);

  const spot = (t: number): Spot => {
    const k = tween(t, [gather, placed], [0, 1], EASE_IN_OUT);
    const p = interpolate(t, [at, done], [0, 1], clamp);
    const q = { ...spotFor(tip(1), 'R', AT_BOARD), tip: tip(p) };
    return { ...between(q, { x: 590, y: FRONT_Y, s: 1.24, tip: end, L: 0, R: 0 }, k), R: Math.max(0, tween(t, [0, at]) - tween(t, [done + 3, done + 14], [0, 1], EASE_IN_OUT)) };
  };
  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: -60, do: [FACE.stern, { yaw: 0.45, lx: 0.8, ly: -0.1 }] },
    { at: done + 2, do: [FACE.proud, { yaw: 0.3, lx: 0.6 }] },
    { at: gather, dur: 12, do: M.walk(-1, { period: 20, turn: 0.3 }) },
    { at: placed - 6, do: [M.stop, M.onHip('L'), FACE.proud, { yaw: 0, lx: 0, ly: 0, tilt: -3 }] },
  ], { seed: 5 }), [done, gather, placed]);

  const yahya = React.useMemo(() => M.act(buildOf('yahya'), [
    { at: -60, do: [FACE.worried, { yaw: -0.4, lx: -0.8, ly: 0, sweat: 0.4 }] },
    { at: at + 6, dur: 10, ease: 'lively', do: [FACE.surprised, { yaw: -0.45, lx: -0.9, ly: -0.6 }] },
    { at: done + 4, do: [M.bothDown, FACE.sleepy, { yaw: -0.2, lx: -0.5, ly: 0, shL: -3, shR: -3 }] },
    { at: gather, dur: 12, do: M.walk(-1, { period: 20, turn: 0.4 }) },
    { at: placed - 6, do: [M.stop, FACE.sleepy, { yaw: 0, lx: 0 }] },
    // The photo is taken: that is when he yawns.
    { at: b(4.3), dur: 12, do: M.yawn('R') },
    { at: b(6.4), do: [M.down('R'), FACE.sleepy, { pitch: 0, shL: 0, shR: 0 }] },
  ], { seed: 8 }), [b, at, done, gather, placed]);

  const teacher = React.useMemo(() => {
    const T = buildOf('fatimetou');
    const a = M.arrive(T, -1, placed + 6, habitOf('fatimetou', 'L').gait);
    const play = M.act(T, [
      { at: -60, do: M.hug('R') },
      a.cue,
      { at: placed, dur: 1, do: M.hug('R') },
      { at: placed + 2, do: { yaw: 0, lx: 0, turn: -0.1 } },
      { at: b(4.4), dur: 15, do: M.veil('L') },
      { at: b(6), do: [M.down('L'), { ...FACE.happy, open: 0 }] },
    ], { seed: 2, base: (t, q) => ({ ...FACE.happy, open: 0, ...(a.base as (t: number, b: typeof q) => object)(t, q) }) });
    return { play, off: a.off };
  }, [b, placed]);

  const plays = React.useMemo(() => classPlays((i) => [
    { at: -60, do: [FACE.happy, { open: 0, yaw: i > 3 ? 0.3 : 0.45, lx: 0.8, ly: -0.3 }] },
    { at: placed - 4 + i * 2, do: { ...FACE.happy, yaw: 0, lx: 0, ly: 0 } },
    { at: placed + 4 + i * 3, dur: 16, do: [[M.wave('L'), M.laugh, M.hush('L'), M.laugh, M.raise('L'), {}][i], i === 2 ? { smile: 0.5, lx: 0 } : {}] },
  ]), [placed]);
  const rise = (k: number) => 620 * (1 - tween(f, [gather + 2 + k * 2, placed - 2 + k * 2], [0, 1], EASE_IN_OUT));

  const writer = <Writer f={f} spot={spot} play={amadou} empty={f > gather} />;
  const late = <Actor who="yahya" f={f} play={yahya} at={[1168 + (812 - 1168) * group, FLOOR + 190 + (FRONT_Y - FLOOR - 190) * group]} s={1.3 - 0.06 * group} shadow={false} />;
  return (
    <AbsoluteFill>
      <StageCam move={18} shots={[{ at: 0, zoom: 1.35, focus: [930, 1160], to: [540, 790] }, { at: gather, zoom: 1.35, focus: [930, 1160], to: [540, 790] }, { at: placed, zoom: 0.82, focus: [560, 430], to: [532, 476] }]}>
        <Classroom door={1}>
          <List upTo={AMADOU + 1} twice stroke={(i) => (i === YAHYA ? { at, dur } : undefined)} />
        </Classroom>
        <Layer>
          {group > 0 ? null : late}
          {group > 0 ? null : writer}
          {f >= gather ? (
            <>
              <Actor who="fatimetou" f={f} play={teacher.play} at={[1120 + teacher.off(f) * 1.2, BACK_Y - 30]} s={1.2} shadow={false} holdR={P.diary} />
              {BACK.map(({ i, x }, k) => <Actor key={i} who={CLASS[i]} f={f} play={plays[i]} at={[x, BACK_Y + (i % 2) * 20 + rise(k)]} s={CLASS_S} shadow={false} />)}
              <Actor who={CLASS[2]} f={f} play={plays[2]} at={[368, FRONT_Y - 20 + rise(3)]} s={CLASS_S} shadow={false} />
              {writer}
              {late}
            </>
          ) : null}
        </Layer>
        <ChalkPuff x={end[0]} y={end[1]} at={done} />
      </StageCam>
      <Vignette strength={0.16} />
      <Top style={{ top: rtl ? 270 : 252 }}>
        <Headline text={bi(COPY.full)} at={b(2.8)} size={rtl ? 72 : 84} {...ON_WALL} />
      </Top>
      <Sfx at={at} name="chalk" volume={0.8} length={dur} rate={1.1} />
      <Sfx at={done} name="chalk-tap" volume={0.9} />
      <Sfx at={b(3)} name="ding" volume={0.4} />
    </AbsoluteFill>
  );
};
