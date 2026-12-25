import React from 'react';
import { AbsoluteFill } from 'remotion';
import * as M from '../../../shared/cast/moves';
import { Actor, personOf } from '../../../shared/diary/actor';
import { BackWall } from '../../../shared/diary/desks';
import { NextPage } from '../../../shared/diary/episode';
import { ListBox, ListPage, Row, Turning } from '../../../shared/diary/list';
import { DiaryPage, DiaryTag } from '../../../shared/diary/marks';
import { Strip } from '../../../shared/diary/narrator';
import { Said, useSaid, useSceneEnd } from '../../../shared/diary/script';
import { Layer, StageCam, useClock } from '../../../shared/diary/stage';
import { Vignette } from '../../../shared/fx';
import { useBi, useLang } from '../../../shared/lang';
import { Sfx } from '../../../shared/rig';
import { EASE_IN_OUT, tween } from '../../../shared/tokens';
import { CHECKED, DIARY, EXCUSES, SKETCH } from '../copy';

const { FACE } = M;
/** Her list, on its two pages: what is on the first, and on the second, whose last line is still empty. */
export const LIST_BOX: ListBox = { x: 70, y: 872, w: 900, h: 1240, pitch: 73, size: 59 };
export const rowsOf = (from: number, to: number): Row[] => EXCUSES.slice(from - 1, to).map((text, i) => ({ n: String(from + i), text }));

/** A line's sentences, one under the other. */
const sentences = (l: Said): Said[] => {
  const [fr, ar] = [l.text.fr, l.text.ar].map((t) => t.split(/(?<=\.) /));
  return fr.map((t, i) => ({ ...l, text: { fr: t, ar: ar[i] } }));
};

/**
 * The cover: her list, sixteen lines long, a 17 with nothing after it, and
 * behind it, very small, the one who is going to need it. Then the pages go
 * back to number 1, and the red pen counts.
 */
export const HookScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const { rtl } = useLang();
  const [all, count] = [said('all'), said('count')];
  const back = 15;
  const rings = 62;
  const ahead = count.at + 6;
  const ring = count.end - 12;
  // Page 1 lies over page 2: gone, back, gone again.
  const over = (d: number) => f < ahead - 4 ? 1 - tween(f, [back + d, back + d + 13], [0, 1], EASE_IN_OUT) : tween(f, [ahead + d, ahead + d + 13], [0, 1], EASE_IN_OUT);
  const sidi = React.useMemo(() => M.act(personOf('sidi').build, [
    { at: -60, do: [M.shrug, FACE.worried, { sweat: 1, brow: 0.8, smile: -0.1, lx: 0, ly: 0.5, tilt: 5 }] },
    // He counts with her, from up there.
    { at: 8, dur: 12, do: [M.bothDown, FACE.worried, { sweat: 1, lx: -0.7, ly: 0.7, yaw: -0.3, pitch: 0.12, tilt: 0 }] },
    { at: rings - 12, dur: 12, do: { lx: 0.6, ly: 0.8, yaw: 0.25, brow: 1 } },
    { at: rings + 30, dur: 14, do: [FACE.happy, { open: 0, blush: 0.6, sweat: 1, lx: 0, ly: 0, yaw: 0, pitch: 0, smile: 0.9 }] },
    { at: ahead + 4, dur: 10, do: [FACE.surprised, { open: 0.3, round: 0.5, sweat: 1, ly: 0.9, pitch: 0.2 }] },
    { at: ring + 4, dur: 10, do: [FACE.worried, { sweat: 1, ly: 0.2, pitch: 0, shL: 14, shR: 14 }] },
  ], { seed: 1 }), [ahead, ring]);
  const first = rowsOf(1, 9).map((r, i): Row => ({ ...r, ring: rings + i * 5 }));
  const second: Row[] = [...rowsOf(10, 16), { n: '17', ring }];
  const pages = [0, 4, 8];
  // The numbers clear of the app's buttons, which stay on the right in Arabic.
  const box = { ...LIST_BOX, x: rtl ? 132 : LIST_BOX.x };
  return (
    <AbsoluteFill>
      <StageCam move={ahead} shots={[{ at: 0, zoom: 1, focus: [540, 900] }, { at: ahead, zoom: 1.04, focus: [540, 900] }]}>
        <Layer>
          <g transform="translate(0 40)"><BackWall /></g>
          <Actor who="sidi" f={f} play={sidi} at={[540, 1290]} s={1.06} shadow={false} />
        </Layer>
        <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: '50% 40%' }}>
          <AbsoluteFill style={{ transform: 'rotateX(13deg)', transformOrigin: '50% 80%', transformStyle: 'preserve-3d' }}>
            <ListPage box={box} rows={second} />
            {[...pages].reverse().map((d, k) => (
              <Turning key={d} t={over(f < ahead - 4 ? d : 8 - d)}>
                <ListPage box={box} rows={k === pages.length - 1 ? first : rowsOf(3 + k * 3, 11 + k * 3)} />
              </Turning>
            ))}
          </AbsoluteFill>
        </AbsoluteFill>
      </StageCam>
      <Vignette strength={0.2} />
      <DiaryTag />
      <Strip lines={rtl ? [all] : sentences(all)} out={count.at - 9} top={rtl ? 298 : 306} size={rtl ? 72 : 80} still />
      <Strip lines={[count]} out={count.end + 90} top={rtl ? 298 : 306} />
      {pages.map((d) => <Sfx key={d} at={back + d} name="paper" volume={0.5} rate={1.1 + d * 0.03} />)}
      {first.map((r, i) => <Sfx key={i} at={r.ring!} name="flick" volume={0.32} rate={0.9 + i * 0.05} />)}
      {pages.map((d) => <Sfx key={d} at={ahead + d} name="paper" volume={0.5} rate={1.15 + d * 0.03} />)}
      <Sfx at={ring} name="chalk" volume={0.2} rate={1.3} length={8} />
    </AbsoluteFill>
  );
};

/** Her page: two days of truth. Then it turns, and the next one is the list again. */
export const DiaryScene: React.FC = () => {
  const { f } = useClock();
  const said = useSaid();
  const bi = useBi();
  const { rtl } = useLang();
  const end = useSceneEnd();
  const [truth, verdict, ps] = [said('truth'), said('verdict'), said('ps')];
  const turnAt = end - 11;
  const t = tween(f, [turnAt, end], [0, 1], (x) => x * x * (3 - 2 * x));
  const sizes = DIARY.map((l) => bi(l).length + 1);
  const all = sizes.reduce((a, n) => a + n, 0);
  let done = 0;
  const lines = DIARY.map((text, i) => {
    const at = truth.at + ((truth.end - truth.at) * done) / all;
    done += sizes[i];
    return { text, at, dur: ((truth.end - truth.at) * sizes[i]) / all };
  });
  const draw = { at: verdict.end + 6, dur: Math.max(20, ps.at - verdict.end - 28) };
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
          sketch={{ ...draw, strokes: SKETCH }}
          note={CHECKED}
          ps={{ text: ps.text, at: ps.at, dur: ps.end - ps.at }}
        />
        <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(40,25,5,0.5), rgba(40,25,5,0))', opacity: t, scale: rtl ? '-1 1' : undefined }} />
      </AbsoluteFill>
      <Sfx at={ps.end + 6} name="chew" volume={0.5} />
      <Sfx at={turnAt} name="paper" volume={0.6} rate={0.9} />
    </AbsoluteFill>
  );
};
