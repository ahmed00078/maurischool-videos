import React from 'react';
import { AbsoluteFill, interpolate, spring } from 'remotion';
import { useBeat } from '../../../shared/beat';
import { Coumba, ScarfGirl, Sidi } from '../../../shared/diary/cast';
import { DiaryTag, ON_WALL } from '../../../shared/diary/marks';
import { blinkAt, breathAt, Bubble, cellAt, ChalkPuff, Classroom, Layer, popUp, Puppet, speak, StageCam, tipOf, useClock } from '../../../shared/diary/stage';
import { Shot, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx, Top } from '../../../shared/rig';
import { clamp, EASE_IN_OUT, tween } from '../../../shared/tokens';
import { Headline } from '../../../shared/ui/Headline';
import { AMADOU, COPY, NAMES, TWICE } from '../copy';
import { ASIDE, between, bodyFor, Choir, IN_CLASS, List, nameSize, PODIUM, Pose, RUSH, RUSH_END, RUSH_TO, rushPose, step, twicePos, writing, Writer } from '../stage';

/** Close on the board's first names: its corner `y` px down the frame. Arabic keeps clear of the right-hand buttons. */
const CLOSE = 1.9;
const useCloseUp = () => {
  const { rtl } = useLang();
  return (x: number, screenX: number, y: number, at = 0, zoom = CLOSE): Shot => ({ at, zoom, focus: [x, 430], to: [screenX + (rtl ? 32 : 0), y] });
};

/** Sidi, in front of the board; during the hook he sits lower, clear of Amadou. */
const SIDI = { x: -20, y: 930, s: 1.68 };
const LOW = 170;

/**
 * The cover, then the rule. Frame 0: « Les bavards » and one name already,
 * Sidi's, though nobody has spoken: the two minutes have not even started.
 */
export const HookScene: React.FC = () => {
  const { f, g, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang } = useLang();
  const shot = useCloseUp();
  // Arabic lines are taller: the board hangs a little lower.
  const top = lang === 'ar' ? 580 : 545;
  const tip = tipOf(NAMES[0], cellAt(0), 1, lang);
  // A full stop after the name, on the first frames: the chalk lands, he leans into it.
  const tap = f < 8 ? Math.sin((f / 8) * Math.PI) : 0;
  const [bx, by] = bodyFor(tip, -1);
  const pose: Pose = { body: [bx, by + breathAt(g, 3, 3)], tip: [tip[0] + (lang === 'ar' ? 15 : 6) + tap * 5, tip[1] + tap * 8], turn: -1 };
  const nod = Math.sin(tween(f, [b(2.6), b(3.8)], [0, Math.PI * 4], (t) => t)) * 0.9;
  const listening = f > b(0.5) && f < b(4.2);
  // The door shuts: he turns to the class.
  const slam = b(4.7);
  const turned = tween(f, [slam + 6, slam + 16], [0, 1], EASE_IN_OUT);
  // Sidi has just sat up. He sees the board, then who wrote on it.
  const up = popUp(f, fps, 5, 700);
  const sidi: Face0 =
    f < b(1.1)
      ? { look: [0.2, -0.95], brows: 0.3, mouth: 'flat' }
      : f < slam
        ? { look: [0.25, -1], brows: 1, worry: 0.7, mouth: 'o', blink: blinkAt(g, 1) }
        : { look: f < b(5.5) ? [0.8, -0.6] : [0, 0], brows: 1, worry: 0.9, mouth: 'flat', blink: blinkAt(g, 1) };
  const shake = f >= slam && f < slam + 9 ? (1 - (f - slam) / 9) * 9 : 0;
  return (
    <AbsoluteFill>
      <StageCam shake={shake} move={b(6)} shots={[shot(30, 8, top), shot(30, -14, top, b(6), 2)]}>
        <Classroom>
          <List upTo={1} />
        </Classroom>
        <Layer>
          <Writer
            chair
            pose={pose}
            tilt={nod * 4 + turned * 3}
            face={{
              look: listening ? [0.9, -0.3] : turned > 0 ? [-0.1 * turned, 0.25 * turned] : [-0.7, -0.6],
              brows: listening ? 0.5 : -1,
              blink: Math.max(blinkAt(g, 5), turned * 0.42),
              mouth: listening ? 'smile' : turned > 0.5 ? 'smirk' : 'flat',
            }}
          />
        </Layer>
        <ChalkPuff x={tip[0] + 8} y={tip[1] + 8} at={3} />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        <Puppet x={SIDI.x} y={SIDI.y + LOW + up.y + breathAt(g, 1, 5)} s={SIDI.s} squash={up.squash}>
          <Sidi face={sidi} tilt={f < b(1.3) ? 6 : f < slam ? 2 : -3} />
        </Puppet>
      </Layer>
      <DiaryTag />
      <Top style={{ top: lang === 'ar' ? 290 : 306 }}>
        <Headline text={bi(COPY.hook)} at={-90} size={lang === 'ar' ? 86 : 96} {...ON_WALL} style={{ maxWidth: 800 }} />
      </Top>
      <Bubble text={bi(COPY.rule)} at={b(0.5)} out={b(4.8)} x={lang === 'ar' ? 412 : 372} y={lang === 'ar' ? 822 : 786} w={lang === 'ar' ? 550 : 580} size={lang === 'ar' ? 52 : 50} tip={[1120, 1010]} />
      <Sfx at={2} name="chalk-tap" volume={0.7} />
      <Sfx at={b(0.5)} name="pop" volume={0.45} />
      <Sfx at={slam} name="door" volume={0.75} />
      <Sfx at={slam + 14} name="tick" volume={0.5} />
    </AbsoluteFill>
  );
};

/** Sidi had said nothing. Now he has. */
export const SidiScene: React.FC = () => {
  const { f, g, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang } = useLang();
  const shot = useCloseUp();
  const at = b(2.1);
  const dur = 11;
  const pos = twicePos(lang);
  const start = tipOf(TWICE, pos, 0, lang);
  const p = interpolate(f, [at, at + dur], [0, 1], clamp);
  const name = tipOf(NAMES[0], cellAt(0), 1, lang);
  // He reaches along the line as he writes, his feet where they were.
  const a: Pose = { body: bodyFor(name, -1), tip: [name[0] + (lang === 'ar' ? 15 : 6), name[1]], turn: -1 };
  const z: Pose = { body: bodyFor(tipOf(TWICE, pos, 1, lang), -1), tip: start, turn: -1 };
  const go = tween(f, [b(1.6), at], [0, 1], EASE_IN_OUT);
  const pose = p > 0 ? { ...z, tip: tipOf(TWICE, pos, p, lang) } : between(a, z, go);
  const rise = tween(f, [0, 9], [LOW, 0], EASE_IN_OUT);
  const saying = [b(0.3), b(1.7)] as const;
  const seen = f > at + 4;
  const face = speak(
    f,
    ...saying,
    seen
      ? { look: f > b(3.7) ? [0, 0.05] : [0.35, -0.95], brows: 1, worry: 0.8, mouth: f > b(3.7) ? 'flat' : 'o', blink: f > b(3.7) ? 0.25 : 0 }
      : { look: [0.1, 0], brows: 0.9, worry: 0.6, mouth: 'flat', blink: blinkAt(g, 1) },
    { look: [0.1, -0.1], brows: 1, worry: 0.9 },
  );
  return (
    <AbsoluteFill>
      <StageCam shots={[shot(30, 8, 236)]}>
        <Classroom>
          <List upTo={1} twice={{ at, dur }} />
        </Classroom>
        <Layer>
          <Writer chair pose={{ ...pose, body: [pose.body[0], pose.body[1] + breathAt(g, 3, 3)] }} tilt={4} face={{ look: p > 0 && p < 1 ? [-0.8, -0.6] : [-0.6, 0.7], brows: -1, mouth: p >= 1 ? 'smirk' : 'flat', blink: Math.max(0.2, blinkAt(g, 5)) }} />
        </Layer>
        <ChalkPuff x={tipOf(TWICE, pos, 1, lang)[0]} y={start[1]} at={at + dur} />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        <Puppet x={SIDI.x} y={SIDI.y + rise + breathAt(g, 1, 6)} s={SIDI.s}>
          <Sidi face={face} tilt={f < b(1.8) ? Math.sin(f * 0.35) * 4 : -3} />
        </Puppet>
      </Layer>
      <Bubble text={bi(COPY.sidi)} at={b(0.15)} out={b(3.6)} x={60} y={lang === 'ar' ? 752 : 700} w={450} size={lang === 'ar' ? 78 : 84} tip={[300, 1112]} />
      <Sfx at={b(0.15)} name="pop" volume={0.5} />
      <Sfx at={at} name="chalk" volume={0.75} length={dur} />
      <Sfx at={at + dur} name="chalk-tap" volume={0.7} />
    </AbsoluteFill>
  );
};

/** Coumba defends him: written. Mariem says « chut »: written. Each time the camera is already there. */
export const DefenseScene: React.FC = () => {
  const { f, g, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang } = useLang();
  const shot = useCloseUp();
  const one = { at: b(2.4), dur: 12 };
  const cut = b(4.3);
  const two = { at: b(6.1), dur: 9 };
  const writeP = (s: { at: number; dur: number }) => interpolate(f, [s.at, s.at + s.dur], [0, 1], clamp);
  const from: Pose = { body: bodyFor(tipOf(TWICE, twicePos(lang), 1, lang), -1), tip: tipOf(TWICE, twicePos(lang), 1, lang), turn: -1 };
  const pose =
    f < one.at
      ? between(from, writing(1, 0, lang), tween(f, [0, 12], [0, 1], EASE_IN_OUT))
      : f < cut
        ? writing(1, writeP(one), lang)
        : f < two.at
          ? between(writing(1, 1, lang), writing(2, 0, lang), tween(f, [cut, cut + 12], [0, 1], EASE_IN_OUT))
          : writing(2, writeP(two), lang);
  const c = popUp(f, fps, 5, 900);
  const cOut = tween(f, [cut - 2, cut + 8], [0, 1000], EASE_IN_OUT);
  const m = popUp(f, fps, cut + 5, 900);
  const coumba = speak(
    f,
    b(0.8),
    b(2.5),
    f > one.at + 5 ? { look: [0.5, -1], brows: 1, mouth: 'o' } : { look: [0.4, -0.3], brows: 0.8, mouth: 'smile', blink: blinkAt(g, 2) },
    { look: [0.7, -0.5], brows: 1 },
  );
  const hush = tween(f, [cut + 6, cut + 14]);
  const mariem: Face0 = f > two.at + 4 ? { look: [-0.5, -1], brows: 1, worry: 0.5, mouth: 'o' } : { look: [-0.9, -0.1], brows: -0.4, mouth: 'o', blink: blinkAt(g, 4) };
  const tail1 = tipOf(NAMES[1], cellAt(1), 1, lang);
  const tail2 = tipOf(NAMES[2], cellAt(2), 1, lang);
  return (
    <AbsoluteFill>
      <StageCam move={12} shots={[shot(30, 8, 236), shot(398, lang === 'ar' ? 190 : 120, 236, 12), shot(398, lang === 'ar' ? 190 : 120, 236, cut - 1), shot(710, 330, 236, cut + 11)]}>
        <Classroom>
          <List upTo={1} twice stroke={(i) => (i === 1 ? one : i === 2 ? two : undefined)} />
        </Classroom>
        <Layer>
          <Writer
            chair
            pose={{ ...pose, body: [pose.body[0], pose.body[1] + breathAt(g, 3, 3)] }}
            tilt={3}
            face={{
              look: f < one.at ? [-0.5, 0.7] : f < cut ? [-0.7, -0.6] : f < two.at ? [0.6, 0.6] : [0.7, -0.6],
              brows: -1,
              mouth: (f > one.at + one.dur && f < cut) || f > two.at + two.dur ? 'smirk' : 'flat',
              blink: Math.max(0.2, blinkAt(g, 5)),
            }}
          />
        </Layer>
        <ChalkPuff x={tail1[0]} y={tail1[1]} at={one.at + one.dur} />
        <ChalkPuff x={tail2[0]} y={tail2[1]} at={two.at + two.dur} />
      </StageCam>
      <Vignette strength={0.18} />
      <Layer>
        {f < cut + 10 ? (
          <Puppet x={-30} y={940 + c.y + cOut + breathAt(g, 2, 6)} s={1.6} squash={c.squash}>
            <Coumba hand={tween(f, [8, 16])} face={coumba} tilt={f < b(2.5) ? Math.sin(f * 0.4) * 4 : 2} />
          </Puppet>
        ) : null}
        {f >= cut + 5 ? (
          <Puppet x={465} y={930 + m.y + breathAt(g, 4, 6)} s={1.6} squash={m.squash}>
            <ScarfGirl hush={hush} face={mariem} tilt={-4} />
          </Puppet>
        ) : null}
      </Layer>
      <Bubble text={bi(COPY.coumba)} at={b(0.6)} out={cut - 6} x={48} y={lang === 'ar' ? 752 : 744} w={510} size={lang === 'ar' ? 62 : 58} tip={[290, 1110]} />
      <Bubble text={bi(COPY.mariem)} at={cut + 9} out={b(7.7)} x={lang === 'ar' ? 540 : 570} y={668} w={lang === 'ar' ? 420 : 340} size={lang === 'ar' ? 62 : 68} tip={[770, 1085]} />
      <Sfx at={0} name="soft-whoosh" volume={0.4} />
      <Sfx at={b(0.6)} name="pop" volume={0.5} />
      <Sfx at={one.at} name="chalk" volume={0.75} length={one.dur} />
      <Sfx at={one.at + one.dur} name="chalk-tap" volume={0.7} />
      <Sfx at={cut} name="soft-whoosh" volume={0.45} rate={1.15} />
      <Sfx at={cut + 8} name="hush" volume={0.7} />
      <Sfx at={two.at} name="chalk" volume={0.8} length={two.dur} rate={1.1} />
      <Sfx at={two.at + two.dur} name="chalk-tap" volume={0.75} />
    </AbsoluteFill>
  );
};
type Face0 = React.ComponentProps<typeof Sidi>['face'];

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

/** Everyone protests, everyone is written: 23 names, faster and faster, then the whole class minus one place. */
export const NamesScene: React.FC = () => {
  const { f, g, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang } = useLang();
  const shot = useCloseUp();
  const written = RUSH.filter((s) => f >= s.at + s.dur * 0.5);
  const n = 3 + written.length;
  const last = written[written.length - 1];
  const bump = last ? Math.max(0, 1 - (f - last.at - last.dur * 0.5) / 5) : 0;
  const first: Pose = writing(2, 1, lang);
  // Done: he lands in front of the class, out of breath, proud.
  const land = RUSH_END + 9;
  const jump = tween(f, [RUSH_END + 1, land], [0, 1], EASE_IN_OUT);
  const rest = f > land;
  const pose = (t: number): Pose => {
    if (t <= RUSH_END + 1) return rushPose(t, first, lang);
    const p = between(rushPose(RUSH_END + 1, first, lang), PODIUM, tween(t, [RUSH_END + 1, land], [0, 1], EASE_IN_OUT));
    return { ...p, body: [p.body[0], p.body[1] - Math.sin(jump * Math.PI) * 70] };
  };
  const landing = rest ? Math.exp(-(f - land) / 4) * 0.07 * Math.cos((f - land) * 0.7) : 0;
  const pant = rest ? Math.sin((f - land) * 0.42) * 7 : 0;
  const fast = f > RUSH[11].at && f <= RUSH_END;
  const chatEnd = b(13);
  const smirk = f > b(10.6);
  return (
    <AbsoluteFill>
      <StageCam move={16} shots={[shot(710, 400, 236), { at: 18, zoom: 1, focus: [540, 430], to: [540, 430] }, { at: b(13), zoom: 1.05, focus: [540, 900], to: [540, 900] }]}>
        <Classroom>
          <List upTo={3} twice stroke={(i) => RUSH.find((s) => s.i === i)} />
        </Classroom>
        <Layer>
          {rest ? null : fast ? [2, 1].map((k) => <Writer key={k} chair pose={pose(f - k * 1.1)} opacity={0.42 - k * 0.12} face={{ look: [0, -0.6], brows: -1, mouth: 'flat', sweat: 1, t: g / 30 }} />) : null}
          {rest ? null : <Writer chair pose={pose(f)} tilt={Math.sin(f * 0.9) * 3} face={{ look: [f % 12 < 6 ? 0.5 : -0.5, -0.7], brows: -1, mouth: fast ? 'wobble' : 'flat', sweat: fast ? 1 : 0, t: g / 30 }} />}
          <Choir
            g={g}
            act={(i) => {
              const at = 3 + i * 4;
              const up = popUp(f, fps, at, 620);
              const speaking = Math.floor((f + i * 9) / 13) % 3 !== i % 3;
              const look: [number, number] = [i < 2 ? 0.7 - (Math.floor(f / 22 + i) % 2) * 1.2 : -0.7 + (Math.floor(f / 19 + i) % 2) * 1.2, -0.1];
              return {
                drop: up.y - Math.abs(Math.sin(f * 0.3 + i * 1.3)) * 14,
                tilt: Math.sin(f * 0.23 + i * 2) * 5,
                hand: i === 3 ? tween(f, [60, 70]) - tween(f, [120, 130]) : 0,
                face: { look, brows: 0.6, blink: blinkAt(g, i + 2), mouth: speaking && f < chatEnd ? 'talk' : 'grin', open: 0.3 + 0.7 * Math.abs(Math.sin(f * 0.5 + i * 1.9)) },
              };
            }}
          />
          {rest ? (
            <Writer
              pose={{ ...PODIUM, body: [PODIUM.body[0], PODIUM.body[1] + pant * 0.6], tip: [PODIUM.tip![0], PODIUM.tip![1] + pant * 0.6] }}
              squash={landing}
              tilt={smirk ? -4 : 0}
              face={{ look: smirk ? [0, 0.05] : [0.1, -0.9], brows: smirk ? 0.4 : -0.6, blink: smirk ? Math.max(0.35, blinkAt(g, 5)) : blinkAt(g, 5), mouth: smirk ? 'smirk' : 'talk', open: 0.3 + 0.3 * Math.sin((f - land) * 0.42), sweat: 1, t: g / 30 }}
            />
          ) : null}
        </Layer>
      </StageCam>
      <Vignette strength={0.15} />
      <Top style={{ top: lang === 'ar' ? 212 : 226 }} gap={0}>
        <div style={{ opacity: tween(f, [12, 20]) }}>
          <Count n={n} bump={bump} />
        </div>
        <Headline text={bi(COPY.inTwo)} at={RUSH_END + 12} size={lang === 'ar' ? 58 : 66} {...ON_WALL} />
      </Top>
      {COPY.chatter.map((line, k) => {
        const seat = [1, 3, 0, 2, 3, 1, 2, 0][k];
        const at = 26 + k * 14;
        const x = [40, 210, 600, 700][seat];
        return <Bubble key={k} text={bi(line)} at={at} out={at + 22} x={x} y={1118 - (k % 2) * 26} w={lang === 'ar' ? 290 : 270} size={lang === 'ar' ? 46 : 42} tip={[[125, 335, 750, 965][seat], 1272]} />;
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

/** He asks for silence, and gets it. Then he looks at the chalk. */
export const OupsScene: React.FC = () => {
  const { f, g } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang } = useLang();
  const shout = b(0.3);
  const quiet = b(1.9);
  const look = b(2.6);
  const oups = b(3.3);
  const at = b(5.1);
  const dur = 14;
  const p = interpolate(f, [at, at + dur], [0, 1], clamp);
  const there = writing(AMADOU, p, lang);
  const go = tween(f, [b(4.4), at], [0, 1], EASE_IN_OUT);
  const pose = p > 0 ? there : between(PODIUM, writing(AMADOU, 0, lang), go);
  const shouting = f >= shout && f < quiet;
  const wind = tween(f, [0, shout]) * (1 - tween(f, [shout, shout + 3]));
  const shake = shouting ? 11 * (1 - (f - shout) / (quiet - shout)) : 0;
  const finished = f > at + dur + 4;
  const [cx, cy] = cellAt(AMADOU);
  const end = tipOf(NAMES[AMADOU], [cx, cy], 1, lang, nameSize(AMADOU, lang));
  const face: Face0 = shouting
    ? { look: [0, 0], brows: -1, mouth: 'shout', open: 0.5 + 0.5 * Math.sin(f * 1.3), blink: 0 }
    : f < look
      ? { look: [0, 0], brows: -0.7, mouth: 'flat', blink: blinkAt(g, 5) }
      : f < oups
        ? // The chalk, in his own hand.
          { look: [0.95, -0.9], brows: 0.2, mouth: 'flat' }
        : f < at
          ? { look: f < b(4.2) ? [0, 0.1] : [0.8, -0.4], brows: 0.9, worry: 1, mouth: 'wobble', sweat: 1, t: g / 30 }
          : finished
            ? { look: [0, 0.15], brows: 0.8, worry: 1, mouth: 'wobble', sweat: 1, t: g / 30, blink: blinkAt(g, 6) }
            : { look: [0.7, -0.8], brows: 0.6, worry: 1, mouth: 'flat', sweat: 1, t: g / 30 };
  return (
    <AbsoluteFill>
      <StageCam
        shake={shake}
        move={9}
        shots={[
          { at: 0, zoom: 1.05, focus: [540, 900], to: [540, 900] },
          { at: shout + 3, zoom: 1.5, focus: [540, 1312], to: [540, 1150] },
          { at: b(4.3), zoom: 1.56, focus: [540, 1312], to: [540, 1150] },
          { at: at - 1, zoom: 1.75, focus: [cx + 90, cy + 36], to: [lang === 'ar' ? 500 : 520, 700] },
        ]}
      >
        <Classroom>
          <List upTo={RUSH_TO} twice stroke={(i) => (i === AMADOU ? { at, dur } : undefined)} />
        </Classroom>
        <Layer>
          <Choir
            at={step(IN_CLASS, ASIDE, go)}
            g={f < shout ? g : 0}
            act={(i) => ({
              tilt: finished ? (i < 2 ? 4 : -4) : 0,
              drop: shouting ? Math.max(0, 26 * (1 - (f - shout) / 14)) : 0,
              face:
                f < shout
                  ? { look: [i < 2 ? 0.7 : -0.7, -0.1], brows: 0.6, mouth: 'talk', open: 0.3 + 0.7 * Math.abs(Math.sin(f * 0.5 + i * 1.9)) }
                  : finished
                    ? { look: [i < 2 ? 0.9 : -0.9, -0.4], brows: 0.7, mouth: i % 2 ? 'grin' : 'smirk', blush: 0.4, blink: blinkAt(g, i + 2) }
                    : { look: [i < 2 ? 0.9 : -0.9, -0.2], brows: 1, mouth: 'flat', blink: f > quiet ? blinkAt(g, i + 2) : 0 },
            })}
          />
          <Writer pose={pose} squash={wind * 0.05 - (shouting ? 0.035 : 0)} tilt={shouting ? Math.sin(f * 1.9) * 3 : finished ? -6 : f >= look && f < oups ? 5 : 0} face={face} />
        </Layer>
        <ChalkPuff x={end[0]} y={end[1]} at={at + dur} power={1.3} />
      </StageCam>
      <Vignette strength={0.2} />
      <Bubble text={bi(COPY.shout)} at={shout} out={quiet + 2} x={lang === 'ar' ? 40 : 80} y={420} w={lang === 'ar' ? 920 : 850} size={lang === 'ar' ? 132 : 134} shout={410} tip={[540, 985]} />
      <Bubble text={bi(COPY.oups)} at={oups} out={b(4.5)} x={lang === 'ar' ? 160 : 90} y={lang === 'ar' ? 730 : 760} w={330} size={lang === 'ar' ? 84 : 76} tip={[430, 1130]} />
      <Sfx at={shout} name="shout" volume={0.75} />
      {[2.2, 2.7, 3.2].map((k) => (
        <Sfx key={k} at={b(k)} name="tick" volume={0.7} />
      ))}
      <Sfx at={oups} name="pop" volume={0.4} rate={0.8} />
      <Sfx at={at} name="chalk" volume={0.8} length={dur} rate={0.85} />
      <Sfx at={at + dur} name="chalk-tap" volume={0.95} rate={0.85} />
    </AbsoluteFill>
  );
};
