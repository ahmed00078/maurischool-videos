import type { Bi } from '../lang';
import type { HeadLook } from './face';
import type { Person } from './figure';
import { beard, cap, capBack, curls, earrings, glasses, headwrap, hood, moustache, parts, peaked, plaits, puffs, tuft, turban } from './hair';
import { cardigan, hoodie, shirt, suit, top, vest, withBag } from './clothes';
import { PRINTS, boubou, daraa, melhfa } from './robes';
import { CHILD, MAN, TEEN, WOMAN, clothOf, skinOf } from './rig';

/**
 * The people of « Le journal de Mme Fatimetou ». Each has one silhouette, one
 * colour and one thing nobody else has, so that a face the size of a thumbnail
 * is known without its name; none is drawn from a real person. Skin, dress and
 * family go with nobody's flaw: see the dignity rules in the series plan.
 */

// ── what heads share ──
type Base = Omit<HeadLook, 'skin' | 'brow'>;
const manHead: Base = { W: 81, top: 110, chin: 101, jaw: 0.84, chinW: 0.36, jawY: 62, eye: { w: 18, h: 12.5, u: 0.42, y: 0 }, nose: { w: 15, y: 34 }, mouth: { w: 25, y: 62 } };
const womanHead: Base = { W: 77, top: 108, chin: 96, jaw: 0.74, chinW: 0.28, jawY: 58, eye: { w: 19.5, h: 14, u: 0.43, y: 1, lash: 0.75, slant: 3 }, nose: { w: 11.5, y: 32 }, mouth: { w: 21.5, y: 58, full: 1.25 } };
const teenHead: Base = { W: 80, top: 108, chin: 90, jaw: 0.78, chinW: 0.34, jawY: 54, eye: { w: 20.5, h: 16.5, u: 0.43, y: 5 }, nose: { w: 11.5, y: 34 }, mouth: { w: 21, y: 57 } };
const childHead: Base = { W: 81, top: 104, chin: 83, jaw: 0.82, chinW: 0.36, jawY: 46, eye: { w: 22, h: 19, u: 0.44, y: 10, lash: 0.5 }, nose: { w: 9, y: 34 }, mouth: { w: 19, y: 53 } };
const INK = '#241915';
const hair = (o: Parameters<typeof cap>[0]) => ({ back: capBack(o), over: cap(o) });

const S = { sand: skinOf('#cf9a6c'), amber: skinOf('#bd8455'), clay: skinOf('#a26a43'), cocoa: skinOf('#83523a'), umber: skinOf('#6a402d') };
const WHITE = clothOf('#fbfaf5', { shade: '#cfd3de', line: '#8f97ab' });
const NAVY = clothOf('#2c3a63');
const DENIM = clothOf('#4a6a9c');
const SANDS = clothOf('#c8b083', { line: '#7a6540' });

// ── the staff ──

const nila = clothOf('#33439f', { light: '#5468d4', shade: '#232f7c', line: '#151d52' });
const nilaHood = hood({ c: nila, print: PRINTS.stars('#f6dd79'), hair: '#1d1412', front: 82, sides: 1 });
export const FATIMETOU: Person = {
  build: WOMAN,
  skin: S.amber,
  head: { ...womanHead, skin: S.amber, brow: { t: 6.6, y: -31, color: '#2a1a16', arch: 10 }, covered: true, ...nilaHood },
  outfit: melhfa({ cloth: nila, print: PRINTS.stars('#f6dd79'), under: clothOf('#f3e3c2', { line: '#9b8350' }), sandal: '#8a5a34', skin: S.amber, bangle: '#e6b84a' }),
};

const brown = clothOf('#94613f', { light: '#b98360', line: '#4a2d1c' });
export const BRAHIM: Person = {
  build: { ...MAN, belly: 0.4, shoulder: 98 },
  skin: S.cocoa,
  head: {
    ...manHead, skin: S.cocoa, W: 80, age: 1, eye: { ...manHead.eye, h: 11.5, bag: 1 }, brow: { t: 11, y: -30, color: '#e9e5dc', arch: 8 },
    back: capBack({ color: '#dedad0', up: 4 }),
    under: beard({ color: '#efece4', density: 1, cheek: 30 }),
    over: parts(cap({ color: '#e4e0d7', line: 84, up: 4, recede: 12, side: 0.9, shine: 0.6 }), glasses({ color: '#3a2a22', r: 26, shape: 1 })),
  },
  outfit: cardigan({ c: brown, shirt: clothOf('#f4efe2', { shade: '#d2c9b4', line: '#94896f' }), pants: clothOf('#4c4a52'), shoe: '#3a2a22', skin: S.cocoa }),
};

export const DIALLO: Person = {
  build: { ...MAN, hipY: 416, thigh: 205, shin: 193, belly: 0.35 },
  skin: S.umber,
  head: {
    ...manHead, skin: S.umber, W: 79, chinW: 0.42, jaw: 0.88, age: 0.5, brow: { t: 10, y: -31, color: '#1c1312', arch: 7 },
    back: capBack({ color: '#2b2422', up: 5 }),
    under: moustache('#1f1716', 0.42, 8.5),
    over: parts(cap({ color: '#2b2422', line: 74, up: 5, recede: 14, side: 0.9 }), glasses({ color: '#d9a936', r: 25, shape: 0.12, w: 5 })),
  },
  outfit: suit({ c: clothOf('#7d8794', { light: '#a4adb8', line: '#3a414b' }), shirt: WHITE, tie: clothOf('#b8323a'), shoe: '#1f1a1c', skin: S.umber, hanky: '#f6f3ec' }),
};

const white = clothOf('#f4f1e8', { light: '#ffffff', shade: '#cfc8b8', line: '#857c69' });
export const MAHMOUD: Person = {
  build: { ...MAN, hipY: 384, thigh: 189, shin: 177, shoulder: 96, belly: 0.3 },
  skin: S.clay,
  head: { ...manHead, skin: S.clay, W: 78, age: 0.9, covered: false, eye: { ...manHead.eye, h: 11.5, bag: 0.7 }, brow: { t: 10, y: -28, color: '#b9b2a6', arch: 8 }, back: turban(white).back, under: beard({ color: '#cfc8bd', density: 0.62, cheek: 40 }), over: turban(white).over },
  outfit: shirt({ c: clothOf('#5f8a5a', { light: '#86ad7c', line: '#2d4a2c' }), pants: clothOf('#d8cdb4', { line: '#7f7459' }), shoe: '#6b3f24', shoeKind: 'sandal', skin: S.clay, pocket: true }),
};

const teal = clothOf('#0f7f7a', { light: '#2fa59b', shade: '#0b5b5b', line: '#063b3e' });
const wax = PRINTS.wax('#f3b33c', '#d9502e');
export const AISSATA: Person = {
  build: { ...WOMAN, belly: 0.35 },
  skin: S.umber,
  head: { ...womanHead, skin: S.umber, W: 79, brow: { t: 6.6, y: -31, color: '#1c1110', arch: 11 }, mouth: { ...womanHead.mouth, w: 23, full: 1.4 }, back: capBack({ color: '#1d1312', up: 2 }), over: parts(headwrap(teal, wax).over, earrings('#f0c04c', 12)) },
  outfit: boubou({ cloth: teal, print: wax, trim: '#f3b33c', sandal: '#7a4326', skin: S.umber, bangle: '#f0c04c' }),
};

// ── the pupils ──

export const SIDI: Person = {
  build: TEEN,
  skin: S.amber,
  head: { ...teenHead, skin: S.amber, ear: 1.12, brow: { t: 8, y: -28, color: INK, arch: 7 }, back: capBack({ color: INK, up: 8 }), over: parts(tuft(INK), cap({ color: INK, line: 60, up: 8, recede: 2 })) },
  outfit: withBag(top({ c: clothOf('#f3f0e6', { shade: '#cfcaba', line: '#7d7866' }), stripes: '#e2553f', pants: DENIM, shoe: '#e9e6df', skin: S.amber }), NAVY),
};

const orange = clothOf('#f08a2c', { light: '#ffb267', line: '#93430f' });
const coumbaHair = plaits({ color: '#1d1211', beads: ['#ffcf3f', '#3fb8c9', '#f0568a'] });
export const COUMBA: Person = {
  build: { ...TEEN, hipY: 306, thigh: 150, shin: 140, shoulder: 68 },
  skin: S.umber,
  head: { ...teenHead, skin: S.umber, W: 78, jaw: 0.74, eye: { ...teenHead.eye, lash: 0.6 }, brow: { t: 6.5, y: -28, color: '#180f0e', arch: 10 }, mouth: { w: 21, y: 57, full: 1.2 }, back: parts(coumbaHair.back, capBack({ color: '#1d1211', up: 5 })), over: parts(cap({ color: '#1d1211', line: 63, up: 5, recede: 3, side: 0.94 }), coumbaHair.over) },
  outfit: top({ c: orange, skirt: DENIM, pants: undefined, shoe: '#f4f1ea', skin: S.umber, motif: (k) => { const p = k.on(0, 112); return <path d="M 0 -22 L 6 -7 L 22 -6 L 10 5 L 14 20 L 0 12 L -14 20 L -10 5 L -22 -6 L -6 -7 Z" transform={`translate(${p[0]} ${p[1]}) scale(${k.wide} 1)`} fill="#fff3d6" stroke="#93430f" strokeWidth="2.4" strokeLinejoin="round" />; } }),
};

export const AMADOU: Person = {
  build: { ...TEEN, hipY: 322, thigh: 158, shin: 148 },
  skin: S.cocoa,
  head: { ...teenHead, skin: S.cocoa, W: 77, jaw: 0.8, chin: 92, brow: { t: 8.5, y: -28, color: '#1a1110', arch: 5 }, ...hair({ color: '#1a1110', line: 64, up: 6, recede: 0, side: 0.88 }) },
  outfit: vest({ c: clothOf('#2f8f5b', { light: '#59b884', line: '#12452a' }), shirt: WHITE, pants: clothOf('#454a5c'), shoe: '#2a2326', skin: S.cocoa, badge: '#f2b233' }),
};

const mop = curls('#33201a');
export const YAHYA: Person = {
  build: { ...TEEN, hipY: 326, thigh: 160, shin: 150, shoulder: 72 },
  skin: S.sand,
  head: { ...teenHead, skin: S.sand, eye: { ...teenHead.eye, h: 15.5, bag: 0.9 }, brow: { t: 8.5, y: -27, color: '#33201a', arch: 6 }, back: parts(mop.back, capBack({ color: '#33201a', up: 6 })), over: mop.over },
  outfit: hoodie({ c: clothOf('#8f99a6', { light: '#b6bec8', line: '#47505c' }), pants: clothOf('#2f3440'), shoe: '#d9dde3', skin: S.sand, tee: '#e6e9ee' }),
};

const yellow = clothOf('#f3b92f', { light: '#ffdc7d', shade: '#cf8d12', line: '#80520a' });
const scarf = hood({ c: yellow, front: 62, loose: 1.1, fall: [1.2, 160], sides: 0.92, pinch: 0.94, lean: 0.3 });
export const MARIEM: Person = {
  build: { ...TEEN, shoulder: 70 },
  skin: S.clay,
  head: { ...teenHead, skin: S.clay, W: 77, jaw: 0.76, eye: { ...teenHead.eye, lash: 0.6 }, brow: { t: 7, y: -27, color: '#2a1713', arch: 10 }, covered: true, ...scarf },
  outfit: top({ c: clothOf('#7d5ba6', { light: '#a588cc', line: '#3a2458' }), long: true, len: 96, flare: 12, pants: clothOf('#3b3550'), shoe: '#efe9e1', skin: S.clay }),
};

// ── the families ──

export const MOCTAR: Person = {
  build: { ...MAN, belly: 0.5 },
  skin: S.amber,
  head: { ...manHead, skin: S.amber, age: 0.25, brow: { t: 11, y: -31, color: INK, arch: 8 }, back: capBack({ color: INK }), under: beard({ color: '#2a1d19', density: 0.9 }), over: cap({ color: INK, line: 64, recede: 9 }) },
  outfit: daraa({ cloth: clothOf('#5f9be0', { light: '#8dbdf2', shade: '#3f74bd', line: '#234a86' }), gold: '#e0a63a', goldDark: '#8a5a17', under: WHITE, trousers: clothOf('#f1ede2', { shade: '#cdc7b8', line: '#8c8576' }), sandal: '#6b3f24', skin: S.amber }),
};

const coral = clothOf('#d6436b', { light: '#f47f9b', shade: '#a12a55', line: '#65152f' });
const coralPrint = PRINTS.knots('#ffd9c2', '#8d1f49');
export const KHADIJETOU: Person = {
  build: { ...WOMAN, belly: 0.3 },
  skin: S.clay,
  head: { ...womanHead, skin: S.clay, W: 78, jaw: 0.78, age: 0.15, brow: { t: 6.6, y: -31, color: '#241512', arch: 11 }, covered: true, ...hood({ c: coral, print: coralPrint, hair: '#1d1211', front: 84, sides: 1, lean: -1 }) },
  outfit: melhfa({ cloth: coral, print: coralPrint, under: clothOf('#fbe7d2', { line: '#a8835c' }), sandal: '#7d4a2c', skin: S.clay, bangle: '#f0c04c' }),
};

const plum = clothOf('#4a3350', { light: '#755780', shade: '#322037', line: '#1b0f20' });
export const JEDDA: Person = {
  build: { ...WOMAN, hipY: 352, thigh: 174, shin: 161, torso: 216, shoulder: 82, belly: 0.4 },
  skin: S.clay,
  head: { ...womanHead, skin: S.clay, W: 78, jaw: 0.8, chinW: 0.32, age: 1, eye: { ...womanHead.eye, h: 11.5, lash: 0, bag: 1 }, brow: { t: 6.5, y: -28, color: '#d8d2c8', arch: 9 }, mouth: { w: 21, y: 58, full: 0.8 }, covered: true, ...hood({ c: plum, print: PRINTS.dots('#f0d9b5'), hair: '#dcd7cd', front: 82, sides: 1 }) },
  outfit: melhfa({ cloth: plum, print: PRINTS.dots('#f0d9b5'), under: clothOf('#cdb9a0', { line: '#7a6550' }), sandal: '#4c2f1e', skin: S.clay, bangle: '#d5dbe2' }),
};

const puff = puffs('#211413', '#ff5d8f');
export const ZAHRA: Person = {
  build: CHILD,
  skin: S.clay,
  head: { ...childHead, skin: S.clay, gap: true, brow: { t: 6, y: -26, color: '#211413', arch: 9 }, back: parts(puff.back, capBack({ color: '#211413', up: 5 })), over: parts(cap({ color: '#211413', line: 58, up: 5, recede: 2, side: 0.92 }), puff.over) },
  outfit: top({ c: clothOf('#ff7fab', { light: '#ffb3cd', line: '#a02f5f' }), skirt: clothOf('#ff7fab', { light: '#ffb3cd', line: '#a02f5f' }), skirtLen: 96, len: 0, shoe: '#fff3f7', skin: S.clay, collar: clothOf('#ffffff', { line: '#a02f5f' }) }),
};

export const PILOT: Person = {
  build: MAN,
  skin: S.sand,
  head: { ...manHead, skin: S.sand, W: 78, jaw: 0.8, brow: { t: 10, y: -30, color: '#2c1c17', arch: 7 }, back: capBack({ color: '#2c1c17', up: 2 }), over: parts(cap({ color: '#2c1c17', line: 62, up: 2 }), peaked(clothOf('#f7f6f1', { light: '#ffffff', shade: '#cfd2da', line: '#5d6478' }), '#e6b84a').over) },
  outfit: shirt({ c: WHITE, pants: clothOf('#26335c'), shoe: '#17141c', skin: S.sand, tie: clothOf('#1f2c55'), tuck: true, bars: '#e6b84a' }),
};

// ── who is who ──

export type Who = 'fatimetou' | 'brahim' | 'diallo' | 'mahmoud' | 'aissata' | 'sidi' | 'coumba' | 'amadou' | 'yahya' | 'mariem' | 'moctar' | 'khadijetou' | 'jedda' | 'zahra' | 'pilot';
export type Card = { person: Person; name: Bi; role: Bi; color: string };
export const CAST: Record<Who, Card> = {
  fatimetou: { person: FATIMETOU, name: { fr: 'Mme Fatimetou', ar: 'الأستاذة فاطمتو' }, role: { fr: 'professeure de maths', ar: 'أستاذة الرياضيات' }, color: '#33439f' },
  brahim: { person: BRAHIM, name: { fr: 'M. Brahim', ar: 'الأستاذ إبراهيم' }, role: { fr: 'l’ancien', ar: 'أقدم أستاذ' }, color: '#94613f' },
  aissata: { person: AISSATA, name: { fr: 'Mme Aïssata', ar: 'الأستاذة عيساتا' }, role: { fr: 'professeure de français', ar: 'أستاذة الفرنسية' }, color: '#0f7f7a' },
  diallo: { person: DIALLO, name: { fr: 'M. Diallo', ar: 'السيد جالو' }, role: { fr: 'le directeur', ar: 'المدير' }, color: '#66707d' },
  mahmoud: { person: MAHMOUD, name: { fr: 'Ammi Mahmoud', ar: 'عمي محمود' }, role: { fr: 'le gardien', ar: 'البوّاب' }, color: '#5f8a5a' },
  sidi: { person: SIDI, name: { fr: 'Sidi', ar: 'سيدي' }, role: { fr: 'une excuse pour tout', ar: 'عنده عذر لكل شيء' }, color: '#e2553f' },
  coumba: { person: COUMBA, name: { fr: 'Coumba', ar: 'كمبا' }, role: { fr: 'la question de trop', ar: 'صاحبة الأسئلة' }, color: '#f08a2c' },
  amadou: { person: AMADOU, name: { fr: 'Amadou', ar: 'آمادو' }, role: { fr: 'délégué de classe', ar: 'مسؤول القسم' }, color: '#2f8f5b' },
  yahya: { person: YAHYA, name: { fr: 'Yahya', ar: 'يحيى' }, role: { fr: 'en retard', ar: 'المتأخر دائما' }, color: '#8f99a6' },
  mariem: { person: MARIEM, name: { fr: 'Mariem', ar: 'مريم' }, role: { fr: '« Chuuut ! »', ar: '«هشششش!»' }, color: '#d99a10' },
  moctar: { person: MOCTAR, name: { fr: 'El Moctar', ar: 'المختار' }, role: { fr: 'le père de Sidi', ar: 'والد سيدي' }, color: '#4f8bd2' },
  khadijetou: { person: KHADIJETOU, name: { fr: 'Khadijetou', ar: 'خديجتو' }, role: { fr: 'la mère de Sidi', ar: 'والدة سيدي' }, color: '#d6436b' },
  jedda: { person: JEDDA, name: { fr: 'Jedda', ar: 'الجدّة' }, role: { fr: 'la grand-mère', ar: 'جدّة سيدي' }, color: '#4a3350' },
  zahra: { person: ZAHRA, name: { fr: 'Zahra', ar: 'زهرة' }, role: { fr: 'la petite sœur', ar: 'أخت سيدي الصغيرة' }, color: '#ff7fab' },
  pilot: { person: PILOT, name: { fr: 'Le pilote', ar: 'الطيّار' }, role: { fr: 'un ancien élève', ar: 'تلميذ سابق' }, color: '#26335c' },
};
export const EVERYONE = Object.keys(CAST) as Who[];
