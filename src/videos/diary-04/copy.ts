import type { Bi } from '../../shared/lang';

/**
 * What ép. 4 « La fenêtre » has written in it besides what is said, which is
 * in script.json. The series' words are in shared/diary/series.ts.
 *
 * M. Brahim has said since 1998 that his window is stuck. Everybody has asked
 * him to shut it, nobody has asked him why he does not. That year a boy in the
 * third place looked at the sky; he got up to close it on him, and did not.
 * The boy is a pilot. The window was never stuck: his hand was on it, and it
 * is on it in every picture before the pilot knocks.
 *
 * No app in this one, on purpose. The Arabic lines are placeholders in
 * standard Arabic, to be rewritten in Hassaniya. French puts a no-break space
 * (U+00A0) before « ? », « ! » and « : ».
 */

/** On the board that day: the lesson, and the date that says the year. `em`: their width in each cut's chalk font. */
export const BOARD_1998: { title: Bi; date: Bi } = {
  title: { fr: 'Leçon 12', ar: 'الدرس 12' },
  date: { fr: 'mercredi 14 janvier 1998', ar: 'الأربعاء 14 يناير 1998' },
};
/** Written over the old pictures. */
export const YEAR: Bi = { fr: '1998', ar: '1998' };

/** Her page, line by line: what the narrator says there, as it is written. */
export const DIARY: Bi[] = [
  { fr: 'Un pilote s’est assis', ar: 'جلس طيار' },
  { fr: 'à la troisième place.', ar: 'في المقعد الثالث.' },
];
/** Under the verdict, on two lines. */
export const PS: Bi[] = [
  { fr: 'P.-S. Dans ma classe aussi,', ar: 'ملاحظة: في قسمي أيضا،' },
  { fr: 'une fenêtre est coincée.', ar: 'صارت نافذة عالقة.' },
];

/** A window, its two shutters wide open, a small plane going out of it. In a 740 × 350 box. */
export const SKETCH: string[] = [
  // the frame and the sill
  'M 236 40 H 470 V 290 H 236 Z',
  'M 212 304 H 494 V 322 H 212 Z',
  // the shutters
  'M 236 40 L 130 14 V 322 L 236 290',
  'M 470 40 L 576 14 V 322 L 470 290',
  'M 218 72 L 148 56 M 218 100 L 148 86 M 218 128 L 148 116 M 218 156 L 148 148 M 218 184 L 148 180 M 218 212 L 148 212 M 218 240 L 148 244 M 218 266 L 148 276',
  'M 488 72 L 558 56 M 488 100 L 558 86 M 488 128 L 558 116 M 488 156 L 558 148 M 488 184 L 558 180 M 488 212 L 558 212 M 488 240 L 558 244 M 488 266 L 558 276',
  // the sky, and what is left in it
  'M 262 262 Q 292 236 318 250 Q 340 226 372 246 Q 400 240 412 262 Z',
  'M 262 214 Q 330 196 372 158',
  // the plane
  'M 366 164 L 428 106 Q 442 94 446 104 Q 446 112 436 120 L 376 172 Z',
  'M 396 134 L 350 110 L 364 104 L 414 118 M 410 142 L 428 186 L 438 176 L 430 126',
  'M 372 158 L 352 152 M 380 166 L 384 186',
];
