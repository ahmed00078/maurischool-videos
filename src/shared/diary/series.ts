import type { Bi } from '../lang';

/**
 * « Le journal de Mme Fatimetou »: the series and its words.
 *
 * Every episode is one small thing that happened in 1re B, told straight by
 * the pictures, and closed by the teacher's diary: two dry lines in blue ink,
 * then, in red, the same verdict every time. She is never the joke: the class
 * is, and the class wins too. These words are the series' own, the same in
 * every episode: an episode's copy.ts never repeats them.
 *
 * The Arabic lines are placeholders in standard Arabic, to be rewritten in
 * Hassaniya by someone who speaks it. French puts a no-break space (U+00A0)
 * before « ? », « ! » and « : ». *Starred* words take the headline's accent.
 */
export const SERIES = {
  name: { fr: 'Le journal de Mme Fatimetou', ar: 'يوميات الأستاذة فاطمتو' } as Bi,
  label: (n: number): Bi => ({ fr: `Ép. ${n}`, ar: `الحلقة ${n}` }),
  /** The diary's last line, in red, every episode. */
  verdict: { fr: 'Journée tout à fait normale.', ar: 'يوم عاديّ جدا.' } as Bi,
  /** On the last page and in every post's caption. */
  hashtag: { fr: '#JournalDeMmeFatimetou', ar: '#يوميات_الأستاذة_فاطمتو' } as Bi,
};

export type EpisodeInfo = { number: number; title: Bi };

/** Every episode so far, in order. */
export const EPISODES: Record<number, EpisodeInfo> = {
  1: { number: 1, title: { fr: 'Les bavards', ar: 'أسماء المشاغبين' } },
  2: { number: 2, title: { fr: 'Quelle page ?', ar: 'أي صفحة؟' } },
  3: { number: 3, title: { fr: 'L’excuse n° 17', ar: 'العذر رقم 17' } },
  4: { number: 4, title: { fr: 'La fenêtre', ar: 'النافذة' } },
};
