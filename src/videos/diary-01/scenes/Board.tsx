import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { useBeat } from '../../../shared/beat';
import * as M from '../../../shared/cast/moves';
import { habitOf } from '../../../shared/cast/habits';
import * as P from '../../../shared/cast/props';
import { HAND, jointX, Pose, reachNear } from '../../../shared/cast/rig';
import { Actor, personOf } from '../../../shared/diary/actor';
import { DiaryTag, ON_WALL } from '../../../shared/diary/marks';
import { Bubble, cellAt, ChalkPuff, Classroom, FLOOR, Layer, popUp, StageCam, tipOf, useClock } from '../../../shared/diary/stage';
import { Shot, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx, Top } from '../../../shared/rig';
import { clamp, EASE_IN_OUT, tween } from '../../../shared/tokens';
import { Headline } from '../../../shared/ui/Headline';
import { AMADOU, COPY, NAMES, TWICE } from '../copy';
import { ASIDE, AWAY, between, Choir, classPlays, IN_CLASS, List, nameSize, PODIUM, RUSH, RUSH_END, RUSH_TO, rushSpot, Spot, spotFor, step, twicePos, writing, Writer } from '../stage';

const { FACE } = M;
const buildOf = (who: Parameters<typeof personOf>[0]) => personOf(who).build;

/** On the board: `x` of the stage at `screenX` of the frame, the top of the board at `y`. Arabic keeps clear of the right-hand buttons. */
const useBoardShot = () => {
  const { rtl } = useLang();
  return (at: number, zoom: number, x: number, screenX: number, y: number): Shot => ({ at, zoom, focus: [x, 430], to: [screenX + (rtl ? 32 : 0), y] });
};

/** One of the class right in front of us, from the chest up: the middle of the face at (x, 1470). */
const NEAR_S = 2.1;
const near = (who: Parameters<typeof personOf>[0], x: number): [number, number] => {
  const b = buildOf(who);
  return [x, 1470 + (b.hipY + b.torso + b.headUp) * NEAR_S];
};

/** « Moi ? »: a finger on one's own chest. */
const me = (s: 'L' | 'R'): M.Move => (_, b) => ({ ...reachNear(b, s, -jointX(b) + b.shoulder * 0.5, b.torso * 0.16, 24, 0.94), [`w${s}`]: 4, [`h${s}`]: HAND.point }) as Partial<Pose>;

/**
 * The cover, the rule, and the first name. Frame 0: « Les bavards » and one
 * name already, Sidi's, though nobody has spoken; the teacher is on her way
 * out. She goes, the door shuts, he protests: that is talking.
 */
export const HookScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const shot = useBoardShot();
  // Arabic lines are taller: the board hangs a little lower.
  const top = rtl ? 580 : 545;
  const slam = b(3.6);
  const says = b(5);
  const twice = { at: b(7), dur: 11 };
  const caught = twice.at + 5;

  // She gives the rule over her shoulder, and goes.
  const teacher = React.useMemo(() => {
    const T = buildOf('fatimetou');
    const go = M.depart(T, 1, 28, habitOf('fatimetou', 'L').gait, [M.hug('R'), FACE.calm]);
    const play = M.act(T, [
      { at: -60, do: [M.hug('R'), M.point('L', 0.24, -0.62), { turn: -0.2, yaw: -0.55, lx: -0.7, pitch: -0.05 }] },
      { at: 2, do: M.say({ seed: 2, mood: { smile: 0.45, brow: 0.35 } }) },
      { at: 22, do: { ...FACE.calm, ...M.down('L') } },
      go.cue,
    ], { seed: 2, base: FACE.calm });
    return { play, off: go.off };
  }, []);

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: -60, do: [FACE.stern, { yaw: -0.4, lx: -0.7, ly: -0.6, tilt: 3 }] },
    { at: 7, do: [FACE.proud, { yaw: 0.55, lx: 0.8, ly: -0.1, tilt: 0 }] },
    { at: 20, dur: 10, do: M.nodding },
    { at: slam + 5, dur: 14, do: [FACE.stern, { yaw: -0.15, lx: -0.2, ly: 0.35, lid: 0.6, tilt: -3, pitch: 0.12 }] },
    { at: says + 5, dur: 10, do: [FACE.doubt, { yaw: -0.4, lx: -0.7, ly: 0.8, pitch: 0.2 }] },
    { at: twice.at - 6, dur: 12, do: [FACE.stern, { yaw: -0.4, lx: -0.7, ly: -0.7, pitch: -0.05 }] },
    { at: b(8.1), do: [FACE.proud, { yaw: -0.3, lx: -0.6, ly: 0.75, pitch: 0.16, tilt: 4 }] },
  ], { seed: 5 }), [b, slam, says, twice.at]);

  const sidi = React.useMemo(() => M.act(buildOf('sidi'), [
    { at: -60, do: [FACE.surprised, { yaw: 0.25, lx: 0.3, ly: -1, pitch: -0.24, tilt: -5 }] },
    { at: 12, do: [FACE.worried, me('L'), { sweat: 0, open: 0.4, round: 0.8, yaw: 0.5, lx: 0.7, ly: -0.7, pitch: -0.12, tilt: 4 }] },
    { at: 34, do: { yaw: 0, lx: 0, ly: 0.05, pitch: 0, brow: 1, inner: 0.8, tilt: -4 } },
    { at: slam, dur: 9, ease: 'lively', do: { shL: 14, shR: 14, lid: 1.25, open: 0.2, crouch: 10 } },
    { at: says - 3, dur: 14, ease: 'lively', do: [M.shrug, M.say({ seed: 1, mood: { brow: 0.9, inner: 0.8, smile: -0.1 } }), { yaw: 0.35, lx: 0.5, ly: -0.6, crouch: 0 }] },
    { at: b(6.5), do: [M.bothDown, FACE.worried, { sweat: 0, yaw: 0.35, lx: 0.4, ly: -0.7 }] },
    { at: caught, dur: 10, ease: 'lively', do: [FACE.surprised, { yaw: 0.2, lx: 0.3, ly: -1, pitch: -0.2 }] },
    { at: b(8.2), dur: 13, ease: 'lively', do: [M.cover('R'), { ...FACE.worried, open: 0, lid: 1.2 }, { yaw: 0, lx: 0, ly: 0, pitch: 0.06, tilt: -3 }] },
  ], { seed: 1 }), [b, slam, says, caught]);

  const spot = React.useMemo(() => {
    const name = tipOf(NAMES[0], cellAt(0), 1, lang);
    const from: Spot = { ...spotFor(name, 'L'), tip: [name[0] + (rtl ? 15 : 6), name[1]] };
    const pos = twicePos(lang);
    const end = spotFor(tipOf(TWICE, pos, 1, lang), 'L');
    return (t: number): Spot => {
      // A full stop after the name, on the first frames; then the hand comes off the board to listen.
      const tap = t < 8 ? Math.sin((Math.max(0, t) / 8) * Math.PI) : 0;
      const hold = 1 - tween(t, [10, 22], [0, 1], EASE_IN_OUT) + tween(t, [b(6), b(6.9)], [0, 1], EASE_IN_OUT) - tween(t, [b(8), b(9)], [0, 1], EASE_IN_OUT);
      const go = tween(t, [b(6.2), twice.at], [0, 1], EASE_IN_OUT);
      const p = interpolate(t, [twice.at, twice.at + twice.dur], [0, 1], clamp);
      const q = between(from, { ...end, tip: tipOf(TWICE, pos, p, lang) }, go);
      return { ...q, tip: [q.tip[0] + tap * 5, q.tip[1] + tap * 8], L: hold };
    };
  }, [b, lang, rtl, twice.at, twice.dur]);

  const first = tipOf(NAMES[0], cellAt(0), 1, lang);
  const last = tipOf(TWICE, twicePos(lang), 1, lang);
  const shake = f >= slam && f < slam + 9 ? (1 - (f - slam) / 9) * 9 : 0;
  return (
    <AbsoluteFill>
      <StageCam shake={shake} move={26} shots={[shot(0, 1.2, 30, 18, top), shot(b(4), 1.7, 30, 8, top), shot(b(5.7), 1.7, 30, 8, 236)]}>
        <Classroom>
          <List upTo={1} twice={twice} />
        </Classroom>
        <Layer>
          <Writer f={f} spot={spot} play={amadou} />
          {f < slam + 12 ? <Actor who="fatimetou" f={f} play={teacher.play} at={[768 + teacher.off(f) * 1.15, FLOOR + 40]} s={1.15} holdR={P.diary} /> : null}
        </Layer>
        <ChalkPuff x={first[0] + 8} y={first[1] + 8} at={3} />
        <ChalkPuff x={last[0]} y={last[1]} at={twice.at + twice.dur} />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        <Actor who="sidi" f={f} play={sidi} at={near('sidi', 262)} s={NEAR_S} shadow={false} />
      </Layer>
      <DiaryTag out={b(4)} />
      <Top style={{ top: rtl ? 290 : 306 }}>
        <Headline text={bi(COPY.hook)} at={-90} out={b(3.9)} size={rtl ? 86 : 96} {...ON_WALL} style={{ maxWidth: 800 }} />
      </Top>
      <Bubble text={bi(COPY.rule)} at={3} out={b(3.4)} x={600} y={rtl ? 742 : 728} w={rtl ? 330 : 336} size={rtl ? 48 : 47} tip={[884, rtl ? 1066 : 1036]} />
      <Bubble text={bi(COPY.sidi)} at={says - 2} out={b(8)} x={rtl ? 142 : 64} y={rtl ? 880 : 890} w={rtl ? 520 : 600} size={rtl ? 78 : 80} tip={[285, 1252]} />
      <Sfx at={2} name="chalk-tap" volume={0.7} />
      <Sfx at={3} name="pop" volume={0.4} />
      <Sfx at={slam} name="door" volume={0.75} />
      <Sfx at={slam + 12} name="tick" volume={0.5} />
      <Sfx at={says - 2} name="pop" volume={0.5} />
      <Sfx at={twice.at} name="chalk" volume={0.75} length={twice.dur} />
      <Sfx at={twice.at + twice.dur} name="chalk-tap" volume={0.7} />
    </AbsoluteFill>
  );
};

/** Coumba defends him: written. Mariem says « chut »: written. Each time the camera is already there. */
export const DefenseScene: React.FC = () => {
  const { f, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const shot = useBoardShot();
  const cut = b(3.7);
  const one = React.useMemo(() => ({ at: b(2), dur: 11 }), [b]);
  const two = React.useMemo(() => ({ at: b(5.3), dur: 9 }), [b]);

  const spot = React.useMemo(() => {
    const p = (s: { at: number; dur: number }, t: number) => interpolate(t, [s.at, s.at + s.dur], [0, 1], clamp);
    // As the last shot left him: the hand down, the chalk in it.
    const from = { ...spotFor(tipOf(TWICE, twicePos(lang), 1, lang), 'L'), L: 0 };
    return (t: number): Spot =>
      t < one.at
        ? between(from, writing(1, 0, lang), tween(t, [2, one.at], [0, 1], EASE_IN_OUT))
        : t < cut
          ? writing(1, p(one, t), lang)
          : t < two.at
            ? between(writing(1, 1, lang), writing(2, 0, lang), tween(t, [cut, two.at], [0, 1], EASE_IN_OUT))
            : writing(2, p(two, t), lang);
  }, [lang, one, two, cut]);

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: 6, do: [FACE.doubt, { yaw: -0.35, lx: -0.6, ly: 0.8, pitch: 0.18 }] },
    { at: one.at - 7, dur: 12, do: [FACE.stern, { yaw: -0.45, lx: -0.7, ly: -0.6, pitch: -0.05 }] },
    { at: one.at + one.dur + 2, dur: 12, do: [FACE.proud, { yaw: -0.2, ly: 0.6, pitch: 0.1 }] },
    { at: cut + 4, dur: 12, do: [FACE.doubt, { yaw: 0.35, lx: 0.5, ly: 0.8, pitch: 0.18 }] },
    { at: two.at - 5, dur: 10, do: [FACE.stern, { yaw: 0.45, lx: 0.75, ly: -0.6, pitch: -0.05 }] },
    { at: two.at + two.dur + 2, dur: 12, do: [FACE.proud, { yaw: 0.2, lx: 0.3, ly: 0.7, pitch: 0.1 }] },
  ], { seed: 5, base: FACE.proud }), [one, two, cut]);

  const coumba = React.useMemo(() => M.act(buildOf('coumba'), [
    { at: -40, do: [FACE.calm, { yaw: 0.35, lx: 0.5, ly: -0.5 }] },
    { at: 3, dur: 14, ease: 'lively', do: M.raise('R') },
    { at: b(0.5), do: M.say({ seed: 3, mood: { smile: 0.5, brow: 0.7 } }) },
    { at: b(1.9), do: { ...FACE.happy, pitch: 0 } },
    { at: one.at + 6, dur: 10, ease: 'lively', do: [FACE.surprised, { yaw: 0.45, lx: 0.5, ly: -1, pitch: -0.2 }] },
    // The arm comes down as slowly as it can.
    { at: one.at + 14, dur: 22, ease: 'calm', do: [M.down('R'), FACE.shy, { blush: 0.4, yaw: 0, lx: 0, ly: 0 }] },
  ], { seed: 4 }), [b, one]);

  const mariem = React.useMemo(() => M.act(buildOf('mariem'), [
    { at: cut - 20, do: [FACE.stern, { yaw: -0.4, lx: -0.7 }] },
    { at: cut + 5, dur: 12, ease: 'lively', do: [M.hush('L'), { yaw: -0.35, lx: -0.6, browD: 0 }] },
    // Written, her finger still on her lips.
    { at: two.at + 5, dur: 10, ease: 'lively', do: { lid: 1.25, brow: 1, inner: 0.4, yaw: -0.25, lx: -0.4, ly: -1, pitch: -0.12, shL: 8, shR: 8 } },
    { at: two.at + 17, dur: 10, do: { yaw: 0, lx: 0, ly: 0.05, pitch: 0.05, inner: 0.9 } },
  ], { seed: 7 }), [cut, two.at]);

  const c = popUp(f, fps, 0, 760);
  const cOut = tween(f, [cut - 3, cut + 7], [0, 1000], EASE_IN_OUT);
  const m = popUp(f, fps, cut + 3, 900);
  const [cx, cy] = near('coumba', 262);
  const [mx, my] = near('mariem', 770);
  const tail1 = tipOf(NAMES[1], cellAt(1), 1, lang);
  const tail2 = tipOf(NAMES[2], cellAt(2), 1, lang);
  return (
    <AbsoluteFill>
      <StageCam move={14} shots={[shot(0, 1.7, 30, 8, 236), shot(16, 1.6, 398, 150, 236), shot(cut, 1.6, 398, 150, 236), shot(cut + 14, 1.7, 710, 420, 236)]}>
        <Classroom>
          <List upTo={1} twice stroke={(i) => (i === 1 ? one : i === 2 ? two : undefined)} />
        </Classroom>
        <Layer>
          <Writer f={f} spot={spot} play={amadou} />
        </Layer>
        <ChalkPuff x={tail1[0]} y={tail1[1]} at={one.at + one.dur} />
        <ChalkPuff x={tail2[0]} y={tail2[1]} at={two.at + two.dur} />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        {f < cut + 9 ? <Actor who="coumba" f={f} play={coumba} at={[cx, cy + c.y + cOut]} s={NEAR_S} shadow={false} /> : null}
        {f >= cut + 3 ? <Actor who="mariem" f={f} play={mariem} at={[mx, my + m.y]} s={NEAR_S} shadow={false} /> : null}
      </Layer>
      <Bubble text={bi(COPY.coumba)} at={b(0.4)} out={cut - 4} x={rtl ? 142 : 60} y={rtl ? 780 : 790} w={510} size={rtl ? 62 : 58} tip={[285, 1262]} />
      <Bubble text={bi(COPY.mariem)} at={cut + 8} out={b(6.9)} x={rtl ? 540 : 570} y={860} w={rtl ? 400 : 340} size={rtl ? 62 : 68} tip={[765, 1240]} />
      <Sfx at={0} name="soft-whoosh" volume={0.4} />
      <Sfx at={b(0.4)} name="pop" volume={0.5} />
      <Sfx at={one.at} name="chalk" volume={0.75} length={one.dur} />
      <Sfx at={one.at + one.dur} name="chalk-tap" volume={0.7} />
      <Sfx at={cut} name="soft-whoosh" volume={0.45} rate={1.15} />
      <Sfx at={cut + 8} name="hush" volume={0.7} />
      <Sfx at={two.at} name="chalk" volume={0.8} length={two.dur} rate={1.1} />
      <Sfx at={two.at + two.dur} name="chalk-tap" volume={0.75} />
    </AbsoluteFill>
  );
};

/** The count over the board, bumping with every name. */
const Count: React.FC<{ n: number; bump: number }> = ({ n, bump }) => {
  const bi = useBi();
  const { font, dir, rtl } = useLang();
  return (
    <div dir={dir} style={{ fontFamily: font, fontWeight: 800, fontSize: rtl ? 92 : 104, lineHeight: rtl ? 1.15 : 1, letterSpacing: rtl ? 0 : -2, color: ON_WALL.color, scale: String(1 + bump * 0.09), fontVariantNumeric: 'tabular-nums' }}>
      {bi(COPY.count(n))}
    </div>
  );
};

/** What each of the class does while the names go up: they all have something to say about it. */
const TALK: M.Cue[][] = [
  [{ at: 0, do: [M.shrug, M.say({ seed: 1, mood: { brow: 0.9, inner: 0.7 } })] }, { at: 60, do: [M.point('R', 0.62, 0.1), { yaw: 0.4, lx: 0.7 }] }, { at: 100, do: [M.down('R'), M.shrug] }],
  [{ at: 0, do: [M.say({ seed: 4, mood: FACE.happy }), { yaw: -0.4, lx: -0.6 }] }, { at: 44, do: [M.laugh, { yaw: 0 }] }],
  [{ at: 0, do: [M.hush('L'), { yaw: -0.4, lx: -0.6 }] }, { at: 50, do: { yaw: 0.45, lx: 0.7 } }, { at: 92, do: [M.down('L'), M.say({ seed: 9, mood: FACE.stern })] }],
  [{ at: 0, do: [M.say({ seed: 6, mood: { brow: 0.6 } }), M.beat('R', 1), { yaw: 0.35, lx: 0.6 }] }, { at: 76, do: [M.down('R'), M.laugh, { yaw: -0.2 }] }],
  [{ at: 0, do: [M.raise('L'), M.say({ seed: 2, mood: { brow: 0.8, smile: 0.4 } }), { yaw: -0.25, lx: -0.4 }] }],
  [{ at: 0, do: [M.laugh, { yaw: -0.3 }] }, { at: 52, do: [M.say({ seed: 8, mood: { brow: 0.7 } }), M.point('L', 0.6, 0.1), { yaw: -0.45, lx: -0.7 }] }, { at: 104, do: [M.down('L'), M.laugh] }],
];
/** Where each of the eight bubbles comes from. */
const SEATS = [1, 4, 0, 3, 5, 2, 1, 4];

/** Everyone protests, everyone is written: 23 names, faster and faster, then the whole class minus one place. */
export const NamesScene: React.FC = () => {
  const { f, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const shot = useBoardShot();
  const written = RUSH.filter((s) => f >= s.at + s.dur * 0.5);
  const n = 3 + written.length;
  const last = written[written.length - 1];
  const bump = last ? Math.max(0, 1 - (f - last.at - last.dur * 0.5) / 5) : 0;
  // Done: he lands in front of the class, out of breath, proud.
  const leave = RUSH_END + 1;
  const land = RUSH_END + 11;
  const spot = React.useMemo(() => {
    const first = writing(2, 1, lang);
    return (t: number): Spot => {
      if (t <= leave) return rushSpot(t, first, lang);
      const k = tween(t, [leave, land], [0, 1], (x) => x);
      const q = between(rushSpot(leave, first, lang), PODIUM, k);
      return { ...q, y: q.y - Math.sin(k * Math.PI) * 190, L: 0, R: Math.max(0, 1 - k * 3) };
    };
  }, [lang, leave, land]);
  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: 40, do: { sweat: 1, inner: 0.6, open: 0.25, teeth: 1 } },
    { at: leave - 1, dur: 10, do: [M.stop, FACE.surprised, { sweat: 1 }] },
    { at: land, dur: 9, ease: 'lively', do: { crouch: 34 } },
    { at: land + 5, dur: 13, do: [M.pant, M.bothDown, { crouch: 6 }] },
    { at: land + 19, dur: 14, do: [M.onHip('L'), FACE.proud, { sweat: 0.7, pitch: -0.1, tilt: -4, lean: 0, crouch: 0, open: 0 }] },
  ], { seed: 5, base: (t, q) => ({ ...FACE.stern, ...(M.walk(1, { ...M.RUN, period: 12, turn: 0, lean: 0, arms: 0.5 }) as (t: number, b: typeof q) => Partial<Pose>)(t, q), yaw: 0.4 * Math.sin(t * 0.5), lx: 0.6 * Math.sin(t * 0.5), ly: -0.5 }) }), [leave, land]);
  const plays = React.useMemo(() => classPlays((i) => TALK[i].map((c) => ({ ...c, at: c.at + i * 3 }))), []);
  const fast = f > RUSH[11].at && f <= RUSH_END;
  const board = f <= land - 5;
  const writer = (
    <>
      {fast ? [3, 1.5].map((k, j) => <Writer key={k} f={f} spot={(t) => spot(t - k)} play={(t) => amadou(t - k)} opacity={0.16 + j * 0.14} />) : null}
      <Writer f={f} spot={spot} play={amadou} />
    </>
  );
  return (
    <AbsoluteFill>
      <StageCam move={16} shots={[shot(0, 1.7, 710, 420, 236), { at: 16, zoom: 1, focus: [540, 430], to: [540, 430] }, { at: b(9.6), zoom: 1, focus: [540, 430], to: [540, 430] }, { at: b(11), zoom: 1.05, focus: [540, 430], to: [540, 456] }]}>
        <Classroom>
          <List upTo={3} twice stroke={(i) => RUSH.find((s) => s.i === i)} />
        </Classroom>
        <Layer>
          {board ? writer : null}
          <Choir f={f} plays={plays} drop={(i) => popUp(f, fps, 2 + i * 3, 760).y - Math.abs(Math.sin(f * 0.3 + i * 1.3)) * 12} />
          {board ? null : writer}
        </Layer>
      </StageCam>
      <Vignette strength={0.15} />
      <Top style={{ top: rtl ? 212 : 226 }} gap={0}>
        <div style={{ opacity: tween(f, [10, 18]) }}>
          <Count n={n} bump={bump} />
        </div>
        <Headline text={bi(COPY.inTwo)} at={RUSH_END + 10} size={rtl ? 58 : 66} {...ON_WALL} />
      </Top>
      {COPY.chatter.map((line, k) => {
        const seat = IN_CLASS[SEATS[k]];
        const at = 20 + k * 12;
        const w = rtl ? 290 : 270;
        return <Bubble key={k} text={bi(line)} at={at} out={at + 20} x={Math.min(Math.max(seat - w / 2, 24), 680)} y={1090 - (k % 2) * 30} w={w} size={rtl ? 46 : 42} tip={[Math.min(Math.max(seat, 90), 960), 1246]} />;
      })}
      {RUSH.map((s, k) => (
        <Sfx key={s.i} at={s.at + s.dur} name="chalk-tap" volume={0.6 + 0.2 * (k / RUSH.length)} rate={1 + (k / RUSH.length) * 0.35} />
      ))}
      <Sfx at={RUSH[0].at} name="chalk" volume={0.45} length={Math.round(RUSH_END - RUSH[0].at)} rate={1.25} />
      <Sfx at={4} name="murmur" volume={0.55} />
      <Sfx at={land} name="stamp" volume={0.35} />
    </AbsoluteFill>
  );
};

/** A shout from the soles of the feet. */
const bawl: M.Move = (t) => ({
  smile: -0.2, open: 0.9 + 0.1 * Math.sin(t * 1.3), round: 0.35, wide: 0.3, teeth: 1, lid: 0.35, low: 0.5, brow: -0.6, inner: -0.8, browD: 0, sweat: 0,
  pitch: -0.3, lean: 0, shL: 12, shR: 12, tilt: Math.sin(t * 1.9) * 2.5, crouch: 0,
  aL: 34, bL: 26, wL: 0, uL: 1, kL: 0.9, hL: HAND.fist, aR: 34, bR: 26, wR: 0, uR: 1, kR: 0.9, hR: HAND.fist,
});

/** He asks for silence, and gets it. Nobody says who has just spoken: they point. */
export const OupsScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const shout = b(0.3);
  const quiet = b(1.7);
  const points = b(2.1);
  const oups = b(4);
  const at = b(5.8);
  const dur = 14;
  const shouting = f >= shout && f < quiet;
  const shake = shouting ? 11 * (1 - (f - shout) / (quiet - shout)) : 0;
  const go = tween(f, [b(4.9), at - 2], [0, 1], EASE_IN_OUT);
  const spot = React.useCallback(
    (t: number): Spot => (t >= at ? writing(AMADOU, interpolate(t, [at, at + dur], [0, 1], clamp), lang) : between(PODIUM, writing(AMADOU, 0, lang), tween(t, [b(4.9), at - 2], [0, 1], EASE_IN_OUT))),
    [at, b, lang],
  );
  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: 1, dur: 8, do: { crouch: 26, shL: 10, shR: 10, lid: 0.3, pitch: 0.25, brow: -0.4, inner: -0.5, smile: 0 } },
    { at: shout, dur: 7, ease: 'snap', do: bawl },
    { at: quiet, dur: 14, do: [M.bothDown, FACE.stern, { pitch: 0, tilt: 0 }] },
    // Left, right: all of them.
    { at: b(2.7), dur: 9, do: [FACE.calm, { yaw: -0.6, lx: -0.9, brow: 0.5 }] },
    { at: b(3.15), dur: 9, do: { yaw: 0.6, lx: 0.9, lid: 1.15 } },
    // The chalk, in his own hand.
    { at: b(3.55), dur: 12, do: [M.show('R'), { yaw: 0.35, lx: 0.9, ly: -0.1, pitch: 0.05 }] },
    { at: oups, dur: 10, do: [FACE.worried, { yaw: 0, lx: 0, ly: 0, round: 0.7, open: 0.25, tilt: -5, shL: 10, shR: 10 }] },
    { at: b(4.9), dur: 10, do: [M.walk(1, { period: 18, stride: 0.2, turn: 0.4, arms: 0.5 }), { ...FACE.worried, pitch: 0.2 }] },
    { at: at - 4, dur: 10, do: [M.stop, FACE.sad, { sweat: 1, yaw: 0.45, lx: 0.7, ly: 0, pitch: 0.05 }] },
    { at: at + dur + 4, dur: 14, do: [FACE.shy, { inner: 1, smile: 0.1, sweat: 0.6, yaw: 0, lx: 0, ly: 0.1, tilt: -7, shL: 9, shR: 9 }] },
  ], { seed: 5, base: { ...FACE.proud, ...M.bothDown } }), [at, b, oups, quiet, shout]);
  const plays = React.useMemo(() => classPlays((i) => {
    const s = i < 3 ? ('R' as const) : ('L' as const);
    const d = i < 3 ? 1 : -1;
    // The nearest to him point first.
    const wait = [2, 1, 0, 0, 1, 2][i] * 3;
    return [
      ...TALK[i].filter((c) => c.at < 60).map((c) => ({ ...c, at: c.at - 90 })),
      { at: shout + 1, dur: 9, ease: 'lively', do: [M.startle, { yaw: 0.2 * d }] },
      { at: quiet + 2, do: [M.bothDown, { ...FACE.surprised, open: 0, round: 0, lid: 1.15 }, { yaw: 0.4 * d, lx: 0.8 * d, lean: 0 }] },
      { at: points + wait, dur: 13, ease: 'lively', do: [M.pointNear(s, [0.9, 0.8, 0.44, 0.44, 0.8, 0.9][i], [0.42, 0.26, 0.04, 0.04, 0.26, 0.42][i]), { ...FACE.calm, brow: 0.6, smile: 0.1 }, { yaw: 0.45 * d, lx: 0.85 * d }] },
      { at: b(4.7) + wait, dur: 18, do: M.down(s) },
      { at: at + dur + wait, do: [i % 2 ? FACE.happy : FACE.proud, i === 1 || i === 4 ? M.cover(s) : {}, { yaw: 0.35 * d, lx: 0.7 * d, ly: -0.3 }] },
    ] as M.Cue[];
  }), [at, b, points, quiet, shout]);
  const [cx, cy] = cellAt(AMADOU);
  const end = tipOf(NAMES[AMADOU], [cx, cy], 1, lang, nameSize(AMADOU, lang));
  const seat = f < at - 6;
  const writer = <Writer f={f} spot={spot} play={amadou} />;
  return (
    <AbsoluteFill>
      <StageCam
        shake={shake}
        move={10}
        shots={[
          { at: 0, zoom: 1.05, focus: [540, 430], to: [540, 456] },
          { at: shout + 4, zoom: 1.42, focus: [540, 1340], to: [540, 1190] },
          { at: quiet, zoom: 1.42, focus: [540, 1340], to: [540, 1190] },
          { at: points + 4, zoom: 1, focus: [540, 1340], to: [540, 1230] },
          { at: b(3.4), zoom: 1, focus: [540, 1340], to: [540, 1230] },
          { at: oups, zoom: 1.7, focus: [560, 1340], to: [510, 1170] },
          { at: b(4.9), zoom: 1.7, focus: [560, 1340], to: [510, 1170] },
          { at: at - 1, zoom: 1.6, focus: [cx + 90, cy + 36], to: [rtl ? 800 : 760, 760] },
        ]}
      >
        <Classroom>
          <List upTo={RUSH_TO} twice stroke={(i) => (i === AMADOU ? { at, dur } : undefined)} />
        </Classroom>
        <Layer>
          {seat ? null : writer}
          <Choir f={f} plays={plays} at={step(step(IN_CLASS, AWAY, tween(f, [points - 6, points + 6], [0, 1], EASE_IN_OUT)), ASIDE, go)} />
          {seat ? writer : null}
        </Layer>
        <ChalkPuff x={end[0]} y={end[1]} at={at + dur} power={1.3} />
      </StageCam>
      <Vignette strength={0.2} />
      <Bubble text={bi(COPY.shout)} at={shout} out={quiet + 2} x={rtl ? 40 : 80} y={420} w={rtl ? 920 : 850} size={rtl ? 132 : 134} shout={410} tip={[540, 1020]} />
      <Bubble text={bi(COPY.oups)} at={oups + 1} out={b(5.1)} x={rtl ? 130 : 90} y={rtl ? 690 : 710} w={330} size={rtl ? 84 : 76} tip={[430, 1090]} />
      <Sfx at={shout} name="shout" volume={0.75} />
      {[0, 1, 2].map((k) => (
        <Sfx key={k} at={points + k * 3} name="pop" volume={0.3} rate={0.9 + k * 0.12} />
      ))}
      {[2.75, 3.25, 3.75].map((k) => (
        <Sfx key={k} at={b(k)} name="tick" volume={0.7} />
      ))}
      <Sfx at={oups} name="pop" volume={0.4} rate={0.8} />
      <Sfx at={at} name="chalk" volume={0.8} length={dur} rate={0.85} />
      <Sfx at={at + dur} name="chalk-tap" volume={0.95} rate={0.85} />
    </AbsoluteFill>
  );
};
