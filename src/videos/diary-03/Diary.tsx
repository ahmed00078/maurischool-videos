import type { VoiceFile } from '../../shared/beat';
import { makeDiaryEpisode } from '../../shared/diary/episode';
import type { ScriptFile } from '../../shared/diary/script';
import { DiaryScene, HookScene } from './scenes/Diary';
import { LastScene, RuleScene, RunsScene, TurnScene } from './scenes/Desk';
import { GoatScene, NapScene, WindScene } from './scenes/Excuses';
import script from './script.json';
import ar from './voice.ar.json';
import fr from './voice.fr.json';

/** Ép. 3 « L’excuse n° 17 ». */
export const Diary03 = makeDiaryEpisode({
  number: 3,
  scenes: { hook: HookScene, rule: RuleScene, goat: GoatScene, wind: WindScene, nap: NapScene, runs: RunsScene, turn: TurnScene, last: LastScene, diary: DiaryScene },
  script: script as ScriptFile,
  voices: { fr: fr as unknown as VoiceFile, ar: ar as unknown as VoiceFile },
  music: { fr: 'diary-03/music-fr.wav', ar: 'diary-03/music-ar.wav' },
});
