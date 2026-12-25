import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useBeat } from '../../../shared/beat';
import { habitOf } from '../../../shared/cast/habits';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { Actor, personOf } from '../../../shared/diary/actor';
import { openBook } from '../../../shared/diary/books';
import { ClassAtDesks, deskPlays } from '../../../shared/diary/desks';
import { useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Bubble, Classroom, FLOOR, Layer, StageCam, useClock } from '../../../shared/diary/stage';
import { Bird, Chair, CHAIR, School, teaUp, Tree } from '../../../shared/diary/yard';
import { Shot, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { EASE_IN_OUT, tween } from '../../../shared/tokens';
import { THERE_AT } from '../copy';
import { FortyTwo, GIANT, S_BOARD, Today } from '../stage';
import { HERS } from './Board';

const { FACE } = M;
const buildOf = (who: Parameters<typeof personOf>[0]) => personOf(who).build;
const YAHYA = 5;

/** The end of the board, « 42 » still on it, and the door. */
const DOORWAY: Shot = { at: 0, zoom: 0.84, focus: [960, 1100], to: [540, 1070] };

/** The birds in the tree: where they sit, and which way they leave. */
const BIRDS = [
  { x: 60, y: 900, vx: 5, vy: -13, s: 1 },
  { x: 180, y: 840, vx: 10, vy: -12, s: 1.15 },
  { x: 300, y: 900, vx: 14, vy: -9, s: 0.95 },
  { x: 110, y: 980, vx: 8, vy: -15, s: 0.9 },
  { x: 250, y: 990, vx: 16, vy: -13, s: 1.1 },
  { x: 400, y: 980, vx: 18, vy: -7, s: 0.85 },
  { x: 20, y: 1000, vx: 3, vy: -11, s: 0.9 },
];
/** Ammi Mahmoud on his chair: at (x, y) of the yard, at his size. */
const Guard: React.FC<{ f: number; play: M.Play; tea: React.ComponentProps<typeof Actor>['holdR'] }> = ({ f, play, tea }) => (
  <>
    <Chair {...CHAIR} />
    <Actor who="mahmoud" f={f} play={play} at={[CHAIR.x, CHAIR.y + 212 * CHAIR.s]} s={CHAIR.s} holdR={tea} shadow={false} />
  </>
);

/** Yahya is late, and asks. The class answers him. So does the courtyard. */
export const ShoutScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const bi = useBi();
  const { rtl } = useLang();
  const [late, all] = [said('late'), said('all')];
  const by = 17;
  const cut = all.at - 17;
  const yard = all.end + 5;
  const jolt = yard + 3;
  const yahya = React.useMemo(() => {
    const Y = buildOf('yahya');
    const a = M.arrive(Y, -1, by, M.RUN);
    const play = M.act(Y, [
      a.cue,
      { at: by - 2, dur: 14, ease: 'lively', do: [M.pant, { turn: -0.1, yaw: -0.35, lean: 8, lx: -0.7 }] },
      { at: late.at - 3, dur: 9, do: [M.say({ seed: 8, mood: { ...FACE.worried, sweat: 1 } }), M.down('L'), { yaw: -0.4, lx: -0.8, lean: 2, crouch: 0 }] },
      { at: late.end, dur: 10, do: [M.down('L'), FACE.calm, { brow: 0.9, sweat: 0.8, yaw: -0.4, lx: -0.9, ly: 0 }] },
    ], { seed: 8, base: (t, q) => ({ ...FACE.worried, sweat: 1, open: 0.5, ...(a.base as (t: number, b: typeof q) => object)(t, q) }) });
    return { play, off: a.off };
  }, [late]);
  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.hug('R'), M.down('L'), FACE.calm, { yaw: 0.1 }] },
    { at: 5, dur: 10, do: [FACE.surprised, { open: 0, round: 0.2, yaw: 0.45, lx: 0.85, ly: 0.2 }] },
    { at: late.at + 6, dur: 12, do: [FACE.calm, { brow: 0.5, smile: 0.1 }] },
    // She knows what is coming. She shuts her eyes.
    { at: late.end + 2, dur: 16, ease: 'calm', do: [{ yaw: 0, lx: 0, ly: 0, lid: 0.02, smile: 0.35, brow: 0.5, inner: 0.5, pitch: 0.08, shL: 8, shR: 8 }] },
  ], { seed: 2 }), [late]);
  const plays = React.useMemo(() => deskPlays((i) => [
    { at: cut - 30, do: [FACE.calm, { brow: 0.6, ly: -0.1 }] },
    // All of them breathe in.
    { at: cut + 1, dur: 13, do: { shL: 15, shR: 15, pitch: -0.2, open: 0.3, round: 0.9, brow: 0.9, lid: 1.2 } },
    { at: all.at - 2 + (i % 3), dur: 6, ease: 'snap', do: [(t) => ({ open: 1, round: 0.15, wide: 0.3, smile: 0.35, low: 0.4, brow: 0.6, lid: 0.35, lean: 0, pitch: -0.3 + 0.08 * Math.sin(t * 1.7), shL: 4, shR: 4, crouch: -8 + 4 * Math.sin(t * 1.9) })] },
  ]), [cut, all.at]);
  const guard = React.useMemo(() => M.act(buildOf('mahmoud'), [
    { at: -60, do: [M.sit, M.show('R'), FACE.calm, { lid: 0.3, smile: 0.6, ly: 0.3, pitch: 0.1 }] },
    { at: jolt, dur: 6, ease: 'snap', do: [FACE.surprised, { open: 0.3, lid: 1.35, shL: 14, shR: 14, pitch: -0.1, ly: 0, y: 12 }] },
    { at: jolt + 9, dur: 8, do: { y: 0, shL: 2, shR: 2 } },
    // Is it all still in there? It is.
    { at: jolt + 26, dur: 14, do: [FACE.doubt, { ly: 1, pitch: 0.35, lx: 0.4, open: 0 }] },
    { at: jolt + 52, dur: 14, do: [FACE.calm, { yaw: 0.45, lx: 0.9, ly: -0.7, pitch: -0.15, brow: 0.6 }] },
    { at: jolt + 78, dur: 14, do: [FACE.happy, { open: 0, yaw: 0, lx: 0, ly: 0.2, pitch: 0 }] },
  ], { seed: 7 }), [jolt]);

  if (f >= yard) {
    const t = f - jolt;
    // Up out of the glass in one piece, a moment in the air, and back in.
    const up = t < 0 || t > 24 ? 0 : 110 * Math.sin((t / 24) * Math.PI) ** 0.8;
    return (
      <AbsoluteFill>
        <StageCam move={56} shake={t > 0 && t < 14 ? (14 - t) * 1.6 : 0} shots={[{ at: 0, zoom: 1.7, focus: [270, 1180], to: [520, 1010] }, { at: jolt + 112, zoom: 1.5, focus: [270, 1180], to: [500, 1010] }]}>
          <School f={f} minutes={17}>
            <Tree f={f} shake={t < 0 ? 0 : Math.exp(-t / 14)} />
            <Guard f={f} play={guard} tea={teaUp(up)} />
            {BIRDS.map((q, i) => {
              const k = Math.max(0, t - i * 1.2);
              return <Bird key={i} x={q.x + q.vx * k} y={q.y + (k > 0 ? q.vy * k - 0.06 * k * k : 0)} s={q.s * 1.1} flap={k > 0 ? k * 1.3 + i : 0.2} rot={k > 0 ? -18 : 0} />;
            })}
            {/* One feather, in no hurry. */}
            {t > 10 ? <path d="M 0 0 q 16 -14 34 -8 q -10 16 -34 8 Z" fill="#cfc3b2" stroke="#6f665b" strokeWidth="2" transform={`translate(${430 + Math.sin(t / 9) * 34} ${900 + (t - 10) * 3.4}) rotate(${Math.sin(t / 9 + 1) * 34})`} /> : null}
          </School>
        </StageCam>
        <Vignette strength={0.16} />
        <Sfx at={yard} name="birds" volume={0.75} />
        <Sfx at={jolt + 24} name="pop" volume={0.5} rate={0.7} />
      </AbsoluteFill>
    );
  }
  if (f >= cut) {
    const g = f - all.at;
    return (
      <AbsoluteFill>
        <StageCam move={14} shake={g > 0 ? 13 * Math.exp(-g / 16) : 0} shots={[{ at: 0, zoom: 1, focus: [540, 940] }, { at: all.at - 1, zoom: 0.96, focus: [540, 940] }, { at: all.at + 12, zoom: 1.16, focus: [540, 1000] }]}>
          <ClassAtDesks f={f} plays={plays} away={[YAHYA]} minutes={17} />
        </StageCam>
        <Vignette strength={0.2} />
        <Bubble text={bi(all.text)} at={all.at - 1} x={110} y={210} w={860} size={rtl ? 220 : 214} tip={[540, 900]} shout={440} />
        <Sfx at={all.at - 1} name="shout" volume={0.7} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <StageCam move={cut} shake={f > 2 && f < 13 ? (13 - f) * 0.9 : 0} shots={[DOORWAY, { ...DOORWAY, zoom: 0.9, at: cut }]}>
        <Classroom door={tween(f, [0, 6], [0.3, 1], EASE_IN_OUT)}><Today /></Classroom>
        <FortyTwo at={GIANT} p={1} />
        <Layer>
          <Actor who="fatimetou" f={f} play={teacher} at={[860, FLOOR + 40]} s={1.26} holdR={openBook(HERS)} />
          <Actor who="yahya" f={f} play={yahya.play} at={[1290 + yahya.off(f) * 1.4, FLOOR + 110]} s={1.46} />
        </Layer>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(late.text)} at={late.at - 2} out={late.end + 16} x={270} y={rtl ? 330 : 340} w={620} size={rtl ? 76 : 78} tip={[770, 740]} />
      <Sfx at={0} name="door" volume={0.9} />
      <Sfx at={late.at - 2} name="pop" volume={0.35} />
      <Sfx at={late.end + 14} name="tick" volume={0.5} />
    </AbsoluteFill>
  );
};

/** M. Brahim says thank you. The headteacher asks, and goes off with it. Then every window. */
export const TravelsScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [too, well, her, murmur, school] = [said('too'), said('well'), said('said'), said('murmur'), said('school')];
  const wide = school.at - 9;
  const leaves = too.end + 4;
  const brahim = React.useMemo(() => {
    const B = buildOf('brahim');
    const d = M.depart(B, 1, leaves, { ...habitOf('brahim', 'L').gait, period: 19, stride: 0.36 }, [M.hug('R')]);
    return { off: d.off, play: M.act(B, [
      { at: -60, do: [M.read('R', 0.4), M.down('L'), FACE.calm, { yaw: -0.35, lx: -0.7, ly: 0.2, pitch: 0.1 }] },
      { at: too.at - 4, dur: 14, do: [M.heart('L'), M.say({ seed: 9, mood: { ...FACE.happy, smile: 0.5 } }), { yaw: -0.4, lx: -0.8, pitch: 0.1 }] },
      { at: too.end - 2, dur: 10, do: [M.down('L'), M.hug('R'), FACE.proud, { pitch: 0.2 }] },
      d.cue,
    ], { seed: 9 }) };
  }, [too, leaves]);
  const comes = well.at - 7;
  const goes = murmur.at - 8;
  const diallo = React.useMemo(() => {
    const D = buildOf('diallo');
    const gait = { ...habitOf('diallo', 'L').gait, period: 22, stride: 0.34 };
    const a = M.arrive(D, -1, comes, gait);
    const d = M.depart(D, 1, goes, { ...gait, period: 30, stride: 0.26 });
    return {
      off: (t: number) => (t < goes ? a.off(t) : d.off(t)),
      play: M.act(D, [
        a.cue,
        { at: comes, dur: 12, do: [M.tieFix('L'), FACE.calm, { yaw: -0.35, lx: -0.7 }] },
        { at: well.at - 3, dur: 10, do: [M.tieFix('L'), M.say({ seed: 4, mood: { ...FACE.calm, brow: 0.6 } }), { yaw: -0.35, lx: -0.7 }] },
        { at: well.end, dur: 10, do: [M.down('L'), FACE.calm, { brow: 0.5 }] },
        // He takes it as seriously as it was given.
        { at: her.end - 4, dur: 10, do: [FACE.stern, M.nodding, { lx: 0, ly: 0.6, yaw: -0.1 }] },
        d.cue,
        { at: goes + 2, dur: 10, do: M.say({ seed: 7, mood: { ...FACE.stern, brow: 0.4 } }) },
      ], { seed: 4, base: (t, q) => ({ ...FACE.calm, ...(a.base as (t: number, b: typeof q) => object)(t, q) }) }),
    };
  }, [comes, goes, well, her]);
  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.hug('R'), M.down('L'), FACE.calm, { yaw: 0.4, lx: 0.85, brow: 0.5 }] },
    { at: too.end, dur: 12, do: [FACE.calm, { smile: 0.2, brow: 0.9 }] },
    { at: too.end + 16, dur: 12, do: [FACE.doubt, { yaw: 0, lx: 0 }] },
    { at: well.at - 8, dur: 12, do: [FACE.calm, { yaw: 0.42, lx: 0.9 }] },
    { at: her.at - 3, dur: 9, do: M.say({ seed: 2, mood: { ...FACE.happy, smile: 0.5 } }) },
    { at: her.end, dur: 12, do: [FACE.calm, { smile: 0.6 }] },
  ], { seed: 2 }), [too, well, her]);
  const guard = React.useMemo(() => M.act(buildOf('mahmoud'), [
    { at: -60, do: [M.sit, M.show('R'), FACE.calm, { yaw: 0.4, lx: 0.8, ly: -0.6, pitch: -0.1 }] },
    { at: wide + 84, dur: 14, do: [M.read('R', 0.4), FACE.proud, { yaw: 0, lx: 0, ly: 0.8, pitch: 0.3 }] },
  ], { seed: 7 }), [wide]);

  if (f >= wide) {
    const step = Math.min(8, (school.end - school.at - 30) / 8);
    return (
      <AbsoluteFill>
        <StageCam move={end - wide} shots={[{ at: 0, zoom: 1.02, focus: [540, 900], to: [540, rtl ? 980 : 930] }, { at: end, zoom: 1.1, focus: [540, 940], to: [540, rtl ? 1040 : 980] }]}>
          <School f={f} minutes={THERE_AT} open={(i) => wide + 14 + [0, 5, 2, 7, 4, 1, 6, 3][i] * step}>
            <Tree f={f} />
            <Guard f={f} play={guard} tea={f > wide + 86 ? openBook(3) : P.tea} />
            <Bird x={820} y={566} s={0.62} flap={0.2} />
          </School>
        </StageCam>
        <Vignette strength={0.16} />
        <Sfx at={wide} name="soft-whoosh" volume={0.4} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <Sfx key={k} at={wide + 14 + k * step} name="paper" volume={0.24} rate={0.95 + k * 0.05} />)}
      </AbsoluteFill>
    );
  }
  const S = 1.3;
  return (
    <AbsoluteFill>
      <StageCam move={30} shots={[DOORWAY, { ...DOORWAY, zoom: 0.9, focus: [1010, 1080], at: b(1) + 20 }]}>
        <Classroom door={1}><Today /></Classroom>
        <FortyTwo at={GIANT} p={1} />
        <Layer>
          {f < leaves + 34 ? <Actor who="brahim" f={f} play={brahim.play} at={[1300 + brahim.off(f) * S, FLOOR + 60]} s={S} holdR={P.register} /> : null}
          {f > comes - 30 ? <Actor who="diallo" f={f} play={diallo.play} at={[1310 + diallo.off(f) * S, FLOOR + 60]} s={S} /> : null}
          <Actor who="fatimetou" f={f} play={teacher} at={[880, FLOOR + 40]} s={S_BOARD + 0.08} holdR={openBook(HERS)} />
        </Layer>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(too.text)} at={too.at - 2} out={too.end + 5} x={210} y={rtl ? 262 : 270} w={700} size={rtl ? 76 : 76} tip={[770, 640]} />
      <Bubble text={bi(well.text)} at={well.at - 2} out={her.at - 5} x={300} y={rtl ? 280 : 290} w={580} size={rtl ? 74 : 80} tip={[780, 640]} />
      <Bubble text={bi(her.text)} at={her.at - 2} out={her.end + 5} x={90} y={rtl ? 330 : 340} w={430} size={rtl ? 84 : 86} tip={[380, 660]} />
      <Bubble text={bi(murmur.text)} at={murmur.at - 2} out={wide + 20} x={620} y={rtl ? 330 : 340} w={280} size={80} tip={[850, 630]} />
      <Sfx at={too.at - 2} name="pop" volume={0.3} />
      <Sfx at={well.at - 2} name="pop" volume={0.3} rate={0.9} />
      <Sfx at={her.at - 2} name="pop" volume={0.3} rate={1.1} />
      <Sfx at={murmur.at - 2} name="pop" volume={0.2} rate={0.8} />
    </AbsoluteFill>
  );
};
