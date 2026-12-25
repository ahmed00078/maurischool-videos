import React from 'react';
import { Diary03 } from './Diary';

/**
 * diary-03 — « Le journal de Mme Fatimetou », ép. 3 « L’excuse n° 17 » (January
 * 2027), told by the teacher, French and Arabic, looping.
 *
 *   Diary03-FR/AR          the published cuts (99.5 s and 100.5 s with the guide voice), the cover on frame 0
 *   Diary03-FR/AR-Check    the same with the Reels/TikTok zones drawn
 *   Diary03-Cover-FR/AR    the cover as a still
 *   Diary03-<scene>        each scene alone, in French
 */
export const Diary03Compositions: React.FC = () => <Diary03.Compositions prefix="Diary03" folder="diary-03" />;
