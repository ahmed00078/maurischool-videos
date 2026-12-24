import type { HeadLook } from './face';
import type { Person } from './figure';
import { cardigan, hoodie, shirt, top, vest, withBag } from './clothes';
import { cap, capBack, curls, glasses, hood, parts, plaits, puffs, tuft } from './hair';
import { PRINTS } from './robes';
import { TEEN, clothOf, skinOf } from './rig';

/**
 * The rest of the class: eight pupils with no name and no gag, to fill the
 * desks and the yard behind the five we know. Their colours are quieter than
 * the leads', so that the eye goes past them.
 */
type Base = Omit<HeadLook, 'skin' | 'brow'>;
const face: Base = { W: 79, top: 108, chin: 90, jaw: 0.78, chinW: 0.34, jawY: 54, eye: { w: 20, h: 15.5, u: 0.43, y: 5 }, nose: { w: 11.5, y: 34 }, mouth: { w: 20, y: 57 } };
const girl: Base = { ...face, W: 77, jaw: 0.75, eye: { ...face.eye, lash: 0.6 } };
const S = { sand: skinOf('#cf9a6c'), amber: skinOf('#bd8455'), clay: skinOf('#a26a43'), cocoa: skinOf('#83523a'), umber: skinOf('#6a402d') };
const INK = '#1f1513';
const GREY = clothOf('#565c6b');
const DENIM = clothOf('#53688a');
const SAND = clothOf('#b9a481', { line: '#6f5c3d' });
const WHITE = clothOf('#f6f4ec', { shade: '#cdd0d8', line: '#8b92a3' });
const short = (line = 62, up = 6, recede = 2, color = INK) => ({ back: capBack({ color, up }), over: cap({ color, line, up, recede }) });

const mint = clothOf('#7fb8a4', { light: '#a9d6c5', line: '#2f5a4c' });
const rose = clothOf('#d9a3ad', { light: '#efc8cf', line: '#7d4753' });
const braids = plaits({ color: INK, beads: ['#e9e2d2', '#8fb3d9'], len: 86 });
const buns = puffs(INK, '#7fb8a4');
const mop = curls('#2a1b16');

export const EXTRAS: Person[] = [
  { build: { ...TEEN, hipY: 318, thigh: 156, shin: 146 }, skin: S.umber, head: { ...face, skin: S.umber, brow: { t: 8, y: -28, color: INK, arch: 6 }, ...short(66, 4, 0) }, outfit: shirt({ c: clothOf('#8fb3d9', { light: '#b9d1ea', line: '#3b5c80' }), pants: GREY, shoe: '#2a2326', skin: S.umber, long: false }) },
  { build: { ...TEEN, shoulder: 70 }, skin: S.sand, head: { ...girl, skin: S.sand, brow: { t: 6.8, y: -27, color: '#33201a', arch: 9 }, covered: true, ...hood({ c: mint, front: 64, loose: 1.08, fall: [1.18, 158], sides: 0.92, pinch: 0.94, lean: -0.3 }) }, outfit: top({ c: WHITE, long: true, len: 92, flare: 12, pants: DENIM, shoe: '#e9e4da', skin: S.sand }) },
  { build: { ...TEEN, hipY: 304, thigh: 149, shin: 139 }, skin: S.clay, head: { ...face, skin: S.clay, brow: { t: 8.4, y: -28, color: INK, arch: 7 }, back: capBack({ color: INK, up: 5 }), over: parts(cap({ color: INK, line: 60, up: 5 }), glasses({ color: '#3b4a63', r: 24, shape: 0.5, w: 4.4 })) }, outfit: vest({ c: clothOf('#8a4a52', { light: '#ad6d74', line: '#42191f' }), shirt: WHITE, pants: SAND, shoe: '#4a3527', skin: S.clay }) },
  { build: { ...TEEN, shoulder: 68, hipY: 308, thigh: 151, shin: 141 }, skin: S.cocoa, head: { ...girl, skin: S.cocoa, brow: { t: 6.6, y: -28, color: INK, arch: 10 }, back: parts(buns.back, capBack({ color: INK, up: 5 })), over: parts(cap({ color: INK, line: 60, up: 5, recede: 3, side: 0.93 }), buns.over) }, outfit: top({ c: clothOf('#c9b26a', { light: '#e2d197', line: '#6d5a1f' }), skirt: GREY, shoe: '#efe9e1', skin: S.cocoa }) },
  { build: { ...TEEN, hipY: 322, thigh: 158, shin: 148 }, skin: S.amber, head: { ...face, skin: S.amber, brow: { t: 8.6, y: -27, color: '#2a1b16', arch: 6 }, back: parts(mop.back, capBack({ color: '#2a1b16', up: 6 })), over: mop.over }, outfit: withBag(top({ c: clothOf('#6f8f73', { light: '#94b098', line: '#31482f' }), pants: DENIM, shoe: '#dcd8cf', skin: S.amber }), clothOf('#6b4a3a')) },
  { build: { ...TEEN, shoulder: 70, hipY: 316, thigh: 155, shin: 145 }, skin: S.clay, head: { ...girl, skin: S.clay, brow: { t: 6.8, y: -27, color: INK, arch: 10 }, covered: true, ...hood({ c: rose, print: PRINTS.dots('#fff1f1'), front: 62, loose: 1.1, fall: [1.2, 160], sides: 0.92, pinch: 0.94, lean: 0.2 }) }, outfit: top({ c: clothOf('#6a7698', { light: '#929dbd', line: '#2d3550' }), long: true, len: 96, flare: 12, pants: GREY, shoe: '#e9e4da', skin: S.clay }) },
  { build: { ...TEEN, hipY: 310, thigh: 152, shin: 142, shoulder: 76 }, skin: S.sand, head: { ...face, skin: S.sand, W: 81, brow: { t: 8, y: -28, color: '#33201a', arch: 7 }, back: capBack({ color: '#33201a', up: 8 }), over: parts(tuft('#33201a'), cap({ color: '#33201a', line: 58, up: 8 })) }, outfit: hoodie({ c: clothOf('#a8705a', { light: '#c99581', line: '#57301f' }), pants: GREY, shoe: '#e0dcd3', skin: S.sand, tee: '#f1ece1' }) },
  { build: { ...TEEN, shoulder: 68, hipY: 302, thigh: 148, shin: 138 }, skin: S.umber, head: { ...girl, skin: S.umber, brow: { t: 6.6, y: -28, color: INK, arch: 9 }, back: parts(braids.back, capBack({ color: INK, up: 5 })), over: parts(cap({ color: INK, line: 62, up: 5, recede: 3, side: 0.94 }), braids.over) }, outfit: cardigan({ c: clothOf('#7a86a8', { light: '#a3adc8', line: '#343d59' }), shirt: WHITE, pants: SAND, shoe: '#4a3527', skin: S.umber }) },
];
