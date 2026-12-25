import React from 'react';
import { AbsoluteFill } from 'remotion';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { Build, HAND, jointX, Pose, reachNear, Side } from '../../../shared/cast/rig';
import { Actor, personOf } from '../../../shared/diary/actor';
import { copybook, Scrap } from '../../../shared/diary/copybook';
import { ASKED, Corner, GOAT_FACE, HER_FACE, WindowGoat } from '../../../shared/diary/corner';
import { ClassAtDesks, deskPlays, SHOWN } from '../../../shared/diary/desks';
import { ListPage, Row } from '../../../shared/diary/list';
import { PENS } from '../../../shared/diary/marks';
import { useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Bubble, StageCam, useClock } from '../../../shared/diary/stage';
import { Shot, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { EASE_IN_OUT, tween } from '../../../shared/tokens';
import { DAY, TRUTH } from '../copy';
import { LIST_BOX, rowsOf } from './Diary';

/** What happens at her desk: the rule, the sixteen that are taken, the seventeenth, and the morning after. */
const { FACE } = M;
const buildOf = (who: Parameters<typeof personOf>[0]) => personOf(who).build;

/** One hand on the desk, on her diary: the pen in it is about to write (`press` 1) or lifted. */
const onDesk = (s: Side, x = 0.3, press = 1): M.Move => (_, b: Build) => ({
  ...reachNear(b, s, -jointX(b) + b.shoulder * x, b.torso * SHOWN - 26 - 16 * (1 - press), 16),
  [`w${s}`]: 4, [`flip${s}`]: 1, [`h${s}`]: HAND.pinch,
}) as Partial<Pose>;
const rest = (s: Side): M.Move => (_, b: Build) => ({ ...reachNear(b, s, -jointX(b) + b.shoulder * 0.8, b.torso * SHOWN - 20, 14), [`w${s}`]: 0, [`flip${s}`]: 1, [`h${s}`]: HAND.flat }) as Partial<Pose>;
/** Her pen hand is her right one: on the left of the picture, and on its right on the mirrored stage. */
const useHands = (): { pen: Side; free: Side } => {
  const { rtl } = useLang();
  return rtl ? { pen: 'R', free: 'L' } : { pen: 'L', free: 'R' };
};
/** Looking at whoever stands at the end of the desk; and at the page. */
const AT_HIM = { yaw: 0.45, lx: 0.85, ly: 0.15, pitch: 0.04 };
const AT_PAGE = { yaw: 0, lx: 0, ly: 0.95, pitch: 0.42 };
/** Looking at her. */
const AT_HER = { yaw: -0.42, lx: -0.85, ly: -0.25, turn: -0.22 };

/** His copybook over his head, like a cup. */
const CUP = { aR: 150, bR: 16, wR: 0, uR: 1, kR: 1, hR: HAND.hold, flipR: 1 };

const WIDE: Omit<Shot, 'at'> = { zoom: 1.04, focus: [560, 1010], to: [530, 1000] };

/** One copybook is missing. She uncaps her red pen. */
export const RuleScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const { pen, free } = useHands();
  const [ask, night, go, one] = [said('ask'), said('night'), said('go'), said('one')];
  const opens = night.end + 6;
  const cap = go.at - 9;
  const her = React.useMemo(() => M.act(buildOf('fatimetou'), [
    // The pile: she has counted twice.
    { at: -60, do: [rest('L'), rest('R'), FACE.calm, { yaw: -0.42, lx: -0.85, ly: 0.75, pitch: 0.2, brow: 0.5 }] },
    { at: ask.at - 10, dur: 12, do: [FACE.calm, AT_HIM, { brow: 0.5 }] },
    { at: ask.at - 3, dur: 11, do: [M.pointNear('R', 0.62, 0.2), { hR: HAND.flat, wR: 34, flipR: -1 }, M.say({ seed: 2, mood: { ...FACE.happy, smile: 0.5 } })] },
    { at: ask.end, dur: 10, do: [FACE.calm, AT_HIM, { brow: 0.6, smile: 0.4 }] },
    { at: opens - 4, dur: 11, do: [rest('R'), rest('L'), FACE.calm, AT_PAGE] },
    // The pen comes up, the cap comes off.
    { at: cap - 9, dur: 9, do: [M.show(pen), (_, b) => ({ ...reachNear(b, free, -jointX(b) * 0.2, b.torso * 0.16, 26, 0.95, true), [`h${free}`]: HAND.pinch }), FACE.calm, { yaw: 0, lx: 0, ly: 0.2, pitch: 0.06, lid: 0.8 }] },
    { at: cap, dur: 7, ease: 'snap', do: [rest(free), { brow: 0.5 }] },
    { at: go.at - 2, dur: 10, do: [M.say({ seed: 5, mood: { ...FACE.calm, smile: 0.45 } }), AT_PAGE] },
    { at: go.at + 14, dur: 12, do: onDesk(pen, 0.2) },
    { at: go.at + (go.end - go.at) * 0.55, dur: 11, do: AT_HIM },
    { at: go.end, dur: 10, do: [FACE.calm, AT_HIM, { brow: 0.7, smile: 0.35 }] },
  ], { seed: 2 }), [ask, opens, cap, go, pen, free]);
  const sidi = React.useMemo(() => M.act(buildOf('sidi'), [
    { at: -60, do: [M.bothDown, FACE.happy, { open: 0, yaw: 0.25, lx: 0.7, ly: -0.8, pitch: -0.12, blush: 0.2 }] },
    { at: ask.at + 6, dur: 10, do: [FACE.worried, AT_HER, { sweat: 0.4, pitch: 0 }] },
    { at: ask.end + 4, dur: 14, ease: 'lively', do: M.shrug },
    { at: night.at - 3, dur: 10, do: [M.beat('L'), M.beat('R', 1.2), M.say({ seed: 1, mood: { ...FACE.worried, sweat: 0.5, brow: 0.8 } }), AT_HER, { shL: 5, shR: 5, tilt: 0 }] },
    // It is going to be a long story. The cap comes off.
    { at: cap + 1, dur: 8, ease: 'snap', do: [FACE.surprised, { open: 0.5, round: 0.8, lid: 1.2 }, AT_HER] },
    { at: go.end - 4, dur: 12, do: [M.bothDown, FACE.worried, AT_HER, { sweat: 1, shL: 12, shR: 12 }] },
    { at: one.at + 24, dur: 14, do: [M.think('R'), { sweat: 1, turn: 0, yaw: 0.1 }] },
  ], { seed: 1 }), [ask, night, cap, go.end, one.at]);
  const open = f >= opens;
  return (
    <AbsoluteFill>
      {/* The camera leaves 26 frames before it arrives: never while somebody is speaking. */}
      <StageCam move={26} shots={[{ at: 0, ...WIDE }, { at: night.at + 10, zoom: 1.3, focus: [720, 1120], to: [560, 1040] }, { at: opens + 20, zoom: 1.58, focus: [345, 1080], to: [530, 1010] }, { at: one.at + 8, ...WIDE }, { at: end, ...WIDE, zoom: 1.1 }]}>
        <Corner f={f} her={her} hold={f >= cap - 8 ? { [pen]: P.redPen, ...(f < cap + 9 ? { [free]: P.penCap } : {}) } : {}} leaves={[DAY.today]} pile={9} diary={{ shut: !open, leaf: open && f < opens + 14 ? (f - opens) / 14 : undefined }}>
          <Actor who="sidi" f={f} play={sidi} at={[ASKED.x, ASKED.y]} s={ASKED.s} shadow={false} />
        </Corner>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(ask.text)} at={ask.at - 2} out={night.at - 18} x={rtl ? 165 : 70} y={rtl ? 520 : 540} w={rtl ? 480 : 540} size={rtl ? 82 : 78} tip={[330, 810]} />
      <Bubble text={bi(night.text)} at={night.at - 2} out={opens - 11} x={330} y={rtl ? 460 : 470} w={580} size={rtl ? 82 : 78} tip={[655, 730]} />
      <Bubble text={bi(go.text)} at={go.at - 2} out={one.at - 21} x={rtl ? 165 : 100} y={rtl ? 300 : 335} w={rtl ? 560 : 600} size={rtl ? 86 : 84} tip={[500, 620]} />
      <Sfx at={ask.at - 2} name="pop" volume={0.3} />
      <Sfx at={night.at - 2} name="pop" volume={0.35} rate={1.15} />
      <Sfx at={opens} name="paper" volume={0.5} />
      <Sfx at={cap} name="pop" volume={0.8} rate={0.8} />
      <Sfx at={go.at + 1} name="pop" volume={0.25} />
    </AbsoluteFill>
  );
};

/** He opens his mouth: taken. Faster and faster; the class follows, left, right, left. */
export const RunsScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const { pen, free } = useHands();
  const lines = ['sister', 'four', 'taxi', 'eleven', 'camel', 'six'].map(said);
  const [sister, four, taxi, eleven, camel, six] = lines;
  const [toClass, toDesk] = [taxi.at - 7, camel.at - 5];
  const her = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [onDesk(pen, 0.2), rest(free), FACE.calm, AT_HIM, { brow: 0.6 }] },
    ...[four, six].flatMap((l): M.Cue[] => [
      { at: l.at - 8, dur: 8, do: [AT_PAGE] },
      { at: l.at - 1, dur: 7, do: [M.say({ seed: l.at, mood: { ...FACE.calm, smile: 0.4 } }), AT_PAGE] },
      { at: l.end, dur: 9, do: [FACE.calm, AT_HIM, { brow: 0.6, smile: 0.45 }] },
    ]),
  ], { seed: 2 }), [four, six, pen, free]);
  const sidi = React.useMemo(() => M.act(buildOf('sidi'), [
    { at: -60, do: [M.think('R'), { sweat: 0.6 }] },
    // So high, his little sister.
    { at: sister.at - 5, dur: 9, ease: 'lively', do: [M.bothDown, { aR: 40, bR: 34, wR: 62, hR: HAND.flat, flipR: 1 }, M.say({ seed: 1, mood: { ...FACE.happy, smile: 0.4, sweat: 0.5 } }), AT_HER] },
    { at: four.at + 4, dur: 8, do: [FACE.worried, AT_HER, { sweat: 0.7, open: 0.1 }] },
    // A camel. This big, with this on top.
    { at: camel.at - 6, dur: 8, ease: 'lively', do: [M.cheer, M.say({ seed: 3, mood: { ...FACE.surprised, sweat: 1, round: 0.4 } }), AT_HER] },
    { at: six.at + 6, dur: 10, do: [FACE.worried, AT_HER, { sweat: 1, open: 0 }] },
    { at: six.end - 4, dur: 14, do: [M.bothDown, FACE.worried, { sweat: 1, open: 0, pitch: 0.1 }] },
  ], { seed: 1 }), [sister, four, camel, six]);
  const plays = React.useMemo(() => deskPlays((i) => [
    { at: -60, do: [FACE.calm, { yaw: 0.5, lx: 0.95, brow: 0.5 }] },
    ...[[four.at, -1], [taxi.at, 1], [eleven.at, -1], [camel.at - 4, 1]].map(([at, d]): M.Cue => ({ at: at + 1 + (i % 3), dur: 9, ease: 'snap', do: [{ yaw: 0.5 * d, lx: 0.95 * d, brow: 0.6 + 0.2 * d, open: 0.08, tilt: 2 * d }] })),
  ]), [four.at, taxi.at, eleven.at, camel.at]);
  const flip = [four, eleven, six].find((l) => f >= l.at - 9 && f < l.at + 2);
  const bubbles = (
    <>
      <Sfx at={sister.at - 2} name="pop" volume={0.35} rate={1.15} />
      <Sfx at={taxi.at - 2} name="pop" volume={0.35} rate={1.2} />
      <Sfx at={camel.at - 2} name="pop" volume={0.35} rate={1.28} />
      {[four, eleven, six].map((l, k) => <Sfx key={k} at={l.at - 9} name="paper" volume={0.6} rate={1.1 + k * 0.1} />)}
      {[four, eleven, six].map((l, k) => <Sfx key={k} at={l.at - 1} name="stamp" volume={0.28} rate={1.1 + k * 0.08} />)}
    </>
  );
  if (f >= toClass && f < toDesk) {
    return (
      <AbsoluteFill>
        <StageCam shots={[{ at: 0, zoom: 1.06, focus: [530, 960], to: [530, 1000] }]}>
          <ClassAtDesks f={f} plays={plays} away={[0]} minutes={12} />
        </StageCam>
        <Vignette strength={0.18} />
        <Bubble text={bi(taxi.text)} at={taxi.at - 2} out={eleven.at - 5} x={500} y={rtl ? 330 : 340} w={430} size={rtl ? 92 : 92} tip={[1100, 660]} />
        <Bubble text={bi(eleven.text)} at={eleven.at - 2} out={toDesk + 9} x={rtl ? 165 : 90} y={rtl ? 330 : 340} w={560} size={rtl ? 92 : 90} tip={[-20, 660]} />
        {bubbles}
      </AbsoluteFill>
    );
  }
  const late = f >= toDesk;
  return (
    <AbsoluteFill>
      <StageCam move={20} shots={late ? [{ at: 0, zoom: 1.16, focus: [570, 1060], to: [530, 1010] }, { at: end, zoom: 1.34, focus: [700, 1110], to: [540, 1040] }] : [{ at: 0, ...WIDE }]}>
        <Corner f={f} her={her} hold={{ [pen]: P.redPen }} leaves={[DAY.today]} diary={{ leaf: flip ? (f - flip.at + 9) / 11 : undefined }}>
          <Actor who="sidi" f={f} play={sidi} at={[ASKED.x, ASKED.y]} s={ASKED.s} shadow={false} />
        </Corner>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(sister.text)} at={sister.at - 2} out={four.at + 4} x={400} y={rtl ? 590 : 590} w={540} size={rtl ? 84 : 78} tip={[770, 870]} />
      <Bubble text={bi(four.text)} at={four.at - 2} out={toClass + 9} x={rtl ? 165 : 60} y={rtl ? 420 : 430} w={rtl ? 430 : 520} size={rtl ? 90 : 84} tip={[310, 815]} />
      <Bubble text={bi(camel.text)} at={camel.at - 2} out={six.at + 4} x={rtl ? 480 : 340} y={600} w={rtl ? 430 : 600} size={rtl ? 96 : 84} tip={[785, 790]} />
      <Bubble text={bi(six.text)} at={six.at - 2} out={six.end - 5} x={rtl ? 165 : 60} y={rtl ? 390 : 400} w={rtl ? 430 : 540} size={rtl ? 94 : 88} tip={[280, 745]} />
      {bubbles}
    </AbsoluteFill>
  );
};

/** Nothing left: not on the ceiling, not on the floor. So he says it. Her pen stops, and then it writes. */
export const TurnScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const { pen, free } = useHands();
  const [forgot, never, ok] = [said('forgot'), said('never'), said('ok')];
  const lean = 62;
  const close = lean + 42;
  const looks = forgot.end + 13;
  const page = looks + 40;
  const desk = ok.at - 14;
  const writes = { at: page + 24, dur: 36 };
  const her = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [onDesk(pen, 0.2), rest(free), FACE.calm, AT_PAGE, { smile: 0.3 }] },
    // Not a word. She waits, the pen ready.
    { at: 14, dur: 12, do: [FACE.calm, AT_HIM, { brow: 0.5, smile: 0.3 }] },
    { at: forgot.at - 30, dur: 12, do: [FACE.calm, AT_PAGE, { smile: 0.2 }] },
    // It stops, above the paper. The eyes come up first.
    { at: looks + 4, dur: 9, do: [onDesk(pen, 0.2, 0), { lid: 1.25, ly: 0.2, lx: 0.3, brow: 0.9, smile: 0.1 }] },
    { at: looks + 15, dur: 13, do: [AT_HIM, { smile: 0.2, brow: 0.7, inner: 0.5, lid: 1.05 }] },
    { at: desk - 10, dur: 10, do: [onDesk(pen, 0.2), rest(free), FACE.happy, AT_HIM, { open: 0, smile: 0.8 }] },
    { at: ok.at - 3, dur: 11, do: [M.beat('R', 0.4, 0.6), M.say({ seed: 4, mood: { ...FACE.happy, smile: 0.7 } }), AT_HIM] },
    { at: ok.end, dur: 12, do: [rest('R'), FACE.happy, AT_HIM, { open: 0, smile: 0.85 }] },
  ], { seed: 2, alive: 0.7 }), [forgot.at, looks, desk, ok, pen, free]);
  const sidi = React.useMemo(() => M.act(buildOf('sidi'), [
    // Ah! … no.
    { at: -60, do: [M.bothDown, FACE.surprised, AT_HER, { open: 0.3, round: 0.4, sweat: 1 }] },
    { at: 2, dur: 9, ease: 'lively', do: [M.raise('R', 0), { aR: 120, bR: 40 }, FACE.happy, AT_HER, { open: 0.4, sweat: 1 }] },
    { at: 16, dur: 12, do: [M.bothDown, FACE.worried, { sweat: 1, turn: 0, yaw: 0.2, lx: 0.4, ly: -1, pitch: -0.35 }] },
    { at: 40, dur: 13, do: [FACE.worried, { sweat: 1, yaw: -0.1, lx: 0.2, ly: 1, pitch: 0.42 }] },
    { at: close - 20, do: [FACE.sad, M.folded, { yaw: -0.1, lx: 0, ly: 0.9, pitch: 0.4, turn: -0.1, sweat: 0, shL: -4, shR: -4 }] },
    { at: forgot.at - 3, dur: 14, do: [M.say({ seed: 1, mood: { ...FACE.sad, smile: -0.3 } }), { ly: 0.5, lx: -0.4, yaw: -0.25, pitch: 0.28 }] },
    { at: forgot.end + 1, dur: 12, do: [FACE.sad, { ly: 0.95, lx: 0, pitch: 0.42, yaw: -0.1 }] },
    { at: desk - 14, do: [FACE.sad, { ly: 0.5, pitch: 0.3 }] },
    // Accepted?
    { at: ok.at + 12, dur: 11, do: [FACE.surprised, AT_HER, { open: 0.25, round: 0.6, pitch: 0 }] },
    { at: ok.end - 8, dur: 14, do: [M.bothDown, FACE.shy, AT_HER, { smile: 0.9, blush: 0.7 }] },
  ], { seed: 1, alive: 0.7 }), [close, forgot, desk, ok]);
  const plays = React.useMemo(() => deskPlays((i) => [
    { at: lean - 20, do: [FACE.calm, { yaw: 0.4, lx: 0.9, brow: 0.5 }] },
    { at: lean + 6 + (i % 3) * 3, dur: 22, ease: 'calm', do: [FACE.surprised, { open: 0.14, round: 0.5, yaw: 0.32, lx: 0.8, ly: 0, lean: 9, crouch: -22, pitch: 0.1, lid: 1.2 }] },
  ]), []);
  if (f >= lean && f < close) {
    return (
      <AbsoluteFill>
        <StageCam move={close - lean} shots={[{ at: 0, zoom: 1.12, focus: [560, 960], to: [530, 960] }, { at: close, zoom: 1.24, focus: [560, 960], to: [530, 960] }]}>
          <ClassAtDesks f={f} plays={plays} away={[0]} minutes={12} />
        </StageCam>
        <Vignette strength={0.24} />
      </AbsoluteFill>
    );
  }
  if (f >= page && f < desk) {
    const rows: Row[] = [...rowsOf(13, 16), { n: '17', text: TRUTH, at: writes.at, dur: writes.dur, color: PENS.red }];
    const near = 1 + 0.05 * tween(f, [page, desk], [0, 1], (t) => t);
    return (
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, #c08a52 0%, #a87140 100%)', overflow: 'hidden' }}>
        <AbsoluteFill style={{ rotate: rtl ? '2.4deg' : '-2.4deg', scale: String(near), transformOrigin: '540px 1300px' }}>
          <ListPage box={{ ...LIST_BOX, x: 60, y: 600, w: 1140, h: 1700, pitch: 134, size: 88 }} rows={rows} />
        </AbsoluteFill>
        <Vignette strength={0.24} />
        <Sfx at={writes.at} name="chalk" volume={0.24} rate={1.15} length={writes.dur} />
      </AbsoluteFill>
    );
  }
  const shots: Shot[] = f < lean
    ? [{ at: 0, zoom: 1.34, focus: [700, 1110], to: [540, 1040] }, { at: lean, zoom: 1.44, focus: [720, 1120], to: [540, 1040] }]
    : f < looks
      ? [{ at: 0, zoom: 1.6, focus: [790, 1130], to: [540, 1080] }, { at: looks, zoom: 1.74, focus: [790, 1130], to: [540, 1080] }]
      : f < page
        ? [{ at: 0, zoom: 1.7, focus: [HER_FACE[0] + 20, HER_FACE[1] + 80], to: [540, 940] }]
        : [{ at: 0, ...WIDE, zoom: 1.12 }, { at: end, ...WIDE, zoom: 1.22 }];
  return (
    <AbsoluteFill>
      <StageCam move={f < lean ? lean : f < looks ? looks - close : 40} shots={shots}>
        <Corner f={f} her={her} hold={{ [pen]: P.redPen }} leaves={[DAY.today]}>
          <Actor who="sidi" f={f} play={sidi} at={[ASKED.x, ASKED.y]} s={ASKED.s} shadow={false} />
        </Corner>
      </StageCam>
      <Vignette strength={f < desk ? 0.24 : 0.16} />
      <Bubble text={bi(forgot.text)} at={forgot.at - 2} out={looks - 3} x={190} y={rtl ? 400 : 400} w={700} size={rtl ? 88 : 80} tip={[540, 665]} />
      <Bubble text={bi(ok.text)} at={ok.at - 2} out={end + 20} x={rtl ? 165 : 70} y={rtl ? 420 : 430} w={rtl ? 520 : 600} size={rtl ? 86 : 78} tip={[320, 760]} />
      <Sfx at={forgot.at - 2} name="pop" volume={0.18} />
      <Sfx at={ok.at - 2} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** The next morning. Everything is done, and one corner is missing. Number 1 is taken. Then the window. */
export const LastScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const { pen, free } = useHands();
  const [believe, taken, bis] = [said('believe'), said('taken'), said('bis')];
  const mark = 46;
  const rise = taken.end + 4;
  const goat = rise + 48;
  const stare = goat + 30;
  const stops = stare + 28;
  const back = bis.at - 8;
  const her = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [onDesk(pen, 0.2), rest(free), FACE.calm, AT_PAGE] },
    { at: 18, dur: 12, do: [FACE.calm, AT_HIM, { brow: 0.6 }] },
    { at: mark + 6, dur: 12, do: [FACE.happy, AT_HIM, { open: 0, smile: 0.8 }] },
    { at: believe.end - 10, dur: 10, do: [FACE.doubt, AT_HIM, { lid: 0.7 }] },
    // She does not even look up.
    { at: taken.at - 6, dur: 9, do: [AT_PAGE] },
    { at: taken.at - 1, dur: 9, do: [M.say({ seed: 3, mood: { ...FACE.calm, smile: 0.3 } }), AT_PAGE] },
    { at: taken.end, dur: 10, do: [FACE.calm, AT_HIM, { smile: 0.4 }] },
    // Something chews.
    { at: rise + 26, dur: 9, do: { ly: -0.75, lx: 0.95, brow: 0.8, lid: 1.2, smile: 0.1 } },
    { at: stare + 8, dur: 8, do: { lid: 1.25, brow: 1 } },
    { at: bis.at - 5, dur: 10, do: [AT_PAGE, FACE.calm] },
    { at: bis.at, dur: 9, do: [M.say({ seed: 6, mood: { ...FACE.calm, smile: 0.5 } }), AT_PAGE] },
    { at: bis.end + 2, dur: 10, do: [FACE.calm, { ...AT_HIM, ly: -0.6, smile: 0.5 }] },
  ], { seed: 2, alive: 0.6 }), [believe.end, taken, rise, stare, bis, pen, free]);
  const run = React.useMemo(() => M.arrive(buildOf('sidi'), -1, mark - 6, { ...M.RUN, arms: 0 }), []);
  const sidi = React.useMemo(() => M.act(buildOf('sidi'), [
    // Over his head, like a cup.
    { at: -60, do: [CUP, { aL: 46, bL: 70, hL: HAND.fist }, FACE.laughing, { lid: 0.9, open: 0.5 }] },
    { ...run.cue, do: [M.stop, CUP, AT_HER, FACE.happy] },
    { at: mark + 6, dur: 14, do: [M.pant, CUP, { sweat: 0.6, blush: 0.6, smile: 0.7, inner: 0.2 }, M.down('L'), AT_HER] },
    { at: believe.at - 12, dur: 12, do: [{ crouch: 0, shL: 2, shR: 2 }, AT_HER, FACE.happy] },
    { at: believe.at - 2, dur: 10, do: [M.beat('L', 0.3, 1.2), M.say({ seed: 1, mood: { ...FACE.surprised, round: 0.2, smile: 0.3, brow: 0.9 } }), AT_HER, { lean: 0, pitch: 0 }] },
    { at: believe.end + 2, dur: 10, do: [M.down('L'), FACE.worried, AT_HER, { sweat: 0.2, brow: 0.8, open: 0.12 }] },
    // The cup comes down.
    { at: taken.at + 12, dur: 22, do: [M.hug('R', 0.62), FACE.worried, AT_HER, { sweat: 0.5, smile: -0.3 }] },
    { at: bis.at + 14, dur: 10, do: [FACE.surprised, AT_HER, { open: 0.3 }] },
    { at: bis.end - 6, dur: 12, do: [FACE.happy, AT_HER, { open: 0.35, blush: 0.6 }] },
  ], { seed: 1, base: run.base }), [run, believe, taken.at, bis]);
  const up = tween(f, [rise, rise + 40], [0, 1], (t) => t * t * (3 - 2 * t));
  // The jaw stops when their eyes meet, and starts again on « bis ».
  const chewing = Math.min(f, stops) / 15 + Math.max(0, f - bis.end) / 15;
  // Held up by a corner, then against his chest.
  const down = tween(f, [taken.at + 12, taken.at + 34], [0, 1], EASE_IN_OUT);
  const outside = (
    <WindowGoat up={up} state={{ chew: chewing || 0.001, idle: f > stops && f < bis.end ? stops / 30 : f / 30, look: [-0.55, 0.1], lids: f > stops && f < bis.end ? 0.2 : 0.35, brows: f > stops ? 0.4 : 0, smirk: tween(f, [bis.end, bis.end + 8]), paper: { node: <Scrap left={0.8} />, angle: 14, scale: 0.8 } }} />
  );
  const shots: Shot[] = f < goat
    ? [{ at: 0, ...WIDE }, { at: believe.at - 6, zoom: 1.1, focus: [600, 1010], to: [530, 1000] }, { at: taken.at - 6, zoom: 1.12, focus: [560, 1000], to: [530, 1000] }, { at: rise + 10, zoom: 1.06, focus: [590, 960], to: [530, 990] }]
    : f < stare
      ? [{ at: 0, zoom: 2.05, focus: [GOAT_FACE[0], GOAT_FACE[1] + 20], to: [530, 880] }]
      : f < stops
        ? [{ at: 0, zoom: 2.0, focus: [HER_FACE[0] + 20, HER_FACE[1] + 20], to: [530, 880] }]
        : f < back
          ? [{ at: 0, zoom: 2.45, focus: [GOAT_FACE[0], GOAT_FACE[1] + 10], to: [530, 880] }]
          : [{ at: 0, zoom: 1.08, focus: [580, 970], to: [530, 990] }, { at: end, zoom: 1.13, focus: [580, 970], to: [530, 990] }];
  return (
    <AbsoluteFill>
      <StageCam move={26} shots={shots}>
        <Corner f={f} her={her} hold={{ [pen]: P.redPen }} leaves={[DAY.today, DAY.tomorrow]} flip={tween(f, [3, 15])} pile={10} outside={outside}>
          <Actor who="sidi" f={f} play={sidi} at={[ASKED.x + run.off(f) * ASKED.s, ASKED.y]} s={ASKED.s} shadow={false} holdR={copybook({ bite: true, k: 0.94, rot: 14 - 9 * down, dx: -78 * (1 - down) })} />
        </Corner>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(believe.text)} at={believe.at - 2} out={taken.at - 4} x={rtl ? 165 : 60} y={rtl ? 290 : 280} w={rtl ? 730 : 800} size={rtl ? 74 : 78} tip={[665, 940]} />
      <Bubble text={bi(taken.text)} at={taken.at - 2} out={rise + 8} x={rtl ? 165 : 70} y={340} w={rtl ? 460 : 520} size={rtl ? 86 : 82} tip={[310, 810]} />
      <Bubble text={bi(bis.text)} at={bis.at - 2} out={end + 20} x={rtl ? 165 : 60} y={400} w={rtl ? 640 : 680} size={rtl ? 88 : 80} tip={[300, 825]} />
      <Sfx at={3} name="tear" volume={0.4} />
      <Sfx at={2} name="run" volume={0.5} length={mark - 4} />
      <Sfx at={believe.at - 2} name="pop" volume={0.35} rate={1.15} />
      <Sfx at={taken.at - 2} name="pop" volume={0.3} />
      {[rise + 14, rise + 29, goat + 2, goat + 17, stare + 2, stare + 17].map((t, k) => <Sfx key={k} at={t} name="chew" volume={0.34 + k * 0.05} rate={k % 2 ? 1.06 : 0.96} />)}
      <Sfx at={bis.at - 2} name="pop" volume={0.3} />
      {[bis.end + 4, bis.end + 19].filter((t) => t < end - 4).map((t) => <Sfx key={t} at={t} name="chew" volume={0.5} />)}
    </AbsoluteFill>
  );
};
