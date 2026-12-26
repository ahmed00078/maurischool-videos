import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { Prop } from '../../../shared/cast/figure';
import { BRAHIM_1998, BRAHIM_2012, HEAD_2001, HEAD_2012 } from '../../../shared/cast/guests';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { HAND, n1 } from '../../../shared/cast/rig';
import { Actor, Role } from '../../../shared/diary/actor';
import { copybook } from '../../../shared/diary/copybook';
import { Bag } from '../../../shared/diary/desks';
import { DiaryTag } from '../../../shared/diary/marks';
import { Strip } from '../../../shared/diary/narrator';
import { AISLE, Dune, Gust, Heat, leafEdge, LoosePage, NEARER, OldRoom, Puddle, Rain, ROW, seatFace, THIRD, Umbrella, Weather } from '../../../shared/diary/oldroom';
import { useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Bubble, StageCam, useClock } from '../../../shared/diary/stage';
import { Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { EASE_IN_OUT, tween } from '../../../shared/tokens';
import { buildOf, HIS, HOLD, holding, NEAR_WHO, ROW_WHO, Touch, useClass } from './room';

const { FACE } = M;
/** Everybody at a desk in a storm: down, away from the window, eyes shut. */
const braced = (away: number, seed: number): M.Move => (t) => ({ ...FACE.worried, sweat: 0, lid: 0.12, brow: -0.3, open: 0, lean: away * (9 + 2 * Math.sin(t * 0.5 + seed)), tilt: away * 7, pitch: 0.28, yaw: away * 0.35, shL: 14, shR: 14 });
const WHO: readonly Role[] = [...ROW_WHO, ...NEAR_WHO];

/** Where a page lands on the register he hugs. */
const LANDS: [number, number] = [276, 1000];
/** His register, and a page the wind holds on its cover, one corner beating. */
const filed = (f: number): Prop => (hand) => {
  const { behind } = P.register(hand);
  return { behind: <>{behind}<g transform={hand.level}><g transform={`translate(14 -46) rotate(${n1(-7 + 1.6 * Math.sin(f * 0.9))}) skewX(${n1(2.4 * Math.sin(f * 0.7))}) scale(0.78)`}><LoosePage /></g></g></> };
};

/**
 * The cover: a sandstorm coming in by a window wide open, twenty copybooks'
 * worth of pages in the air, and a man standing beside it with his hand on the
 * shutter, as if nothing were the matter. A page comes by and lands flat on
 * his register. He looks at it. He leaves it there: it is filed.
 */
export const HookScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const { rtl } = useLang();
  const [stuck, since, why] = [said('stuck'), said('since'), said('why')];
  const catchAt = 34;
  const t = tween(f, [catchAt - 26, catchAt], [0, 1], (x) => x);
  const flying: [number, number] = [720 + (LANDS[0] - 720) * t, 640 - 190 * Math.sin(Math.PI * t) + (LANDS[1] - 640) * t];
  const base = React.useMemo(() => M.act(buildOf('brahim'), [
    { at: -60, do: [M.hug('L', 0.5), FACE.calm, { lid: 0.86, smile: 0.2, yaw: 0, lx: 0, ly: 0 }] },
    // He does not look. It is not the first one.
    { at: catchAt, dur: 5, ease: 'snap', do: { lean: -2, brow: 0.15 } },
    { at: catchAt + 9, dur: 12, do: { lean: 0, ly: 0.95, lx: 0.1, pitch: 0.34, lid: 0.7, brow: 0.3 } },
    { at: catchAt + 38, dur: 14, do: [{ ly: 0, lx: 0, pitch: 0 }, FACE.calm, { lid: 0.86, smile: 0.3 }] },
    { at: why.at + 4, dur: 16, ease: 'calm', do: { lx: 0.85, yaw: 0.3, ly: -0.12 } },
    { at: why.at + (why.end - why.at) * 0.72, dur: 14, do: { lx: 0, yaw: 0, ly: 0, smile: 0.5, lid: 0.8, brow: 0.3 } },
  ], { seed: 5, alive: 0.7 }), [why]);
  const brahim = React.useMemo(() => holding('brahim', base, 'R', HIS, HOLD), [base]);
  const { row, nearer } = useClass((i) => i === 2
    // Sidi goes after them.
    ? [{ at: -60, do: [M.cheer, FACE.surprised, { open: 0.4, ly: -0.8, lx: 0.4, yaw: 0.2 }] }, { at: 60, dur: 14, do: [braced(-1, 3), M.bothDown] }]
    : [{ at: -60, do: braced(i === 1 ? -1 : i === 4 ? 0.6 : -0.8, i) }], []);
  const push = why.at + 22;
  return (
    <AbsoluteFill>
      <StageCam move={34} shots={[{ at: 0, zoom: 1.25, focus: [530, 880], to: [540, 1000] }, { at: since.at + 20, zoom: 1.34, focus: [500, 860], to: [540, 1000] }, { at: push, zoom: 1.75, focus: [310, 740], to: [470, 970] }, { at: end + 30, zoom: 1.82, focus: [310, 740], to: [470, 970] }]}>
        <OldRoom
          f={f}
          weather="sand"
          row={row}
          nearer={nearer}
          aisle={<><Touch /><Actor who="brahim" f={f} play={brahim} at={[...HIS]} s={AISLE.s} shadow={false} holdL={f >= catchAt ? filed(f) : P.register} /></>}
          onDesk={(i) => (i === THIRD ? <Dune k={0.55 + 0.45 * tween(f, [0, 150])} /> : null)}
        >
          <Gust f={f} from={9} />
          {f < catchAt ? <g transform={`translate(${n1(flying[0])} ${n1(flying[1])}) rotate(${n1(-10 + (1 - t) * 320)}) scale(${n1((0.4 + 0.6 * t) * 100) / 100})`} opacity={t > 0 ? 1 : 0}><LoosePage /></g> : null}
        </OldRoom>
      </StageCam>
      <Vignette strength={0.24} />
      <DiaryTag />
      <Strip lines={[stuck]} out={since.at - 9} top={rtl ? 298 : 306} size={rtl ? 74 : 78} still />
      <Strip lines={[since]} out={why.at - 9} top={rtl ? 298 : 306} size={rtl ? 96 : 104} />
      <Strip lines={[why]} out={end + 20} top={rtl ? 298 : 306} />
      <Sfx at={0} name="wind" volume={0.6} length={Math.min(268, Math.round(end))} />
      {end > 262 ? <Sfx at={254} name="wind" volume={0.5} length={Math.round(end - 254)} /> : null}
      <Sfx at={catchAt - 2} name="flick" volume={0.5} rate={0.9} />
      <Sfx at={16} name="paper" volume={0.25} rate={0.9} />
    </AbsoluteFill>
  );
};

/** Fanning oneself with a copybook. */
const fanned = (seed: number): M.Move => (t, b) => ({ ...(M.toHead('R', 116, 66, { h: HAND.hold, w: 24 + 26 * Math.sin(t * 0.62 + seed), out: 50, round: true }) as (t: number, q: typeof b) => object)(t, b), ...FACE.worried, sweat: 1, blush: 0.5, lid: 0.55, open: 0.3, tilt: -4 + 2 * Math.sin(t * 0.31 + seed) });
/** Holding something over one's head with both hands. */
const roofed: M.Move = (t, b) => ({ ...(M.toHead('L', 74, -78, { h: HAND.flat, w: -10, out: 46, round: true }) as (t: number, q: typeof b) => object)(t, b), ...(M.toHead('R', 74, -78, { h: HAND.flat, w: -10, out: 46, round: true }) as (t: number, q: typeof b) => object)(t, b), ...FACE.worried, sweat: 0, shL: 10, shR: 10 });
const BAG = ['#e0564a', '#2f6fc4', '#3f9a5a', '#f08a24', '#7a4bb0'];
const umbrella: Prop = ({ level }) => ({ behind: <g transform={level}><Umbrella h={352} r={186} /></g> });
const fan = copybook({ shut: true, k: 0.62, dx: 6 });

/** The head's own position in the doorway: `t` 0 out of sight, 1 leaning in. */
const doorway = (t: number): [number, number] => [-400 + 326 * t, AISLE.y + 24];

/** One head at the shutter, both hands on it, all his weight behind them. On the other side of it, a hand. Nobody sees it. */
const Tries: React.FC<{ head: Role; him: Role; weather: Weather; f: number; from: number }> = ({ head, him, weather, f, from }) => {
  const at: [number, number] = [168, AISLE.y];
  const his: [number, number] = [716, AISLE.y];
  const plays = React.useMemo(() => {
    const pull: M.Move = (t) => ({ ...FACE.stern, sweat: 1, blush: 0.9, open: 0.24, wide: 0.5, teeth: 1, lid: 0.35, inner: -0.9, lean: 12 + 2.4 * Math.sin(t * 0.7), crouch: 30 + 4 * Math.sin(t * 0.7), yaw: 0.42, lx: 0.4, tilt: 6, shL: 12, shR: 12, fxL: -46, fxR: 20 });
    const base = M.act(buildOf(head), [{ at: from - 60, do: pull }], { seed: 3 });
    const one = holding(head, base, 'L', at, (g) => [leafEdge(-1, 1)[0] + 26 + 3 * Math.sin(g * 0.7), 1010], { h: HAND.flat, w: 10 });
    const both = holding(head, one, 'R', at, (g) => [leafEdge(-1, 1)[0] + 40 + 3 * Math.sin(g * 0.7), 900], { h: HAND.flat, w: 10 });
    const calm = M.act(buildOf(him), [{ at: from - 60, do: [M.hug('R', 0.5), FACE.calm, { lx: -0.7, yaw: -0.3, lid: 0.8, smile: 0.3 }] }, { at: from + 9, dur: 10, do: { lx: 0, yaw: -0.05, brow: 0.4 } }], { seed: 5 });
    return [both, holding(him, calm, 'L', his, [508, 716], { w: 10 })];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [head, him, from]);
  return (
    <OldRoom
      f={f}
      weather={weather}
      row={[null, null, null]}
      outside={weather === 'rain' ? <Rain f={f} out /> : null}
      aisle={(
        <>
          <Actor who={him} f={f} play={plays[1]} at={his} s={AISLE.s} shadow={false} holdR={P.register} />
          <Actor who={head} f={f} play={plays[0]} at={at} s={AISLE.s} shadow={false} />
        </>
      )}
    >
      {weather === 'heat' ? <Heat f={f} /> : weather === 'sand' ? <Gust f={f} pages={0} power={0.7} /> : <Rain f={f} />}
    </OldRoom>
  );
};

/** Heat, sand, rain: the same picture three times. The head at the door, him by the window. And three heads, twenty-five frames each. */
export const RuleScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [ask, itis, sand, rain, again, three] = [said('window'), said('itis'), said('sand'), said('rain'), said('again'), said('three')];
  const [cutSand, cutRain, cutThree] = [sand.at - 8, rain.at - 8, three.at - 4];
  const weather: Weather = f < cutSand ? 'heat' : f < cutRain ? 'sand' : 'rain';
  const third = (end - cutThree) / 3;
  const n = Math.min(2, Math.floor((f - cutThree) / third));
  const from = weather === 'heat' ? 0 : weather === 'sand' ? cutSand : cutRain;

  const head = React.useMemo(() => M.act(buildOf('diallo'), [
    { at: -60, do: [M.bothDown, FACE.worried, { yaw: 0.35, lx: 0.7, lean: 10, sweat: 0.6 }] },
    { at: ask.at - 4, dur: 9, do: [M.say({ seed: 2, mood: { ...FACE.worried, sweat: 0.8, brow: 0.8 } }), { yaw: 0.35, lx: 0.8, lean: 12 }] },
    { at: ask.end + 1, dur: 10, do: [M.bothDown, FACE.doubt, { yaw: 0.35, lx: 0.8, lean: 11, sweat: 0.8 }] },
    { at: itis.end + 4, dur: 12, do: [FACE.doubt, { ly: 0.3, lid: 0.7 }] },
    // With sand in his moustache he does not say it any more. He only looks.
    { at: cutSand - 1, dur: 1, ease: 'snap', do: [M.bothDown, FACE.worried, { lid: 0.4, lean: 11, yaw: 0.3, lx: 0.8, sweat: 0 }] },
    { at: cutRain - 1, dur: 1, ease: 'snap', do: [M.bothDown, FACE.worried, { lean: 11, yaw: 0.3, lx: 0.8, sweat: 0, open: 0 }] },
    // He opens his mouth. No need.
    { at: again.at - 13, dur: 8, do: [FACE.surprised, { open: 0.5, round: 0.2, yaw: 0.35, lx: 0.8, lean: 12 }] },
    { at: again.at + 7, dur: 8, do: [FACE.doubt, { open: 0, lean: 10, ly: 0.2 }] },
  ], { seed: 7 }), [ask, itis, cutSand, cutRain, again]);
  const base = React.useMemo(() => M.act(buildOf('brahim'), [
    { at: -60, do: [M.hug('L', 0.5), FACE.calm, { lx: 0.1, ly: 0.1 }] },
    { at: ask.at + 6, dur: 12, do: { yaw: -0.4, lx: -0.8, brow: 0.3 } },
    { at: itis.at - 2, dur: 8, do: [M.say({ seed: 5, mood: { ...FACE.calm, lid: 0.8 } }), { yaw: -0.35, lx: -0.8 }] },
    { at: itis.end + 1, dur: 10, do: [FACE.calm, { yaw: -0.2, lx: -0.6, smile: 0.3 }] },
    { at: itis.end + 14, dur: 12, do: { yaw: 0, lx: 0, lid: 0.86 } },
    { at: cutRain - 1, dur: 1, ease: 'snap', do: [(t, b) => ({ ...(M.toHead('L', 104, 118, { h: HAND.hold, w: 0, out: 40, round: true }) as (t: number, q: typeof b) => object)(t, b) }), FACE.calm, { yaw: 0, lx: 0 }] },
    { at: again.at - 2, dur: 8, do: [M.say({ seed: 1, mood: { ...FACE.calm, lid: 0.72 } }), { yaw: -0.1, lx: -0.5 }] },
    { at: again.end + 1, dur: 8, do: [FACE.calm, { yaw: 0, lx: 0, lid: 0.8 }] },
  ], { seed: 5, alive: 0.7 }), [ask, itis, cutRain, again]);
  const brahim = React.useMemo(() => holding('brahim', base, 'R', HIS, HOLD), [base]);
  const { row, nearer } = useClass((i) => [
    { at: -60, do: fanned(i * 1.7) },
    { at: cutSand - 1, dur: 1, ease: 'snap', do: [M.bothDown, braced(i % 2 ? -0.8 : -0.4, i)] },
    { at: cutRain - 1, dur: 1, ease: 'snap', do: [roofed, { lean: 0, yaw: 0, tilt: 0, pitch: 0.05, lx: i === 1 ? 0.8 : 0, ly: i === 1 ? -0.7 : -0.5 }] },
  ], [cutSand, cutRain], (i) => {
    const near = i > 1;
    const [r, x] = near ? [NEARER, NEARER.xs[i - 2]] : [ROW, ROW.xs[i]];
    const [fx, fy] = seatFace(WHO[i], x, r);
    if (weather === 'heat') return { holdR: fan, desk: { none: true } };
    if (weather === 'rain') return { desk: { none: true }, over: <g transform={`translate(${n1(fx)} ${n1(fy - r.s * 74)}) scale(${n1(r.s * 0.98 * 100) / 100}) rotate(${(i % 2 ? 1 : -1) * 3})`}><Bag color={BAG[i]} shake={0} /></g> };
    return {};
  });
  if (f >= cutThree) {
    const cast: [Role, Role, Weather][] = [[HEAD_2001, BRAHIM_1998, 'heat'], [HEAD_2012, BRAHIM_2012, 'sand'], ['diallo', 'brahim', 'rain']];
    const [who, him, w] = cast[n];
    const cut = cutThree + n * third;
    return (
      <AbsoluteFill>
        <StageCam shots={[{ at: 0, zoom: 1.18 + 0.0012 * (f - cut), focus: [450, 800], to: [520, 930] }]} shake={1.6}>
          <Tries key={n} head={who} him={him} weather={w} f={f} from={Math.round(cut)} />
        </StageCam>
        <Vignette strength={0.2} />
        {[0, 1, 2].map((k) => <Sfx key={k} at={cutThree + k * third} name="stamp" volume={0.32} rate={0.9 + k * 0.1} />)}
      </AbsoluteFill>
    );
  }
  const lean = weather === 'heat' ? tween(f, [ask.at - 14, ask.at], [0, 1], EASE_IN_OUT) - tween(f, [cutSand - 16, cutSand - 6], [0, 0.0], EASE_IN_OUT) : tween(f, [from + 1, from + 13], [0, 1], EASE_IN_OUT);
  return (
    <AbsoluteFill>
      <StageCam shots={[{ at: 0, zoom: 0.95 + 0.0003 * f, focus: [510, 900], to: [540, 930] }]}>
        <OldRoom
          f={f}
          weather={weather}
          row={row}
          nearer={nearer}
          outside={weather === 'rain' ? <Rain f={f} out /> : null}
          onDesk={(i) => (i !== THIRD ? null : weather === 'sand' ? <Dune /> : weather === 'rain' ? <Puddle f={f} /> : null)}
          aisle={(
            <>
              <Touch />
              <Actor who="diallo" f={f} play={head} at={doorway(lean)} s={AISLE.s} shadow={false} />
              <Actor who="brahim" f={f} play={brahim} at={[...HIS]} s={AISLE.s} shadow={false} holdL={weather === 'rain' ? umbrella : P.register} />
            </>
          )}
        >
          {weather === 'heat' ? <Heat f={f} /> : weather === 'sand' ? <Gust f={f} pages={5} power={0.8} /> : <Rain f={f} />}
        </OldRoom>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(ask.text)} at={ask.at - 2} out={itis.at - 8} x={70} y={rtl ? 262 : 262} w={640} size={rtl ? 74 : 66} tip={[92, 640]} />
      <Bubble text={bi(itis.text)} at={itis.at - 2} out={cutSand - 40 > itis.end + 14 ? itis.end + 14 : itis.end + 6} x={170} y={300} w={rtl ? 460 : 640} size={rtl ? 88 : 80} tip={[262, 610]} />
      <Bubble text={bi(again.text)} at={again.at - 2} out={cutThree - 7} x={400} y={310} w={450} size={rtl ? 92 : 88} tip={[330, 700]} />
      <Sfx at={ask.at - 2} name="pop" volume={0.35} rate={0.9} />
      <Sfx at={itis.at - 2} name="pop" volume={0.35} rate={0.8} />
      <Sfx at={again.at - 2} name="pop" volume={0.35} rate={0.8} />
      <Sfx at={cutSand} name="wind" volume={0.5} length={Math.round(cutRain - cutSand)} />
      <Sfx at={cutRain} name="rain" volume={0.55} length={Math.round(cutThree - cutRain)} />
    </AbsoluteFill>
  );
};
