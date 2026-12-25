import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BRAHIM_1998, PILOT_BARE, PILOT_BOY } from '../../../shared/cast/guests';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { HAND, jointX, reachArm } from '../../../shared/cast/rig';
import { Actor } from '../../../shared/diary/actor';
import { AISLE, faded, FarPlane, OldRoom, PlaneShadow, Sitter } from '../../../shared/diary/oldroom';
import { useSaid, useSceneEnd } from '../../../shared/diary/script';
import { BoardHeading, Bubble, Classroom, Layer, StageCam, useClock } from '../../../shared/diary/stage';
import { Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { EASE_IN_OUT, tween } from '../../../shared/tokens';
import { chalkFont } from '../../../shared/ui/Chalkboard';
import { BOARD_1998, YEAR } from '../copy';
import { buildOf, HIS, HOLD, holding, seated, Touch, useClass } from './room';

const { FACE } = M;
/** In the doorway, both hands on his cap, in front of him: a late pupil's. */
const PILOT_AT: [number, number] = [-168, AISLE.y + 4];
const capInHands: M.Move = (t, b) => ({ ...reachArm(b, 'L', -jointX(b) + 40, b.torso * 0.76, -1, 0.95, 0.9), ...reachArm(b, 'R', -jointX(b) + 40, b.torso * 0.76, -1, 0.95, 0.9), wL: -30 + 2 * Math.sin(t * 0.2), wR: -30 - 2 * Math.sin(t * 0.2), hL: HAND.hold, hR: HAND.hold });
const cap = P.pilotCap(50, -34);

/** The third place, empty, in the light: the frame ép. 4 goes back to 1998 in. */
export const EMPTY = { zoom: 1.5, focus: [600, 1120] as [number, number], to: [540, 1030] as [number, number] };

/** Three knocks. Everything stops. A pilot, his cap in his hands. */
export const VisitorScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [sir, forgot, third, names] = [said('sir'), said('forgot'), said('third'), said('names')];
  const knock = 14;
  const door = sir.at - 34;
  const close = third.at - 26;
  const moved = names.at - 7;
  const empty = names.end + 10;
  const pilot = React.useMemo(() => M.act(buildOf(PILOT_BARE), [
    { at: -60, do: [capInHands, FACE.shy, { blush: 0.4, yaw: 0.32, lx: 0.8, ly: 0.1, pitch: 0.12 }] },
    { at: sir.at - 3, dur: 9, do: [M.say({ seed: 3, mood: { ...FACE.shy, blush: 0.4 } }), { yaw: 0.34, lx: 0.85, ly: 0 }] },
    { at: sir.end + 1, dur: 9, do: [FACE.shy, { open: 0, yaw: 0.3, lx: 0.6, ly: 0.6, pitch: 0.2 }] },
    { at: forgot.at - 3, dur: 10, do: [M.say({ seed: 6, mood: { ...FACE.shy, inner: 0.9, blush: 0.4 } }), { yaw: 0.3, lx: 0.8, ly: 0.1 }] },
    { at: forgot.end + 1, dur: 10, do: [FACE.shy, { open: 0, yaw: 0.3, lx: 0.85, ly: 0 }] },
    // He had an answer ready for « no ».
    { at: moved - 4, dur: 4, do: [FACE.surprised, { open: 0.24, round: 0.6, inner: 0.8, yaw: 0.3, lx: 0.8, ly: 0, pitch: 0 }] },
    { at: moved + 26, dur: 26, ease: 'calm', do: [FACE.happy, { open: 0.12, inner: 0.7, lid: 0.86, yaw: 0.26, lx: 0.7, blush: 0.5 }] },
  ], { seed: 9 }), [sir, forgot, moved]);
  const base = React.useMemo(() => M.act(buildOf('brahim'), [
    { at: -60, do: [M.hug('L', 0.5), FACE.calm, { ly: 0.6, lx: 0.3, pitch: 0.12 }] },
    { at: knock + 14, dur: 14, do: [{ yaw: -0.5, lx: -0.9, ly: 0, pitch: 0 }, FACE.calm, { brow: 0.35 }] },
    { at: forgot.end + 8, dur: 16, ease: 'calm', do: { inner: 0.4, lid: 0.9, brow: 0.2 } },
    // He does not open the register.
    { at: close + 6, dur: 14, do: [M.specs('R'), { yaw: -0.3, lx: -0.7 }] },
    { at: third.at - 2, dur: 12, do: [M.down('R'), M.say({ seed: 2, mood: { ...FACE.calm, inner: 0.4 } }), { yaw: -0.32, lx: -0.8 }] },
    { at: third.end + 1, dur: 10, do: [FACE.calm, { yaw: -0.32, lx: -0.8, inner: 0.4, smile: 0.4 }] },
  ], { seed: 5, alive: 0.7 }), [knock, forgot, close, third]);
  // The only time his hand leaves the shutter.
  const on = React.useCallback((t: number) => 1 - tween(t, [close, close + 12], [0, 1], EASE_IN_OUT) + tween(t, [third.at + 4, third.at + 24], [0, 1], EASE_IN_OUT), [close, third.at]);
  const brahim = React.useMemo(() => holding('brahim', base, 'R', HIS, HOLD, { k: on }), [base, on]);
  const { row, nearer } = useClass((i) => [
    { at: -60, do: [FACE.calm, { ly: 0.9, pitch: 0.38, lid: 0.45 }] },
    { at: knock + 9 + i * 3, dur: 10, do: [FACE.surprised, { open: 0.06, round: 0.3, brow: 0.6, lid: 1.1, yaw: i === 0 ? -0.5 : -0.62, lx: -0.95, ly: i > 1 ? -0.4 : -0.1, pitch: 0 }] },
    { at: door + 8 + i * 4, dur: 12, do: [FACE.surprised, { open: i % 2 ? 0.6 : 0.34, round: 0.8, yaw: i === 0 ? -0.5 : -0.62, lx: -0.95, ly: -0.5 }] },
  ], [door]);
  const tail = f >= empty;
  const two = { zoom: 1.2, focus: [56, 900] as [number, number], to: [536, 1010] as [number, number] };
  const shots = f < close
    ? [{ at: 0, zoom: 1.02, focus: [540, 940] as [number, number] }, { at: door, ...two }, { at: close + 40, ...two, zoom: 1.2 }]
    : f < moved
      ? [{ at: 0, zoom: 1.95, focus: [270, 730] as [number, number], to: [520, 920] as [number, number] }, { at: moved, zoom: 2.08, focus: [270, 730] as [number, number], to: [520, 920] as [number, number] }]
      : f < empty
        ? [{ at: 0, zoom: 1.9, focus: [-168, 740] as [number, number], to: [500, 950] as [number, number] }, { at: empty, zoom: 2, focus: [-168, 740] as [number, number], to: [500, 950] as [number, number] }]
        : [{ at: 0, ...EMPTY, zoom: 1.42 }, { at: end, ...EMPTY }];
  // The colours go before the picture does.
  const past = tail ? tween(f, [end - 24, end], [0, 1], EASE_IN_OUT) : 0;
  return (
    <AbsoluteFill>
      <StageCam move={f < close ? 30 : f < moved ? moved - close : f < empty ? empty - moved : end - empty} shots={shots}>
        <OldRoom
          f={f}
          row={tail ? [row[0], row[1], null] : row}
          nearer={tail ? undefined : nearer}
          past={past}
          aisle={(
            <>
              {f > door - 30 && !tail ? <Actor who={PILOT_BARE} f={f} play={pilot} at={PILOT_AT} s={AISLE.s} shadow={false} holdL={cap} /> : null}
              {tail ? null : <><Touch k={on(f)} /><Actor who="brahim" f={f} play={brahim} at={[...HIS]} s={AISLE.s} shadow={false} holdL={P.register} /></>}
            </>
          )}
        />
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(sir.text)} at={sir.at - 2} out={forgot.at - 8} x={rtl ? 140 : 80} y={rtl ? 400 : 404} w={rtl ? 640 : 760} size={rtl ? 80 : 72} tip={[290, 690]} />
      <Bubble text={bi(forgot.text)} at={forgot.at - 2} out={close - 5} x={rtl ? 120 : 70} y={rtl ? 396 : 330} w={rtl ? 700 : 810} size={rtl ? 76 : 66} tip={[290, 690]} />
      <Bubble text={bi(third.text)} at={third.at - 2} out={moved - 6} x={150} y={rtl ? 282 : 262} w={720} size={rtl ? 86 : 78} tip={[470, 700]} />
      <Sfx at={knock} name="knock" volume={0.75} />
      <Sfx at={door - 26} name="door-open" volume={0.35} />
    </AbsoluteFill>
  );
};

/** The year, in ink over the old picture. */
const Year: React.FC<{ until: number }> = ({ until }) => {
  const { f } = useClock();
  const bi = useBi();
  const { lang } = useLang();
  const o = tween(f, [6, 20]) * (1 - tween(f, [until - 8, until]));
  return <div style={{ position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', fontFamily: chalkFont(lang), fontWeight: 700, fontSize: 190, lineHeight: 1, color: '#5a3716', WebkitTextStroke: '4px #5a3716', textShadow: '0 0 26px #fff3d2, 0 0 26px #fff3d2, 0 0 50px #fff3d2', opacity: o, rotate: '-3deg' }}>{bi(YEAR)}</div>;
};

/** Chin in both hands. */
export const dreaming: M.Move = (t, b) => ({ ...(M.toHead('L', 54, 112, { h: HAND.fist, w: 30, out: 40 }) as (t: number, q: typeof b) => object)(t, b), ...(M.toHead('R', 54, 112, { h: HAND.fist, w: 30, out: 40 }) as (t: number, q: typeof b) => object)(t, b) });
export const SKY: M.Move = { ...FACE.happy, open: 0.1, lid: 1.12, brow: 0.5, yaw: 0.55, lx: 0.85, ly: -0.95, pitch: -0.28, tilt: -5 };
const BOARD_NOW: M.Move = { ...FACE.shy, blush: 0.5, yaw: 0, lx: 0, ly: -0.1, pitch: 0, tilt: 0 };

/** 1998. The same place, a boy in it. He is told twice to look at the board. Then the teacher gets up. */
export const PastScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [one, two, sky, rose] = [said('board'), said('board2'), said('sky'), said('rose')];
  const toBoard = two.at - 12;
  const back = sky.end + 8;
  const walks = back;
  const stop = rose.at + (rose.end - rose.at) * 0.62;
  const reach = stop + 4;
  const boy = React.useMemo(() => seated(PILOT_BOY, [
    { at: -60, do: [dreaming, SKY] },
    { at: one.at + 12, dur: 10, do: [M.bothDown, BOARD_NOW] },
    // It lasts a second and a half.
    { at: one.end + 14, dur: 26, ease: 'calm', do: [dreaming, SKY] },
    { at: back + 8, dur: 24, ease: 'calm', do: [dreaming, SKY, { open: 0.24, lid: 1.2 }] },
  ], 4), [one, back]);
  const others = React.useMemo(() => [2, 5].map((who, i) => seated(who, [{ at: -60, do: [M.write('R', 0.1, 0.9, 0.12), FACE.calm, { ly: 0.9, pitch: 0.42, lid: 0.42 }] }], i * 5 + 3)), []);
  // At the board, chalk in hand.
  const teacher = React.useMemo(() => M.act(buildOf(BRAHIM_1998), [
    { at: -60, do: [M.hug('R', 0.5), M.down('L'), FACE.stern, { brow: 0, yaw: 0.2, lx: 0.5 }] },
    { at: two.at - 3, dur: 8, do: [M.point('L', 0.78, -0.42), M.say({ seed: 2, mood: { ...FACE.stern, brow: 0 } }), { yaw: 0.1, lx: 0.3 }] },
    { at: two.end + 1, dur: 10, do: [FACE.stern, { brow: 0, yaw: 0.2, lx: 0.5, lid: 0.8 }] },
    { at: two.end + 22, dur: 12, do: [FACE.doubt, { yaw: 0.2, lx: 0.5 }] },
    { at: sky.at - 3, dur: 9, do: [M.down('L'), M.say({ seed: 7, mood: { ...FACE.stern, brow: 0.1 } }), { yaw: 0.2, lx: 0.5 }] },
    { at: sky.end + 1, dur: 8, do: [FACE.stern, { yaw: 0.2, lx: 0.5 }] },
  ], { seed: 5 }), [two, sky]);
  // In the aisle: he comes in from the left, and his hand goes up.
  const walker = React.useMemo(() => {
    const b = buildOf(BRAHIM_1998);
    const g = { period: 34, stride: 0.21 };
    const a = M.arrive(b, 1, Math.round(stop), g);
    const at = (t: number): [number, number] => [HIS[0] + AISLE.s * a.off(t), AISLE.y];
    const play = M.act(b, [
      { ...a.cue, do: [M.stop, FACE.stern, { yaw: 0.3, lx: 0.7 }] },
      { at: reach, dur: 16, do: [M.bothDown, FACE.stern, { yaw: 0.35, lx: 0.85, ly: 0 }] },
      // The boy, who has not seen him.
      { at: reach + 34, dur: 22, ease: 'calm', do: [FACE.calm, { smile: 0, yaw: 0.3, lx: 0.75, ly: 0.9, pitch: 0.24, inner: 0.5 }] },
      // Then what the boy is looking at.
      { at: reach + 82, dur: 26, ease: 'calm', do: [FACE.calm, { smile: 0.1, yaw: 0.55, lx: 0.9, ly: -0.8, pitch: -0.18, inner: 0.7, lid: 1.05, brow: 0.35 }] },
      { at: reach + 132, dur: 24, ease: 'calm', do: [FACE.calm, { smile: 0.36, yaw: 0.35, lx: 0.75, ly: 0.8, pitch: 0.18, inner: 0.7, lid: 0.86 }] },
    ], { seed: 5, base: M.walk(1, g), alive: 0.8 });
    return { at, play: holding(BRAHIM_1998, play, 'R', at, HOLD, { k: (t) => tween(t, [reach, reach + 22], [0, 1], EASE_IN_OUT) }) };
  }, [stop, reach]);
  const board = f >= toBoard && f < back;
  const wide = f >= back;
  const plane = (f - (back + 26)) / 100;
  const row: (Sitter | null)[] = [{ who: 2, play: others[0], desk: {} }, { who: 5, play: others[1], desk: {} }, { who: PILOT_BOY, play: boy, desk: {} }];
  return (
    <AbsoluteFill>
      {board ? (
        <AbsoluteFill style={{ filter: faded(1) }}>
          <StageCam move={back - toBoard} shots={[{ at: 0, zoom: 1.02, focus: [540, 900], to: [540, 850] }, { at: back, zoom: 1.08, focus: [540, 890], to: [540, 850] }]}>
            <Classroom><BoardHeading title={BOARD_1998.title} date={BOARD_1998.date} /></Classroom>
            <Layer>
              <Actor who={BRAHIM_1998} f={f} play={teacher} at={[600, 2080]} s={1.42} shadow={false} holdR={P.register} holdL={P.chalk} />
            </Layer>
          </StageCam>
        </AbsoluteFill>
      ) : (
        <StageCam
          move={wide ? 60 : toBoard}
          shots={wide ? [{ at: 0, zoom: 1.1, focus: [470, 900], to: [540, 970] }, { at: reach + 60, zoom: 1.38, focus: [470, 900], to: [540, 1000] }, { at: end + 40, zoom: 1.44, focus: [470, 900], to: [540, 1000] }] : [{ at: 0, ...EMPTY }, { at: toBoard, ...EMPTY, zoom: 1.6 }]}
        >
          <OldRoom
            f={f}
            past={1}
            row={row}
            outside={wide ? <FarPlane t={(f - reach - 60) / 130} k={0.9} /> : <FarPlane t={(f + 26) / 190} k={0.9} y={0.36} />}
            aisle={wide ? <><Touch k={tween(f, [reach + 10, reach + 22])} /><Actor who={BRAHIM_1998} f={f} play={walker.play} at={walker.at(f)} s={AISLE.s} shadow={false} /></> : null}
          >
            {wide && f > walks ? <PlaneShadow t={plane} /> : null}
          </OldRoom>
        </StageCam>
      )}
      <Vignette strength={0.34} />
      <Year until={one.at + 40} />
      <Bubble text={bi(one.text)} at={one.at - 2} out={one.end + 12} x={70} y={rtl ? 520 : 500} w={rtl ? 640 : 700} size={rtl ? 80 : 72} tip={[-80, 900]} />
      <Bubble text={bi(two.text)} at={two.at - 2} out={two.end + 14} x={130} y={rtl ? 590 : 600} w={rtl ? 420 : 560} size={rtl ? 88 : 84} tip={[560, 860]} />
      <Bubble text={bi(sky.text)} at={sky.at - 2} out={back - 5} x={110} y={rtl ? 560 : 556} w={rtl ? 700 : 740} size={rtl ? 82 : 76} tip={[590, 850]} />
      <Sfx at={back + 14} name="plane" volume={0.3} />
      <Sfx at={one.at - 2} name="pop" volume={0.25} rate={0.8} />
    </AbsoluteFill>
  );
};

/** Today, face to face. */
export const TodayScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [told, mind, sir, was] = [said('said'), said('mind'), said('sir'), said('was')];
  const him = mind.at - 14;
  const his = sir.at - 16;
  const last = was.end + 12;
  const AT: [number, number] = [800, AISLE.y];
  const pilot = React.useMemo(() => M.act(buildOf(PILOT_BARE), [
    { at: -60, do: [capInHands, FACE.happy, { open: 0, yaw: -0.3, lx: -0.8 }] },
    { at: told.at - 3, dur: 9, do: [M.say({ seed: 3, mood: { ...FACE.happy, lid: 0.95 } }), { yaw: -0.3, lx: -0.8 }] },
    { at: told.end + 1, dur: 10, do: [FACE.happy, { open: 0.12, yaw: -0.3, lx: -0.8 }] },
    { at: his + 2, dur: 12, do: [FACE.shy, { yaw: -0.2, lx: -0.5, ly: 0.7, pitch: 0.16, blush: 0.3 }] },
    { at: sir.at - 2, dur: 10, do: [M.say({ seed: 5, mood: { ...FACE.shy, blush: 0.3 } }), { yaw: -0.26, lx: -0.75, ly: 0, pitch: 0.04 }] },
    { at: sir.end + 1, dur: 10, do: [FACE.shy, { yaw: -0.26, lx: -0.75, inner: 0.8, blush: 0.3 }] },
    { at: was.at - 2, dur: 10, do: [M.say({ seed: 9, mood: { ...FACE.happy, inner: 0.8 } }), { yaw: -0.26, lx: -0.75 }] },
    { at: was.end + 1, dur: 14, do: [FACE.happy, { open: 0.14, inner: 0.7, yaw: -0.26, lx: -0.75 }] },
  ], { seed: 9 }), [told, his, sir, was]);
  const base = React.useMemo(() => M.act(buildOf('brahim'), [
    { at: -60, do: [M.hug('L', 0.5), FACE.calm, { yaw: 0.32, lx: 0.8 }] },
    { at: mind.at - 3, dur: 10, do: [M.say({ seed: 4, mood: { ...FACE.calm, inner: 0.5, lid: 0.82 } }), { yaw: 0.28, lx: 0.6, ly: 0.3 }] },
    { at: mind.end + 1, dur: 12, do: [FACE.calm, { inner: 0.6, yaw: 0.28, lx: 0.7, ly: 0.2 }] },
    // He takes it in. A smile he cannot keep down, and somewhere else to look.
    { at: last + 6, dur: 22, ease: 'calm', do: [FACE.calm, { inner: 1, lid: 0.9, smile: 0.2, yaw: 0.28, lx: 0.8, ly: 0 }] },
    { at: last + 34, dur: 20, ease: 'calm', do: [FACE.calm, { inner: 1, smile: 0.72, low: 0.5, lid: 0.7, yaw: 0.1, lx: 0.2, ly: 0.8, pitch: 0.2 }] },
  ], { seed: 5, alive: 0.8 }), [mind, last]);
  const brahim = React.useMemo(() => holding('brahim', base, 'R', HIS, HOLD), [base]);
  const { row } = useClass((i) => [{ at: -60, do: [FACE.surprised, { open: 0.16, round: 0.5, lid: 1.1, yaw: 0.5, lx: 0.9, ly: -0.9, pitch: -0.2 }] }, { at: 30 + i * 12, dur: 14, do: { yaw: 0.2 } }], []);
  type Framing = { zoom: number; focus: [number, number]; to: [number, number] };
  const singles = (x: number, k = 1.9): Framing[] => [k, k + 0.1].map((zoom) => ({ zoom, focus: [x, 740], to: [520, 960] }));
  const duo: Framing = { zoom: 1.3, focus: [530, 830], to: [540, 960] };
  const cut = f < him ? { from: 0, to: him, s: [duo, { ...duo, zoom: 1.38 }] } : f < his ? { from: him, to: his, s: singles(265) } : f < last ? { from: his, to: last, s: singles(800, 1.8) } : { from: last, to: end, s: singles(265, 2.05) };
  return (
    <AbsoluteFill>
      <StageCam move={cut.to - cut.from} shots={[{ at: 0, ...cut.s[0] }, { at: cut.to, ...cut.s[1] }]}>
        <OldRoom
          f={f}
          sky={400}
          row={row}
          aisle={(
            <>
              <Touch />
              <Actor who="brahim" f={f} play={brahim} at={[...HIS]} s={AISLE.s} shadow={false} holdL={P.register} />
              <Actor who={PILOT_BARE} f={f} play={pilot} at={AT} s={AISLE.s} shadow={false} holdL={cap} />
            </>
          )}
        />
      </StageCam>
      <Vignette strength={0.2} />
      <Bubble text={bi(told.text)} at={told.at - 2} out={him - 5} x={rtl ? 150 : 130} y={rtl ? 270 : 250} w={rtl ? 740 : 760} size={rtl ? 76 : 70} tip={[800, 660]} />
      <Bubble text={bi(mind.text)} at={mind.at - 2} out={his - 5} x={210} y={280} w={rtl ? 480 : 640} size={rtl ? 88 : 82} tip={[500, 700]} />
      <Bubble text={bi(sir.text)} at={sir.at - 2} out={was.at - 8} x={250} y={290} w={520} size={rtl ? 88 : 84} tip={[520, 700]} />
      <Bubble text={bi(was.text)} at={was.at - 2} out={last - 5} x={250} y={284} w={rtl ? 460 : 520} size={rtl ? 104 : 100} tip={[520, 700]} />
    </AbsoluteFill>
  );
};
