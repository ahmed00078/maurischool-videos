import type { Bi } from '../../shared/lang';
import type { CalendarPage } from '../../shared/ui/places';

/**
 * What ép. 3 « L’excuse n° 17 » has written in it besides what is said, which
 * is in script.json. The series' words are in shared/diary/series.ts.
 *
 * Sidi has an excuse for everything, and she numbers them: never the same one
 * twice. Sixteen are taken. So the seventeenth is one she has never heard: he
 * forgot. It is accepted. And the next day, when the goat really has eaten his
 * copybook, the goat is number 1. She has kept the list, she has gone to see,
 * she never says he lies: numbers 1 and 1 bis are checked, and true.
 *
 * The whole list can be read by whoever stops the picture. The Arabic lines
 * are placeholders in standard Arabic, to be rewritten in Hassaniya. French
 * puts a no-break space (U+00A0) before « ? », « ! » and « : ».
 */
export const EXCUSES: Bi[] = [
  { fr: 'La chèvre l’a mangé.', ar: 'أكلته العنز.' },
  { fr: 'On avait des invités.', ar: 'كان عندنا ضيوف.' },
  { fr: 'Il a plu dessus.', ar: 'نزل عليه المطر.' },
  { fr: 'Ma petite sœur l’a colorié.', ar: 'لوّنته أختي الصغيرة.' },
  { fr: 'Plus d’électricité.', ar: 'انقطعت الكهرباء.' },
  { fr: 'Un chameau.', ar: 'جمل.' },
  { fr: 'Mon stylo est fatigué.', ar: 'قلمي متعب.' },
  { fr: 'Je l’ai fait. En rêve.', ar: 'كتبتُه. في المنام.' },
  { fr: 'Le vent l’a emporté.', ar: 'أخذته الريح.' },
  { fr: 'Il dort encore.', ar: 'ما زال نائما.' },
  { fr: 'Le taxi est parti avec.', ar: 'ذهب به التاكسي.' },
  { fr: 'Le thé s’est renversé.', ar: 'انسكب عليه الشاي.' },
  { fr: 'Mon oncle le lit encore.', ar: 'عمي ما زال يقرؤه.' },
  { fr: 'Je l’ai prêté. À qui ?', ar: 'أعرتُه. لمن؟' },
  { fr: 'Je l’ai trop bien rangé.', ar: 'خبّأتُه جيدا. جدا.' },
  { fr: 'Quel cahier ?', ar: 'أيّ دفتر؟' },
];
/** Number 17, in red. */
export const TRUTH: Bi = { fr: 'La vérité.', ar: 'الحقيقة.' };

/** The name on his copybook. */
export const SIDI: Bi = { fr: 'Sidi', ar: 'سيدي' };
/** A pupil asleep, in letters. */
export const SNORE: Bi = { fr: 'z', ar: 'خ' };

const MONTH = {
  oct: { fr: 'Octobre', ar: 'أكتوبر' },
  nov: { fr: 'Novembre', ar: 'نوفمبر' },
  dec: { fr: 'Décembre', ar: 'ديسمبر' },
  jan: { fr: 'Janvier', ar: 'يناير' },
} satisfies Record<string, Bi>;
/** The calendar beside the window: each excuse's day, then today, then tomorrow. */
export const DAY = {
  goat: { month: MONTH.oct, day: 8 },
  wind: { month: MONTH.nov, day: 17 },
  nap: { month: MONTH.dec, day: 10 },
  today: { month: MONTH.jan, day: 27 },
  tomorrow: { month: MONTH.jan, day: 28 },
} satisfies Record<string, CalendarPage>;

/** Her page, line by line: what the narrator says there, as it is written. */
export const DIARY: Bi[] = [
  { fr: 'Sidi a dit la vérité.', ar: 'سيدي قال الحقيقة.' },
  { fr: 'Deux jours de suite.', ar: 'يومين متتاليين.' },
];
/** In red beside the drawing. */
export const CHECKED: Bi = { fr: '1 bis : vérifié.', ar: '1 مكرر: صحيح.' };

/** The goat, in ink, a strip of squared paper in her mouth. In a 740 × 350 box. */
export const SKETCH: string[] = [
  // the horns, the ears
  'M 172 92 C 168 50 142 22 116 8 C 128 42 134 70 146 100',
  'M 232 92 C 236 50 262 22 288 8 C 276 42 270 70 258 100',
  'M 136 122 Q 84 96 42 122 Q 78 158 134 146',
  'M 268 122 Q 320 96 362 122 Q 326 158 270 146',
  // the face
  'M 146 100 Q 202 74 258 100 Q 276 160 252 214 Q 240 258 202 262 Q 164 258 152 214 Q 128 160 146 100',
  'M 188 84 q 8 -22 16 -4 q 10 -18 16 6',
  // the stare
  'M 150 146 h 34 M 220 146 h 34 M 158 156 h 20 M 226 156 h 20',
  'M 188 214 q 4 6 10 2 M 216 214 q -4 6 -10 2',
  'M 176 238 Q 202 250 228 236',
  'M 188 262 Q 196 300 202 322 Q 210 300 216 262',
  // the strip, and its squares
  'M 226 226 L 330 214 l 8 14 l -12 10 l 14 12 l -10 14 L 230 250',
  'M 252 224 l 3 30 M 276 221 l 3 32 M 300 218 l 3 33 M 230 238 L 330 228',
];
