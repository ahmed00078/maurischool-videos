import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { useBeat } from '../../../shared/beat';
import * as M from '../../../shared/cast/moves';
import { Actor, personOf } from '../../../shared/diary/actor';
import { openBook, schoolBook } from '../../../shared/diary/books';
import { near } from '../../../shared/diary/crew';
import { ClassAtDesks, CLOCK, deskPlays } from '../../../shared/diary/desks';
import { DiaryTag } from '../../../shared/diary/marks';
import { Strip } from '../../../shared/diary/narrator';
import { useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Bubble, ChalkPuff, Classroom, INK, Layer, popUp, StageCam, useClock } from '../../../shared/diary/stage';
import { Spot, Writer } from '../../../shared/diary/writer';
import { Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { clamp, EASE_IN_OUT, tween } from '../../../shared/tokens';
import { SAID_AT, THERE_AT } from '../copy';
import { beside, between, chalkTip, CLEAR, FortyTwo, GIANT, lastTouch, Place, S_BOARD, Today, writes } from '../stage';

const { FACE } = M;
const buildOf = (who: Parameters<typeof personOf>[0]) => personOf(who).build;
/** Her own book. It is one of the seven. */
export const HERS = 2;

/** What flies out of the bags: where from, how high, how it turns. */
const FLYING = [
  { x: 150, y: 1330, vx: -3, vy: -31, at: 6, r: 7 },
  { x: 398, y: 1330, vx: 4, vy: -35, at: 16, r: -9 },
  { x: 262, y: 900, vx: -5, vy: -27, at: 30, r: 11 },
  { x: 894, y: 1330, vx: 2, vy: -36, at: 24, r: -6 },
  { x: 798, y: 900, vx: 4, vy: -26, at: 44, r: 8 },
  { x: 150, y: 1330, vx: 5, vy: -36, at: 52, r: -8 },
  { x: 530, y: 900, vx: -3, vy: -25, at: 14, r: -12 },
];
const THINGS = [
  <path key="p" d="M -44 -6 H 28 L 46 0 L 28 6 H -44 Z" fill="#ffcf5c" />,
  <rect key="r" x="-60" y="-11" width="120" height="22" rx="3" fill="#8fd3f4" />,
  <path key="s" d="M -16 -34 H 14 V 4 L 36 14 Q 40 30 24 30 H -10 Q -18 28 -16 14 Z" fill="#e8604c" />,
  <path key="b" d="M -38 -16 Q -8 22 38 8 Q 42 0 36 -4 Q 4 2 -28 -24 Z" fill="#f6d743" />,
  <circle key="c" r="25" fill="#fffaf0" />,
  <path key="h" d="M -34 12 Q -30 -26 4 -26 Q 32 -24 32 4 L 52 12 Q 50 22 32 20 L -34 22 Z" fill="#3f9a5a" />,
  <path key="l" d="M -28 -14 H 28 V 22 H -28 Z M -12 -14 V -24 H 12 V -14" fill="#d9568f" />,
];

/**
 * The cover, then what it cost. Frame 0: a « 42 » as big as the board, her
 * chalk at the end of the 2, and a finger up all the same. Then the class, all
 * of it, in its bags, while the clock runs.
 */
export const HookScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const { rtl } = useLang();
  const [page, eleven] = [said('page'), said('eleven')];
  const cut = eleven.at - 7;
  const p = rtl ? 1 : interpolate(f, [0, 9], [0.955, 1], clamp);
  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.hug('R'), FACE.calm, { turn: -0.25, yaw: -0.5, lx: -0.7, ly: 0.3, smile: 0.25, brow: 0.3 }] },
    // It could not be clearer. She sees the finger. She waits.
    { at: 14, dur: 14, do: [FACE.proud, { turn: -0.1, yaw: -0.15, lx: -0.2, ly: 0.1 }] },
    { at: 42, dur: 12, do: [FACE.calm, { yaw: -0.45, lx: -0.8, ly: 0.6, smile: 0.05, brow: 0.5 }] },
    { at: page.end + 2, dur: 10, do: [FACE.doubt, { yaw: 0, lx: 0, ly: 0, lid: 0.6, smile: -0.1 }] },
  ], { seed: 2, base: FACE.calm }), [page.end]);
  const spot = React.useCallback((t: number): Spot => between(lastTouch(t, rtl), beside(896), tween(t, [15, 34], [0, 1], EASE_IN_OUT)), [rtl]);
  const coumba = React.useMemo(() => M.act(buildOf('coumba'), [
    { at: -60, do: [M.raise('R', 1.5), FACE.surprised, { round: 0.25, open: 0.45, smile: 0.5, yaw: 0.15, lx: 0.35, ly: -0.5 }] },
    { at: 26, dur: 10, do: { yaw: 0.35, lx: 0.8, ly: -0.4 } },
    { at: 50, dur: 10, do: { yaw: 0, lx: 0, ly: 0.1, smile: 0.7 } },
  ], { seed: 3 }), []);

  const plays = React.useMemo(() => deskPlays((i) => i === 2
    ? [{ at: cut - 30, do: [M.raise('R', 1.6), FACE.surprised, { round: 0.3, open: 0.4, smile: 0.5, ly: -0.3 }] }]
    // Down in the bag, up with nothing, down again.
    : [
      { at: cut - 30, do: [FACE.worried, { crouch: 58, pitch: 0.5, ly: 1, sweat: 0.4 }] },
      { at: cut + 20 + i * 9, dur: 9, ease: 'lively', do: { crouch: 6, pitch: 0, ly: -0.2, yaw: i % 2 ? 0.5 : -0.5, lx: i % 2 ? 0.8 : -0.8, open: 0.3 } },
      { at: cut + 42 + i * 9, dur: 9, do: { crouch: 62, pitch: 0.5, ly: 1, yaw: 0 } },
    ]), [cut]);
  const minutes = interpolate(f, [cut + 3, eleven.end - 4], [SAID_AT, THERE_AT], { ...clamp, easing: EASE_IN_OUT });
  const { tip } = lastTouch(9, rtl);
  const top = rtl ? 606 : 580;
  if (f >= cut) {
    const g = f - cut;
    return (
      <AbsoluteFill>
        <StageCam move={34} shots={[{ at: 0, zoom: 1.34, focus: [CLOCK.x, CLOCK.y + 150], to: [540, 780] }, { at: cut + 40, zoom: 1.02, focus: [530, 900], to: [540, 910] }, { at: end + 30, zoom: 1.06, focus: [530, 900], to: [540, 910] }]}>
          <ClassAtDesks f={f} plays={plays} desk={(i) => (i === 2 ? {} : { bag: f * 0.62 + i * 2 })} minutes={minutes}>
            {FLYING.map((o, i) => {
              const t = g - o.at;
              if (t < 0 || t > 60) return null;
              return <g key={i} transform={`translate(${o.x + o.vx * t} ${o.y + o.vy * t + 0.82 * t * t}) rotate(${o.r * t})`} stroke={INK} strokeWidth="3.4" strokeLinejoin="round">{THINGS[i]}</g>;
            })}
          </ClassAtDesks>
        </StageCam>
        <Vignette strength={0.18} />
        <Strip lines={[eleven]} out={end + 20} top={rtl ? 296 : 302} />
        <Sfx at={cut} name="whoosh" volume={0.5} />
        <Sfx at={cut + 2} name="murmur" volume={0.5} length={end - cut - 2} />
        {FLYING.map((o, i) => <Sfx key={i} at={cut + o.at} name="flick" volume={0.35} rate={0.9 + (i % 3) * 0.15} />)}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <StageCam move={cut} shots={[{ at: 0, zoom: 0.99, focus: [500, 430], to: [500, top] }, { at: cut, zoom: 1.03, focus: [510, 430], to: [500, top - 4] }]}>
        <Classroom><Today /></Classroom>
        <FortyTwo at={GIANT} p={p} />
        <Layer>
          <Writer who="fatimetou" f={f} spot={spot} play={teacher} other={schoolBook(HERS)} />
        </Layer>
        <ChalkPuff x={tip[0]} y={tip[1]} at={8} power={1.5} />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        <Actor who="coumba" f={f} play={coumba} at={near('coumba', 262, 1580)} s={2.1} shadow={false} />
      </Layer>
      <DiaryTag out={cut - 10} />
      <Strip lines={[page]} out={cut + 20} top={314} size={rtl ? 82 : 92} still />
      <Sfx at={0} name="chalk" volume={0.7} length={9} />
      <Sfx at={8} name="chalk-tap" volume={0.8} />
    </AbsoluteFill>
  );
};

/** Eleven minutes earlier: the clock goes back, the board is clean. She says it once. One question. That is normal. */
export const RuleScene: React.FC = () => {
  const { f, fps } = useClock();
  const said = useSaid();
  const bi = useBi();
  const { rtl } = useLang();
  const [open, which, again, normal] = [said('open'), said('which'), said('again'), said('normal')];
  const cut = open.at - 7;
  const finger = Math.round(open.end - 13);
  const down = again.end + 5;
  const next = Math.round((normal.at + normal.end) / 2) + 8;
  const quiet = React.useMemo(() => deskPlays((i) => [{ at: -60, do: [FACE.happy, { open: 0, ly: -0.2, yaw: (i % 3 - 1) * 0.14 }] }]), []);
  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.read('R', 0.42), M.down('L'), FACE.calm] },
    { at: open.at - 4, dur: 12, do: [M.beat('L', 0.2, 0.7), M.say({ seed: 2, mood: { ...FACE.happy, smile: 0.6 } }), { pitch: 0, ly: 0, lx: 0 }] },
    { at: open.end, dur: 12, do: [M.down('L'), FACE.calm, { yaw: -0.35, lx: -0.7, ly: 0.5, brow: 0.6, pitch: 0.05 }] },
    { at: again.at - 5, dur: 12, do: [M.say({ seed: 5, mood: { ...FACE.happy, smile: 0.7 } }), { yaw: -0.3, lx: -0.6, ly: 0.45 }] },
    { at: again.end + 1, dur: 12, do: [FACE.calm, { smile: 0.75, pitch: 0.1 }] },
    // And another one.
    { at: next + 8, dur: 12, do: [FACE.calm, { yaw: 0.4, lx: 0.8, ly: 0.5, brow: 0.7, smile: 0.4, pitch: 0 }] },
  ], { seed: 2 }), [open, again, next]);
  const coumba = React.useMemo(() => M.act(buildOf('coumba'), [
    { at: -60, do: [M.raise('L', 1.4), FACE.surprised, { round: 0.2, open: 0.2, smile: 0.5, yaw: 0.3, lx: 0.6, ly: -0.5 }] },
    { at: which.at - 3, dur: 9, ease: 'lively', do: [M.raise('L', 1.8), M.say({ seed: 3, mood: { brow: 0.8, smile: 0.5 } }), { yaw: 0.1, lx: 0.3, ly: -0.4 }] },
    { at: which.end, dur: 10, do: [FACE.calm, { brow: 0.7, yaw: 0.35, lx: 0.7, ly: -0.5 }] },
    { at: down, dur: 14, do: [M.down('L'), FACE.happy, { open: 0, yaw: 0, lx: 0, ly: 0 }] },
  ], { seed: 3 }), [which, down]);
  const mariem = React.useMemo(() => M.act(buildOf('mariem'), [
    { at: -60, do: [M.raise('R', 0.4), FACE.doubt, { yaw: -0.3, lx: -0.6, ly: -0.5 }] },
  ], { seed: 6 }), []);
  if (f < cut) {
    return (
      <AbsoluteFill>
        <StageCam move={24} shots={[{ at: 0, zoom: 2.9, focus: [CLOCK.x, CLOCK.y], to: [540, 860] }, { at: cut + 4, zoom: 1.25, focus: [CLOCK.x, 850], to: [540, 900] }]}>
          <ClassAtDesks f={f} plays={quiet} desk={() => ({ shut: true })} away={[5]} minutes={interpolate(f, [2, 20], [THERE_AT, SAID_AT], { ...clamp, easing: EASE_IN_OUT })} />
        </StageCam>
        <Vignette strength={0.18} />
        <Sfx at={1} name="rewind" volume={0.5} length={20} />
        <Sfx at={22} name="tick" volume={0.7} />
        <Sfx at={36} name="tick" volume={0.5} rate={0.94} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <StageCam move={40} shots={[{ at: 0, zoom: 1.12, focus: [560, 430], to: [540, 470] }, { at: next + 20, zoom: 1.2, focus: [560, 430], to: [540, 470] }]}>
        <Classroom><Today /></Classroom>
        <Layer>
          <Actor who="fatimetou" f={f} play={teacher} at={[600, 1560]} s={1.12} holdR={openBook(HERS)} />
        </Layer>
      </StageCam>
      <Vignette strength={0.16} />
      <Layer>
        {f >= finger ? <Actor who="coumba" f={f} play={coumba} at={near('coumba', 236, 1500 + popUp(f, fps, finger, 900).y + 900 * tween(f, [down + 8, down + 24], [0, 1], (t) => t * t))} s={2} shadow={false} /> : null}
        {f >= next ? <Actor who="mariem" f={f} play={mariem} at={near('mariem', 836, 1520 + 760 * (1 - tween(f, [next, next + 24], [0, 1], EASE_IN_OUT)))} s={2} shadow={false} /> : null}
      </Layer>
      <Bubble text={bi(open.text)} at={open.at - 2} out={which.at - 6} x={rtl ? 165 : 70} y={rtl ? 424 : 440} w={rtl ? 430 : 520} size={rtl ? 70 : 74} tip={[500, 742]} />
      <Bubble text={bi(which.text)} at={which.at - 2} out={again.at - 6} x={300} y={rtl ? 1120 : 1140} w={600} size={rtl ? 76 : 76} tip={[330, 1470]} />
      <Bubble text={bi(again.text)} at={again.at - 2} out={again.end + 8} x={150} y={rtl ? 480 : 500} w={300} size={118} tip={[528, 742]} />
      <Sfx at={open.at - 2} name="pop" volume={0.3} />
      <Sfx at={finger} name="whoosh" volume={0.4} rate={1.2} />
      <Sfx at={which.at - 2} name="pop" volume={0.35} rate={1.15} />
      <Sfx at={again.at - 2} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** « 24 ? » So she writes it, small and clear. « Or is it the answer? » So she writes it again. */
export const WriteScene: React.FC = () => {
  const { f, fps } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [heard, wrote, answer] = [said('heard'), said('wrote'), said('answer')];
  const small = { at: wrote.at + 8, dur: 44 };
  const cut = Math.min(wrote.end + 9, answer.at - 26);
  const back = answer.end + 9;
  const big = { at: back + 8, dur: end - back - 34 };
  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.hug('R'), M.down('L'), FACE.calm, { yaw: 0.4, lx: 0.8, ly: 0.5, brow: 0.5 }] },
    // Twenty-four.
    { at: heard.end - 6, dur: 10, do: [FACE.doubt, { yaw: 0, lx: 0, ly: 0, lid: 0.7 }] },
    { at: wrote.at - 4, dur: 14, do: [FACE.calm, { turn: -0.3, yaw: -0.55, lx: -0.8, ly: -0.2, smile: 0.5 }] },
    { at: small.at + small.dur + 6, dur: 14, do: [FACE.proud, { turn: 0, yaw: 0, lx: 0, ly: 0 }] },
    { at: back - 20, do: [FACE.calm, { turn: -0.3, yaw: -0.5, lx: -0.8, ly: -0.3, brow: 0.15, smile: 0.1, lid: 0.85 }] },
    { at: big.at + big.dur + 4, dur: 10, do: [FACE.proud, { turn: -0.1, yaw: 0, lx: 0, ly: 0 }] },
  ], { seed: 2 }), [heard.end, wrote.at, small.at, small.dur, back, big.at, big.dur]);
  const q = (place: Place, s: { at: number; dur: number }) => (t: number) => writes(place, interpolate(t, [s.at, s.at + s.dur], [0, 1], clamp), rtl);
  const spot = React.useCallback((t: number): Spot => {
    const stand = beside(720, 1600, 1.14);
    const [a, b] = [q(CLEAR, small), q(GIANT, big)];
    if (t < back) {
      const on = between(stand, a(t), tween(t, [small.at - 14, small.at], [0, 1], EASE_IN_OUT));
      return between(on, beside(810), tween(t, [small.at + small.dur + 4, small.at + small.dur + 20], [0, 1], EASE_IN_OUT));
    }
    return between(b(t), beside(896), tween(t, [big.at + big.dur + 6, big.at + big.dur + 20], [0, 1], EASE_IN_OUT));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [small.at, small.dur, big.at, big.dur, back, rtl]);
  const mariem = React.useMemo(() => M.act(buildOf('mariem'), [
    { at: -60, do: [M.raise('R', 0.5), FACE.doubt, { yaw: -0.3, lx: -0.6, ly: -0.4 }] },
    { at: heard.at - 3, dur: 9, do: [M.say({ seed: 6, mood: { ...FACE.doubt, brow: 0.6 } }), { yaw: -0.1, lx: -0.2, ly: -0.2 }] },
    { at: heard.end, dur: 10, do: [M.down('R'), FACE.calm, { brow: 0.8 }] },
  ], { seed: 6 }), [heard]);
  // They look at the board; then at each other. Sidi has thought about it.
  const plays = React.useMemo(() => deskPlays((i) => {
    const d = [1, -1, 1, -1, 1, 0, -1][i];
    return i === 0
      ? [
        { at: cut - 30, do: [FACE.calm, { ly: -0.6, pitch: -0.12, brow: 0.3 }] },
        { at: cut + 10, dur: 14, do: [M.think('L'), { lx: 0.2, ly: -0.8 }] },
        { at: answer.at - 5, dur: 12, do: [M.raise('L', 0.6), M.say({ seed: 1, mood: { ...FACE.worried, sweat: 0, brow: 0.7, smile: 0.1 } }), { lx: 0, ly: -0.3, tilt: 0 }] },
        { at: answer.end, dur: 10, do: [FACE.proud, { brow: 0.6 }] },
      ]
      : [
        { at: cut - 30, do: [FACE.surprised, { open: 0.1, round: 0.2, ly: -0.7, pitch: -0.14, yaw: 0 }] },
        { at: cut + 12 + i * 2, dur: 12, do: [FACE.doubt, { yaw: 0.45 * d, lx: 0.85 * d, ly: 0, pitch: 0 }] },
        // It is a good question.
        { at: answer.at + 16 + i * 3, dur: 12, do: [FACE.surprised, { open: 0.25, round: 0.6, yaw: -0.42, lx: -0.85, ly: i > 3 ? 0.4 : 0 }] },
      ];
  }), [cut, answer]);
  if (f >= cut && f < back) {
    return (
      <AbsoluteFill>
        <StageCam move={16} shots={[{ at: 0, zoom: 1, focus: [540, 900] }, { at: answer.at + 4, zoom: 1.32, focus: [310, 1120], to: [450, 1090] }]}>
          <ClassAtDesks f={f} plays={plays} desk={() => ({ shut: true })} away={[5]} minutes={10} />
        </StageCam>
        <Vignette strength={0.18} />
        <Bubble text={bi(answer.text)} at={answer.at - 2} out={answer.end + 14} x={190} y={rtl ? 400 : 410} w={700} size={rtl ? 74 : 78} tip={[250, 860]} />
        <Sfx at={answer.at - 2} name="pop" volume={0.35} />
      </AbsoluteFill>
    );
  }
  const late = f >= back;
  const hit = big.at + big.dur;
  const pSmall = interpolate(f, [small.at, small.at + small.dur], [0, 1], clamp);
  const pBig = interpolate(f, [big.at, hit], [0, 1], clamp);
  const [tx, ty] = chalkTip(GIANT, 1, rtl);
  return (
    <AbsoluteFill>
      <StageCam
        move={18}
        shake={late && f > hit && f < hit + 9 ? (hit + 9 - f) * 0.9 : 0}
        shots={late ? [{ at: 0, zoom: 1.02, focus: [510, 430], to: [505, 500] }] : [{ at: 0, zoom: 1.2, focus: [560, 430], to: [540, 470] }, { at: small.at + 4, zoom: 1.2, focus: [540, 430], to: [540, 470] }]}
      >
        <Classroom><Today /></Classroom>
        {late ? <FortyTwo at={CLEAR} p={1} opacity={0.12} /> : pSmall > 0 ? <FortyTwo at={CLEAR} p={pSmall} /> : null}
        {late && pBig > 0 ? <FortyTwo at={GIANT} p={pBig} /> : null}
        <Layer>
          <Writer who="fatimetou" f={f} spot={spot} play={teacher} empty={!late && f < small.at - 16} other={schoolBook(HERS)} />
        </Layer>
        {late ? <ChalkPuff x={tx} y={ty} at={hit} power={2.2} /> : null}
      </StageCam>
      <Vignette strength={0.16} />
      {late ? null : (
        <Layer>
          <Actor who="mariem" f={f} play={mariem} at={near('mariem', 836, 1520 + 900 * tween(f, [heard.end + 10, heard.end + 26], [0, 1], (t) => t * t))} s={2} shadow={false} />
        </Layer>
      )}
      <Bubble text={bi(heard.text)} at={heard.at - 2} out={heard.end + 12} x={150} y={rtl ? 1150 : 1170} w={560} size={rtl ? 88 : 80} tip={[716, 1490]} />
      <Sfx at={heard.at - 2} name="pop" volume={0.35} />
      <Sfx at={heard.end - 4} name="wahwah" volume={0.22} length={26} />
      <Sfx at={small.at} name="chalk" volume={0.7} length={small.dur} />
      <Sfx at={small.at + small.dur} name="chalk-tap" volume={0.7} />
      <Sfx at={back} name="eraser" volume={0.6} length={10} />
      <Sfx at={big.at} name="chalk" volume={0.95} rate={0.72} length={big.dur} />
      <Sfx at={hit} name="chalk-tap" volume={1} rate={0.8} />
    </AbsoluteFill>
  );
};

/** She looks at the seven colours. She closes hers. Tomorrow, page 43. */
export const LastScene: React.FC = () => {
  const { f, fps } = useClock();
  const b = useBeat();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [tomorrow, again] = [said('tomorrow'), said('again')];
  const shut = b(2.6);
  const bell = b(3.2);
  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.read('R', 0.42), M.down('L'), FACE.calm, { yaw: -0.4, lx: -0.9, ly: 0.35, pitch: 0.05, brow: 0.6, smile: 0.05 }] },
    // One by one, all seven.
    { at: 4, dur: 26, ease: 'calm', do: { yaw: 0.4, lx: 0.9, ly: 0.35 } },
    { at: 30, dur: 9, do: [{ yaw: 0, lx: 0, ly: 0.9, pitch: 0.3, lid: 0.8 }, FACE.doubt] },
    { at: shut, dur: 12, do: [M.hug('R'), M.hug('L', 0.44), FACE.calm, { lid: 0.12, pitch: 0.1, smile: 0.4 }] },
    { at: shut + 22, dur: 14, do: [FACE.happy, { open: 0, pitch: 0, ly: 0 }] },
    { at: tomorrow.at - 3, dur: 10, do: M.say({ seed: 4, mood: { ...FACE.happy, smile: 0.6 } }) },
    { at: tomorrow.end, dur: 10, do: [FACE.proud, { yaw: 0, lx: 0 }] },
    { at: again.at + 2, dur: 10, do: [FACE.calm, { yaw: -0.35, lx: -0.8, ly: 0.5, smile: 0.2, brow: 0.6 }] },
    { at: again.end + 2, dur: 8, do: [{ yaw: 0, lx: 0, ly: 0, lid: 0.55, smile: 0.5, browD: 0.5, pitch: 0.05 }] },
  ], { seed: 2 }), [shut, tomorrow, again]);
  const up = again.at - 9;
  const coumba = React.useMemo(() => M.act(buildOf('coumba'), [
    { at: -60, do: [M.raise('L', 1.6), FACE.surprised, { round: 0.2, open: 0.2, smile: 0.5, yaw: 0.25, lx: 0.5, ly: -0.5 }] },
    { at: again.at - 2, dur: 8, do: [M.say({ seed: 3, mood: { brow: 0.8, smile: 0.6 } })] },
    { at: again.end, dur: 8, do: [FACE.happy, { open: 0, yaw: 0, lx: 0, ly: 0 }] },
  ], { seed: 3 }), [again]);
  return (
    <AbsoluteFill>
      <StageCam move={30} shots={[{ at: 0, zoom: 1.24, focus: [690, 980], to: [540, 960] }, { at: up + 14, zoom: 1.08, focus: [660, 960], to: [570, 940] }]}>
        <Classroom><Today /></Classroom>
        <FortyTwo at={GIANT} p={1} />
        <Layer>
          <Actor who="fatimetou" f={f} play={teacher} at={[720, 1660]} s={S_BOARD} holdR={f < shut + 5 ? openBook(HERS) : schoolBook(HERS)} />
        </Layer>
      </StageCam>
      <Vignette strength={0.16} />
      {f >= up ? <Layer><Actor who="coumba" f={f} play={coumba} at={near('coumba', 236, 1500 + popUp(f, fps, up, 900).y)} s={2} shadow={false} /></Layer> : null}
      <Bubble text={bi(tomorrow.text)} at={tomorrow.at - 2} out={again.at - 7} x={rtl ? 165 : 70} y={rtl ? 392 : 396} w={rtl ? 700 : 760} size={rtl ? 84 : 84} tip={[566, 640]} />
      <Bubble text={bi(again.text)} at={again.at - 2} out={end + 20} x={330} y={rtl ? 1140 : 1160} w={600} size={rtl ? 88 : 78} tip={[330, 1470]} />
      <Sfx at={shut + 4} name="paper" volume={0.5} rate={0.8} />
      <Sfx at={bell} name="bell" volume={0.34} />
      <Sfx at={tomorrow.at - 2} name="pop" volume={0.3} />
      <Sfx at={again.at - 2} name="pop" volume={0.35} rate={1.15} />
    </AbsoluteFill>
  );
};
