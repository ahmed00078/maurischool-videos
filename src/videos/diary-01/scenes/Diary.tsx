import React from 'react';
import { AbsoluteFill } from 'remotion';
import { NextPage } from '../../../shared/diary/episode';
import { DiaryPage } from '../../../shared/diary/marks';
import { useSaid, useSceneEnd } from '../../../shared/diary/script';
import { useClock } from '../../../shared/diary/stage';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { tween } from '../../../shared/tokens';
import { DIARY, SKETCH } from '../copy';

/** Her page: Thursday, written as she says it. Then it turns, and the next one is the first frame again. */
export const DiaryScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const bi = useBi();
  const { rtl } = useLang();
  const end = useSceneEnd();
  const [alone, verdict, ps] = [said('alone'), said('verdict'), said('ps')];
  const turnAt = end - 11;
  const t = tween(f, [turnAt, end], [0, 1], (x) => x * x * (3 - 2 * x));
  // Each row takes its share of the sentence.
  const sizes = DIARY.map((l) => bi(l).length + 1);
  const all = sizes.reduce((a, n) => a + n, 0);
  let done = 0;
  const lines = DIARY.map((text, i) => {
    const at = alone.at + ((alone.end - alone.at) * done) / all;
    done += sizes[i];
    return { text, at, dur: ((alone.end - alone.at) * sizes[i]) / all };
  });
  return (
    <AbsoluteFill style={{ perspective: 2600, overflow: 'hidden' }}>
      {t > 0 ? (
        <AbsoluteFill style={{ zIndex: 0, isolation: 'isolate' }}>
          <NextPage />
          <AbsoluteFill style={{ background: '#1d1a2b', opacity: 0.4 * (1 - t) }} />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{ zIndex: 1, transformOrigin: rtl ? '100% 50%' : '0% 50%', transform: t > 0 ? `rotateY(${(rtl ? 1 : -1) * t * 100}deg)` : undefined, backfaceVisibility: 'hidden' }}>
        <DiaryPage
          at={0}
          lines={lines}
          verdict={{ at: verdict.at, dur: verdict.end - verdict.at }}
          logo={verdict.end + 6}
          sketch={{ at: verdict.end + 8, dur: Math.max(20, ps.at - verdict.end - 6), strokes: SKETCH }}
          ps={{ text: ps.text, at: ps.at, dur: ps.end - ps.at }}
        />
        <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(40,25,5,0.5), rgba(40,25,5,0))', opacity: t, scale: rtl ? '-1 1' : undefined }} />
      </AbsoluteFill>
      <Sfx at={turnAt} name="paper" volume={0.6} rate={0.9} />
    </AbsoluteFill>
  );
};
