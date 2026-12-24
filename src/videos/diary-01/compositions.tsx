import React from 'react';
import { Diary01 } from './Diary';

/**
 * diary-01 — « Le journal de Mme Fatimetou », ép. 1 « Les bavards » (January
 * 2027), French and Arabic, 40.5 s, no voice, looping.
 *
 *   Diary01-FR/AR          the published cuts, the cover on frame 0
 *   Diary01-FR/AR-Check    the same with the Reels/TikTok zones drawn
 *   Diary01-Cover-FR/AR    the cover as a still
 *   Diary01-<scene>        each scene alone, in French
 */
export const Diary01Compositions: React.FC = () => <Diary01.Compositions prefix="Diary01" folder="diary-01" />;
