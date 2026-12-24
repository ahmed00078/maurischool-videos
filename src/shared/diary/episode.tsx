import React, { createContext, useContext } from 'react';
import { Audio } from '@remotion/media';
import { AbsoluteFill, Composition, Folder, Freeze, interpolate, Sequence, staticFile } from 'remotion';
import { LeadContext, MarksContext, speechWindows, StoryClock, TimedScene, totalFrames, VoiceFile } from '../beat';
import { Grain, SafeZones } from '../fx';
import { PORTRAIT } from '../formats';
import { Lang, LangProvider } from '../lang';
import { SoundContext, useSilent } from '../sound';
import { BEAT, FPS } from '../tokens';
import { DiaryContext } from './marks';
import { Narration } from './narrator';
import { SceneScript, ScriptFile, scriptTimeline } from './script';
import { EPISODES } from './series';

/**
 * One episode of « Le journal de Mme Fatimetou », assembled: its scenes on the
 * timeline its voice gives it, the narrator's strips, the voices, the music
 * dipping under them, and its compositions. An episode is a script.json, a
 * copy.ts, its scenes and a call to makeDiaryEpisode.
 *
 * The first scene's frame 0 is the cover, drawn as such: nothing is laid over
 * it. The last scene turns its page onto that same frame, so the video loops.
 */
export type DiaryDef<Id extends string> = {
  number: number;
  scenes: Record<Id, React.FC>;
  script: ScriptFile;
  /** voice.<lang>.json, as scripts/diary/lay-voice.mjs writes them. */
  voices: Record<Lang, VoiceFile>;
  /** Under public/, one per language, synthesized on its timeline by scripts/<video>/make-music.mjs. */
  music: Record<Lang, string>;
};

/** How much of the music is left under a voice. */
const DUCK = 0.28;
/** How far down the music is at a frame, 0 to 1: it is down before the line starts, and comes back slower. */
const under = (f: number, windows: readonly (readonly [number, number])[]) =>
  Math.max(0, ...windows.map(([a, b]) => interpolate(f, [a - 7, a, b + 4, b + 18], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })));

export type DiaryProps = {
  lang: Lang;
  /** Draw the Reels/TikTok interface zones on top, for layout checks. */
  safeZones: boolean;
  /** Music level. */
  music: number;
};

const None: React.FC = () => null;
const Root: React.FC<{ number: number; lang: Lang; first?: React.FC<{ lang: Lang }>; children: React.ReactNode }> = ({ number, lang, first: First, children }) => {
  const Onto = React.useMemo<React.FC>(() => (First ? () => <First lang={lang} /> : None), [First, lang]);
  return (
    <DiaryContext.Provider value={EPISODES[number]}>
      <LangProvider lang={lang}>
        <TurnsOnto.Provider value={Onto}>
          <AbsoluteFill style={{ background: '#f0d2a0', overflow: 'hidden' }}>{children}</AbsoluteFill>
        </TurnsOnto.Provider>
      </LangProvider>
    </DiaryContext.Provider>
  );
};

/** The film's first frame, for the last page to turn onto. */
const TurnsOnto = createContext<React.FC>(() => null);
export const NextPage: React.FC = () => {
  const First = useContext(TurnsOnto);
  return <First />;
};

/** A scene held on its first frame, silent. */
const FirstFrame: React.FC<{ scene: React.FC; at: Pick<TimedScene, 'marks'>; script: ScriptFile['scenes'][number] }> = ({ scene: Scene, at, script }) => (
  <SoundContext.Provider value={{ silent: true }}>
    <StoryClock.Provider value={0}>
      <LeadContext.Provider value={0}>
        <MarksContext.Provider value={at.marks}>
          <SceneScript.Provider value={script}>
            <Freeze frame={0}>
              <Scene />
            </Freeze>
          </SceneScript.Provider>
        </MarksContext.Provider>
      </LeadContext.Provider>
    </StoryClock.Provider>
  </SoundContext.Provider>
);

export const makeDiaryEpisode = <Id extends string>(def: DiaryDef<Id>) => {
  const { number, scenes, script, music: musicFile } = def;
  const timelineFor = scriptTimeline<Id>(script, def.voices);
  const Hook: React.FC = scenes[timelineFor('base')[0].id];

  /** A scene at its place on the video's clock. */
  const Placed: React.FC<{ s: TimedScene<Id> }> = ({ s }) => {
    const Scene: React.FC = scenes[s.id];
    return (
      <StoryClock.Provider value={s.cutBeat * BEAT}>
        <LeadContext.Provider value={s.lead}>
          <MarksContext.Provider value={{ ...s.marks, cut: s.beats }}>
            <SceneScript.Provider value={script.scenes.find((x) => x.id === s.id)!}>
              <Scene />
              <Narration />
            </SceneScript.Provider>
          </MarksContext.Provider>
        </LeadContext.Provider>
      </StoryClock.Provider>
    );
  };

  const First: React.FC<{ lang: Lang }> = ({ lang }) => <FirstFrame scene={Hook} at={timelineFor(lang)[0]} script={script.scenes[0]} />;
  const Cover: React.FC<{ lang: Lang }> = ({ lang }) => (
    <Root number={number} lang={lang}>
      <First lang={lang} />
    </Root>
  );

  /** What is said in a scene, each line from its own file. */
  const Voices: React.FC<{ s: TimedScene<Id> }> = ({ s }) => (
    <>
      {(s.lines ?? []).map((l) => (
        <Sequence key={l.src} from={Math.max(0, s.lead + Math.round(l.offsetSeconds * FPS))} layout="none" name={`voice ${l.src.split('/').pop()}`}>
          <Audio src={staticFile(l.src)} />
        </Sequence>
      ))}
    </>
  );

  const Video: React.FC<DiaryProps> = ({ lang, safeZones, music }) => {
    const timeline = timelineFor(lang);
    const total = totalFrames(timeline);
    const silent = useSilent();
    const windows = speechWindows(timeline);
    return (
      <Root number={number} lang={lang} first={First}>
        {timeline.map((s) => (
          <Sequence key={s.id} name={s.id} from={s.cutBeat * BEAT} durationInFrames={s.frames}>
            <Placed s={s} />
            {silent ? null : <Voices s={s} />}
          </Sequence>
        ))}
        <Grain opacity={0.05} />
        <SafeZones show={safeZones} />
        {silent || music === 0 ? null : (
          // Barely a fade at either end: the music's last beat runs into its first.
          <Audio src={staticFile(musicFile[lang])} volume={(f) => interpolate(f, [0, 2, total - 3, total], [0, music, music, 0], { extrapolateRight: 'clamp' }) * (1 - (1 - DUCK) * under(f, windows))} />
        )}
      </Root>
    );
  };

  /** One scene alone, for Studio and stills, at its place on the video's clock. */
  const SceneAlone: React.FC<{ id: Id; lang: Lang }> = ({ id, lang }) => (
    <Root number={number} lang={lang} first={First}>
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
