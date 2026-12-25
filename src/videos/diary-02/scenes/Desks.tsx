import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useBeat } from '../../../shared/beat';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { Actor, personOf } from '../../../shared/diary/actor';
import { schoolBook } from '../../../shared/diary/books';
import { ClassAtDesks, deskPlays, faceAt, onBook, SEATS } from '../../../shared/diary/desks';
import { useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Bubble, ChalkPuff, Classroom, Layer, StageCam, useClock } from '../../../shared/diary/stage';
import { Spot, Writer } from '../../../shared/diary/writer';
import { Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { EASE_IN_OUT, tween } from '../../../shared/tokens';
import { NUMBER, THERE_AT } from '../copy';
import { FortyTwo, GIANT, READY, Today } from '../stage';
import { HERS } from './Board';

const { FACE } = M;
const AMADOU = 6;
const YAHYA = 5;

/** Amadou helps. He asks them one by one, he ticks; and behind him, those he has asked lose the page again. */
export const AmadouScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const [ask, one, two, three, helped] = [said('ask'), said('one'), said('two'), said('three'), said('helped')];
  /** Seat asked, when; the last three without a voice, faster and faster. */
  const asked = React.useMemo(() => {
    const gap = (helped.at - three.end - 6) / 4;
    return [
      { i: 3, at: one.at, out: one.end },
      { i: 4, at: two.at, out: two.end },
      { i: 0, at: three.at, out: three.end },
      { i: 2, at: three.end + 4, out: three.end + 4 + gap * 1.6 },
      { i: 1, at: three.end + 4 + gap * 1.3, out: helped.at - 8 },
    ];
  }, [one, two, three, helped.at]);
  const turn = helped.end + 6;
  const stops = React.useMemo(() => {
    const x = (i: number) => [272, 530, 530, 772, 420][i];
    return [{ at: 0, x: 772 }, { at: two.at, x: x(4) }, { at: three.at, x: x(0) }, { at: asked[3].at, x: x(2) }, { at: asked[4].at + 3, x: x(1) }, { at: helped.at + 24, x: 540 }];
  }, [two.at, three.at, asked, helped.at]);
  const xAt = (t: number) => stops.reduce((x, s, k) => (k === 0 ? s.x : x + (s.x - x) * tween(t, [s.at - 15, s.at - 1], [0, 1], EASE_IN_OUT)), 0);
  const moving = stops.slice(1).some((s) => f > s.at - 15 && f < s.at - 1);

  const amadou = React.useMemo(() => {
    const at = (i: number) => SEATS[i].x;
    const cues: M.Cue[] = [
      { at: -60, do: [M.read('R', 0.4), M.tick('L'), FACE.stern] },
      { at: ask.at - 3, dur: 10, do: [M.say({ seed: 5, mood: { ...FACE.stern, brow: 0.3 } }), { yaw: 0.45, lx: 0.9, ly: 0.5, pitch: 0.1 }] },
    ];
    asked.forEach(({ i, at: t }, k) => {
      const d = Math.sign(at(i) - stops[Math.min(k, stops.length - 1)].x) || -1;
      if (k) cues.push({ at: t - 9, dur: 9, do: [FACE.stern, { yaw: 0.5 * d, lx: 0.9 * d, ly: i > 3 ? 0 : 0.5, pitch: 0.05 }] });
      cues.push({ at: t + 9, dur: 8, do: [FACE.proud, { yaw: 0.1, lx: 0, ly: 0.9, pitch: 0.4 }] });
    });
    cues.push(
      { at: helped.at + 8, dur: 12, do: [M.tick('L'), FACE.proud, { yaw: 0, lx: 0, ly: 0.9, pitch: 0.4 }] },
      // Everybody. All of them.
      { at: helped.at + (helped.end - helped.at) * 0.45, dur: 16, do: [M.show('R'), M.onHip('L'), FACE.proud, { yaw: 0, lx: 0, ly: 0, pitch: -0.12 }] },
      { at: turn, dur: 12, do: [{ yaw: -0.5, lx: -1, ly: 0.2, pitch: 0 }, FACE.surprised, { open: 0.1, round: 0.3 }] },
      { at: turn + 24, dur: 12, do: [{ yaw: 0.5, lx: 1, ly: 0.2 }] },
      { at: turn + 46, dur: 14, do: [M.read('R', 0.42), M.down('L'), FACE.worried, { yaw: 0, lx: 0 }] },
      { at: end - 26, dur: 12, do: [{ ...FACE.worried, open: 0, ly: 0, pitch: 0, brow: 0.9, sweat: 1 }] },
    );
    return M.act(personOf('amadou').build, cues, { seed: 5 });
  }, [asked, stops, ask.at, helped, turn, end]);

  /** When each seat starts losing the page: a moment after it was asked. */
  const lost = (i: number) => (asked.find((a) => a.i === i)?.out ?? helped.at) + 16;
  const plays = React.useMemo(() => deskPlays((i) => {
    const t = asked.find((a) => a.i === i);
    if (!t) return [];
    const d = SEATS[i].x > 520 ? -1 : 1;
    const hand = i % 2 ? 'L' : 'R';
    return [
      { at: -60, do: [onBook, FACE.calm] },
      { at: t.at - 12, dur: 9, do: { ly: i > 3 ? 0 : -0.3, pitch: 0, yaw: 0.3 * d, lx: 0.7 * d, brow: 0.7 } },
      { at: t.at - 2, dur: 8, do: M.say({ seed: i, mood: { ...FACE.happy, smile: 0.5 } }) },
      { at: t.out, dur: 9, do: [onBook, FACE.calm, { yaw: 0, lx: 0 }] },
      { at: t.out + 14, dur: 9, do: [FACE.worried, { sweat: 0.3, open: 0.1 }] },
      { at: turn + 8 + i * 7, dur: 12, ease: 'lively', do: [M.raise(hand, 0.8), FACE.worried, { sweat: 0, open: 0.15, ly: -0.2, pitch: 0, brow: 0.8, yaw: 0, lx: 0 }] },
    ];
  }), [asked, turn]);
  /** A page over every few frames once it is lost. */
  const leaf = (i: number) => {
    const t = f - lost(i);
    if (t < 0 || f > turn + 8 + i * 7) return undefined;
    const every = 13 + (i % 3) * 2;
    return ((t % every) / every) * 1.15;
  };
  const [ax, ay] = [xAt(f), 1440 + (moving ? Math.abs(Math.sin(f * 0.7)) * -12 : 0)];
  const tips = asked.map(({ i }) => faceAt(i));
  return (
    <AbsoluteFill>
      <StageCam move={26} shots={[{ at: 0, zoom: 1.16, focus: [740, 1040], to: [600, 980] }, { at: two.at - 2, zoom: 1.1, focus: [480, 1000], to: [560, 965] }, { at: helped.at, zoom: 1, focus: [540, 900] }, { at: turn + 14, zoom: 1.1, focus: [540, 960], to: [540, 900] }]}>
        <ClassAtDesks
          f={f}
          plays={plays}
          away={[YAHYA, AMADOU]}
          minutes={13}
          desk={(i) => ({ leaf: leaf(i) })}
          aisle={<Actor who="amadou" f={f} play={amadou} at={[ax, ay]} s={1.13} holdR={P.list} holdL={P.redPen} shadow={false} />}
        />
        {asked.map(({ i, at, out }, k) => {
          const [x, y] = tips[k];
          return k < 3
            ? <Bubble key={k} text={bi(NUMBER)} at={at - 2} out={out + 3} x={x - (x > 540 ? 190 : 20)} y={y - (i > 3 ? 230 : 250)} w={210} size={88} tip={[x + (x > 540 ? -30 : 30), y - 40]} />
            : <Bubble key={k} text={bi(NUMBER)} at={at - 2} out={out} x={x - 95} y={y - 250} w={190} size={76} tip={[x, y - 60]} />;
        })}
        <Bubble text={bi(ask.text)} at={ask.at - 2} out={one.at - 4} x={300} y={rtl ? 440 : 450} w={400} size={90} tip={[738, 650]} />
      </StageCam>
      <Vignette strength={0.18} />
      <Sfx at={ask.at - 2} name="pop" volume={0.3} />
      {asked.map(({ at }, k) => <Sfx key={k} at={at + 12} name="tick" volume={0.8} rate={1 + k * 0.1} />)}
      {asked.slice(3).map(({ at }, k) => <Sfx key={k} at={at - 2} name="pop" volume={0.3} rate={1.1 + k * 0.1} />)}
      {[0, 1, 2, 3, 4, 5].map((k) => <Sfx key={k} at={helped.at + 6 + k * ((turn - helped.at) / 6)} name="paper" volume={0.22} rate={1.1 + (k % 3) * 0.12} />)}
      {[4, 0, 1, 2, 3].map((i) => <Sfx key={i} at={turn + 8 + i * 7} name="whoosh" volume={0.16} rate={1.3} />)}
      <Sfx at={b(0)} name="flick" volume={0.3} />
    </AbsoluteFill>
  );
};

/** At last. Nobody moves, the pages are open, the sun is on the desks. She takes her chalk. */
export const CalmScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const chalk = said('chalk');
  const cut = chalk.at - 12;
  const plays = React.useMemo(() => deskPlays(() => [{ at: -60, do: [onBook, FACE.calm, { smile: 0.5 }] }]), []);
  const teacher = React.useMemo(() => M.act(personOf('fatimetou').build, [
    { at: -60, do: [M.hug('R'), FACE.calm, { lid: 0.08, smile: 0.7, pitch: -0.12, shL: 9, shR: 9 }] },
    // A long breath.
    { at: cut + 12, dur: 20, ease: 'calm', do: [{ shL: -1, shR: -1, pitch: 0.06, lid: 0.95 }] },
    { at: chalk.at + 12, dur: 18, do: [FACE.happy, { open: 0, turn: -0.3, yaw: -0.5, lx: -0.8, ly: -0.1 }] },
  ], { seed: 2 }), [cut, chalk.at]);
  const spot = React.useCallback((t: number): Spot => ({ ...READY, L: tween(t, [chalk.at + 8, chalk.end + 6], [0, 1], EASE_IN_OUT) }), [chalk.at, chalk.end]);
  if (f < cut) {
    return (
      <AbsoluteFill>
        <StageCam move={cut + 20} shots={[{ at: 0, zoom: 1, focus: [540, 900] }, { at: cut + 20, zoom: 1.09, focus: [540, 1000] }]}>
          <ClassAtDesks f={f} plays={plays} minutes={THERE_AT} sun={0.7} />
        </StageCam>
        <Vignette strength={0.14} />
        <Sfx at={8} name="tick" volume={0.35} />
        <Sfx at={38} name="tick" volume={0.35} rate={0.94} />
        <Sfx at={68} name="tick" volume={0.35} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <StageCam move={end - cut} shots={[{ at: 0, zoom: 1.16, focus: [760, 860], to: [560, 900] }, { at: end, zoom: 1.24, focus: [770, 860], to: [560, 900] }]}>
        <Classroom><Today /></Classroom>
        <FortyTwo at={GIANT} p={1} />
        <Layer><Writer who="fatimetou" f={f} spot={spot} play={teacher} other={schoolBook(HERS)} /></Layer>
      </StageCam>
      <Vignette strength={0.14} />
    </AbsoluteFill>
  );
};

/** The book held up in front of the chest, its cover to her, and to us; lower for the girls whose veil would hide its picture, who sit up more. */
const VEILED = [1, 4];
const held = (i: number): M.Move => (t, b) => {
  const y = VEILED.includes(i) ? 0.68 : 0.45;
  return { ...(M.hug('R', y) as (t: number, q: typeof b) => object)(t, b), ...(M.hug('L', y + 0.15) as (t: number, q: typeof b) => object)(t, b), crouch: VEILED.includes(i) ? -66 : -30 };
};
/** The order the books come up in, from Sidi's outwards. */
const ORDER = [0, 4, 1, 5, 2, 6, 3];

/** « Madame… in which book? » Then nobody says anything. */
export const TurnScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const bi = useBi();
  const { rtl } = useLang();
  const book = said('book');
  const toHer = book.end + 9;
  const toThem = toHer + 34;
  const up = (i: number) => toThem + 8 + ORDER.indexOf(i) * 5;
  const all = up(ORDER[6]) + 8;
  const plays = React.useMemo(() => deskPlays((i) => {
    const mine = toThem + 8 + ORDER.indexOf(i) * 5;
    const d = [1, -1, 1, -1, 1, -1, -1][i];
    const reveal: M.Cue[] = [
      { at: mine - 6, dur: 12, ease: 'lively', do: [held(i), FACE.calm, { pitch: 0.42, ly: 1, lx: 0, yaw: 0, brow: 0.5 }] },
      // Mine. And yours?
      { at: all + 14 + (i % 3) * 5, dur: 12, do: [FACE.surprised, { open: 0.12, round: 0.4, pitch: 0.12, yaw: 0.42 * d, lx: 0.9 * d, ly: 0.5 }] },
      { at: all + 46 + (i % 2) * 5, dur: 12, do: [{ yaw: -0.3 * d, lx: -0.8 * d }] },
      { at: end - 15 + (i % 3), dur: 9, do: [FACE.worried, { sweat: 0, open: 0, smile: 0.25, brow: 0.9, yaw: 0, lx: 0, ly: -0.3, pitch: 0 }] },
    ];
    return i === 0
      ? [
        { at: -60, do: [onBook, FACE.calm] },
        // Slowly. Politely.
        { at: 4, dur: 34, ease: 'calm', do: [M.raise('L', 0.15), FACE.shy, { blush: 0.2, ly: -0.25, pitch: 0 }] },
        { at: book.at - 2, dur: 12, do: M.say({ seed: 1, mood: { ...FACE.shy, blush: 0.2 } }) },
        { at: book.end, dur: 12, do: [FACE.shy, { blush: 0.2 }] },
        ...reveal,
      ]
      : [{ at: -60, do: [onBook, FACE.calm] }, { at: book.at + 20 + i * 2, dur: 14, do: [FACE.calm, { brow: 0.6, pitch: 0.1, ly: i > 3 ? 0.3 : 0, yaw: -0.4, lx: -0.85 }] }, ...reveal];
  }), [book, toThem, all, end]);
  const teacher = React.useMemo(() => M.act(personOf('fatimetou').build, [
    { at: -60, do: [M.hug('R'), FACE.calm, { turn: -0.3, yaw: -0.5, lx: -0.8, ly: -0.1, smile: 0.6 }] },
    // The smile stays where it was. The eyes come round first.
    { at: toHer + 6, dur: 8, do: { lid: 1.25, lx: 0, ly: 0, brow: 0.6, smile: 0.4 } },
    { at: toHer + 17, dur: 12, do: { yaw: 0, turn: -0.12, smile: 0.1 } },
  ], { seed: 2, alive: 0.3 }), [toHer]);
  const spot = React.useCallback((): Spot => READY, []);
  if (f >= toHer && f < toThem) {
    return (
      <AbsoluteFill>
        <StageCam shots={[{ at: 0, zoom: 1.5, focus: [850, 790], to: [560, 760] }]}>
          <Classroom><Today /></Classroom>
          <FortyTwo at={GIANT} p={1} />
          <Layer><Writer who="fatimetou" f={f} spot={spot} play={teacher} other={schoolBook(HERS)} /></Layer>
          <ChalkPuff x={READY.tip[0]} y={READY.tip[1]} at={toHer + 3} />
        </StageCam>
        <Vignette strength={0.2} />
        <Sfx at={toHer + 2} name="chalk-tap" volume={0.6} />
      </AbsoluteFill>
    );
  }
  // Between the edge and the apps' buttons, which are on the right in both cuts.
  const side = rtl ? 560 : 520;
  const shots = f < toHer
    ? [{ at: 0, zoom: 1.5, focus: [215, 1200] as [number, number], to: [480, 1080] as [number, number] }, { at: toHer, zoom: 1.58, focus: [215, 1200] as [number, number], to: [500, 1080] as [number, number] }]
    : [{ at: 0, zoom: 1, focus: [530, 1000] as [number, number], to: [side, 930] as [number, number] }, { at: end, zoom: 1.04, focus: [530, 1000] as [number, number], to: [side, 930] as [number, number] }];
  return (
    <AbsoluteFill>
      <StageCam move={f < toHer ? toHer : end - toThem} shots={shots}>
        <ClassAtDesks
          f={f}
          plays={plays}
          minutes={THERE_AT}
          sun={0.35}
          desk={(i) => ({ none: f >= up(i) - 2 })}
          with={(i) => (f >= up(i) - 2 ? { holdR: schoolBook(SEATS[i].book, 1.1) } : {})}
        />
      </StageCam>
      <Vignette strength={0.16} />
      <Bubble text={bi(book.text)} at={book.at - 2} out={toHer + 8} x={150} y={rtl ? 300 : 310} w={740} size={rtl ? 88 : 88} tip={[400, 790]} />
      <Sfx at={book.at - 2} name="pop" volume={0.3} />
      {SEATS.map((_, i) => <Sfx key={i} at={up(i) - 2} name="flick" volume={0.4} rate={0.9 + ORDER.indexOf(i) * 0.06} />)}
    </AbsoluteFill>
  );
};
