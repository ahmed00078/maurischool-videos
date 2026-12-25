import React from 'react';
import { AbsoluteFill } from 'remotion';
import * as M from '../../../shared/cast/moves';
import * as P from '../../../shared/cast/props';
import { HAND, Side } from '../../../shared/cast/rig';
import { Actor, personOf } from '../../../shared/diary/actor';
import { FlatCopy, Scrap, Word } from '../../../shared/diary/copybook';
import { ASKED, Corner } from '../../../shared/diary/corner';
import { near } from '../../../shared/diary/crew';
import { ClassAtDesks, deskPlays, ROWS, SEATS } from '../../../shared/diary/desks';
import { Feather, HomeYard, Washing, Windmill, YardGoat } from '../../../shared/diary/home';
import { Said, useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Bubble, Layer, StageCam, useClock } from '../../../shared/diary/stage';
import { Shot, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { EASE_IN_OUT, tween } from '../../../shared/tokens';
import type { CalendarPage } from '../../../shared/ui/places';
import { DAY, SIDI, SNORE } from '../copy';

/**
 * Three excuses, always the same way: Sidi says it, at the end of her desk,
 * the calendar beside him; then what she saw when she went to check.
 */
const { FACE } = M;
const buildOf = (who: Parameters<typeof personOf>[0]) => personOf(who).build;
const HER_IDLE: M.Cue[] = [{ at: -60, do: [M.folded, FACE.calm, { yaw: 0.45, lx: 0.85, ly: 0.1, brow: 0.4 }] }];

/** Close on Sidi at her desk, `day` on the wall, saying it with his whole body. */
const Tells: React.FC<{ line: Said; day: CalendarPage; cues: M.Cue[]; until: number; y?: number }> = ({ line, day, cues, until, y = 340 }) => {
  const { f } = useClock();
  const bi = useBi();
  const { rtl } = useLang();
  const her = React.useMemo(() => M.act(buildOf('fatimetou'), HER_IDLE, { seed: 2 }), []);
  const sidi = React.useMemo(() => M.act(buildOf('sidi'), cues, { seed: 1, base: FACE.happy }), [cues]);
  return (
    <AbsoluteFill>
      <StageCam move={until} shots={[{ at: 0, zoom: 1.5, focus: [770, 1120], to: [570, 1040] }, { at: until, zoom: 1.58, focus: [770, 1115], to: [570, 1040] }]}>
        <Corner f={f} her={her} leaves={[day]} pile={9} diary={{ shut: true }}>
          <Actor who="sidi" f={f} play={sidi} at={[ASKED.x, ASKED.y]} s={ASKED.s} shadow={false} />
        </Corner>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(line.text)} at={line.at - 2} out={until + 20} x={350} y={y} w={590} size={rtl ? 88 : 80} tip={[615, 690]} />
      <Sfx at={line.at - 2} name="pop" volume={0.35} rate={1.1} />
      <Sfx at={0} name="paper" volume={0.5} rate={1.15} />
    </AbsoluteFill>
  );
};

/** A finger up on each side of the head: horns. */
const horns: M.Move = (t, b) => ({
  ...(M.toHead('L', 78, -22, { h: HAND.point, w: 12, out: 52, round: true }) as (t: number, q: typeof b) => object)(t, b),
  ...(M.toHead('R', 78, -22, { h: HAND.point, w: 12, out: 52, round: true }) as (t: number, q: typeof b) => object)(t, b),
});

/** N° 1. The goat ate it. She goes and looks. It was true. */
export const GoatScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const { rtl } = useLang();
  const [ate, checked, yes] = [said('ate'), said('checked'), said('true')];
  const cut = ate.end + 11;
  const wide = checked.at + (checked.end - checked.at) * 0.55;
  const cues = React.useMemo((): M.Cue[] => [
    { at: -60, do: [M.bothDown, FACE.worried, { yaw: -0.3, lx: -0.7, sweat: 0.3 }] },
    { at: ate.at - 7, dur: 9, ease: 'lively', do: [horns, M.say({ seed: 1, mood: { ...FACE.surprised, round: 0.2, brow: 1 } }), { yaw: -0.2, lx: -0.5, tilt: 0 }] },
    { at: ate.end + 1, dur: 8, do: [FACE.surprised, { open: 0.2, brow: 1, yaw: -0.2, lx: -0.6 }] },
  ], [ate]);
  const pen: Side = rtl ? 'R' : 'L';
  const book: Side = rtl ? 'L' : 'R';
  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    { at: -60, do: [M.read(book, 0.44), M.tick(pen), FACE.stern, { yaw: -0.4, lx: -0.8, ly: 0.7, pitch: 0.2 }] },
    { at: wide + 16, dur: 12, do: [FACE.calm, { yaw: 0, lx: 0, ly: 0.9, pitch: 0.4 }] },
    { at: yes.at - 4, dur: 12, do: [M.hug(book, 0.5), M.down(pen), FACE.calm, M.nodding, { yaw: -0.3, lx: -0.7, ly: 0.6, smile: 0.4, brow: 0.6 }] },
  ], { seed: 2 }), [wide, yes.at, pen, book]);
  if (f < cut) return <Tells line={ate} day={DAY.goat} cues={cues} until={cut} />;
  const g = f - cut;
  const left = 1 - 0.2 * Math.floor(Math.min(3.99, Math.max(0, g - 20) / 45));
  // Whatever happens she looks at us; once, at whoever is taking notes.
  const aside = tween(f, [wide + 18, wide + 26], [0, 1], EASE_IN_OUT) - tween(f, [yes.at - 8, yes.at], [0, 1], EASE_IN_OUT);
  const close: Omit<Shot, 'at'> = { zoom: 2.12, focus: [474, 1030], to: [530, 1000] };
  const shots: Shot[] = f < wide ? [{ at: 0, ...close, zoom: 2 }, { at: wide, ...close }] : [{ at: 0, ...close }, { at: wide + 26, zoom: 1.02, focus: [612, 980], to: [540, 1000] }];
  return (
    <AbsoluteFill>
      <StageCam move={f < wide ? wide - cut : 26} shots={shots}>
        <HomeYard>
          {/* Not in the picture before the camera finds her. */}
          {f < wide ? null : <Actor who="fatimetou" f={f} play={teacher} at={[904, 1560]} s={1.16} {...{ [`hold${pen}`]: P.redPen, [`hold${book}`]: P.diary }} />}
          <YardGoat x={-50} y={1650} w={780} state={{ chew: g / 15, idle: f / 30, look: [aside, -0.1 * aside], brows: 0.2 * aside, paper: { node: <Scrap left={left} />, angle: 8, scale: 0.8 } }} />
        </HomeYard>
      </StageCam>
      <Vignette strength={0.2} />
      {Array.from({ length: 12 }, (_, k) => cut + 6 + k * 15).filter((t) => t < yes.end + 20).map((t, k) => <Sfx key={k} at={t} name="chew" volume={k % 2 ? 0.4 : 0.52} rate={k % 3 === 1 ? 1.08 : 0.96} />)}
      <Sfx at={yes.at - 6} name="chalk" volume={0.2} rate={1.3} length={8} />
    </AbsoluteFill>
  );
};

/** The wind itself, in his arms: everything goes to one side, and comes back. */
const gust: M.Move = (t) => ({
  aL: 62 + 14 * Math.sin(t * 0.42), bL: 40 + 16 * Math.sin(t * 0.42 - 0.6), aR: 96 + 14 * Math.sin(t * 0.42), bR: 22 + 14 * Math.sin(t * 0.42 - 0.6),
  uL: 1, uR: 1, kL: 1, kR: 1, wL: 14 * Math.sin(t * 0.42 - 1), wR: 14 * Math.sin(t * 0.42 - 1), hL: HAND.open, hR: HAND.open, flipL: -1, flipR: -1, lean: 7 * Math.sin(t * 0.21), shL: 8, shR: 8,
});

/** N° 9. The wind took it. She goes and looks. Nothing moves; a feather comes straight down. */
export const WindScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const { rtl } = useLang();
  const [blew, calm] = [said('blew'), said('calm')];
  const cut = blew.end + 11;
  const cues = React.useMemo((): M.Cue[] => [
    { at: -60, do: [M.bothDown, FACE.worried, { yaw: -0.3, lx: -0.7, sweat: 0.3 }] },
    { at: blew.at - 8, dur: 12, ease: 'lively', do: [gust, M.say({ seed: 4, mood: { ...FACE.surprised, round: 0.4, brow: 0.9 } }), { yaw: -0.15, lx: -0.5 }] },
    { at: blew.end + 1, dur: 10, do: [FACE.worried, { sweat: 0.4, yaw: -0.2, lx: -0.7 }] },
  ], [blew]);
  const up: Side = rtl ? 'R' : 'L';
  const book: Side = rtl ? 'L' : 'R';
  const g = f - cut;
  const fall = calm.at - cut + 34;
  const teacher = React.useMemo(() => M.act(buildOf('fatimetou'), [
    // A wet finger, held up to the wind.
    { at: -60, do: [M.hug(book, 0.5), M.raise(up, 0), FACE.calm, { ly: -0.7, lx: up === 'L' ? -0.5 : 0.5, pitch: -0.14 }] },
    { at: cut + 40, dur: 14, do: { lx: 0.75, ly: -0.5, yaw: 0.3, pitch: -0.05 } },
    { at: cut + fall - 20, dur: 24, ease: 'calm', do: { ly: 0.8, pitch: 0.2 } },
    { at: calm.at + (calm.end - calm.at) * 0.5, dur: 12, do: [M.down(up), FACE.doubt, { lid: 0.7, yaw: 0, lx: 0, ly: 0, pitch: 0 }] },
  ], { seed: 2, alive: 0.25 }), [cut, fall, calm, up, book]);
  if (f < cut) return <Tells line={blew} day={DAY.wind} cues={cues} until={cut} />;
  // Straight down, at the same speed all the way. It is that calm.
  const y = 250 + Math.min(1, Math.max(0, (g - 8) / (fall - 8))) * 1336;
  return (
    <AbsoluteFill>
      <StageCam move={40} shots={[{ at: 0, zoom: 1.08, focus: [500, 930], to: [540, 960] }, { at: cut + 34, zoom: 1.0, focus: [540, 960] }, { at: end, zoom: 1.0, focus: [540, 960] }]}>
        <HomeYard>
          <Washing f={0} />
          <YardGoat x={560} y={1500} w={470} state={{ idle: 0.2, look: [-0.7, Math.min(0.9, -0.9 + (g / fall) * 1.8)], lids: 0.25 }} />
          <Actor who="fatimetou" f={f} play={teacher} at={[286, 1600]} s={1.14} {...{ [`hold${book}`]: P.diary }} />
          <Windmill x={862} y={1690} s={1.05} turn={12} />
          <Feather x={540} y={y} rot={g > fall ? 4 : -10} s={1.25} />
        </HomeYard>
      </StageCam>
      <Vignette strength={0.18} />
      <Sfx at={cut + 6} name="fly" volume={0.55} />
    </AbsoluteFill>
  );
};

const YAHYA = 5;
/** Asleep, all his weight on one cheek. */
const asleep: M.Move = (t) => ({ ...FACE.sleepy, lid: 0, smile: 0.3, open: 0.12 + 0.1 * Math.sin(t / 15), round: 0.6, crouch: 96 + 2.4 * Math.sin(t / 15), tilt: 64, lean: 4, pitch: 0.1, yaw: 0.1, aL: 20, aR: 20, bL: -30, bR: -30 });
const swear = (h: Side, up: Side): M.Move[] => [M.heart(h), (t) => ({ [`a${up}`]: 40, [`b${up}`]: 118 + 2 * Math.sin(t * 0.3), [`w${up}`]: 0, [`u${up}`]: 0.94, [`k${up}`]: 0.92, [`flip${up}`]: -1, [`h${up}`]: HAND.flat }) as Partial<import('../../../shared/cast/rig').Pose>];

/** N° 14. He lent it, he cannot say to whom. Right behind him, somebody is sleeping on it. */
export const NapScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const end = useSceneEnd();
  const { rtl } = useLang();
  const [lent, looking] = [said('lent'), said('looking')];
  const cut = lent.end + 9;
  const h: Side = rtl ? 'R' : 'L';
  const up: Side = rtl ? 'L' : 'R';
  const cues = React.useMemo((): M.Cue[] => [
    { at: -60, do: [M.bothDown, FACE.worried, { yaw: -0.3, lx: -0.7, sweat: 0.3 }] },
    { at: lent.at - 7, dur: 11, do: [...swear(h, up), M.say({ seed: 7, mood: { ...FACE.worried, sweat: 0.3, brow: 0.8 } }), { yaw: -0.2, lx: -0.6 }] },
    { at: lent.at + (lent.end - lent.at) * 0.45, dur: 10, do: [M.shrug, M.say({ seed: 3, mood: { ...FACE.worried, sweat: 0.5, brow: 1 } }), { ly: -0.6, lx: 0.4 }] },
  ], [lent, h, up]);
  const front = React.useMemo(() => M.act(buildOf('sidi'), [
    { at: -60, do: [...swear(h, up), FACE.worried, { sweat: 0.4, yaw: 0.1, lx: 0.1, ly: -0.1 }] },
    { at: looking.at + 40, dur: 14, do: [FACE.worried, { sweat: 0.6, lx: -0.5, ly: -0.6, brow: 1 }] },
    { at: looking.end - 6, dur: 12, do: [FACE.happy, { open: 0, sweat: 0.6, lx: 0, ly: 0, yaw: 0 }] },
  ], { seed: 1 }), [h, up, looking]);
  const plays = React.useMemo(() => deskPlays((i) => {
    if (i === YAHYA) return [{ at: -90, do: asleep }];
    const d = SEATS[i].x > 530 ? -1 : 1;
    const back = SEATS[i].row === 1;
    return [
      { at: -60, do: [FACE.calm, { ly: -0.1, yaw: 0, lx: 0, brow: 0.4 }] },
      // One look at the desk, one at her. It is right there.
      { at: cut + 34 + i * 4, dur: 11, do: [FACE.surprised, { open: 0.12, round: 0.3, yaw: (back ? 0.6 : 0.5) * d, lx: 0.95 * d, ly: back ? 0.6 : -0.5 }] },
      { at: looking.at + 30 + i * 5, dur: 11, do: [FACE.doubt, { yaw: 0, lx: 0, ly: -0.2 }] },
      { at: looking.at + 80 + i * 4, dur: 11, do: [FACE.calm, { brow: 0.7, yaw: 0.45 * d, lx: 0.9 * d, ly: back ? 0.6 : -0.5 }] },
    ];
  }), [cut, looking.at]);
  if (f < cut) return <Tells line={lent} day={DAY.nap} cues={cues} until={cut} y={300} />;
  const g = f - cut;
  const [yx, yy] = [SEATS[YAHYA].x, ROWS[1].y];
  return (
    <AbsoluteFill>
      <StageCam move={46} shots={[{ at: 0, zoom: 1.02, focus: [500, 930], to: [560, 960] }, { at: cut + 30, zoom: 1.5, focus: [560, 900], to: [rtl ? 690 : 640, 900] }, { at: end, zoom: 1.56, focus: [560, 900], to: [rtl ? 690 : 640, 900] }]}>
        <ClassAtDesks
          f={f}
          plays={plays}
          away={[0]}
          minutes={9}
          desk={(i) => (i === YAHYA ? { none: true } : {})}
          aisle={(
            <>
              <g transform={`translate(${yx + 8} ${yy + 52}) scale(1.02)`}><FlatCopy name={SIDI} /></g>
              {[0, 1, 2].map((k) => {
                const t = ((g + k * 17) % 51) / 51;
                return <g key={k} opacity={Math.min(1, t * 5, (1 - t) * 4)} transform={`translate(${yx - 74 - t * 46} ${yy - 60 - t * 150}) rotate(${-18 + 24 * t})`}><Word text={SNORE} x={0} y={0} size={44 + t * 52} fill="#2f3f9e" /></g>;
              })}
            </>
          )}
        />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        <Actor who="sidi" f={f} play={front} at={near('sidi', (rtl ? 330 : 210) - 40 * tween(f, [cut + 6, cut + 40], [0, 1], EASE_IN_OUT), 1420)} s={2.1} shadow={false} />
      </Layer>
      {[cut + 8, cut + 66, cut + 124, cut + 182].filter((t) => t < end - 20).map((t, k) => <Sfx key={k} at={t} name="snore" volume={0.6} rate={k % 2 ? 0.96 : 1.02} />)}
    </AbsoluteFill>
  );
};
