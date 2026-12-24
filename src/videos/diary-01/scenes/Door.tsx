import React from 'react';
import { AbsoluteFill, interpolate, spring } from 'remotion';
import { useBeat } from '../../../shared/beat';
import { Teacher, Yahya } from '../../../shared/diary/cast';
import { ON_WALL } from '../../../shared/diary/marks';
import { blinkAt, breathAt, Bubble, cellAt, ChalkPuff, Classroom, Layer, Puppet, speak, StageCam, tipOf, useClock } from '../../../shared/diary/stage';
import { Shot, Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx, Top } from '../../../shared/rig';
import { clamp, EASE_IN_OUT, tween } from '../../../shared/tokens';
import { Headline } from '../../../shared/ui/Headline';
import type { Face } from '../../../shared/ui/people';
import { AMADOU, COPY, NAMES, YAHYA } from '../copy';
import { AMADOU_S, ASIDE, between, bodyFor, Choir, List, nameSize, PHOTO, Pose, writing, Writer, yahyaPos } from '../stage';

type Pt = [number, number];

/** The end of the board on one side, the doorway on the other. */
const DOORWAY: Shot = { at: 0, zoom: 1, focus: [1170, 960], to: [540, 960] };

/** Amadou after his own name went up: beside it, the chalk out of sight. */
const useHidden = (): Pose => {
  const { lang } = useLang();
  const p = writing(AMADOU, 1, lang);
  return { body: [Math.min(p.body[0], 610), p.body[1] - 20], turn: 1 };
};

/** Everyone still, eyes on the door. */
const still = (g: number, i: number, face: Face = {}): { face: Face } => ({
  face: { look: [0.95, -0.35], brows: 0.8, worry: 0.4, mouth: 'flat', blink: blinkAt(g, i + 2), ...face },
});

/** The teacher is back. She is not angry: she reads the board, all of it, and finds it useful. */
export const DoorScene: React.FC = () => {
  const { f, g, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang } = useLang();
  const hidden = useHidden();
  const [cx, cy] = cellAt(AMADOU);
  // Two steps in from the courtyard, growing as she comes.
  const come = tween(f, [b(0.5), b(1.7)], [0, 1], EASE_IN_OUT);
  const step = Math.abs(Math.sin(come * Math.PI * 2)) * 16;
  const x = 1190 + (1085 - 1190) * come;
  const y = 930 + (700 - 930) * come - step;
  const s = 0.86 + (1.45 - 0.86) * come;
  const saying = [b(3.4), b(5)] as const;
  // Column by column, down the board.
  const scan: [number, number][] = [
    [b(1.8), 0],
    [b(2.1), 1],
    [b(2.4), 2],
    [b(2.7), 3],
  ];
  const line = scan.filter(([at]) => f >= at).length;
  const reading: Pt = [line % 2 ? -0.95 : -0.6, [-0.2, -0.7, -0.35, 0, 0.35][line]];
  const nod = tween(f, [b(3), b(3.2)]) * (1 - tween(f, [b(3.2), b(3.5)]));
  const face = speak(
    f,
    ...saying,
    f < b(1.7)
      ? { look: [-0.5, 0], blink: 0.12, brows: 0.3, mouth: 'smile' }
      : f < saying[0]
        ? { look: reading, blink: Math.max(0.18, nod * 0.95), brows: 0.5, mouth: 'flat' }
        : { look: [-0.7, 0.2], blink: Math.max(0.25, blinkAt(g, 8)), brows: 0.6, mouth: 'smirk' },
    { look: [-0.7, 0.1], blink: 0.22, brows: 0.5 },
  );
  // She takes out her phone: the next shot is what is on it.
  const phone = f >= b(5.7);
  const out = tween(f, [b(5.7), b(6.3)]);
  const push = tween(f, [b(6.3), b(7)], [0, 1], (t) => t * t);
  return (
    <AbsoluteFill>
      <StageCam
        move={14}
        shots={[
          { at: 0, zoom: 1.75, focus: [cx + 90, cy + 36], to: [lang === 'ar' ? 500 : 520, 700] },
          { ...DOORWAY, at: 15 },
          { ...DOORWAY, at: b(6.3) },
          { at: b(7), zoom: 1.5, focus: [1430, 1560], to: [560, 1150] },
        ]}
      >
        <Classroom door={tween(f, [4, 18], [0, 1], EASE_IN_OUT)}>
          <List upTo={AMADOU + 1} twice />
        </Classroom>
        <Layer>
          <Puppet x={x} y={y + breathAt(g, 6, 4) * come} s={s} opacity={tween(f, [8, 14])}>
            <Teacher diary={!phone} phone={phone} face={phone ? { look: [0, 0.9], blink: 0.35, brows: 0.4, mouth: 'smile' } : face} tilt={nod * 3 + (phone ? 4 * out : 0)} />
          </Puppet>
          <Choir at={ASIDE} g={g} act={(i) => still(g, i)} />
          <Writer pose={{ ...hidden, body: [hidden.body[0], hidden.body[1] + breathAt(g, 3, 3)] }} tilt={-3} face={{ look: f > saying[1] ? [0.5, 0.4] : [0.95, -0.45], brows: 0.9, worry: 1, mouth: f > saying[0] + 8 ? 'wobble' : 'flat', sweat: 1, t: g / 30, blink: blinkAt(g, 5) }} />
        </Layer>
      </StageCam>
      <Vignette strength={0.18} />
      <AbsoluteFill style={{ background: '#eaf0ff', opacity: push * 0.85 }} />
      <Bubble text={bi(COPY.perfect)} at={b(3.3)} out={b(5.6)} x={250} y={lang === 'ar' ? 470 : 440} w={680} size={lang === 'ar' ? 70 : 72} tip={[690, 880]} />
      <Sfx at={2} name="door-open" volume={0.7} />
      <Sfx at={b(3.3)} name="pop" volume={0.45} />
      <Sfx at={b(5.7)} name="soft-whoosh" volume={0.45} />
    </AbsoluteFill>
  );
};

/** Yahya, late, out of breath. He looks for his name, and it is not there. */
export const YahyaScene: React.FC = () => {
  const { f, g, fps } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang } = useLang();
  const hidden = useHidden();
  // He skids in and stops leaning back.
  const slide = spring({ frame: f - 1, fps, config: { damping: 12, stiffness: 120, mass: 0.9 } });
  const x = 1085 + (1 - slide) * 760;
  const saying = [b(2.8), b(4.7)] as const;
  const panting = f < b(2.3);
  const pant = panting ? Math.sin(f * 0.62) : 0;
  const hop = [b(2.8), b(3.7), b(4.6)].reduce((h, at) => h + (f >= at && f < at + 11 ? Math.sin(((f - at) / 11) * Math.PI) * 60 : 0), 0);
  const line = [b(1.3), b(1.55), b(1.8), b(2.05)].filter((at) => f >= at).length;
  const face = speak(
    f,
    ...saying,
    panting
      ? { look: line ? [line % 2 ? -0.95 : -0.55, [-0.2, -0.7, -0.3, 0.1, 0.5][line]] : [-0.6, 0.1], blink: line ? 0 : 0.2, brows: line ? 0.6 : 0.2, mouth: 'talk', open: 0.45 + 0.35 * pant, sweat: 1, t: g / 30 }
      : f < saying[0]
        ? { look: [-0.8, 0.2], brows: 1, mouth: 'o', sweat: 1, t: g / 30 }
        : { look: [0, 0], brows: 0.9, blink: 0.1 + 0.9 * blinkAt(g, 3), mouth: 'grin', blush: 0.6, sweat: 0.6, t: g / 30 },
    { look: [-0.2, -0.1], brows: 1, blush: 0.5, sweat: 0.8, t: g / 30 },
  );
  // Amadou has heard every word of it.
  const heard = b(4.9);
  const raise = tween(f, [b(5.4), b(6)], [0, 1], EASE_IN_OUT);
  const [bx, by] = hidden.body;
  const pose: Pose = { body: [bx, by + breathAt(g, 3, 3)], tip: raise > 0 ? [bx + 352 * AMADOU_S, by + (620 - 470 * raise) * AMADOU_S] : undefined, turn: 1 };
  return (
    <AbsoluteFill>
      <StageCam move={16} shake={f > 3 && f < 13 ? (13 - f) * 0.7 : 0} shots={[DOORWAY, { ...DOORWAY, at: b(5) }, { at: b(6.2), zoom: 1.12, focus: [1000, 1200], to: [500, 1180] }]}>
        <Classroom door={1}>
          <List upTo={AMADOU + 1} twice />
        </Classroom>
        <Layer>
          <Puppet x={x} y={830 - hop + pant * 9 + (panting ? 0 : breathAt(g, 3, 4))} s={1.3} lean={(1 - slide) * 16} squash={(1 - slide) * -0.05 + (hop > 0 ? -0.03 : pant * 0.012)}>
            <Yahya bag face={face} tilt={line && panting ? -7 : f > saying[0] ? Math.sin(f * 0.35) * 5 : -4} />
          </Puppet>
          <Choir at={ASIDE} g={g} act={(i) => still(g, i, f > heard + 6 ? { look: [-0.95, -0.2], mouth: 'smirk', brows: 0.8, worry: 0 } : {})} />
          <Writer
            pose={pose}
            tilt={f > heard ? 5 : -2}
            face={f > heard ? { look: f > b(6.1) ? [0, 0.05] : [0.95, -0.2], brows: f > b(6.1) ? 0.6 : -0.7, blink: f > b(6.1) ? 0.4 : 0.25, mouth: 'smirk' } : { look: [0.95, -0.35], brows: 0.6, worry: 0.6, mouth: 'flat', blink: blinkAt(g, 5) }}
          />
        </Layer>
      </StageCam>
      <Vignette strength={0.18} />
      <Bubble text={bi(COPY.saved)} at={b(2.6)} out={b(5.2)} x={250} y={lang === 'ar' ? 440 : 430} w={680} size={lang === 'ar' ? 66 : 68} tip={[710, 960]} />
      <Sfx at={0} name="whoosh" volume={0.7} />
      <Sfx at={2} name="door-open" volume={0.5} rate={1.3} />
      <Sfx at={b(2.6)} name="pop" volume={0.5} />
      <Sfx at={b(5.9)} name="chalk-tap" volume={0.6} />
    </AbsoluteFill>
  );
};

/** He has talked: his name goes up as well, squeezed in the last corner. The list is the whole class. */
export const FullScene: React.FC = () => {
  const { f, g } = useClock();
  const b = useBeat();
  const bi = useBi();
  const { lang } = useLang();
  const at = b(0.5);
  const dur = 14;
  const p = interpolate(f, [at, at + dur], [0, 1], clamp);
  const pos = yahyaPos(lang);
  const size = nameSize(YAHYA, lang);
  const tip = (t: number): Pt => {
    const [x, y] = tipOf(NAMES[YAHYA], pos, t, lang, size);
    return [x, y - 6 * t];
  };
  const end = tip(1);
  const own = writing(AMADOU, 1, lang);
  const stand: Pose = { body: bodyFor(end, 1), tip: tip(p), turn: 1 };
  // The camera pulls back on the whole class: everyone squeezes in, for once nobody is missing.
  const group = tween(f, [b(1.6), b(2.7)], [0, 1], EASE_IN_OUT);
  const photo: Pose = { body: [616, 1106], tip: [616 + 330 * AMADOU_S, 1106 + 640 * AMADOU_S], turn: 1 };
  const pose = group > 0 ? between(stand, photo, group) : p > 0 ? stand : between({ ...own, turn: 1 }, { ...stand, tip: tip(0) }, tween(f, [0, at], [0, 1], EASE_IN_OUT));
  const done = at + dur;
  const seen = f > at + 7;
  // He writes in front of Yahya, then poses behind him: the arm must not cross his face.
  const writer = (
    <Writer pose={{ ...pose, body: [pose.body[0], pose.body[1] + breathAt(g, 3, 3)] }} tilt={-3} face={{ look: f < done ? [0.8, -0.7] : [0, 0.05], brows: f < done ? -0.8 : 0.5, blink: f < done ? 0 : Math.max(0.35, blinkAt(g, 5)), mouth: f < done ? 'flat' : 'smirk' }} />
  );
  return (
    <AbsoluteFill>
      <StageCam move={16} shots={[{ at: 0, zoom: 1.55, focus: [950, 1160], to: [470, 760] }, { at: b(1.6), zoom: 1.55, focus: [950, 1160], to: [470, 760] }, { at: b(2.7), zoom: 0.98, focus: [540, 430], to: [540, 460] }]}>
        <Classroom door={1}>
          <List upTo={AMADOU + 1} twice stroke={(i) => (i === YAHYA ? { at, dur } : undefined)} />
        </Classroom>
        <Layer>
          <Choir at={PHOTO} g={g} act={(i) => ({ tilt: Math.sin(g * 0.12 + i) * 3, face: { look: f < b(2.2) ? [i < 2 ? 0.95 : 0.9, -0.3] : [0, 0], brows: 0.7, mouth: 'grin', blush: 0.4, blink: blinkAt(g, i + 2) } })} />
          {group > 0 ? writer : null}
          <Puppet x={1000 - 212 * group} y={1040 + 74 * group + breathAt(g, 5, 4)} s={1.02 - 0.09 * group}>
            <Yahya bag tilt={seen ? -8 : 4} face={!seen ? { look: [0, 0], mouth: 'grin', brows: 0.8 } : f < done + 4 ? { look: [-0.95, -0.7], brows: 1, mouth: 'o' } : { look: f < b(2.2) ? [-0.9, -0.5] : [0, 0.1], brows: 0.1, blink: f < b(2) ? 0.2 : 0.55, mouth: 'flat' }} />
          </Puppet>
          {group > 0 ? null : writer}
        </Layer>
        <ChalkPuff x={end[0]} y={end[1]} at={done} />
      </StageCam>
      <Vignette strength={0.16} />
      <Top style={{ top: lang === 'ar' ? 290 : 232 }}>
        <Headline text={bi(COPY.full)} at={b(2.5)} size={lang === 'ar' ? 72 : 88} {...ON_WALL} />
      </Top>
      <Sfx at={at} name="chalk" volume={0.8} length={dur} rate={1.1} />
      <Sfx at={done} name="chalk-tap" volume={0.9} />
      <Sfx at={b(2.6)} name="ding" volume={0.4} />
    </AbsoluteFill>
  );
};
