import type { Person } from './figure';
import { shirt, suit } from './clothes';
import { beard, cap, capBack, glasses, lick, moustache, parts, peaked } from './hair';
import { BRAHIM, COUMBA, DIALLO, MOCTAR, PILOT } from './people';
import { daraa } from './robes';
import { CHILD, MAN, clothOf, skinOf } from './rig';

/**
 * People we know at another age, or for one episode only. They are not in the
 * CAST: an <Actor> takes them as they are.
 */

// ── M. Brahim, through his career ──

const SPECS = glasses({ color: '#3a2a22', r: 26, shape: 1 });
/** The same man, the same glasses, the same cardigan: only the beard counts the years. `specs: false`: he is cleaning them. */
const brahim = (o: { hair: string; beard: string; brow: string; age: number; line?: number; recede?: number; specs?: boolean }): Person => ({
  ...BRAHIM,
  head: {
    ...BRAHIM.head,
    age: o.age,
    eye: { ...BRAHIM.head.eye, bag: o.age },
    brow: { ...BRAHIM.head.brow, color: o.brow },
    back: capBack({ color: o.hair, up: 4 }),
    under: beard({ color: o.beard, density: 1, cheek: 30 }),
    over: parts(cap({ color: o.hair, line: o.line ?? 84, up: 4, recede: o.recede ?? 12, side: 0.9, shine: 0.6 }), o.specs === false ? undefined : SPECS),
  },
});
export const BRAHIM_1998 = brahim({ hair: '#241a18', beard: '#2b1f1b', brow: '#1f1614', age: 0.15, line: 66, recede: 3 });
export const BRAHIM_2012 = brahim({ hair: '#6f6964', beard: '#8b857d', brow: '#4c4541', age: 0.55, line: 76, recede: 8 });
/** Today, his glasses in his hands. */
export const BRAHIM_BARE = brahim({ hair: '#e4e0d7', beard: '#efece4', brow: '#e9e5dc', age: 1, specs: false });

// ── the pilot, and the boy he was ──

/** Big ears, and one lock that no comb has ever kept down: at nine as at thirty-eight. */
const HIS_HAIR = '#2c1c17';
const EARS = 1.34;
const HIS_CAP = peaked(clothOf('#f7f6f1', { light: '#ffffff', shade: '#cfd2da', line: '#5d6478' }), '#e6b84a');
export const PILOT_BARE: Person = {
  ...PILOT,
  head: { ...PILOT.head, ear: EARS, over: parts(cap({ color: HIS_HAIR, line: 62, up: 4, recede: 3 }), lick(HIS_HAIR, 0.8)), back: capBack({ color: HIS_HAIR, up: 4 }) },
};
export const PILOT_CAPPED: Person = {
  ...PILOT,
  head: { ...PILOT.head, ear: EARS, over: parts(cap({ color: HIS_HAIR, line: 62, up: 2 }), HIS_CAP.over) },
};
/** Coumba, his cap on her head. */
export const COUMBA_CAPPED: Person = { ...COUMBA, head: { ...COUMBA.head, over: parts(COUMBA.head.over, HIS_CAP.over) } };
const SAND = skinOf('#cf9a6c');
const sky = clothOf('#7db4d8', { light: '#a9d2ec', line: '#33607f' });
export const PILOT_BOY: Person = {
  build: { ...CHILD, torso: 158, shoulder: 61, upper: 86, fore: 77, head: 0.86, headUp: 95 },
  skin: SAND,
  head: {
    skin: SAND, W: 81, top: 104, chin: 84, jaw: 0.8, chinW: 0.35, jawY: 47, ear: EARS, gap: true,
    eye: { w: 22, h: 19, u: 0.44, y: 9, lash: 0.2 }, nose: { w: 9.5, y: 34 }, mouth: { w: 20, y: 54 }, brow: { t: 7, y: -27, color: HIS_HAIR, arch: 8 },
    back: capBack({ color: HIS_HAIR, up: 6 }),
    over: parts(cap({ color: HIS_HAIR, line: 60, up: 6, recede: 2 }), lick(HIS_HAIR)),
  },
  outfit: shirt({ c: sky, pants: clothOf('#6a5a48'), shoe: '#6b3f24', shoeKind: 'sandal', skin: SAND, long: false, pocket: true }),
};

// ── the heads before M. Diallo ──

const CLAY = skinOf('#a26a43');
/** 2001: a brown suit, a big moustache, no hair to lose. */
export const HEAD_2001: Person = {
  build: { ...MAN, belly: 0.8, shoulder: 106 },
  skin: CLAY,
  head: { ...DIALLO.head, skin: CLAY, W: 83, jaw: 0.92, chinW: 0.46, age: 0.7, brow: { t: 12, y: -30, color: '#2a1a15', arch: 6 }, back: capBack({ color: '#33211a', up: 1 }), under: moustache('#2a1a15', 0.56, 12), over: cap({ color: '#33211a', line: 98, up: 1, recede: 22, side: 0.92, shine: 0.9 }) },
  outfit: suit({ c: clothOf('#8a6242', { light: '#b08a66', line: '#3f2816' }), shirt: clothOf('#fbfaf5', { shade: '#cfd3de', line: '#8f97ab' }), tie: clothOf('#d9962a'), shoe: '#2b1c14', skin: CLAY }),
};
/** 2012: a white daraa, a short beard. */
export const HEAD_2012: Person = {
  ...MOCTAR,
  build: { ...MAN, belly: 0.2 },
  head: { ...MOCTAR.head, W: 77, jaw: 0.78, age: 0.35, under: beard({ color: '#3a302c', density: 0.85, cheek: 44 }), over: cap({ color: '#2b2320', line: 70, recede: 14 }) },
  outfit: daraa({ cloth: clothOf('#f2efe6', { light: '#ffffff', shade: '#c9c3b4', line: '#857d6b' }), gold: '#d9b25a', goldDark: '#8a6a24', under: clothOf('#dfe7ee'), trousers: clothOf('#d8d2c4', { line: '#857d6b' }), sandal: '#6b3f24', skin: MOCTAR.skin }),
};
