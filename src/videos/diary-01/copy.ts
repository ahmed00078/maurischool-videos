import type { Word } from '../../shared/diary/stage';
import type { Bi } from '../../shared/lang';

/**
 * Everything ép. 1 « Les bavards » says in its own voice. The series' words
 * (its name, the diary's red verdict, the hashtag) are in
 * shared/diary/series.ts; app wording is in shared/appCopy.ts.
 *
 * The teacher steps out for two minutes and Amadou, the class rep, writes the
 * talkers on the board. Whoever protests, defends or says « chut » has talked:
 * the whole class ends up on it, himself included. The list is the roll call.
 * Nobody is humiliated and nobody is punished; Sidi really had said nothing.
 *
 * The Arabic lines are placeholders in standard Arabic, to be rewritten in
 * Hassaniya: keep them here, in one place. French puts a no-break space
 * (U+00A0) before « ? », « ! » and « : ». *Starred* words take the accent.
 */
export const COPY = {
  /** On the cover and the hook. */
  hook: { fr: 'Et qui note *celui qui note ?*', ar: 'ومن يكتب *اسم الكاتب؟*' } as Bi,
  /** The teacher, from the door. */
  rule: { fr: '2 minutes. Qui parle, tu le notes.', ar: 'دقيقتان. من يتكلم، اكتب اسمه.' } as Bi,
  sidi: { fr: 'J’ai rien dit !', ar: 'لم أقل شيئا!' } as Bi,
  coumba: { fr: 'C’est vrai, il a rien dit !', ar: 'صحيح، لم يقل شيئا!' } as Bi,
  mariem: { fr: 'Chuuut !', ar: 'هشششش!' } as Bi,
  /** The class, all at once: one word each. */
  chatter: [
    { fr: 'Moi ?', ar: 'أنا؟' },
    { fr: 'Mais non !', ar: 'لا، لا!' },
    { fr: 'Hihi', ar: 'ههه' },
    { fr: 'Pas moi !', ar: 'لستُ أنا!' },
    { fr: 'Quoi ?', ar: 'ماذا؟' },
    { fr: 'C’est lui !', ar: 'إنه هو!' },
    { fr: 'Encore ?!', ar: 'مرة أخرى؟!' },
    { fr: 'Oh là là', ar: 'يا سلام' },
  ] as Bi[],
  /** The count over the board as it fills: {n} names. */
  count: (n: number): Bi => ({ fr: `${n} noms.`, ar: n > 10 ? `${n} اسما.` : `${n} أسماء.` }),
  inTwo: { fr: '*En 2 minutes.*', ar: '*في دقيقتين.*' } as Bi,
  shout: { fr: 'SILENCE !', ar: 'سكوووت!' } as Bi,
  oups: { fr: '…⁠Oups.', ar: '…⁠آه.' } as Bi,
  /** The teacher, reading the board. */
  perfect: { fr: 'Parfait. L’appel est fait.', ar: 'ممتاز. النداء جاهز.' } as Bi,
  missing: { fr: 'Il manque *un seul nom.*', ar: 'ينقص اسم *واحد فقط.*' } as Bi,
  saved: { fr: 'Ouf ! Je ne suis pas sur la liste !', ar: 'نجوتُ! اسمي ليس في القائمة!' } as Bi,
  /** Yahya's name goes up too. */
  full: { fr: '28 noms. *Personne ne manque.*', ar: '28 اسما. *لا أحد ينقص.*' } as Bi,
};

/** The diary: the day, and what she makes of it. The verdict is the series'. */
export const DIARY: Bi[] = [
  { fr: 'Jeudi.', ar: 'الخميس.' },
  { fr: 'La classe a fait l’appel', ar: 'أنجز القسم النداء' },
  { fr: 'toute seule.', ar: 'وحده.' },
];

/** And in the margin, what she remembers of it: the end of a long board, and him. In a 740 × 350 box. */
export const SKETCH: string[] = [
  'M 24 14 Q 240 4 452 12 Q 460 130 454 252 Q 230 262 22 254 Q 14 130 24 14',
  ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => `M ${52 + c * 134} ${56 + r * 52} q 12 -18 22 0 t 22 0 t 22 0 t ${14 + ((r * 5 + c * 7) % 3) * 8} 0`)),
  'M 540 176 Q 540 108 602 108 Q 664 110 662 178 Q 658 240 600 240 Q 542 238 540 176',
  'M 542 158 Q 560 122 602 128 Q 646 122 660 158',
  'M 566 160 l 22 -10 M 636 160 l -22 -10',
  'M 579 178 v 3 M 625 178 v 3',
  'M 582 212 q 10 -10 20 0 t 20 0',
  'M 548 336 Q 550 262 584 246 L 602 270 L 620 246 Q 652 262 654 336',
  'M 554 288 Q 500 268 474 214',
  'M 474 214 l -16 -18',
  'M 690 128 q -14 22 0 28 q 14 -6 0 -28',
];

/** On the board. */
export const BOARD_TITLE: Bi = { fr: 'Les bavards', ar: 'أسماء المشاغبين' };
export const BOARD_DATE: Bi = { fr: 'Jeudi 14 janvier', ar: 'الخميس 14 يناير' };
export const TWICE: Word = { text: { fr: '× 2', ar: '× 2' }, em: { fr: 1.32, ar: 1.32 } };

/** The 28 pupils in the order Amadou writes them; Yahya, the last, is late. `em`: see Word. */
export const NAMES: Word[] = (
  [
    ['Sidi', 1.67, 'سيدي', 1.87],
    ['Coumba', 3.67, 'كمبا', 1.28],
    ['Mariem', 3.44, 'مريم', 1.48],
    ['Oumar', 3.11, 'عمر', 1.39],
    ['Khadijetou', 4.83, 'خديجتو', 2.38],
    ['Samba', 2.95, 'صمبا', 1.69],
    ['Zeinabou', 4.06, 'زينبو', 1.7],
    ['Ahmedou', 4.17, 'أحمدو', 1.95],
    ['Aminetou', 4.22, 'أمينتو', 1.9],
    ['Moussa', 3.28, 'موسى', 2.03],
    ['Salka', 2.39, 'السالكة', 2.3],
    ['Cheikh', 3.11, 'الشيخ', 1.89],
    ['Penda', 2.67, 'بيندا', 1.37],
    ['Ely', 1.44, 'اعلي', 1.57],
    ['Hawa', 2.5, 'حوا', 1.19],
    ['Isselmou', 3.78, 'اسلمو', 1.93],
    ['Binta', 2.33, 'بينتا', 1.32],
    ['Salem', 2.61, 'سالم', 1.44],
    ['Maïmouna', 4.67, 'ميمونة', 2.24],
    ['Demba', 3.06, 'دمبا', 1.26],
    ['Lalla', 2.22, 'لاله', 1.14],
    ['Mamadou', 4.39, 'مامادو', 2.09],
    ['Vatma', 2.8, 'فاطمة', 1.89],
    ['Hamadi', 3.44, 'حمادي', 2.16],
    ['Toutou', 3.02, 'توتو', 1.45],
    ['Mohamedou', 5.39, 'محمدو', 2.15],
    ['Amadou', 3.67, 'آمادو', 1.68],
    ['Yahya', 2.67, 'يحيى', 1.62],
  ] as [string, number, string, number][]
).map(([fr, ef, ar, ea]) => ({ text: { fr, ar }, em: { fr: ef, ar: ea } }));
export const AMADOU = 26;
export const YAHYA = 27;

/** Suggested caption for the post (not in the video): it teases and asks, never tells the ending. */
export const CAPTION: Bi = {
  fr: 'Deux minutes. Que peut-il arriver ? Dans votre classe, qui notait les noms ? Et a-t-il déjà noté le sien ? #JournalDeMmeFatimetou #MauriSchool #Mauritanie',
  ar: 'دقيقتان فقط. ماذا يمكن أن يحدث؟ في قسمكم، من كان يكتب الأسماء؟ وهل كتب اسمه يوما؟ #يوميات_الأستاذة_فاطمتو #MauriSchool #موريتانيا',
};
