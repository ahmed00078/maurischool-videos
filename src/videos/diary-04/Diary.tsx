import type { VoiceFile } from '../../shared/beat';
import { makeDiaryEpisode } from '../../shared/diary/episode';
import type { ScriptFile } from '../../shared/diary/script';
import { HookScene, RuleScene } from './scenes/Storm';
import { AnswerScene, DiaryScene, TurnScene } from './scenes/Turn';
import { PastScene, TodayScene, VisitorScene } from './scenes/Visitor';
import script from './script.json';
import ar from './voice.ar.json';
import fr from './voice.fr.json';

/** Ép. 4 « La fenêtre ». */
export const Diary04 = makeDiaryEpisode({
  number: 4,
  scenes: { hook: HookScene, rule: RuleScene, visitor: VisitorScene, past: PastScene, today: TodayScene, turn: TurnScene, answer: AnswerScene, diary: DiaryScene },
  script: script as ScriptFile,
  voices: { fr: fr as unknown as VoiceFile, ar: ar as unknown as VoiceFile },
  music: { fr: 'diary-04/music-fr.wav', ar: 'diary-04/music-ar.wav' },
});
