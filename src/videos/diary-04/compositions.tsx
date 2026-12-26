import React from 'react';
import { Diary04 } from './Diary';

/**
 * diary-04 — « Le journal de Mme Fatimetou », ép. 4 « La fenêtre » (February
 * 2027), told by the teacher, French and Arabic, looping.
 *
 *   Diary04-FR/AR          the published cuts, the cover on frame 0
 *   Diary04-FR/AR-Check    the same with the Reels/TikTok zones drawn
 *   Diary04-Cover-FR/AR    the cover as a still
 *   Diary04-<scene>        each scene alone, in French
 */
export const Diary04Compositions: React.FC = () => <Diary04.Compositions prefix="Diary04" folder="diary-04" />;
