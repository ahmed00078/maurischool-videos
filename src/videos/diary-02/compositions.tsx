import React from 'react';
import { Diary02 } from './Diary';

/**
 * diary-02 — « Le journal de Mme Fatimetou », ép. 2 « Quelle page ? » (January
 * 2027), told by the teacher, French and Arabic, looping.
 *
 *   Diary02-FR/AR          the published cuts (95.5 s and 110 s with the guide voice), the cover on frame 0
 *   Diary02-FR/AR-Check    the same with the Reels/TikTok zones drawn
 *   Diary02-Cover-FR/AR    the cover as a still
 *   Diary02-<scene>        each scene alone, in French
 */
export const Diary02Compositions: React.FC = () => <Diary02.Compositions prefix="Diary02" folder="diary-02" />;
