import React from 'react';
import { KitCompositions } from './shared/compositions';
import { MomentsCompositions } from './shared/moments/compositions';
import { Chevre01Compositions } from './videos/chevre-01/compositions';
import { Chevre02Compositions } from './videos/chevre-02/compositions';
import { Diary01Compositions } from './videos/diary-01/compositions';
import { Diary02Compositions } from './videos/diary-02/compositions';
import { Diary03Compositions } from './videos/diary-03/compositions';
import { Diary04Compositions } from './videos/diary-04/compositions';
import { Groupe01Compositions } from './videos/groupe-01/compositions';
import { Promo2026Compositions } from './videos/promo-2026/compositions';
import { PromoV1Compositions } from './videos/promo-v1/compositions';
import { Verite01Compositions } from './videos/verite-01/compositions';
import { Verite02Compositions } from './videos/verite-02/compositions';
import { Verite03Compositions } from './videos/verite-03/compositions';
import { Tour2026Compositions } from './videos/tour-2026/compositions';
import { TeachersDay2026Compositions } from './videos/teachers-day-2026/compositions';

/**
 * Every video registers its own compositions in src/videos/<video>/compositions.tsx,
 * inside a <Folder> named after it, with ids prefixed by it. Add a new video here.
 */
export const RemotionRoot: React.FC = () => (
  <>
    <Diary01Compositions />
    <Diary02Compositions />
    <Diary03Compositions />
    <Diary04Compositions />
    <Tour2026Compositions />
    <Groupe01Compositions />
    <Chevre01Compositions />
    <Chevre02Compositions />
    <Verite03Compositions />
    <Verite02Compositions />
    <Verite01Compositions />
    <TeachersDay2026Compositions />
    <Promo2026Compositions />
    <PromoV1Compositions />
    <MomentsCompositions />
    <KitCompositions />
  </>
);
