import type { VoiceFile } from '../../shared/beat';
import { makeDiaryEpisode } from '../../shared/diary/episode';
import type { ScriptFile } from '../../shared/diary/script';
import { CoumbaScene, HookScene, MariemScene, SidiScene } from './scenes/Board';
import { NamesScene, OupsScene, RuleScene, SilenceScene } from './scenes/Class';
import { DiaryScene } from './scenes/Diary';
import { DoorScene, FullScene, TitleScene, YahyaScene } from './scenes/Door';
import { PresentScene, RegisterScene } from './scenes/Phone';
import script from './script.json';
import ar from './voice.ar.json';
import fr from './voice.fr.json';

/**
 * « Le journal de Mme Fatimetou », ép. 1 « Les bavards »: fifteen scenes on the
 * 120 BPM grid, told by the teacher reading her diary, one render per language.
 * One classroom, hard cuts, the phone near the end, and her diary, whose page
 * turns onto frame 0. Every word said is also written, so it reads in silence.
 */
export const Diary01 = makeDiaryEpisode({
  number: 1,
  scenes: {
    hook: HookScene,
    rule: RuleScene,
    silence: SilenceScene,
    sidi: SidiScene,
    coumba: CoumbaScene,
    mariem: MariemScene,
    names: NamesScene,
    oups: OupsScene,
    door: DoorScene,
    title: TitleScene,
    register: RegisterScene,
    yahya: YahyaScene,
    present: PresentScene,
    full: FullScene,
    diary: DiaryScene,
  },
  script: script as ScriptFile,
  voices: { fr: fr as unknown as VoiceFile, ar: ar as unknown as VoiceFile },
  /** Synthesized on each timeline by scripts/diary-01/make-music.mjs. */
  music: { fr: 'diary-01/music-fr.wav', ar: 'diary-01/music-ar.wav' },
});
