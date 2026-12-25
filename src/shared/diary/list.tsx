import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { Bi, useBi, useLang } from '../lang';
import { clamp } from '../tokens';
import { chalkFont } from '../ui/Chalkboard';
import { InkLine, PageArt, PENS } from './marks';
import { STAGE_H, STAGE_W } from './stage';

/**
 * A page of her diary that is a list: red numbers in the margin, one line of
 * blue ink each. She keeps a list of everything.
 */
export type Row = {
  n: string;
  text?: Bi;
  /** Written while we watch, between `at` and `at + dur`; without it, it is there already. */
  at?: number;
  dur?: number;
  color?: string;
  /** Her red pen rings the number at this frame. */
  ring?: number;
};
export type ListBox = { x: number; y: number; w: number; h: number; pitch: number; size: number };

export const ListPage: React.FC<{ box: ListBox; rows: Row[] }> = ({ box, rows }) => {
  const frame = useCurrentFrame();
  const bi = useBi();
  const { lang, dir, rtl } = useLang();
  const { x, y, w, h, pitch, size } = box;
  // The first line's ruling, and each line of ink sitting on its own.
  const first = Math.round(pitch * 1.3);
  const margin = Math.round(size * 1.8);
  const fs = rtl ? size * 0.98 : size;
  const digits = { fontFamily: chalkFont(lang), fontWeight: 700, fontSize: size * (rtl ? 0.96 : 1.12), lineHeight: '100px', color: PENS.red } as const;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={STAGE_W} height={STAGE_H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <g transform={rtl ? `translate(${STAGE_W} 0) scale(-1 1)` : undefined}>
          <PageArt x={x} y={y} w={w} h={h} rows={Math.floor((h - first) / pitch) + 1} first={first} pitch={pitch} margin={margin} holes={[]} />
        </g>
      </svg>
      <div dir={dir} style={{ position: 'absolute', top: y + first - (rtl ? 82 : 79), left: rtl ? STAGE_W - x - w : x, width: w }}>
        {rows.map((r, i) => {
          const ring = r.ring === undefined ? 0 : interpolate(frame, [r.ring, r.ring + 7], [0, 1], clamp);
          return (
            <div key={r.n} style={{ position: 'absolute', top: i * pitch, insetInlineStart: 0, width: w, height: pitch }}>
              <div style={{ ...digits, position: 'absolute', insetInlineStart: 0, width: margin - 10, textAlign: 'end' }}>{r.n}.</div>
              {ring > 0 ? (
                <svg width="104" height="78" style={{ position: 'absolute', overflow: 'visible', top: 10, insetInlineStart: margin - 98 }}>
                  <ellipse cx="54" cy="39" rx="50" ry="32" fill="none" stroke={PENS.red} strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray={`${ring} 2`} transform="rotate(-8 54 39)" />
                </svg>
              ) : null}
              <div style={{ position: 'absolute', insetInlineStart: margin + 22 }}>
                {r.text ? <InkLine text={bi(r.text)} at={r.at ?? -200} dur={r.dur ?? 10} size={fs} color={r.color ?? PENS.blue} /> : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** A page turning about its bound edge: 0 lies flat, 1 is gone. */
export const Turning: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const { rtl } = useLang();
  if (t >= 1) return null;
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: rtl ? '98% 50%' : '2% 50%', transform: t > 0 ? `rotateY(${(rtl ? 1 : -1) * t * 104}deg)` : undefined, backfaceVisibility: 'hidden' }}>{children}</div>;
};
