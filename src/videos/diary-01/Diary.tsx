import { makeDiaryEpisode } from '../../shared/diary/episode';
import { DefenseScene, HookScene, NamesScene, OupsScene, SidiScene } from './scenes/Board';
import { DiaryScene } from './scenes/Diary';
import { DoorScene, FullScene, YahyaScene } from './scenes/Door';
import { PresentScene, RegisterScene } from './scenes/Phone';
import { timelineFor } from './timeline';

/**
 * « Le journal de Mme Fatimetou », ép. 1 « Les bavards »: eleven scenes on the
 * 120 BPM grid, 40.5 s, no voice (it reads with the sound off), one render per
 * language. One classroom, hard cuts, the phone in the middle, and her diary
 * at the end, whose page turns onto frame 0.
 */
export const Diary01 = makeDiaryEpisode({
  number: 1,
  scenes: {
    hook: HookScene,
    sidi: SidiScene,
    defense: DefenseScene,
    names: NamesScene,
    oups: OupsScene,
    door: DoorScene,
    register: RegisterScene,
    yahya: YahyaScene,
    present: PresentScene,
    full: FullScene,
    diary: DiaryScene,
  },
  timelineFor,
  /** Synthesized on this timeline by scripts/diary-01/make-music.mjs. */
  music: 'diary-01/music.wav',
});
