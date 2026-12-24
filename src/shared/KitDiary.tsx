import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Amadou, Brahim, Coumba, Director, Guard, ScarfGirl, Sidi, Teacher, Yahya } from './diary/cast';
import { Layer, Puppet } from './diary/stage';
import { Lang, LangProvider } from './lang';

/**
 * Everyone in « Le journal de Mme Fatimetou », to check the drawings before an
 * episode stages them. Top to bottom: the adults, the front row, the back row.
 */
const CAST: React.ReactNode[] = [
  <Teacher diary />,
  <Director />,
  <Guard tea />,
  <Brahim register="Registre" />,
  <Amadou chalk={[368, 80]} />,
  <Coumba hand={1} />,
  <ScarfGirl hush={1} />,
  <Sidi />,
  <Yahya bag />,
];

export const KitDiary: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangProvider lang={lang}>
    <AbsoluteFill style={{ background: '#f0d2a0' }}>
      {[0, 1, 2].map((row) => (
        <AbsoluteFill key={row} style={{ top: row * 640, height: 620, overflow: 'hidden' }}>
          <Layer>
            {[0, 1, 2].map((col) => (
              <Puppet key={col} x={10 + col * 355} y={20} s={0.86}>
                {CAST[row * 3 + col]}
              </Puppet>
            ))}
          </Layer>
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  </LangProvider>
);
