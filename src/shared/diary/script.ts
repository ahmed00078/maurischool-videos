import { createContext, useContext } from 'react';
import { buildTimeline, TimedScene, useBeat, useMarks, VoiceFile } from '../beat';
import type { Bi, Lang } from '../lang';

/**
 * An episode's script.json: everything said in it, in order. The narrator's
 * strips (narrator.tsx), the bubbles, the voice files and the scenes' lengths
 * all come from it, so a line is written once.
 *
 * scripts/diary/guide-voice.mjs speaks it with this computer's voices, and
 * scripts/diary/lay-voice.mjs times the film to the files, whoever speaks.
 */
export type ScriptLine = {
  id: string;
  /** N: the narrator, Mme Fatimetou reading her diary. Anyone else speaks in the scene, in a bubble. */
  who: string;
  /** Beats from the scene's cut, */
  at?: number;
  /** or after the end of the line before. */
  gap?: number;
  /** Beats: a line with a sound effect instead of a voice. */
  len?: number;
  /** Written under the narrator's line before, on the same strip: the second half of a joke. */
  join?: boolean;
  /** How it is pronounced, when that is not how it is written. */
  say?: Partial<Bi>;
} & Bi;

export type ScriptScene = {
  id: string;
  /** The least it lasts, and what it lasts after its last line, in beats. */
  min: number;
  tail?: number;
  /** False where the narrator's words are written by the scene itself: the diary's page. */
  strip?: boolean;
  lines: ScriptLine[];
};
export type ScriptFile = { scenes: ScriptScene[] };

/** The timeline of a script: every cut is hard; `base` runs on the French voice. */
export const scriptTimeline = <Id extends string>(script: ScriptFile, voices: Record<Lang, VoiceFile>) => {
  const data = { bpm: 120, fps: 30, scenes: script.scenes.map((s) => ({ id: s.id as Id, beats: s.min, out: { type: 'cut' as const, frames: 0 } })) };
  return (lang: Lang | 'base'): TimedScene<Id>[] => buildTimeline(data, voices, lang === 'base' ? 'fr' : lang);
};

export const SceneScript = createContext<ScriptScene>({ id: '', min: 0, lines: [] });

/** A line of the current scene by its id: its words, and the frames it is said between. */
export type Said = { at: number; end: number; text: Bi };
export const useSaid = () => {
  const { id: scene, lines } = useContext(SceneScript);
  const b = useBeat();
  const mark = useMarks();
  return (id: string): Said => {
    const line = lines.find((l) => l.id === id);
    if (!line) throw new Error(`No line « ${id} » in the scene « ${scene} »`);
    return { at: b(mark(id, line.at ?? 0)), end: b(mark(`${id}.end`, (line.at ?? 0) + 2)), text: { fr: line.fr, ar: line.ar } };
  };
};
/** The frame the current scene is cut at. */
export const useSceneEnd = () => {
  const b = useBeat();
  const mark = useMarks();
  return b(mark('cut', 8));
};
