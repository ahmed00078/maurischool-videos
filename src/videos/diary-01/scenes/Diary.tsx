import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useBeat } from '../../../shared/beat';
import { FirstFrame } from '../../../shared/diary/episode';
import { DiaryPage } from '../../../shared/diary/marks';
import { useClock } from '../../../shared/diary/stage';
import { useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { tween } from '../../../shared/tokens';
import { DIARY, SKETCH } from '../copy';
import { HookScene } from './Board';

/** Her page: Thursday. Then it turns, and the next one is the first frame again. */
export const DiaryScene: React.FC = () => {
  const { f } = useClock();
  const b = useBeat();
  const { rtl } = useLang();
  const turnAt = b(9.3);
  const t = tween(f, [turnAt, b(10)], [0, 1], (x) => x * x * (3 - 2 * x));
  return (
    <AbsoluteFill style={{ perspective: 2600, overflow: 'hidden' }}>
      {t > 0 ? (
        <AbsoluteFill style={{ zIndex: 0, isolation: 'isolate' }}>
          <FirstFrame scene={HookScene} />
          <AbsoluteFill style={{ background: '#1d1a2b', opacity: 0.4 * (1 - t) }} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ zIndex: 1, transformOrigin: rtl ? '100% 50%' : '0% 50%', transform: t > 0 ? `rotateY(${(rtl ? 1 : -1) * t * 100}deg)` : undefined, backfaceVisibility: 'hidden' }}>
        <DiaryPage
          at={0}
          lines={[
            { text: DIARY[0], at: b(1), dur: 9 },
            { text: DIARY[1], at: b(1.9), dur: 20 },
            { text: DIARY[2], at: b(3.4), dur: 10 },
          ]}
          verdict={{ at: b(4.5), dur: 22 }}
          logo={b(6.2)}
          sketch={{ at: b(6.1), dur: 32, strokes: SKETCH }}
        />
        <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(40,25,5,0.5), rgba(40,25,5,0))', opacity: t, scale: rtl ? '-1 1' : undefined }} />
      </AbsoluteFill>
      <Sfx at={turnAt} name="paper" volume={0.6} rate={0.9} />
    </AbsoluteFill>
  );
};
