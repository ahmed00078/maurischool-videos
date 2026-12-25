import type { Bi } from '../../shared/lang';

/**
 * What ép. 2 « Quelle page ? » has written in it besides what is said, which is
 * in script.json. The series' words are in shared/diary/series.ts.
 *
 * « J'ai dit : page 42. » She says it, writes it, writes it bigger; the class
 * rep asks everybody, the whole class shouts it, the school hears it. Eleven
 * minutes later there are twenty-eight open books and silence, and Sidi, very
 * politely, asks the one question nobody had asked: in which book? Nobody was
 * wrong: she never said. The colour of each book shows on its desk from the
 * start, and Coumba, who asks every time, is the one who had the right one.
 *
 * The Arabic lines are placeholders in standard Arabic, to be rewritten in
 * Hassaniya. French puts a no-break space (U+00A0) before « ? », « ! » and « : ».
 */
export const BOARD_DATE: Bi = { fr: 'Jeudi 21 janvier', ar: 'الخميس 21 يناير' };
/** Everybody Amadou asks answers the same. */
export const NUMBER: Bi = { fr: '42.', ar: '42.' };

/** Minutes after eight: when she says it, and when they are all there. Eleven minutes. */
export const SAID_AT = 8;
export const THERE_AT = 19;

/** Her page, line by line: what the narrator says there, as it is written. */
export const DIARY: Bi[] = [
  { fr: 'Nous avons atteint', ar: 'وصلنا إلى الصفحة 42.' },
  { fr: 'la page 42. Dans', ar: 'في سبعة كتب' },
  { fr: 'sept livres différents.', ar: 'مختلفة.' },
];

/** And in the margin, seven little books, each with its picture. In a 740 × 350 box. */
export const SKETCH: string[] = [
  [30, 10], [205, 4], [380, 12], [555, 6], [118, 184], [293, 190], [468, 182],
].flatMap(([x, y], i) => [
  `M ${x} ${y} l 116 4 l -3 146 l -114 -3 Z`,
  `M ${x + 18} ${y + 2} l -2 144`,
  [
    `M ${x + 40} ${y + 92} l 26 -46 l 28 46 Z`,
    `M ${x + 42} ${y + 94} c -4 -40 26 -56 54 -50 c 2 34 -16 56 -54 50 l 38 -36`,
    `M ${x + 42} ${y + 70} a 26 26 0 1 0 52 0 a 26 26 0 1 0 -52 0 h 52`,
    `M ${x + 68} ${y + 70} c -30 -34 30 -34 0 0 c 34 -30 34 30 0 0 c 30 34 -30 34 0 0 c -34 30 -34 -30 0 0`,
    `M ${x + 58} ${y + 44} h 20 v 12 c 22 12 14 38 0 40 h -20 c -14 -2 -22 -28 0 -40 Z`,
    `M ${x + 40} ${y + 70} c 10 -24 36 -24 44 0 l 14 -14 v 28 l -14 -14 c -8 24 -34 24 -44 0`,
    `M ${x + 40} ${y + 70} l 28 -26 l 28 26 M ${x + 48} ${y + 66} v 30 h 40 v -30`,
  ][i],
]);
