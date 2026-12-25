import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { useBeat } from '../../../shared/beat';
import { habitOf } from '../../../shared/cast/habits';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { HAND } from '../../../shared/cast/rig';
import { Actor, personOf } from '../../../shared/diary/actor';
import { Choir, CLASS, CLASS_S, classPlays } from '../../../shared/diary/crew';
import { useSaid } from '../../../shared/diary/script';
import { Bubble, cellAt, ChalkPuff, Classroom, FLOOR, INK, Layer, popUp, StageCam, tipOf, useClock, useSide } from '../../../shared/diary/stage';
import { between, spotFor, Spot, Writer } from '../../../shared/diary/writer';
import { Shot, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { clamp, EASE_IN_OUT, tween } from '../../../shared/tokens';
import { Confetti } from '../../../shared/ui/confetti';
import { AMADOU, COPY, NAMES, YAHYA } from '../copy';
import { AT_BOARD, List, nameSize, writing, yahyaPos } from '../stage';

const { FACE } = M;
const buildOf = (who: Parameters<typeof personOf>[0]) => personOf(who).build;

/** The end of the board on one side, the doorway on the other. */
const DOORWAY: Shot = { at: 0, zoom: 1.1, focus: [1072, 1128], to: [540, 1140] };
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

/** The teacher is back. She is not angry: she reads the board, all of it, down to the name somebody is standing in front of. */
export const DoorScene: React.FC = () => {
  const { f, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const hiding = useHiding();
  const [cx, cy] = cellAt(AMADOU);
  const said = useSaid();
  const [read, whole, perfect] = [said('read'), said('whole'), said('perfect')];
  const stopAt = b(2);
  const row = (k: number) => stopAt + 6 + ((whole.at - stopAt - 10) * k) / 3;
  const peek = whole.at - 4;
  const sinks = whole.at + 12;
  const says = perfect.at;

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
      { at: row(1), dur: 10, do: { lx: -0.95, ly: -0.35 } },
      { at: row(2), dur: 10, do: { lx: -0.7, ly: 0 } },
      { at: row(3), dur: 10, do: { lx: -0.95, ly: 0.3, pitch: 0.05 } },
      // There is one she cannot see.
      { at: peek, dur: 15, do: [FACE.doubt, { tilt: -13, lean: -6, sway: -8, yaw: -0.55, lx: -0.9, ly: 0.35 }] },
      { at: whole.end + 6, dur: 16, do: [FACE.proud, { tilt: 0, lean: 0, sway: 0, yaw: -0.35, lx: -0.6, ly: 0.2, pitch: 0.12 }] },
      { at: says, do: [M.say({ seed: 2, mood: { smile: 0.6, brow: 0.4, lid: 0.85 } }), M.beatIn('L', 0.4, 0.7), { yaw: -0.3, lx: -0.5, ly: 0 }] },
      { at: perfect.end + 4, do: [M.down('L'), FACE.calm, { smile: 0.7, turn: -0.1, yaw: 0, lx: 0, tilt: 0 }] },
    ], { seed: 2, base: (t, q) => ({ ...FACE.calm, ...(a.base as (t: number, b: typeof q) => object)(t, q) }) });
    return { play, off: a.off };
  }, [stopAt, peek, says, whole, perfect.end]);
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
    { at: says + 6, do: { ...FACE.surprised, open: 0.3, round: 0.6, sweat: 1, crouch: 88, ly: -0.7 } },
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

  return (
    <AbsoluteFill>
      <StageCam
        move={13}
        shots={[
          { at: 0, zoom: 1.6, focus: [cx + 90, cy + 36], to: [rtl ? 800 : 760, 760] },
          { ...DOORWAY, at: 16 },
          { ...DOORWAY, zoom: 1.3, at: perfect.end + 20 },
        ]}
      >
        <Classroom door={tween(f, [4, 18], [0, 1], EASE_IN_OUT)}>
          <List upTo={AMADOU + 1} twice />
        </Classroom>
        <Layer>
          {f >= 5 ? <Actor who="fatimetou" f={f} play={teacher.play} at={[1236 + teacher.off(f) * s * 0.82, FLOOR - 20 + 190 * come]} s={s} opacity={tween(f, [6, 12])} holdR={P.diary} /> : null}
          <Writer f={f} spot={spot} play={amadou} empty={f > 5} />
          {FRONT.map(({ i, x, y }, k) => <Actor key={i} who={CLASS[i]} f={f} play={plays[i]} at={[x, y + popUp(f, fps, 5 + k * 3, 800).y]} s={FRONT_S} shadow={false} />)}
        </Layer>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(perfect.text)} at={says - 2} x={330} y={rtl ? 425 : 440} w={430} size={rtl ? 84 : 86} tip={[712, 712]} />
      <Sfx at={2} name="door-open" volume={0.7} />
      <Sfx at={says - 2} name="pop" volume={0.35} />
    </AbsoluteFill>
  );
};

/** Where the heading is, in stage units: its first letter, its end, and the end of what she writes after it. */
const HEAD = { fr: { x: 80, end: 392, from: 430, to: 668, y: 502 }, ar: { x: 80, end: 356, from: 392, to: 566, y: 500 } };

/** One stroke of chalk: « Les bavards » crossed out, « Présents » beside it. The list has not changed; it is the roll call. */
export const TitleScene: React.FC = () => {
  const { f, fps } = useClock();
  const b = useBeat();
  const said = useSaid();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const [done, five] = [said('done'), said('five')];
  const now = React.useMemo(() => ({ strike: { at: b(0.5), dur: 9 }, write: { at: b(1.6), dur: 17 } }), [b]);
  const wrote = now.write.at + now.write.dur;
  const T = buildOf('fatimetou');
  const h = HEAD[lang];
  const S = 1.3;
  const spot = React.useCallback((t: number): Spot => {
    const at = (x: number): Spot => spotFor([x, h.y], 'L', S, 1622, buildOf('fatimetou'));
    const s1 = interpolate(t, [now.strike.at, now.strike.at + now.strike.dur], [0, 1], clamp);
    const s2 = interpolate(t, [now.write.at, wrote], [0, 1], clamp);
    const x = t < now.write.at - 8 ? h.x + (h.end - h.x) * s1 : t < now.write.at ? h.end + (h.from - h.end) * tween(t, [now.write.at - 8, now.write.at]) : h.from + (h.to - h.from) * s2;
    const q = at(x);
    // She stands a little further on than her hand, and steps back when it is done.
    const back = tween(t, [wrote + 3, wrote + 20], [0, 1], EASE_IN_OUT);
    const wobble = s2 > 0 && s2 < 1 ? Math.sin(t * 1.9) * 9 : 0;
    return { ...q, x: q.x + 10 + (820 - q.x) * back, y: q.y - 60 * back, tip: [x, h.y + wobble], L: 1 - back };
  }, [now, wrote, h]);
  const teacher = React.useMemo(() => M.act(T, [
    { at: -60, do: [M.hug('R'), FACE.calm, { turn: -0.25, yaw: -0.6, lx: -0.9, ly: -0.5, pitch: -0.08 }] },
    { at: wrote + 2, dur: 16, do: [FACE.proud, { turn: -0.1, yaw: -0.25, lx: -0.5, ly: -0.2, pitch: 0 }] },
    { at: done.at - 5, dur: 14, do: [M.beatIn('L', 0.4, 0.6), M.say({ seed: 4, mood: { ...FACE.happy, smile: 0.6 } }), { yaw: 0, lx: 0, ly: 0.35, turn: 0 }] },
    { at: done.end, do: [M.down('L'), FACE.calm, { smile: 0.7 }] },
    { at: five.at + 20, dur: 15, do: M.veil('L') },
    { at: five.at + 58, do: [M.down('L'), { ...FACE.happy, open: 0, tilt: 0, pitch: 0 }] },
  ], { seed: 2 }), [T, wrote, done, five.at]);
  // They read it over their shoulders; then they look at each other; then they understand.
  const plays = React.useMemo(() => classPlays((i) => {
    const d = i < 3 ? 1 : -1;
    return [
      { at: -60, do: [FACE.worried, { sweat: 0.3, yaw: -0.35, lx: -0.6, ly: -1, pitch: -0.2 }] },
      { at: now.strike.at + 4 + i * 2, dur: 12, do: [FACE.surprised, { open: 0.15, round: 0.4 }] },
      { at: wrote + 6 + i * 3, dur: 13, do: { ...FACE.surprised, open: 0.4, yaw: -0.2, lx: -0.4, ly: -1 } },
      { at: done.end - 4 + i * 2, dur: 14, do: [FACE.doubt, { yaw: 0.45 * d, lx: 0.8 * d, ly: 0, pitch: 0 }] },
      { at: five.at + 34 + i * 4, dur: 14, do: [FACE.happy, { open: i % 2 ? 0.4 : 0.1, yaw: 0.1 * d, lx: 0.2 * d }] },
    ];
  }), [now, wrote, done.end, five.at]);
  const x0 = rtl ? 440 : 470;
  return (
    <AbsoluteFill>
      <StageCam move={15} shots={[{ at: 0, zoom: 1.32, focus: [x0 - 40, 500], to: [530, 610] }, { at: wrote + 2, zoom: 1.32, focus: [x0, 500], to: [530, 610] }, { at: done.at + 2, zoom: 1, focus: [540, 430], to: [540, 446] }]}>
        <Classroom door={1}>
          <List upTo={AMADOU + 1} twice now={now} />
        </Classroom>
        <Layer>
          <Writer who="fatimetou" f={f} spot={spot} play={teacher} empty={f > wrote + 14} other={P.diary} />
          <Choir f={f} plays={plays} drop={(i) => 30 + popUp(f, fps, i, 300).y} />
        </Layer>
        <ChalkPuff x={h.end + 10} y={h.y} at={now.strike.at + now.strike.dur} />
        <ChalkPuff x={h.to} y={h.y} at={wrote} power={1.3} />
      </StageCam>
      <Vignette strength={0.16} />
      <Bubble text={bi(done.text)} at={done.at - 2} out={done.end + 8} x={150} y={rtl ? 258 : 262} w={600} size={rtl ? 74 : 76} tip={[770, 640]} />
      <Sfx at={now.strike.at} name="chalk" volume={0.85} length={now.strike.dur} rate={0.8} />
      <Sfx at={now.write.at} name="chalk" volume={0.8} length={now.write.dur} />
      <Sfx at={wrote} name="chalk-tap" volume={0.9} />
      <Sfx at={done.at - 2} name="pop" volume={0.35} />
      <Sfx at={wrote + 4} name="ding" volume={0.35} />
    </AbsoluteFill>
  );
};

/** Yahya, late, out of breath. He looks for his name, and it is not there. */
export const YahyaScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { rtl } = useLang();
  const said = useSaid();
  const saved = said('saved');
  const by = 17;
  const says = saved.at;
  const heard = saved.end + 5;
  const raise = heard + 9;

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
    { at: raise + 13, dur: 10, do: { yaw: 0, lx: 0, ly: 0.05, tilt: -4 } },
  ], { seed: 5 }), [says, heard, raise]);
  const spot = React.useCallback((): Spot => ({ x: 836, y: 1960, s: 1.24, tip: [0, 0], L: 0, R: 0 }), []);

  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.hug('R'), ...onPhone, { turn: -0.2 }] },
    { at: 6, do: [FACE.calm, { brow: 0.7, yaw: -0.5, lx: -0.8, ly: 0, pitch: 0 }] },
    { at: says + 10, do: [FACE.happy, { open: 0, lid: 0.85 }] },
    { at: raise + 8, do: [...onPhone, { smile: 0.8 }] },
  ], { seed: 2 }), [says, raise]);

  const plays = React.useMemo(() => classPlays((i) => [
    { at: -60, do: [FACE.calm, { brow: 0.7, yaw: 0.4, lx: 0.9, ly: -0.3 }] },
    { at: heard + i, do: [i === 4 ? M.cover('R') : {}, i === 4 ? FACE.happy : FACE.proud, { open: 0, yaw: i === 4 ? -0.25 : 0.2, lx: i === 4 ? -0.7 : 0.4, ly: -0.6 }] },
  ]), [heard]);

  const ys = 1.3;
  // He comes from past the edge of the frame: waiting behind her, his curls would look like hers.
  return (
    <AbsoluteFill>
      <StageCam move={16} shake={f > 3 && f < 13 ? (13 - f) * 0.7 : 0} shots={[LATE, { ...LATE, at: heard }, { at: raise + 10, zoom: 1.4, focus: [1000, 1150], to: [500, 1010] }]}>
        <Classroom door={1}>
          <List upTo={AMADOU + 1} twice now />
        </Classroom>
        <Layer>
          <Actor who="yahya" f={f} play={yahya.play} at={[1138 + yahya.off(f) * ys + 280 * tween(f, [0, by], [1, 0], (t) => t), FLOOR + 100 + 90 * tween(f, [0, by], [0, 1], (t) => t)]} s={ys} />
          <Actor who="fatimetou" f={f} play={teacher} at={[1520, FLOOR + 240]} s={1.34} holdL={P.phone(true)} holdR={P.diary} />
          <Writer f={f} spot={spot} play={amadou} empty={f < raise - 4} />
          {FRONT.map(({ i, x, y }) => <Actor key={i} who={CLASS[i]} f={f} play={plays[i]} at={[x - 10, y + 60]} s={FRONT_S} shadow={false} />)}
        </Layer>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(saved.text)} at={says - 2} out={saved.end + 6} x={180} y={rtl ? 430 : 440} w={680} size={rtl ? 66 : 68} tip={[508, rtl ? 770 : 775]} />
      <Sfx at={0} name="whoosh" volume={0.7} />
      <Sfx at={2} name="door-open" volume={0.5} rate={1.3} />
      <Sfx at={says - 2} name="pop" volume={0.35} />
      <Sfx at={raise + 8} name="chalk-tap" volume={0.6} />
    </AbsoluteFill>
  );
};

/** The class photo: the back row, then the front one; the teacher behind them all, in the middle. */
const BACK = [
  { i: 0, x: 60 },
  { i: 1, x: 250 },
  { i: 3, x: 800 },
  { i: 5, x: 960 },
  { i: 4, x: 1112 },
];
const BACK_Y = 2060;
const FRONT_Y = 2312;
/** Not quite together: that is what makes it joy. */
const jump = (i: number): M.Move => (t, b) => {
  const k = Math.max(0, t - i * 2.3);
  return { ...(M.hop(58 + (i % 3) * 14, 17 + (i % 3)) as (t: number, q: typeof b) => object)(k, b), ...(M.cheer as (t: number, q: typeof b) => object)(t + i * 3, b) };
};

const Cheer: React.FC<{ text: string }> = ({ text }) => {
  const { font } = useLang();
  return <span style={{ fontFamily: font, fontWeight: 800, fontSize: 74, color: INK, WebkitTextStroke: '14px #ffffff', paintOrder: 'stroke fill' }}>{text}</span>;
};

/** He has talked: his name goes up as well, squeezed in the last corner. The list is the whole class. */
export const FullScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const said = useSaid();
  const side = useSide();
  const [recess, long, longer] = [said('recess'), said('long'), said('longer')];
  const joy = longer.end - 2;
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
    { at: recess.at + 8, dur: 14, do: { ...FACE.worried, sweat: 0, yaw: 0.1, lx: 0.2, ly: -0.7, tilt: 0 } },
    { at: long.end, do: { inner: 1, smile: -0.4, lid: 0.9 } },
    { at: joy, dur: 10, ease: 'lively', do: [jump(2), FACE.laughing, { lid: 0.8 }] },
  ], { seed: 5 }), [done, gather, placed, recess.at, long.end, joy]);

  const yahya = React.useMemo(() => M.act(buildOf('yahya'), [
    { at: -60, do: [FACE.worried, { yaw: -0.4, lx: -0.8, ly: 0, sweat: 0.4 }] },
    { at: at + 6, dur: 10, ease: 'lively', do: [FACE.surprised, { yaw: -0.45, lx: -0.9, ly: -0.6 }] },
    { at: done + 4, do: [M.bothDown, FACE.sleepy, { yaw: -0.2, lx: -0.5, ly: 0, shL: -3, shR: -3 }] },
    { at: gather, dur: 12, do: M.walk(-1, { period: 20, turn: 0.4 }) },
    { at: placed - 6, do: [M.stop, FACE.sleepy, { yaw: 0, lx: 0 }] },
    { at: recess.at + 14, dur: 14, do: { yaw: -0.2, lx: -0.3, ly: -0.6 } },
    { at: joy + 6, dur: 10, ease: 'lively', do: [M.cheer, FACE.happy, { shL: 10, shR: 10 }] },
    // Late for that too: that is when he yawns.
    { at: joy + 44, dur: 12, do: [M.bothDown, M.yawn('R')] },
  ], { seed: 8 }), [at, done, gather, placed, recess.at, joy]);

  const teacher = React.useMemo(() => {
    const T = buildOf('fatimetou');
    const a = M.arrive(T, -1, placed + 6, habitOf('fatimetou', 'L').gait);
    const play = M.act(T, [
      { at: -60, do: M.hug('R') },
      a.cue,
      { at: placed, dur: 1, do: M.hug('R') },
      { at: placed + 2, do: { yaw: 0, lx: 0, turn: -0.1 } },
      { at: recess.at + 12, dur: 14, do: [FACE.calm, { brow: 0.8, yaw: -0.35, lx: -0.6, ly: 0.7, pitch: 0.12 }] },
      // Long… she lets them wait.
      { at: long.at - 3, dur: 12, do: [M.say({ seed: 2, mood: { smile: 0.05, brow: -0.1 } }), { yaw: -0.1, lx: -0.2, ly: 0.5 }] },
      { at: long.end, dur: 14, do: [{ ...FACE.stern, smile: 0 }, { yaw: 0.2, lx: 0.5, ly: 0.6, lid: 0.7 }] },
      { at: longer.at - 3, dur: 10, ease: 'lively', do: [M.beatIn('L', 0, 1), M.say({ seed: 3, mood: { ...FACE.happy, smile: 0.9, brow: 0.7 } }), { yaw: 0, lx: 0, ly: 0.4 }] },
      { at: longer.end + 6, do: [M.veil('L'), { ...FACE.happy, open: 0, ly: 0.2 }] },
      { at: longer.end + 50, do: [M.down('L'), { ...FACE.happy, open: 0, pitch: 0, tilt: 3 }] },
    ], { seed: 2, base: (t, q) => ({ ...FACE.happy, open: 0, ...(a.base as (t: number, b: typeof q) => object)(t, q) }) });
    return { play, off: a.off };
  }, [placed, recess.at, long, longer]);

  const plays = React.useMemo(() => classPlays((i) => [
    { at: -60, do: [FACE.happy, { open: 0, yaw: i > 3 ? 0.3 : 0.45, lx: 0.8, ly: -0.3 }] },
    { at: placed - 4 + i * 2, do: { ...FACE.happy, yaw: 0, lx: 0, ly: 0 } },
    // The question they all have; he is the one who dares.
    ...(i === 0
      ? [{ at: recess.at - 4, dur: 14, ease: 'lively' as const, do: [M.raise('R', 0.6), M.say({ seed: 1, mood: { brow: 0.8, inner: 1, smile: 0 } }), { yaw: 0.35, lx: 0.6, ly: -0.6 }] }, { at: recess.end + 4, do: [M.down('R'), FACE.worried, { sweat: 0 }] }]
      : [{ at: recess.at + 6 + i * 2, dur: 14, do: [FACE.worried, { sweat: 0, yaw: i > 2 ? -0.3 : 0.25, lx: i > 2 ? -0.6 : 0.5, ly: -0.6 }] }]),
    { at: long.end - 2 + i, dur: 13, do: { ...FACE.sad, ly: 0.3, pitch: 0.18, shL: -5, shR: -5 } },
    { at: joy + i, dur: 9, ease: 'lively', do: [jump(i), FACE.laughing, { lid: i % 2 ? 0.16 : 0.9, yaw: 0, pitch: -0.1, shL: 10, shR: 10 }] },
  ]), [placed, recess, long.end, joy]);
  const rise = (k: number) => 620 * (1 - tween(f, [gather + 2 + k * 2, placed - 2 + k * 2], [0, 1], EASE_IN_OUT));

  const writer = <Writer f={f} spot={spot} play={amadou} empty={f > gather} />;
  const late = <Actor who="yahya" f={f} play={yahya} at={[1168 + (812 - 1168) * group, FLOOR + 190 + (FRONT_Y - FLOOR - 190) * group]} s={1.3 - 0.06 * group} shadow={false} />;
  return (
    <AbsoluteFill>
      <StageCam move={18} shots={[{ at: 0, zoom: 1.35, focus: [930, 1160], to: [540, 790] }, { at: gather, zoom: 1.35, focus: [930, 1160], to: [540, 790] }, { at: placed, zoom: 0.82, focus: [560, 430], to: [532, 500] }, { at: long.at - 6, zoom: 0.82, focus: [560, 430], to: [532, 500] }, { at: longer.at - 4, zoom: 1.02, focus: [555, 1300], to: [520, 1130] }, { at: joy + 26, zoom: 0.82, focus: [560, 430], to: [532, 500] }]}>
        <Classroom door={1}>
          <List upTo={AMADOU + 1} twice now stroke={(i) => (i === YAHYA ? { at, dur } : undefined)} />
        </Classroom>
        <Layer>
          {group > 0 ? null : late}
          {group > 0 ? null : writer}
          {f >= gather ? (
            <>
              <Actor who="fatimetou" f={f} play={teacher.play} at={[520 + teacher.off(f) * 1.2, BACK_Y - 10]} s={1.34} shadow={false} holdR={P.diary} />
              {BACK.map(({ i, x }, k) => <Actor key={i} who={CLASS[i]} f={f} play={plays[i]} at={[x, BACK_Y + (i % 2) * 20 + rise(k)]} s={CLASS_S} shadow={false} />)}
              <Actor who={CLASS[2]} f={f} play={plays[2]} at={[366, FRONT_Y - 20 + rise(3)]} s={CLASS_S} shadow={false} />
              {writer}
              {late}
            </>
          ) : null}
        </Layer>
        <ChalkPuff x={end[0]} y={end[1]} at={done} />
      </StageCam>
      <Vignette strength={0.16} />
      <Bubble text={bi(recess.text)} at={recess.at - 2} out={recess.end + 8} x={rtl ? 150 : 70} y={rtl ? 262 : 270} w={rtl ? 560 : 600} size={rtl ? 66 : 68} tip={[142, 1235]} />
      <Bubble text={bi(long.text)} at={long.at - 2} out={longer.at - 6} x={230} y={rtl ? 262 : 270} w={560} size={rtl ? 72 : 76} tip={[512, 900]} />
      <Bubble text={bi(longer.text)} at={longer.at - 2} out={longer.end + 10} x={200} y={rtl ? 262 : 270} w={640} size={rtl ? 84 : 92} tip={[500, 738]} />
      <Confetti x={side(300)} y={1250} at={joy + 3} count={46} power={1.05} life={95} />
      <Confetti x={side(780)} y={1250} at={joy + 7} count={46} power={1.05} life={95} />
      {[{ x: 70, y: 1010, r: -8 }, { x: 700, y: 960, r: 7 }].map(({ x, y, r }, k) => {
        const p = popUp(f, 30, joy + 3 + k * 5, 1).y;
        return f >= joy + 3 + k * 5 && f < joy + 58 ? (
          <div key={k} dir={rtl ? 'rtl' : 'ltr'} style={{ position: 'absolute', left: side(x, 260), top: y, width: 260, textAlign: 'center', fontFamily: 'inherit', zIndex: 27, rotate: `${rtl ? -r : r}deg`, scale: String(1 - p), opacity: tween(f, [joy + 48, joy + 58], [1, 0]) }}>
            <Cheer text={bi(COPY.cheer)} />
          </div>
        ) : null;
      })}
      <Sfx at={recess.at - 2} name="pop" volume={0.3} />
      <Sfx at={long.at - 2} name="pop" volume={0.3} rate={0.8} />
      <Sfx at={longer.at - 2} name="pop" volume={0.4} rate={1.2} />
      <Sfx at={joy + 1} name="cheer" volume={0.62} />
      <Sfx at={at} name="chalk" volume={0.8} length={dur} rate={1.1} />
      <Sfx at={done} name="chalk-tap" volume={0.9} />
      <Sfx at={placed} name="ding" volume={0.3} />
    </AbsoluteFill>
  );
};
