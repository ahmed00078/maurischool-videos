import type { VoiceFile } from '../../shared/beat';
import { makeDiaryEpisode } from '../../shared/diary/episode';
import type { ScriptFile } from '../../shared/diary/script';
import { HookScene, LastScene, RuleScene, WriteScene } from './scenes/Board';
import { AmadouScene, CalmScene, TurnScene } from './scenes/Desks';
import { DiaryScene } from './scenes/Diary';
import { ShoutScene, TravelsScene } from './scenes/Shout';
import script from './script.json';
import ar from './voice.ar.json';
import fr from './voice.fr.json';

/** Ép. 2 « Quelle page ? ». */
export const Diary02 = makeDiaryEpisode({
  number: 2,
  scenes: { hook: HookScene, rule: RuleScene, write: WriteScene, amadou: AmadouScene, shout: ShoutScene, travels: TravelsScene, calm: CalmScene, turn: TurnScene, last: LastScene, diary: DiaryScene },
  script: script as ScriptFile,
  voices: { fr: fr as unknown as VoiceFile, ar: ar as unknown as VoiceFile },
  music: { fr: 'diary-02/music-fr.wav', ar: 'diary-02/music-ar.wav' },
});
