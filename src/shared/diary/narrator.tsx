import React, { useContext } from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SAFE } from '../fx';
import { useBi, useLang } from '../lang';
import { FPS, tween } from '../tokens';
import { chalkFont } from '../ui/Chalkboard';
import { Said, SceneScript, useSaid } from './script';

/**
 * What the narrator says, word for word, on a strip torn from her diary: the
 * film reads with the sound off. Always at the same place, over the picture,
 * in her handwriting; what the others say is in white bubbles. Both are never
 * up at once.
 *
 * The strip lands with the voice, its ink darkening as the words are said, and
 * stays long enough to be read twice over.
 */
const INK_BLUE = '#26357f';
/** Characters a second: comfortable for French, and for Arabic, whose words are shorter. */
const READ = { fr: 13, ar: 13 };

export const Strip: React.FC<{ lines: Said[]; out: number; top?: number; size?: number; still?: boolean }> = ({ lines, out, top = SAFE.top + 12, size, still }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bi = useBi();
  const { lang, dir, rtl } = useLang();
  const at = lines[0].at;
  if (frame > out + 7 || (!still && frame < at - 3)) return null;
  const p = still ? 1 : spring({ frame: frame - at + 3, fps, config: { damping: 15, stiffness: 190, mass: 0.7 } });
  const leave = tween(frame, [out, out + 7]);
  const fs = size ?? (rtl ? 66 : 72);
  return (
    <div style={{ position: 'absolute', top, left: SAFE.side - 10, right: SAFE.right - 30, display: 'flex', justifyContent: 'center', zIndex: 28, opacity: 1 - leave }}>
      <div
        dir={dir}
        style={{
          position: 'relative',
          background: 'repeating-linear-gradient(180deg, transparent 0 60px, #cfe0f0 60px 63px), #fffaf0',
          backgroundPositionY: rtl ? 26 : 14,
          borderRadius: 14,
          padding: rtl ? '6px 34px 20px 56px' : '14px 38px 18px 60px',
          paddingInlineStart: 58,
          paddingInlineEnd: 34,
          boxShadow: '0 12px 0 rgba(50,30,10,0.2), 0 2px 26px rgba(40,24,8,0.22)',
          rotate: `${(rtl ? 1 : -1) * (0.8 + (1 - p) * 5)}deg`,
          translate: `0px ${(1 - p) * -160 - leave * 40}px`,
          fontFamily: chalkFont(lang),
          fontWeight: 700,
          fontSize: fs,
          lineHeight: rtl ? 1.42 : 0.98,
          color: INK_BLUE,
          textAlign: 'center',
          textWrap: 'balance' as never,
        }}
      >
        {/* The yellow cover's edge and the margin's red line: this comes from her diary. */}
        <div style={{ position: 'absolute', insetBlock: 0, insetInlineStart: 0, width: 20, background: '#f6c445', borderStartStartRadius: 14, borderEndStartRadius: 14 }} />
        <div style={{ position: 'absolute', insetBlock: 0, insetInlineStart: 38, width: 3, background: '#f0a4a4' }} />
        {lines.map((l, i) => {
          const words = bi(l.text).split(' ');
          const total = words.reduce((n, w) => n + w.length + 1, 0);
          let done = 0;
          // The second half of a joke waits for its time: its place is kept, empty.
          return (
            <div key={i} style={{ opacity: still || frame >= l.at - 2 ? 1 : 0 }}>
              {words.map((w, k) => {
                const from = l.at + ((l.end - l.at) * done) / total;
                done += w.length + 1;
                const said = still ? 1 : tween(frame, [from - 3, from + 3]);
                return (
                  <React.Fragment key={k}>
                    {k ? ' ' : null}
                    <span style={{ opacity: 0.42 + 0.58 * said }}>{w}</span>
                  </React.Fragment>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Every strip of the current scene. The scene's own cut takes the last one away. */
export const Narration: React.FC = () => {
  const { lang } = useLang();
  const said = useSaid();
  const { lines, strip } = useContext(SceneScript);
  if (strip === false) return null;
  const groups: string[][] = [];
  lines.forEach((l) => {
    if (l.who !== 'N') return;
    if (l.join && groups.length) groups[groups.length - 1].push(l.id);
    else groups.push([l.id]);
  });
  return (
    <>
      {groups.map((ids, g) => {
        const all = ids.map(said);
        const last = all[all.length - 1];
        const next = lines.slice(lines.findIndex((l) => l.id === ids[ids.length - 1]) + 1)[0];
        const read = last.at + (last.text[lang].length / READ[lang] + 0.5) * FPS;
        const out = Math.min(Math.max(last.end + 14, read), next ? said(next.id).at - 9 : 1e6);
        return <Strip key={g} lines={all} out={out} />;
      })}
    </>
  );
};
