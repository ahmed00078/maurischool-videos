import React from 'react';
import { AbsoluteFill, Composition, Folder, Sequence, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { staticFile } from 'remotion';
import { Figure } from './cast/figure';
import { EXTRAS } from './cast/extras';
import { perform } from './cast/habits';
import * as M from './cast/moves';
import { CAST, EVERYONE, Who } from './cast/people';
import { blend } from './cast/rig';
import { SERIES } from './diary/series';
import { Lang, LangProvider, useBi, useLang } from './lang';
import { EASE_IN_OUT, tween } from './tokens';

/**
 * The cast introduced one by one, each by the gesture that is theirs
 * (cast/habits.ts), then all together; and the same people on one sheet.
 * Nothing here belongs to an episode: it is where a drawing or a movement is
 * judged before a scene uses it.
 */
const W = 1080;
const H = 1920;
const FLOOR = 1322;
const INK = '#1d1a2b';
const EACH = 90;
const ALL = 150;

const Room: React.FC<{ color: string }> = ({ color }) => {
  const wall = blend('#fbefd9', color, 0.13);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <rect width={W} height={H} fill={wall} />
      <circle cx={W / 2} cy={690} r={420} fill={blend(wall, color, 0.2)} />
      <circle cx={W / 2} cy={690} r={336} fill={blend(wall, '#ffffff', 0.4)} />
      <rect y={FLOOR - 46} width={W} height={H} fill={blend(wall, color, 0.34)} />
      <rect y={FLOOR - 52} width={W} height={10} fill="#ffffff" opacity="0.6" />
    </svg>
  );
};

const Mirror: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { rtl } = useLang();
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <g transform={rtl ? `translate(${W} 0) scale(-1 1)` : undefined}>{children}</g>
    </svg>
  );
};

/** A figure doing what it does, standing on (x, y), `s` times its size. */
const Doing: React.FC<{ who: Who; f: number; x: number; y: number; s: number }> = ({ who, f, x, y, s }) => {
  const { person } = CAST[who];
  const { rtl } = useLang();
  const h = React.useMemo(() => perform(who, person.build, { right: rtl ? 'R' : 'L' }), [who, person, rtl]);
  return (
    <g transform={`translate(${x + h.off(f) * s} ${y}) scale(${s})`}>
      <Figure who={person} play={h.play} f={f} holdL={h.holdL} holdR={h.holdR} mirrored={rtl} />
    </g>
  );
};

const Turn: React.FC<{ who: Who; first?: boolean }> = ({ who, first = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bi = useBi();
  const { font, dir, rtl } = useLang();
  const { person, name, role, color } = CAST[who];
  const p = first ? 1 : tween(f, [0, 9], [0, 1], EASE_IN_OUT);
  const card = spring({ frame: f - 12, fps, config: { damping: 13, stiffness: 190 } });
  // children are filmed closer, or they would be lost in the frame
  const s = 1.16 * Math.min(1.42, 1 + (892 / (person.build.hipY + person.build.torso + 210) - 1) * 0.6);
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 ${rtl ? 0 : (1 - p) * 100}% 0 ${rtl ? (1 - p) * 100 : 0}%)` }}>
      <Room color={color} />
      <Mirror>
        <Doing who={who} f={f} x={W / 2} y={FLOOR} s={s} />
      </Mirror>
      <div dir={dir} style={{ position: 'absolute', top: FLOOR + 26, left: 60, right: 60, textAlign: 'center', fontFamily: font, color: INK, scale: String(0.7 + 0.3 * card), opacity: Math.min(1, card * 1.6) }}>
        <div style={{ display: 'inline-block', background: '#fff', borderRadius: 30, padding: rtl ? '8px 54px 20px' : '16px 54px 20px', boxShadow: '0 10px 0 rgba(30,20,60,0.14)' }}>
          <div style={{ fontWeight: 800, fontSize: 68, lineHeight: rtl ? 1.4 : 1.12, color: blend(color, '#120c2c', 0.18) }}>{bi(name)}</div>
          <div style={{ fontWeight: 600, fontSize: 36, lineHeight: 1.3, opacity: 0.8 }}>{bi(role)}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** As on a class photo: the pupils in front, the teacher in the middle, two steps behind them. */
const ROWS: { list: Who[]; y: number; s: number; gap: number }[] = [
  { list: ['mahmoud', 'aissata', 'diallo', 'brahim'], y: FLOOR - 236, s: 0.82, gap: 200 },
  { list: ['pilot', 'khadijetou', 'fatimetou', 'jedda', 'moctar'], y: FLOOR - 22, s: 0.86, gap: 186 },
  { list: ['yahya', 'coumba', 'amadou', 'sidi', 'mariem', 'zahra'], y: FLOOR + 150, s: 0.88, gap: 156 },
];
const Step: React.FC<{ y: number; w: number }> = ({ y, w }) => (
  <g>
    <rect x={(W - w) / 2} y={y + 40} width={w} height={FLOOR + 60 - y} fill="#c98b4e" />
    <rect x={(W - w) / 2 - 10} y={y} width={w + 20} height={46} rx="8" fill="#e2ad6d" />
    <rect x={(W - w) / 2 - 10} y={y + 40} width={w + 20} height={12} rx="6" fill="#a86d36" />
  </g>
);
const Together: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bi = useBi();
  const { font, dir, rtl } = useLang();
  const p = tween(f, [0, 9], [0, 1], EASE_IN_OUT);
  const plays = React.useMemo(
    () =>
      Object.fromEntries(
        ROWS.flatMap((o) => o.list).map((w, i) => {
          const { build } = CAST[w].person;
          const late = 26 + (i % 7) * 5;
          const [r, l] = rtl ? (['R', 'L'] as const) : (['L', 'R'] as const);
          // only those at the ends, with room, wave; nobody's hand goes over a neighbour's face
          const greet: Record<Who, M.Move[]> = {
            mahmoud: [M.wave('L')], aissata: [M.onHip(l), { tilt: -4 }], diallo: [M.tieFix(r)], brahim: [M.wave('R')],
            pilot: [M.crossed], khadijetou: [M.folded, { tilt: 5 }], fatimetou: [M.folded], jedda: [M.laugh], moctar: [M.heart(r)],
            yahya: [{ tilt: -5 }], coumba: [M.folded], amadou: [M.heart(r)], sidi: [M.crossed, { tilt: 4 }], mariem: [M.folded], zahra: [M.wave('R'), M.FACE.laughing, { lid: 1 }],
          };
          const cues: M.Cue[] = [{ at: late, dur: 20, do: [M.FACE.happy, ...greet[w]] }];
          if (w === 'zahra') cues.push({ at: late + 12, dur: 8, do: M.hop(26, 15) });
          return [w, M.act(build, cues, { seed: i * 3 + 1, base: { ...M.FACE.calm, smile: 0.6 } })];
        }),
      ),
    [rtl],
  );
  const row = ({ list, y, s, gap }: (typeof ROWS)[number]) =>
    list.map((w, i) => {
      const rise = spring({ frame: f - 2 - Math.abs(i - (list.length - 1) / 2) * 2, fps, config: { damping: 14, stiffness: 170 } });
      return (
        <g key={w} transform={`translate(${W / 2 + (i - (list.length - 1) / 2) * gap} ${y + (1 - rise) * 260}) scale(${s})`} opacity={Math.min(1, rise * 2)}>
          <Figure who={CAST[w].person} play={plays[w]} f={f} mirrored={rtl} />
        </g>
      );
    });
  const title = spring({ frame: f - 40, fps, config: { damping: 13, stiffness: 170 } });
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 ${rtl ? 0 : (1 - p) * 100}% 0 ${rtl ? (1 - p) * 100 : 0}%)` }}>
      <Room color="#e6a93a" />
      <Mirror>
        {ROWS.map((o, i) => (
          <g key={i} transform={`translate(${W / 2} ${FLOOR + 150}) scale(0.95) translate(${-W / 2} ${-FLOOR - 150})`}>
            {i < 2 ? <Step y={o.y - 26} w={i ? 1010 : 880} /> : null}
            {row(o)}
          </g>
        ))}
      </Mirror>
      <div dir={dir} style={{ position: 'absolute', top: 250, left: 60, right: 140, textAlign: 'center', fontFamily: font, scale: String(0.7 + 0.3 * title), opacity: Math.min(1, title * 1.6) }}>
        <span style={{ display: 'inline-block', background: '#2f3f9e', color: '#fff', fontWeight: 800, fontSize: 52, lineHeight: rtl ? 1.4 : 1.2, borderRadius: 60, padding: rtl ? '10px 46px 18px' : '16px 46px 18px' }}>{bi(SERIES.name)}</span>
      </div>
    </AbsoluteFill>
  );
};

const Meet: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangProvider lang={lang}>
    <AbsoluteFill style={{ background: INK }}>
      {EVERYONE.map((w, i) => (
        // the last one stays under the next until it has slid over it
        <Sequence key={w} from={i * EACH} durationInFrames={EACH + 10} name={w}>
          <Turn who={w} first={i === 0} />
          <Sequence from={12} layout="none"><Audio src={staticFile('shared/sfx/pop.wav')} volume={0.35} /></Sequence>
          {i ? <Audio src={staticFile('shared/sfx/soft-whoosh.wav')} volume={0.3} /> : null}
        </Sequence>
      ))}
      <Sequence from={EVERYONE.length * EACH} durationInFrames={ALL} name="all"><Together /></Sequence>
    </AbsoluteFill>
  </LangProvider>
);

// ── the sheet ──

/** The frame of each one's gesture that says the most in one picture. */
const MOMENT: Partial<Record<Who, number>> = { fatimetou: 76, brahim: 86, aissata: 52, diallo: 44, mahmoud: 80, sidi: 34, coumba: 40, amadou: 30, yahya: 64, mariem: 66, moctar: 84, khadijetou: 40, jedda: 56, zahra: 34, pilot: 46 };
const Sheet: React.FC = () => {
  const cw = 480;
  const ch = 900;
  return (
    <AbsoluteFill style={{ background: '#fbf1de' }}>
      <svg width={2400} height={3400} viewBox="0 0 2400 3400">
        {EVERYONE.map((w, i) => {
          const x = (i % 5) * cw;
          const y = Math.floor(i / 5) * ch;
          const { person, color } = CAST[w];
          const h = perform(w, person.build);
          return (
            <g key={w} transform={`translate(${x} ${y})`}>
              <rect x="10" y="10" width={cw - 20} height={ch - 20} rx="28" fill={blend('#fbf1de', color, 0.17)} />
              <rect x="10" y={ch - 210} width={cw - 20} height="200" rx="28" fill="#fffaf0" />
              <g transform={`translate(${cw / 2} ${ch - 226}) scale(${person.build.hipY > 340 ? 0.7 : 0.8})`}>
                <Figure who={person} play={h.play} f={MOMENT[w] ?? 60} holdL={h.holdL} holdR={h.holdR} />
              </g>
            </g>
          );
        })}
        <rect x="10" y={3 * ch + 10} width="2380" height="680" rx="28" fill="#efe6d3" />
        {EXTRAS.map((e, i) => (
          <g key={i} transform={`translate(${170 + i * 294} ${3 * ch + 652}) scale(0.8)`}>
            <Figure who={e} play={M.still(e.build, { ...M.FACE.calm, smile: 0.3 + (i % 3) * 0.25, yaw: [0.2, -0.25, 0, 0.3, -0.2, 0.15, -0.3, 0][i] }, i + 2)} f={20} />
          </g>
        ))}
      </svg>
      {EVERYONE.map((w, i) => {
        const c = CAST[w];
        return (
          <div key={w} style={{ position: 'absolute', left: (i % 5) * cw + 10, width: cw - 20, top: Math.floor(i / 5) * ch + ch - 206, textAlign: 'center', color: INK }}>
            <LangProvider lang="fr"><Names bi={c.name} role={c.role} color={c.color} /></LangProvider>
            <LangProvider lang="ar"><Names bi={c.name} role={c.role} color={c.color} /></LangProvider>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const Names: React.FC<{ bi: { fr: string; ar: string }; role: { fr: string; ar: string }; color: string }> = ({ bi: name, role, color }) => {
  const bi = useBi();
  const { font, dir, rtl } = useLang();
  return (
    <div dir={dir} style={{ fontFamily: font, lineHeight: rtl ? 1.45 : 1.2, marginTop: rtl ? 0 : 6 }}>
      <span style={{ fontWeight: 800, fontSize: 36, color: blend(color, '#120c2c', 0.2) }}>{bi(name)}</span>
      <div style={{ fontWeight: 600, fontSize: 25, opacity: 0.75, marginTop: rtl ? -6 : 0 }}>{bi(role)}</div>
    </div>
  );
};

export const KitMeetCompositions: React.FC = () => (
  <Folder name="Meet">
    <Composition id="Cast-Meet-FR" component={Meet} width={W} height={H} fps={30} durationInFrames={EVERYONE.length * EACH + ALL} defaultProps={{ lang: 'fr' as const }} />
    <Composition id="Cast-Meet-AR" component={Meet} width={W} height={H} fps={30} durationInFrames={EVERYONE.length * EACH + ALL} defaultProps={{ lang: 'ar' as const }} />
    <Composition id="Cast-Sheet" component={Sheet} width={2400} height={3400} fps={30} durationInFrames={1} />
  </Folder>
);
