import React from 'react';
import { AbsoluteFill, Composition, Folder, useCurrentFrame } from 'remotion';
import { Figure, FigureProps } from './cast/figure';
import { CAST, EVERYONE, Who } from './cast/people';
import * as M from './cast/moves';
import * as P from './cast/props';
import { perform } from './cast/habits';
import { Pose, REST } from './cast/rig';

const hold = (p: Partial<Pose>) => () => ({ ...REST, ...p });

const Lineup: React.FC<{ who: Who[]; s: number; gap: number; y: number; poses?: Partial<Pose>[] }> = ({ who, s, gap, y, poses = [{ smile: 0.45 }] }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#f3e7d2' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {who.map((w, i) => (
          <g key={w} transform={`translate(${960 + (i - (who.length - 1) / 2) * gap} ${y}) scale(${s})`}>
            <Figure who={CAST[w].person} play={hold(poses[i % poses.length])} f={f} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Every gesture once, on somebody: the check that none of them breaks an arm. */
type Bit = { who: Who; cues: M.Cue[]; props?: Partial<FigureProps> };
const G = (...m: M.Move[][]): M.Cue[] => m.map((d, i) => ({ at: 4 + i * 24, do: d }));
const BITS: Bit[] = [
  { who: 'fatimetou', cues: G([M.wave('R'), M.FACE.happy]) },
  { who: 'coumba', cues: G([M.raise('R'), M.FACE.happy]) },
  { who: 'mariem', cues: G([M.hush('R')]) },
  { who: 'amadou', cues: G([M.read('L')]), props: { holdL: P.list } },
  { who: 'sidi', cues: G([M.shrug]) },
  { who: 'yahya', cues: G([M.yawn('R')]) },
  { who: 'diallo', cues: G([M.onHip('L'), M.beat('R'), M.say()]) },
  { who: 'brahim', cues: G([M.hug('L'), M.specs('R')]), props: { holdL: P.register } },
  { who: 'mahmoud', cues: G([M.sip('R', 60), M.lounge('L')]), props: { holdR: P.tea } },
  { who: 'aissata', cues: G([M.beatIn('R'), M.say(), M.onHip('L')]) },
  { who: 'moctar', cues: G([M.daraaToss('R'), M.FACE.proud]) },
  { who: 'khadijetou', cues: G([M.veil('R')]), props: { holdL: P.handbag('#7d4a2c') } },
  { who: 'jedda', cues: G([M.show('R'), M.FACE.proud]), props: { holdR: P.oldBook } },
  { who: 'zahra', cues: G([M.laugh, M.cover('R')]) },
  { who: 'pilot', cues: G([M.crossed, M.FACE.proud]) },
  { who: 'sidi', cues: G([M.startle]) },
  { who: 'coumba', cues: G([M.think('R')]) },
  { who: 'amadou', cues: G([M.write('R')]), props: { holdR: P.chalk } },
  { who: 'fatimetou', cues: G([M.hug('L'), M.think('R')]), props: { holdL: P.diary, holdR: P.redPen } },
  { who: 'diallo', cues: G([M.point('R'), M.FACE.stern]) },
  { who: 'yahya', cues: G([M.sit, M.FACE.sleepy]) },
];
const Gestures: React.FC<{ from: number; n?: number; s?: number; y?: number }> = ({ from, n = 7, s = 0.98, y = 1000 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#f3e7d2' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {BITS.slice(from, from + n).map((b, i) => {
          const { person } = CAST[b.who];
          return (
            <g key={i} transform={`translate(${(1920 / n) * (i + 0.5)} ${y}) scale(${s})`}>
              <Figure who={person} play={M.act(person.build, b.cues, { seed: i + 1, base: M.FACE.calm })} f={f} {...b.props} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
/** One gesture after another as a strip of moments: what a still cannot show. The frame picks the bits. */
const Strip: React.FC<{ rows?: number; every?: number; cols?: number; s?: number; from?: number }> = ({ rows = 3, every = 4, cols = 11, s = 0.39, from = 4 }) => {
  const f = useCurrentFrame();
  const bits = BITS; // cues are functions: they cannot travel as props
  return (
    <AbsoluteFill style={{ background: '#f3e7d2' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {bits.slice(f * rows, f * rows + rows).map((b, r) => {
          const { person } = CAST[b.who];
          const play = M.act(person.build, b.cues, { seed: r + 1, base: M.FACE.calm });
          return Array.from({ length: cols }, (_, c) => (
            <g key={`${r}${c}`} transform={`translate(${(1920 / cols) * (c + 0.5)} ${(1080 / rows) * (r + 1) - 12}) scale(${s})`}>
              <Figure who={person} play={play} f={from + c * every} {...b.props} />
            </g>
          ));
        })}
      </svg>
    </AbsoluteFill>
  );
};
const Walks: React.FC<{ who: Who[]; dir: 1 | -1 }> = ({ who, dir }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#f3e7d2' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {who.map((w, i) => {
          const { person } = CAST[w];
          return (
            <g key={w} transform={`translate(${200 + i * 380} 1000) scale(1.05)`}>
              <Figure who={person} play={M.act(person.build, [], { seed: i + 1, base: (t, b) => ({ ...M.FACE.calm, ...(M.walk(dir) as (t: number, b: typeof person.build) => Partial<Pose>)(t, b) }) })} f={f} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
/** Everyone's own gesture (habits.ts), three people a frame, a moment every eight frames. */
const Habits: React.FC = () => {
  const f = useCurrentFrame();
  const cols = 12;
  return (
    <AbsoluteFill style={{ background: '#f3e7d2' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {EVERYONE.slice(f * 3, f * 3 + 3).map((w, r) => {
          const h = perform(w, CAST[w].person.build);
          const { play, off } = h;
          return Array.from({ length: cols }, (_, c) => {
            const t = c * 8;
            return (
              <g key={`${r}${c}`} transform={`translate(${160 * (c + 0.5) + Math.max(-60, off(t) * 0.38)} ${360 * (r + 1) - 12}) scale(0.38)`}>
                <Figure who={CAST[w].person} play={play} f={t} holdL={h.holdL} holdR={h.holdR} />
              </g>
            );
          });
        })}
      </svg>
    </AbsoluteFill>
  );
};


export const KitFiguresCompositions: React.FC = () => (
  <Folder name="Cast">
    {[0, 5, 10].map((n) => (
      <React.Fragment key={n}>
        <Composition id={`Cast-Row-${n}`} component={Lineup} width={1920} height={1080} fps={30} durationInFrames={120} defaultProps={{ who: EVERYONE.slice(n, n + 5), s: 1.08, gap: 370, y: 1010 }} />
        <Composition id={`Cast-Heads-${n}`} component={Lineup} width={1920} height={1080} fps={30} durationInFrames={120} defaultProps={{ who: EVERYONE.slice(n, n + 5), s: 1.7, gap: 370, y: n === 5 ? 1330 : 1660, poses: [{ smile: 0.5 }, { smile: 0.8, yaw: 0.45, open: 0.5 }, { yaw: -0.5, smile: 0.2, brow: 0.6 }] }} />
      </React.Fragment>
    ))}
    {[0, 7, 14].map((n) => <Composition key={n} id={`Cast-Gestures-${n}`} component={Gestures} width={1920} height={1080} fps={30} durationInFrames={120} defaultProps={{ from: n }} />)}
    <Composition id="Cast-Close" component={Gestures} width={1920} height={1080} fps={30} durationInFrames={120} defaultProps={{ from: 0, n: 4, s: 1.75, y: 1400 }} />
    <Composition id="Cast-Close-2" component={Gestures} width={1920} height={1080} fps={30} durationInFrames={120} defaultProps={{ from: 7, n: 4, s: 1.4, y: 1330 }} />
    <Composition id="Cast-Close-3" component={Gestures} width={1920} height={1080} fps={30} durationInFrames={120} defaultProps={{ from: 14, n: 5, s: 1.4, y: 1330 }} />
    <Composition id="Cast-Strip" component={Strip} width={1920} height={1080} fps={30} durationInFrames={20} />
    <Composition id="Cast-Habits" component={Habits} width={1920} height={1080} fps={30} durationInFrames={5} />
    <Composition id="Cast-Walk-1" component={Walks} width={1920} height={1080} fps={30} durationInFrames={120} defaultProps={{ who: ['diallo', 'fatimetou', 'moctar', 'coumba', 'zahra'] as Who[], dir: 1 as const }} />
    <Composition id="Cast-Walk-2" component={Walks} width={1920} height={1080} fps={30} durationInFrames={120} defaultProps={{ who: ['sidi', 'aissata', 'brahim', 'yahya', 'jedda'] as Who[], dir: -1 as const }} />
  </Folder>
);
