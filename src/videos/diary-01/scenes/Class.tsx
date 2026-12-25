import React from 'react';
import { AbsoluteFill, interpolate, spring } from 'remotion';
import { useBeat } from '../../../shared/beat';
import { habitOf } from '../../../shared/cast/habits';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { HAND, Pose } from '../../../shared/cast/rig';
import { Actor, personOf } from '../../../shared/diary/actor';
import { Choir, classPlays, IN_CLASS } from '../../../shared/diary/crew';
import { useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Bubble, cellAt, ChalkPuff, Classroom, FLOOR, INK, Layer, PLATFORM, popUp, StageCam, tipOf, useClock, YELLOW } from '../../../shared/diary/stage';
import { between, Spot, Writer } from '../../../shared/diary/writer';
import { Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { BEAT, clamp, EASE_IN_OUT, tween } from '../../../shared/tokens';
import { CHALK, chalkFont } from '../../../shared/ui/Chalkboard';
import { AMADOU, COPY, NAMES } from '../copy';
import { ASIDE, AWAY, List, nameSize, PODIUM, RUSH, RUSH_END, RUSH_TO, rushSpot, step, writing } from '../stage';

const { FACE } = M;
const buildOf = (who: Parameters<typeof personOf>[0]) => personOf(who).build;

/** Hands on mouths, and nobody breathes: the left one, or the right. */
const mum = (i: number): M.Move => M.cover(i % 2 ? 'R' : 'L');
/** Their places while she speaks at the door: closer together, further along. */
const AT_DOOR = [352, 492, 632, 796, 936, 1076] as const;

/** The rule: two minutes, and what silence is worth. Every eye lights up; every hand goes to a mouth. */
export const RuleScene: React.FC = () => {
  const { f, fps } = useClock();
  const said = useSaid();
  const bi = useBi();
  const end = useSceneEnd();
  const { rtl } = useLang();
  const [two, short] = [said('two'), said('short')];
  const half = Math.round(short.at + (short.end - short.at) * 0.48);
  const shut = short.end + 5;
  const goes = short.end + 16;
  const slam = end - 14;

  const teacher = React.useMemo(() => {
    const T = buildOf('fatimetou');
    const go = M.depart(T, 1, goes, { ...habitOf('fatimetou', 'L').gait, stride: 0.27, period: 30 }, [M.hug('R'), FACE.calm]);
    const play = M.act(T, [
      { at: -60, do: [M.hug('R'), FACE.calm, { turn: -0.15, yaw: -0.3, lx: -0.5, ly: 0.35 }] },
      { at: two.at - 5, dur: 13, do: [M.point('L', 0.2, -0.62), M.say({ seed: 2, mood: { smile: 0.4, brow: 0.35 } })] },
      { at: two.at + 34, dur: 14, do: [M.beatIn('L', 0.4, 0.7), { yaw: -0.45, lx: -0.7, ly: 0 }] },
      { at: two.end, do: [M.down('L'), FACE.calm] },
      // A price for each: a little, then a lot.
      { at: short.at - 4, dur: 12, do: [M.beatIn('L', 0.2, 0.3), M.say({ seed: 5, mood: { smile: 0.45, brow: 0.3 } }), { yaw: -0.3, lx: -0.5, ly: 0.4 }] },
      { at: half, dur: 14, ease: 'lively', do: [M.beat('L', 0, 1.2), { brow: 0.8, smile: 0.8 }] },
      { at: short.end, do: [M.down('L'), { ...FACE.calm, smile: 0.7 }] },
      go.cue,
    ], { seed: 2, base: FACE.calm });
    return { play, off: go.off };
  }, [two, short, half, goes]);

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: -60, do: [FACE.stern, { yaw: 0.5, lx: 0.8, ly: 0, pitch: -0.04 }] },
    { at: two.end - 10, dur: 10, do: M.nodding },
    { at: two.end + 6, dur: 14, do: [M.show('R'), FACE.proud, { yaw: 0.4, lx: 0.7 }] },
    { at: shut + 8, dur: 16, do: [FACE.stern, { yaw: 0.2, lx: 0.4, ly: 0.7, pitch: 0.16 }] },
  ], { seed: 5 }), [two.end, shut]);
  const spot = React.useCallback((): Spot => ({ x: 420, y: PLATFORM.y + 90, s: 1.25, tip: [0, 0], L: 0, R: 0 }), []);

  const plays = React.useMemo(() => classPlays((i) => {
    const toHer = [0.5, 0.42, 0.34, 0.22, 0.05, -0.12][i];
    return [
      { at: -60, do: [FACE.calm, { yaw: toHer, lx: toHer * 1.8, ly: -0.65, pitch: -0.12 }] },
      { at: two.at + 20 + i * 4, dur: 14, do: { brow: 0.6, lid: 1.1 } },
      { at: half + 2 + i, dur: 12, ease: 'lively', do: [{ ...FACE.surprised, smile: 0.9, open: 0.45, round: 0 }, { shL: 9, shR: 9 }] },
      // All at once.
      { at: shut + (i % 3), dur: 9, ease: 'snap', do: [mum(i), { ...FACE.surprised, open: 0, round: 0, brow: 0.9, shL: 12, shR: 12, yaw: toHer, lx: toHer * 1.8 }] },
      { at: slam, dur: 9, ease: 'lively', do: { crouch: 9, lid: 1.3, yaw: 0, lx: 0, ly: 0 } },
    ];
  }), [two.at, half, shut, slam]);
  const shake = f >= slam && f < slam + 9 ? (1 - (f - slam) / 9) * 8 : 0;
  return (
    <AbsoluteFill>
      <StageCam shake={shake} move={24} shots={[{ at: 0, zoom: 1.18, focus: [770, 1000], to: [540, 960] }, { at: shut + 22, zoom: 1.36, focus: [716, 1200], to: [540, 1060] }]}>
        <Classroom door={1 - tween(f, [slam - 8, slam], [0, 1], (t) => t * t)}>
          <List upTo={1} />
        </Classroom>
        <Layer>
          <Actor who="fatimetou" f={f} play={teacher.play} at={[966 + teacher.off(f) * 1.3, FLOOR + 10]} s={1.36} holdR={P.diary} />
          <Writer f={f} spot={spot} play={amadou} empty={f < two.end + 6} />
          <Choir f={f} plays={plays} at={AT_DOOR} drop={(i) => 250 + popUp(f, fps, 1 + i, 200).y} s={1.26} />
        </Layer>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(two.text)} at={two.at - 2} out={two.end + 6} x={rtl ? 150 : 90} y={rtl ? 262 : 262} w={600} size={rtl ? 62 : 62} tip={[700, 800]} />
      <Bubble text={bi(short.text)} at={short.at - 2} out={shut + 1} x={rtl ? 150 : 90} y={rtl ? 262 : 262} w={600} size={rtl ? 74 : 78} tip={[700, 800]} />
      <Sfx at={two.at - 2} name="pop" volume={0.3} />
      <Sfx at={short.at - 2} name="pop" volume={0.3} rate={1.1} />
      {[0, 1, 2].map((k) => (
        <Sfx key={k} at={shut + 1 + k} name="pop" volume={0.3} rate={0.7 + k * 0.1} />
      ))}
      <Sfx at={slam} name="door" volume={0.75} />
    </AbsoluteFill>
  );
};

/** Silence, second after second. Sidi has seen his name, and swells. */
export const SilenceScene: React.FC = () => {
  const { f, fps } = useClock();
  const said = useSaid();
  const { lang } = useLang();
  const [quiet, held, four] = [said('quiet'), said('held'), said('four')];
  const from = held.end + 8;
  const tick = (k: number) => from + k * BEAT;
  const burst = four.end - 4;

  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: -60, do: [FACE.stern, M.show('R'), { yaw: 0.35, lx: 0.6 }] },
    { at: 14, dur: 34, ease: 'calm', do: { yaw: -0.5, lx: -0.8 } },
    { at: quiet.end - 6, dur: 34, ease: 'calm', do: { yaw: 0.5, lx: 0.8 } },
    { at: from - 4, dur: 14, do: { yaw: 0, lx: 0, lid: 0.6, ly: 0.1 } },
    { at: tick(2), dur: 12, do: [FACE.doubt, { yaw: -0.45, lx: -0.9, ly: 0.2 }] },
  ], { seed: 5 }), [quiet.end, from]);
  const plays = React.useMemo(() => classPlays((i) => {
    const eyes = (i % 2 ? 1 : -1) * 0.8;
    return [
      { at: -60, do: [mum(i), { ...FACE.surprised, open: 0, round: 0, brow: 0.7, inner: 0.3, shL: 10, shR: 10 }] },
      { at: 20 + i * 5, dur: 10, do: { lx: eyes, yaw: eyes * 0.2 } },
      { at: 52 + i * 4, dur: 10, do: { lx: -eyes, yaw: -eyes * 0.2 } },
      ...(i === 0
        ? [
            // He has looked over his shoulder: his name is on it.
            { at: held.at, dur: 16, do: { yaw: 0.35, lx: 0.6, ly: -1, pitch: -0.12 } },
            { at: from - 2, dur: 16, do: { yaw: 0, lx: 0, ly: 0, pitch: 0, blush: 0.6, shL: 14, shR: 14, inner: 0.7 } },
            { at: tick(1), dur: 14, do: { blush: 1, brow: 1, lid: 1.25, shL: 19, shR: 19 } },
            { at: tick(2), dur: 14, do: { shL: 25, shR: 25, lid: 1.35, inner: 1, sweat: 1 } },
          ]
        : [{ at: from + i * 3, dur: 14, do: { lx: -0.9, yaw: -0.3, ly: 0.05 } }]),
    ];
  }), [held.at, from]);
  // The pressure rises.
  const force = tween(f, [tick(0), burst], [0, 1], (t) => t * t);
  const n = Math.min(4, Math.floor((f - from) / BEAT) + 1);
  const p = spring({ frame: f - tick(n - 1), fps, config: { damping: 11, stiffness: 240, mass: 0.6 } });
  return (
    <AbsoluteFill>
      <StageCam move={26} shots={[{ at: 0, zoom: 1, focus: [540, 430], to: [540, 446] }, { at: from - 8, zoom: 1.1, focus: [360, 1100], to: [450, 1180] }, { at: tick(2) - 4, zoom: 1.5, focus: [230, 1150], to: [470, 905] }]}>
        <Classroom>
          <List upTo={1} />
          {n > 0 ? (
            <div style={{ position: 'absolute', insetInlineStart: 150, top: 215, width: 330, textAlign: 'center', fontFamily: chalkFont(lang), fontWeight: 700, fontSize: 470, lineHeight: '600px', color: n === 4 ? CHALK.pink : CHALK.white, opacity: f < four.end + 4 ? 0.92 : 0, scale: String(0.7 + 0.3 * p), rotate: `${n % 2 ? -4 : 3}deg` }}>{n}</div>
          ) : null}
        </Classroom>
        <Layer>
          <g transform={`translate(${Math.sin(f * 2.4) * 4.5 * force} 0)`}>
            <Choir f={f} plays={plays} />
          </g>
          <Writer f={f} spot={() => PODIUM} play={amadou} />
        </Layer>
      </StageCam>
      <Vignette strength={0.18 + 0.14 * force} />
      {[0, 1, 2, 3].map((k) => (
        <Sfx key={k} at={tick(k)} name="tick" volume={0.95} rate={k % 2 ? 0.94 : 1} />
      ))}
    </AbsoluteFill>
  );
};

/** The count, a yellow sticker on the board's corner, jumping with every name. */
const Count: React.FC<{ n: number; bump: number; show: number }> = ({ n, bump, show }) => {
  const bi = useBi();
  const { font, dir, rtl } = useLang();
  return (
    <div style={{ position: 'absolute', top: 398, insetInline: 60, display: 'flex', justifyContent: rtl ? 'flex-start' : 'flex-end', paddingInline: rtl ? 0 : 70, zIndex: 27 }}>
      <div dir={dir} style={{ background: YELLOW, color: INK, borderRadius: 22, padding: rtl ? '2px 34px 14px' : '10px 34px 14px', fontFamily: font, fontWeight: 800, fontSize: rtl ? 76 : 82, lineHeight: rtl ? 1.3 : 1.05, letterSpacing: rtl ? 0 : -1.5, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', rotate: rtl ? '-4deg' : '4deg', scale: String(show * (1 + bump * 0.1)), boxShadow: '0 12px 0 rgba(20,20,40,0.28)' }}>
        {bi(COPY.count(n))}
      </div>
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
/** Darting along the board on his toes, his eyes a name ahead. */
const dart: M.Move = (t, b) => ({ ...(M.walk(1, { ...M.RUN, period: 12, turn: 0, lean: 0, arms: 0.5 }) as (t: number, k: typeof b) => Partial<Pose>)(t, b), yaw: 0.4 * Math.sin(t * 0.5), lx: 0.6 * Math.sin(t * 0.5), ly: -0.5 });
/** Where each of the eight bubbles comes from. */
const SEATS = [1, 4, 0, 5, 2, 4, 1, 3];

/** Everyone wants to save the break, everyone says so, everyone is written: 23 names, faster and faster. */
export const NamesScene: React.FC = () => {
  const { f, fps } = useClock();
  const said = useSaid();
  const bi = useBi();
  const { lang } = useLang();
  const [all, once] = [said('all'), said('once')];
  // The rush starts on the sentence's last word.
  const t0 = all.end - 14;
  const g = f - t0;
  const written = RUSH.filter((s) => g >= s.at + s.dur * 0.5);
  const n = 3 + written.length;
  const last = written[written.length - 1];
  const bump = last ? Math.max(0, 1 - (g - last.at - last.dur * 0.5) / 5) : 0;
  // Done: he lands in front of the class, out of breath, proud.
  const leave = RUSH_END + 1;
  const land = RUSH_END + 11;
  const spot = React.useMemo(() => {
    const first = writing(2, 1, lang);
    return (t: number): Spot => {
      const r = t - t0;
      // The hand goes back up as they all start.
      if (r <= 0) return { ...first, R: tween(r, [-14, -2], [0, 1]) };
      if (r <= leave) return rushSpot(r, first, lang);
      const k = tween(r, [leave, land], [0, 1], (x) => x);
      const q = between(rushSpot(leave, first, lang), PODIUM, k);
      return { ...q, y: q.y - Math.sin(k * Math.PI) * 190, L: 0, R: Math.max(0, 1 - k * 3) };
    };
  }, [lang, leave, land, t0]);
  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: -60, do: [FACE.proud, { yaw: 0.1, lx: 0.1, ly: 0.5 }] },
    { at: 12, dur: 14, do: [FACE.surprised, { round: 0.2, open: 0.2, yaw: -0.4, lx: -0.8, ly: 0.7 }] },
    { at: 34, dur: 14, do: { yaw: 0.4, lx: 0.8 } },
    { at: t0 - 4, dur: 12, do: [FACE.stern, dart] },
    { at: t0 + 40, do: { sweat: 1, inner: 0.6, open: 0.25, teeth: 1 } },
    { at: t0 + leave - 1, dur: 10, do: [M.stop, FACE.surprised, { sweat: 1 }] },
    { at: t0 + land, dur: 9, ease: 'lively', do: { crouch: 34 } },
    { at: t0 + land + 5, dur: 13, do: [M.pant, M.bothDown, { crouch: 6 }] },
    { at: t0 + land + 22, dur: 14, do: [M.onHip('L'), FACE.proud, { sweat: 0.7, pitch: -0.1, tilt: -4, lean: 0, crouch: 0, open: 0 }] },
  ], { seed: 5 }), [leave, land, t0]);
  const plays = React.useMemo(() => classPlays((i) => [
    { at: -60, do: [FACE.worried, { sweat: 0, yaw: 0.2 * (i < 3 ? 1 : -1), lx: 0.5 * (i < 3 ? 1 : -1), ly: -0.6 }] },
    ...TALK[i].map((c) => ({ ...c, at: c.at + t0 * 0.55 + i * 5 })),
  ]), [t0]);
  const fast = g > RUSH[11].at && g <= RUSH_END;
  const board = g <= land - 5;
  const writer = (
    <>
      {fast ? [3, 1.5].map((k, j) => <Writer key={k} f={f} spot={(t) => spot(t - k)} play={(t) => amadou(t - k)} opacity={0.16 + j * 0.14} />) : null}
      <Writer f={f} spot={spot} play={amadou} />
    </>
  );
  const loud = tween(f, [t0 * 0.6, t0], [0, 1]);
  return (
    <AbsoluteFill>
      <StageCam move={16} shots={[{ at: 0, zoom: 1.12, focus: [540, 430], to: [540, 446] }, { at: 10, zoom: 1, focus: [540, 430], to: [540, 446] }, { at: t0 + land, zoom: 1.05, focus: [540, 430], to: [540, 446] }]}>
        <Classroom>
          <List upTo={3} twice stroke={(i) => { const s = RUSH.find((x) => x.i === i); return s && { at: s.at + t0, dur: s.dur }; }} />
        </Classroom>
        <Layer>
          {board ? writer : null}
          <Choir f={f} plays={plays} drop={(i) => popUp(f, fps, i * 2, 420).y - loud * Math.abs(Math.sin(f * 0.3 + i * 1.3)) * 12} />
          {board ? null : writer}
        </Layer>
      </StageCam>
      <Vignette strength={0.15} />
      <Count n={n} bump={bump} show={spring({ frame: f - all.end - 17, fps, config: { damping: 12, stiffness: 200 } })} />
      {COPY.chatter.map((line, k) => {
        const seat = IN_CLASS[SEATS[k]];
        const at = t0 + 8 + k * 13;
        const w = lang === 'ar' ? 300 : 290;
        return <Bubble key={k} text={bi(line)} at={at} out={at + 22} x={Math.min(Math.max(seat - w / 2, 24), 680)} y={1080 - (k % 2) * 30} w={w} size={lang === 'ar' ? 46 : 42} tip={[Math.min(Math.max(seat, 90), 960), 1246]} />;
      })}
      {RUSH.map((s, k) => (
        <Sfx key={s.i} at={t0 + s.at + s.dur} name="chalk-tap" volume={0.6 + 0.2 * (k / RUSH.length)} rate={1 + (k / RUSH.length) * 0.35} />
      ))}
      <Sfx at={t0 + RUSH[0].at} name="chalk" volume={0.45} length={Math.round(RUSH_END - RUSH[0].at)} rate={1.25} />
      <Sfx at={Math.round(t0 * 0.6)} name="murmur" volume={0.5} length={Math.round(once.at - t0 * 0.6 - 4)} />
      <Sfx at={t0 + land} name="stamp" volume={0.35} />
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
  const said = useSaid();
  const bi = useBi();
  const { lang, rtl } = useLang();
  const [cry, oups, honest] = [said('shout'), said('oups'), said('honest')];
  const shout = cry.at;
  const quiet = cry.end;
  const points = quiet + 8;
  const walks = oups.end + 5;
  const at = walks + 15;
  const dur = 15;
  const shouting = f >= shout && f < quiet;
  const shake = shouting ? 11 * (1 - (f - shout) / (quiet - shout)) : 0;
  const go = tween(f, [walks, at - 2], [0, 1], EASE_IN_OUT);
  const spot = React.useCallback(
    (t: number): Spot => {
      if (t < at) return between(PODIUM, writing(AMADOU, 0, lang), tween(t, [walks, at - 2], [0, 1], EASE_IN_OUT));
      const q = writing(AMADOU, interpolate(t, [at, at + dur], [0, 1], clamp), lang);
      const off = 1 - tween(t, [at + dur + 6, at + dur + 20], [0, 1], EASE_IN_OUT);
      return { ...q, L: q.L * off, R: q.R * off };
    },
    [at, walks, lang],
  );
  const amadou = React.useMemo(() => M.act(buildOf('amadou'), [
    { at: 1, dur: 8, do: { crouch: 26, shL: 10, shR: 10, lid: 0.3, pitch: 0.25, brow: -0.4, inner: -0.5, smile: 0 } },
    { at: shout, dur: 7, ease: 'snap', do: bawl },
    { at: quiet, dur: 14, do: [M.bothDown, FACE.stern, { pitch: 0, tilt: 0 }] },
    // Left, right: all of them.
    { at: oups.at - 30, dur: 9, do: [FACE.calm, { yaw: -0.6, lx: -0.9, brow: 0.5 }] },
    { at: oups.at - 21, dur: 9, do: { yaw: 0.6, lx: 0.9, lid: 1.15 } },
    // The chalk, in his own hand.
    { at: oups.at - 11, dur: 12, do: [M.show('R'), { yaw: 0.35, lx: 0.9, ly: -0.1, pitch: 0.05 }] },
    { at: oups.at, dur: 10, do: [FACE.worried, { yaw: 0, lx: 0, ly: 0, round: 0.7, open: 0.25, tilt: -5, shL: 10, shR: 10 }] },
    { at: walks, dur: 10, do: [M.walk(1, { period: 18, stride: 0.2, turn: 0.4, arms: 0.5 }), { ...FACE.worried, pitch: 0.2 }] },
    { at: at - 4, dur: 10, do: [M.stop, FACE.sad, { sweat: 1, yaw: 0.45, lx: 0.7, ly: 0, pitch: 0.05 }] },
    { at: at + dur + 4, dur: 14, do: [FACE.shy, { inner: 1, smile: 0.1, sweat: 0.6, yaw: 0, lx: 0, ly: 0.1, tilt: -7, shL: 9, shR: 9 }] },
    { at: honest.end - 12, dur: 18, do: [FACE.proud, { inner: 0.9, blush: 0.8, sweat: 0.3, tilt: 4, shL: 0, shR: 0, pitch: -0.05 }] },
  ], { seed: 5, base: { ...FACE.proud, ...M.bothDown } }), [at, walks, oups.at, quiet, shout, honest.end]);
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
      { at: walks - 3 + wait, dur: 18, do: M.down(s) },
      { at: at + dur + wait, do: [i % 2 ? FACE.happy : FACE.proud, i === 1 || i === 4 ? M.cover(s) : {}, { yaw: 0.35 * d, lx: 0.7 * d, ly: -0.3 }] },
    ] as M.Cue[];
  }), [at, walks, points, quiet, shout]);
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
          { at: 0, zoom: 1.05, focus: [540, 430], to: [540, 446] },
          { at: shout + 4, zoom: 1.42, focus: [540, 1340], to: [540, 1190] },
          { at: quiet, zoom: 1.42, focus: [540, 1340], to: [540, 1190] },
          { at: points + 4, zoom: 1, focus: [540, 1340], to: [540, 1230] },
          { at: oups.at - 14, zoom: 1, focus: [540, 1340], to: [540, 1230] },
          { at: oups.at, zoom: 1.7, focus: [560, 1340], to: [510, 1170] },
          { at: walks, zoom: 1.7, focus: [560, 1340], to: [510, 1170] },
          { at: at - 1, zoom: 1.6, focus: [cx + 90, cy + 36], to: [rtl ? 800 : 760, 915] },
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
      <Bubble text={bi(cry.text)} at={shout} out={quiet + 2} x={rtl ? 40 : 80} y={420} w={rtl ? 920 : 850} size={rtl ? 132 : 134} shout={410} tip={[540, 1020]} />
      <Bubble text={bi(oups.text)} at={oups.at + 1} out={walks + 4} x={rtl ? 130 : 90} y={rtl ? 690 : 710} w={330} size={rtl ? 84 : 76} tip={[430, 1090]} />
      <Sfx at={shout} name="shout" volume={0.75} />
      {[0, 1, 2].map((k) => (
        <Sfx key={k} at={points + k * 3} name="pop" volume={0.3} rate={0.9 + k * 0.12} />
      ))}
      {[-29, -20, -11].map((k) => (
        <Sfx key={k} at={oups.at + k} name="tick" volume={0.7} />
      ))}
      <Sfx at={at} name="chalk" volume={0.8} length={dur} rate={0.85} />
      <Sfx at={at + dur} name="chalk-tap" volume={0.95} rate={0.85} />
      <Sfx at={b(0)} name="murmur" volume={0.4} length={Math.max(1, shout)} />
    </AbsoluteFill>
  );
};
