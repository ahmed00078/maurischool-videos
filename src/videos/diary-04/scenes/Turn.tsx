import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { Prop } from '../../../shared/cast/figure';
import { BRAHIM_BARE, COUMBA_CAPPED, PILOT_BARE } from '../../../shared/cast/guests';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { HAND, jointX, n1, reachArm, V2 } from '../../../shared/cast/rig';
import { Actor } from '../../../shared/diary/actor';
import { near } from '../../../shared/diary/crew';
import { NextPage } from '../../../shared/diary/episode';
import { DiaryLine, DiaryPage } from '../../../shared/diary/marks';
import { AISLE, FarPlane, Knees, leafEdge, OldRoom, PlaneShadow, ROW, Sitter, THIRD } from '../../../shared/diary/oldroom';
import { Said, useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Bubble, Layer, StageCam, useClock } from '../../../shared/diary/stage';
import { Vignette } from '../../../shared/fx';
import type { Bi } from '../../../shared/lang';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { EASE_IN_OUT, tween } from '../../../shared/tokens';
import { DIARY, PS, SKETCH } from '../copy';
import { buildOf, HIS, holding, seated, useClass } from './room';
import { dreaming, SKY } from './Visitor';

const { FACE } = M;
const NAVY = { cloth: '#26356b', line: '#131c3f' };
/** A child's desk hides less of a grown-up. */
const TALL = 0.86;
/** Hands together on a small desk, elbows in. */
const good: M.Move = (_, b) => ({ ...reachArm(b, 'L', -jointX(b) + 34, b.torso * TALL - 14, -1, 0.95, 0.8), ...reachArm(b, 'R', -jointX(b) + 34, b.torso * TALL - 14, -1, 0.95, 0.8), hL: HAND.flat, hR: HAND.flat, wL: -40, wR: -40, shL: 9, shR: 9 });
const cloth: Prop = ({ level }) => ({ over: <g transform={level}><path d="M -40 -4 Q -26 -34 4 -28 Q 34 -34 40 -6 Q 46 26 20 40 L 6 26 L -12 46 Q -44 30 -40 -4 Z" fill="#e9eef5" stroke="#8b95ab" strokeWidth="3" strokeLinejoin="round" /></g> });

/** One finger. Then nothing, for four seconds. */
export const TurnScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [poor, never] = [said('poor'), said('never')];
  const cut = poor.at - 26;
  // The shutter leaves under his finger at « depuis… », and its sister goes after it.
  const goes = poor.at + (poor.end - poor.at) * 0.8;
  const left = 1 - tween(f, [goes, goes + 30], [0, 1], EASE_IN_OUT);
  const right = 1 - tween(f, [goes + 9, goes + 42], [0, 1], EASE_IN_OUT);
  const shut = goes + 42;
  const turnTo = shut + 14;

  const pilot = React.useMemo(() => M.act(buildOf(PILOT_BARE), [
    { at: -60, do: [good, FACE.proud, { yaw: 0, lx: 0, ly: 0, blush: 0.4 }] },
    { at: 18, dur: 14, do: [{ yaw: -0.4, lx: -0.8, ly: 0.7, pitch: 0.14 }, FACE.happy] },
    { at: 46, dur: 18, do: [FACE.happy, { yaw: 0.4, lx: 0.8, ly: -0.8, pitch: -0.16, open: 0.14 }] },
    { at: goes + 6, dur: 10, do: [FACE.surprised, { open: 0.1, round: 0.4, yaw: -0.3, lx: -0.8, ly: -0.5, pitch: 0 }] },
    { at: turnTo + 8, dur: 16, do: [FACE.surprised, { open: 0, round: 0, inner: 0.8, brow: 0.6, smile: 0.1, yaw: 0.42, lx: 0.85, ly: 0.1 }] },
    { at: turnTo + 74, dur: 24, ease: 'calm', do: [FACE.calm, { inner: 1, smile: 0.55, lid: 0.95, yaw: 0.42, lx: 0.85 }] },
  ], { seed: 9, alive: 0.8 }), [goes, turnTo]);
  const headAt = (t: number): V2 => [206 - 420 * (1 - tween(t, [cut - 4, poor.at + 4], [0, 1], EASE_IN_OUT)), AISLE.y];
  const head = React.useMemo(() => {
    const base = M.act(buildOf('diallo'), [
      { at: cut - 60, do: [M.walk(1, { period: 26, stride: 0.24 }), FACE.proud] },
      { at: poor.at - 8, dur: 12, do: [M.stop, FACE.proud, { yaw: 0.2, lx: 0.6 }] },
      { at: poor.at - 2, dur: 10, do: [M.onHip('L'), M.say({ seed: 2, mood: { ...FACE.proud, brow: 0.4 } }), { yaw: 0.05, lx: 0.2, lean: 5 }] },
      { at: goes + 2, dur: 6, ease: 'snap', do: [M.down('L'), FACE.surprised, { open: 0.14, round: 0.5, yaw: 0.5, lx: 0.95, ly: 0, lean: 7 }] },
      // His finger is still in the air.
      { at: shut + 4, dur: 14, do: [FACE.surprised, { open: 0.3, round: 0.7, lean: 0, yaw: 0.4, lx: 0.95, ly: -0.2 }] },
      { at: turnTo + 4, dur: 14, do: [FACE.surprised, { open: 0.05, round: 0.3, yaw: 0.45, lx: 0.9, ly: 0.2, lean: 0 }] },
    ], { seed: 7, alive: 0.7 });
    const k = (t: number) => tween(t, [poor.at + 6, poor.at + 20], [0, 1], EASE_IN_OUT);
    const finger = (t: number): V2 => {
      const [x, y] = leafEdge(-1, 1 - 0.34 * tween(t, [goes, goes + 14], [0, 1], EASE_IN_OUT), 0.5);
      return [x + 10, y];
    };
    return holding('diallo', base, 'R', headAt, finger, { k, h: HAND.point, w: -30 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cut, poor, goes, shut, turnTo]);
  const { row, nearer } = useClass((i) => (i < 2
    ? [
      { at: -60, do: [FACE.surprised, { open: 0.3, round: 0.6, yaw: 0.5, lx: 0.95, ly: -0.6, pitch: -0.1 }] },
      { at: 40, dur: 14, do: [FACE.happy, { yaw: 0.5, lx: 0.95, ly: -0.4 }] },
      { at: goes + 12 + i * 3, dur: 9, do: [FACE.surprised, { open: 0.12, round: 0.4, yaw: 0.3, lx: 0.6, ly: -0.95, pitch: -0.2 }] },
      { at: turnTo + i * 5, dur: 14, do: [FACE.surprised, { open: 0.05, round: 0.2, brow: 0.5, yaw: 0.6, lx: 0.95, ly: 0.05, pitch: 0 }] },
    ]
    : [
      { at: -60, do: [FACE.calm] },
      { at: goes + 14 + i * 3, dur: 9, do: [FACE.surprised, { open: 0.1, round: 0.4, ly: -0.9, pitch: -0.1 }] },
      { at: turnTo + 4 + i * 4, dur: 14, do: [FACE.surprised, { open: 0.05, round: 0.2, brow: 0.5, yaw: i === 4 ? 0.1 : 0.6, lx: i === 4 ? 0.3 : 0.95, ly: -0.3, pitch: 0 }] },
    ]), [goes, turnTo]);
  // He wipes his glasses. It takes a while. It stops. It goes on.
  const wiper = React.useMemo(() => M.act(buildOf(BRAHIM_BARE), [
    { at: -60, do: [(t, b) => ({ ...reachArm(b, 'L', -jointX(b) + 26, b.torso * 0.6, -1, 0.95, 0.8), ...reachArm(b, 'R', -jointX(b) + 18 + 9 * Math.sin(t * 0.55), b.torso * 0.6 + 7 * Math.cos(t * 0.55), -1, 0.95, 0.8), wL: -40, wR: -30, hL: HAND.pinch, hR: HAND.hold }), FACE.calm, { ly: 0.95, pitch: 0.34, lid: 0.62, inner: 0.7, smile: 0.4 }] },
    { at: shut + 3, dur: 9, do: [(_, b) => ({ ...reachArm(b, 'R', -jointX(b) + 18, b.torso * 0.6, -1, 0.95, 0.8) }), { ly: 0.8, brow: 0.35, lid: 0.8, smile: 0.1 }] },
    { at: turnTo + 24, dur: 16, do: { ly: 0, lx: -0.8, pitch: 0.12, lid: 0.95, inner: 0.8 } },
    { at: turnTo + 58, dur: 16, do: [{ lx: 0, ly: 0.9, pitch: 0.34, lid: 0.6 }] },
    { at: never.at + 8, dur: 14, do: [(t, b) => ({ ...reachArm(b, 'R', -jointX(b) + 18 + 7 * Math.sin(t * 0.32), b.torso * 0.6 + 5 * Math.cos(t * 0.32), -1, 0.95, 0.8) }), { smile: 0.45 }] },
  ], { seed: 5, alive: 0.7 }), [shut, turnTo, never]);
  const seat: Sitter = { who: PILOT_BARE, play: pilot, shown: TALL, desk: {}, behind: undefined };
  const first = f < cut;
  // Nobody says a word, and we come nearer to him.
  const closer = first ? 1 : 1 + 0.13 * tween(f, [turnTo + 10, never.at + 10], [0, 1], EASE_IN_OUT);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: String(closer), transformOrigin: `${rtl ? 42 : 58}% 54%` }}>
      <StageCam
        move={first ? cut : 60}
        shots={first ? [{ at: 0, zoom: 1.36, focus: [560, 1090], to: [540, 1010] }, { at: cut, zoom: 1.46, focus: [560, 1080], to: [540, 1010] }] : [{ at: 0, zoom: 0.9, focus: [560, 900], to: [430, 900] }, { at: turnTo + 40, zoom: 0.95, focus: [560, 900], to: [430, 910] }]}
      >
        <OldRoom
          f={f}
          sky={700}
          open={[left, right]}
          slits={{ from: 790, to: 990 }}
          row={[row[0], row[1], seat]}
          nearer={first ? undefined : [nearer[0], nearer[1], null]}
          onDesk={(i) => (i === THIRD ? null : null)}
          aisle={first ? null : <Actor who="diallo" f={f} play={head} at={[...headAt(f)]} s={AISLE.s} shadow={false} />}
        >
          {first ? <><Knees x={ROW.xs[THIRD]} {...NAVY} /><g transform={`translate(${ROW.xs[THIRD] + 2} ${ROW.y + 52}) scale(0.84)`}><P.PilotCap /></g></> : <Knees x={ROW.xs[THIRD]} {...NAVY} />}
        </OldRoom>
      </StageCam>
      {first ? null : (
        <Layer>
          {/* Near us, out of the light: what the class sees. */}
          <g transform={`translate(0 ${n1(700 * (1 - tween(f, [cut - 1, cut], [1, 1])))})`}>
            <Actor who={BRAHIM_BARE} f={f} play={wiper} at={near(BRAHIM_BARE, 866, 1080, 1.72)} s={1.72} shadow={false} holdL={P.spectacles} holdR={cloth} />
          </g>
          <rect x="-200" y="-200" width="1500" height="2400" fill="#4b4468" opacity={0.27 * (1 - (left + right) / 2)} style={{ mixBlendMode: 'multiply' }} />
        </Layer>
      )}
      </AbsoluteFill>
      <Vignette strength={0.2} />
      <Bubble text={bi(poor.text)} at={poor.at - 2} out={goes + 10} x={70} y={rtl ? 264 : 252} w={rtl ? 740 : 760} size={rtl ? 74 : 68} tip={[150, 610]} />
      <Sfx at={poor.at - 2} name="pop" volume={0.3} rate={0.9} />
      <Sfx at={6} name="pop" volume={0.2} rate={0.7} />
      {/* Each one's knock falls as it shuts. */}
      <Sfx at={goes} name="shutter" volume={0.65} rate={0.64} />
      <Sfx at={goes + 14} name="shutter" volume={0.5} rate={0.68} />
    </AbsoluteFill>
  );
};

/**
 * The two of them open it again, one shutter each, and let go of it. Then the
 * camera comes down to the row. There are two of them now who are not looking
 * at the board, and one has the other's cap on. He has seen. He says nothing.
 */
export const AnswerScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [leave, others] = [said('leave'), said('others')];
  const go = 16;
  const l = tween(f, [go, go + 44], [0, 1], EASE_IN_OUT);
  const r = tween(f, [go + 6, go + 50], [0, 1], EASE_IN_OUT);
  const cut = leave.end + 16;
  const up = others.at - 26;
  const final = others.end + 16;
  const RIGHT: V2 = [1020, AISLE.y];
  // Their hands leave it on the way down, not past their faces.
  const letGo = (t: number) => 300 * tween(t, [go + 22, go + 44], [0, 1], EASE_IN_OUT);
  const brahim = React.useMemo(() => {
    const base = M.act(buildOf('brahim'), [
      { at: -60, do: [M.bothDown, FACE.calm, { yaw: 0.35, lx: 0.8, inner: 0.5, lean: 3 }] },
      { at: go + 24, dur: 18, do: [{ yaw: 0.45, lx: 0.9, ly: -0.6, pitch: -0.1, lean: 0 }, FACE.calm, { smile: 0.4, inner: 0.4 }] },
      { at: leave.at - 4, dur: 10, do: [M.say({ seed: 4, mood: { ...FACE.calm, smile: 0.3 } }), { yaw: 0, lx: 0, ly: 0, pitch: 0 }] },
      { at: leave.end + 1, dur: 10, do: [FACE.calm, { yaw: 0, lx: 0 }] },
      // His hands have nothing to hold any more.
      { at: cut - 1, dur: 1, ease: 'snap', do: [M.folded, FACE.calm, { yaw: 0.2, lx: 0.4, ly: 0.2 }] },
      { at: cut + 40, dur: 24, ease: 'calm', do: [FACE.calm, { yaw: 0.28, lx: 0.55, ly: 0.95, pitch: 0.26 }] },
      { at: up + 6, dur: 18, do: [FACE.calm, { smile: 0.75, inner: 0.6, lid: 0.8, low: 0.4, yaw: 0.28, lx: 0.5, ly: 0.9, pitch: 0.24 }] },
      { at: others.at - 3, dur: 10, do: [M.say({ seed: 8, mood: { ...FACE.calm, smile: 0.6, inner: 0.6, lid: 0.86 } }), { yaw: 0.28, lx: 0.5, ly: 0.8, pitch: 0.2 }] },
      { at: others.end + 1, dur: 14, do: [FACE.calm, { smile: 0.7, inner: 0.5, yaw: 0.45, lx: 0.85, ly: -0.7, pitch: -0.12 }] },
    ], { seed: 5, alive: 0.8 });
    return holding('brahim', base, 'R', HIS, (t) => { const [x, y] = leafEdge(-1, tween(t, [go, go + 44], [0, 1], EASE_IN_OUT), 0.66); return [Math.max(x + 8, 486), y + letGo(t)]; }, { k: (t) => 1 - tween(t, [go + 30, go + 50], [0, 1], EASE_IN_OUT) });
  }, [leave, cut, up, others]);
  const pilot = React.useMemo(() => {
    const base = M.act(buildOf(PILOT_BARE), [
      { at: -60, do: [M.bothDown, FACE.calm, { yaw: -0.35, lx: -0.8, inner: 0.5, lean: -3 }] },
      { at: go + 26, dur: 18, do: [{ yaw: -0.45, lx: -0.9, ly: -0.6, pitch: -0.1, lean: 0 }, FACE.happy, { open: 0.1 }] },
      { at: leave.at + 4, dur: 14, do: [FACE.happy, { open: 0.05, yaw: -0.4, lx: -0.9, ly: 0, pitch: 0 }] },
    ], { seed: 9, alive: 0.8 });
    return holding(PILOT_BARE, base, 'L', RIGHT, (t) => { const [x, y] = leafEdge(1, tween(t, [go + 6, go + 50], [0, 1], EASE_IN_OUT), 0.66); return [Math.min(x - 8, 764), y + letGo(t)]; }, { k: (t) => 1 - tween(t, [go + 28, go + 48], [0, 1], EASE_IN_OUT) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leave]);
  // Side by side, thirty years apart, the same way.
  const pair = React.useMemo(() => [
    seated('coumba', [{ at: -60, do: [dreaming, SKY] }, { at: final + 6, dur: 24, ease: 'calm', do: [SKY, { open: 0.3, lid: 1.2 }] }], 4),
    M.act(buildOf(PILOT_BARE), [{ at: -60, do: [dreaming, SKY, { open: 0.04, lid: 1, blush: 0.2 }] }, { at: up - 6, dur: 14, do: { yaw: -0.4, lx: -0.85, ly: 0.35, pitch: 0.05 } }, { at: others.at + 10, dur: 20, ease: 'calm', do: [SKY, { open: 0.04, lid: 1 }] }], { seed: 9, alive: 0.8 }),
  ], [final, up, others.at]);
  const { row, nearer } = useClass((i) => [
    { at: -60, do: [FACE.calm, { ly: -0.5, yaw: i > 1 ? 0 : 0.3, lx: 0.3 }] },
    { at: leave.at - 20 + i * 4, dur: 14, do: [FACE.happy, { open: 0.05, ly: -0.3 }] },
    { at: cut - 1, dur: 1, ease: 'snap', do: [FACE.calm, { ly: 0.95, lx: 0, yaw: 0, pitch: 0.4, lid: 0.42 }] },
  ], [leave, cut]);
  const after = f >= cut;
  const plane = (f - cut - 6) / Math.max(120, end - cut + 40);
  const shots = after
    ? [
      { at: 0, zoom: 1.62, focus: [490, 1130] as [number, number], to: [520, 1010] as [number, number] },
      { at: up + 24, zoom: 1.4, focus: [430, 960] as [number, number], to: [500, 1036] as [number, number] },
      { at: final + 44, zoom: 1.16, focus: [540, 870] as [number, number], to: [530, 960] as [number, number] },
    ]
    : [
      { at: 0, zoom: 1, focus: [612, 860] as [number, number], to: [540, 940] as [number, number] },
      { at: cut, zoom: 1.05, focus: [612, 850] as [number, number], to: [540, 940] as [number, number] },
    ];
  return (
    <AbsoluteFill>
      <StageCam move={after ? 48 : cut} shots={shots}>
        <OldRoom
          f={f}
          sky={1100}
          open={[l, r]}
          slits={{ from: 726, to: 838, both: true }}
          row={after ? [row[0], { who: COUMBA_CAPPED, play: pair[0] }, { who: PILOT_BARE, play: pair[1], shown: TALL }] : row}
          nearer={nearer}
          outside={after ? <FarPlane t={plane} k={0.95} /> : null}
          aisle={(
            <>
              <Actor who="brahim" f={f} play={brahim} at={[...HIS]} s={AISLE.s} shadow={false} />
              {after ? null : <Actor who={PILOT_BARE} f={f} play={pilot} at={[...RIGHT]} s={AISLE.s} shadow={false} />}
            </>
          )}
        >
          {after ? <Knees x={ROW.xs[THIRD]} {...NAVY} /> : null}
          <PlaneShadow t={(f - final + 6) / 96} />
        </OldRoom>
      </StageCam>
      <Vignette strength={0.16} />
      <Bubble text={bi(leave.text)} at={leave.at - 2} out={cut - 6} x={100} y={rtl ? 272 : 262} w={rtl ? 560 : 640} size={rtl ? 84 : 78} tip={[150, 650]} />
      <Bubble text={bi(others.text)} at={others.at - 2} out={others.end + 14} x={rtl ? 170 : 130} y={rtl ? 262 : 252} w={rtl ? 500 : 640} size={rtl ? 92 : 80} tip={[250, 480]} />
      <Sfx at={go - 2} name="shutter" volume={0.4} />
      <Sfx at={go + 8} name="shutter" volume={0.3} rate={1.08} />
      <Sfx at={Math.max(cut, final - 70)} name="plane" volume={0.22} />
    </AbsoluteFill>
  );
};

/** A sentence cut into its written lines, each for its share of the time. */
const share = (l: Said, parts: Bi[], bi: (b: Bi) => string): DiaryLine[] => {
  const sizes = parts.map((p) => bi(p).length + 1);
  const all = sizes.reduce((a, n) => a + n, 0);
  let done = 0;
  return parts.map((text, i) => {
    const at = l.at + ((l.end - l.at) * done) / all;
    done += sizes[i];
    return { text, at, dur: ((l.end - l.at) * sizes[i]) / all };
  });
};

/** Her page. The red pen starts as it always does, stops, and for the first time writes something else. Then it turns onto the storm. */
export const DiaryScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const bi = useBi();
  const { rtl } = useLang();
  const end = useSceneEnd();
  const [pilot, verdict, changed, ps] = [said('pilot'), said('verdict'), said('changed'), said('ps')];
  const turnAt = end - 11;
  const t = tween(f, [turnAt, end], [0, 1], (x) => x * x * (3 - 2 * x));
  const line = (l: Said): DiaryLine => ({ text: l.text, at: l.at, dur: l.end - l.at });
  return (
    <AbsoluteFill style={{ perspective: 2600, overflow: 'hidden' }}>
      {t > 0 ? (
        <AbsoluteFill style={{ zIndex: 0, isolation: 'isolate' }}>
          <NextPage />
          <AbsoluteFill style={{ background: '#1d1a2b', opacity: 0.4 * (1 - t) }} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ zIndex: 1, transformOrigin: rtl ? '100% 50%' : '0% 50%', transform: t > 0 ? `rotateY(${(rtl ? 1 : -1) * t * 100}deg)` : undefined, backfaceVisibility: 'hidden' }}>
        <DiaryPage
          at={0}
          lines={share(pilot, DIARY, bi)}
          verdict={{ at: verdict.at, dur: verdict.end - verdict.at, words: [line(verdict), line(changed)] }}
          logo={changed.end + 6}
          sketch={{ at: changed.end + 6, dur: Math.max(24, ps.at - changed.end - 16), strokes: SKETCH }}
          ps={share(ps, PS, bi)}
        />
        <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(40,25,5,0.5), rgba(40,25,5,0))', opacity: t, scale: rtl ? '-1 1' : undefined }} />
      </AbsoluteFill>
      <Sfx at={turnAt} name="paper" volume={0.6} rate={0.9} />
    </AbsoluteFill>
  );
};
