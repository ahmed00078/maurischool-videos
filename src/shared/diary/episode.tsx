import React from 'react';
import { Audio } from '@remotion/media';
import { AbsoluteFill, Composition, Folder, Freeze, interpolate, Sequence, staticFile } from 'remotion';
import { LeadContext, MarksContext, StoryClock, TimedScene, totalFrames } from '../beat';
import { Grain, SafeZones } from '../fx';
import { PORTRAIT } from '../formats';
import { Lang, LangProvider } from '../lang';
import { SoundContext, useSilent } from '../sound';
import { BEAT, FPS } from '../tokens';
import { DiaryContext } from './marks';
import { EPISODES } from './series';

/**
 * One episode of « Le journal de Mme Fatimetou », assembled: its scenes on its
 * timeline, the music, and its compositions. An episode is a copy.ts, a
 * timeline.json, its scenes and a call to makeDiaryEpisode.
 *
 * The first scene's frame 0 is the cover, drawn as such: nothing is laid over
 * it. The last scene turns its page onto that same frame, so the video loops.
 */
export type DiaryDef<Id extends string> = {
  number: number;
  scenes: Record<Id, React.FC>;
  timelineFor: (lang: Lang | 'base') => TimedScene<Id>[];
  /** Under public/, synthesized on the timeline by scripts/<video>/make-music.mjs. */
  music: string;
};

export type DiaryProps = {
  lang: Lang;
  /** Draw the Reels/TikTok interface zones on top, for layout checks. */
  safeZones: boolean;
  /** Music level. */
  music: number;
};

const Root: React.FC<{ number: number; lang: Lang; children: React.ReactNode }> = ({ number, lang, children }) => (
  <DiaryContext.Provider value={EPISODES[number]}>
    <LangProvider lang={lang}>
      <AbsoluteFill style={{ background: '#f0d2a0', overflow: 'hidden' }}>{children}</AbsoluteFill>
    </LangProvider>
  </DiaryContext.Provider>
);

/** A scene held on its first frame, silent: the cover, and what the last page turns onto. */
export const FirstFrame: React.FC<{ scene: React.FC }> = ({ scene: Scene }) => (
  <SoundContext.Provider value={{ silent: true }}>
    <StoryClock.Provider value={0}>
      <LeadContext.Provider value={0}>
        <Freeze frame={0}>
          <Scene />
        </Freeze>
      </LeadContext.Provider>
    </StoryClock.Provider>
  </SoundContext.Provider>
);

export const makeDiaryEpisode = <Id extends string>(def: DiaryDef<Id>) => {
  const { number, scenes, timelineFor, music: musicFile } = def;
  const Hook: React.FC = scenes[timelineFor('base')[0].id];

  /** A scene at its place on the video's clock. */
  const Placed: React.FC<{ s: TimedScene<Id> }> = ({ s }) => {
    const Scene: React.FC = scenes[s.id];
    return (
      <StoryClock.Provider value={s.cutBeat * BEAT}>
        <LeadContext.Provider value={s.lead}>
          <MarksContext.Provider value={s.marks}>
            <Scene />
          </MarksContext.Provider>
        </LeadContext.Provider>
      </StoryClock.Provider>
    );
  };

  const Cover: React.FC<{ lang: Lang }> = ({ lang }) => (
    <Root number={number} lang={lang}>
      <FirstFrame scene={Hook} />
    </Root>
  );

  const Video: React.FC<DiaryProps> = ({ lang, safeZones, music }) => {
    const timeline = timelineFor(lang);
    const total = totalFrames(timeline);
    const silent = useSilent();
    return (
      <Root number={number} lang={lang}>
        {timeline.map((s) => (
          <Sequence key={s.id} name={s.id} from={s.cutBeat * BEAT} durationInFrames={s.frames}>
            <Placed s={s} />
          </Sequence>
        ))}
        <Grain opacity={0.05} />
        <SafeZones show={safeZones} />
        {silent || music === 0 ? null : (
          // Barely a fade at either end: the music's last beat runs into its first.
          <Audio src={staticFile(musicFile)} volume={(f) => interpolate(f, [0, 2, total - 3, total], [0, music, music, 0], { extrapolateRight: 'clamp' })} />
        )}
      </Root>
    );
  };

  /** One scene alone, for Studio and stills, at its place on the video's clock. */
  const SceneAlone: React.FC<{ id: Id; lang: Lang }> = ({ id, lang }) => (
    <Root number={number} lang={lang}>
      <Placed s={timelineFor(lang).find((x) => x.id === id)!} />
    </Root>
  );

  /**
   *   <prefix>-FR/AR          the published cuts, the cover on frame 0
   *   <prefix>-FR/AR-Check    the same with the Reels/TikTok zones drawn
   *   <prefix>-Cover-FR/AR    the cover as a still
   *   <prefix>-<scene>        each scene alone, in French
   */
  const Compositions: React.FC<{ prefix: string; folder: string }> = ({ prefix, folder }) => {
    const base = timelineFor('base');
    const cuts: { id: string; props: DiaryProps }[] = [
      { id: `${prefix}-FR`, props: { lang: 'fr', safeZones: false, music: 0.6 } },
      { id: `${prefix}-AR`, props: { lang: 'ar', safeZones: false, music: 0.6 } },
      { id: `${prefix}-FR-Check`, props: { lang: 'fr', safeZones: true, music: 0.6 } },
      { id: `${prefix}-AR-Check`, props: { lang: 'ar', safeZones: true, music: 0.6 } },
    ];
    return (
      <Folder name={folder}>
        {cuts.map((c) => (
          <Composition key={c.id} id={c.id} component={Video} {...PORTRAIT} fps={FPS} durationInFrames={totalFrames(timelineFor(c.props.lang))} defaultProps={c.props} />
        ))}
        {(['fr', 'ar'] as Lang[]).map((lang) => (
          <Composition key={lang} id={`${prefix}-Cover-${lang.toUpperCase()}`} component={Cover} {...PORTRAIT} fps={FPS} durationInFrames={totalFrames(base)} defaultProps={{ lang }} />
        ))}
        <Folder name={`${folder}-scenes`}>
          {base.map((s) => (
            <Composition
              key={s.id}
              id={`${prefix}-${s.id}`}
              component={SceneAlone as React.FC<{ id: string; lang: Lang }>}
              {...PORTRAIT}
              fps={FPS}
              durationInFrames={s.frames}
              defaultProps={{ id: s.id as string, lang: 'fr' as Lang }}
            />
          ))}
        </Folder>
      </Folder>
    );
  };

  return { Video, Cover, SceneAlone, Compositions };
};
