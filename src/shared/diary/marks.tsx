import React, { createContext, useContext } from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SAFE } from '../fx';
import { Bi, useBi, useLang } from '../lang';
import { Sfx } from '../rig';
import { APP, clamp, EASE_IN_OUT, OUTFIT, tween } from '../tokens';
import { chalkFont } from '../ui/Chalkboard';
import { LogoMark } from '../ui/LogoMark';
import { EpisodeInfo, SERIES } from './series';
import { INK, NILA, YELLOW } from './stage';

/**
 * The marks every episode of « Le journal de Mme Fatimetou » carries: the tag
 * with the series' name and the episode's number, and the page of her diary
 * that closes it.
 */

export const DiaryContext = createContext<EpisodeInfo | null>(null);
export const useDiary = () => {
  const ep = useContext(DiaryContext);
  if (!ep) throw new Error('A diary scene needs a DiaryContext');
  return ep;
};

/** The headline's colours on the classroom wall. */
export const ON_WALL = { color: INK, accent: NILA } as const;

/** The series' name on her melhfa's indigo, then the yellow « Ép. 1 ». On the hook from frame 0, so on the cover. */
export const DiaryTag: React.FC<{ out?: number }> = ({ out }) => {
  const frame = useCurrentFrame();
  const bi = useBi();
  const { font, dir, rtl } = useLang();
  const ep = useDiary();
  const leave = out === undefined ? 0 : tween(frame, [out, out + 8], [0, 1], EASE_IN_OUT);
  return (
    <div
      dir={dir}
      style={{
        position: 'absolute',
        top: SAFE.top + 4,
        left: SAFE.side,
        right: SAFE.right,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 14,
        fontFamily: font,
        fontWeight: 800,
        fontSize: rtl ? 36 : 35,
        lineHeight: rtl ? 1.35 : 1.2,
        whiteSpace: 'nowrap',
        opacity: 1 - leave,
        zIndex: 20,
      }}
    >
      <span style={{ background: NILA, color: '#fff', borderRadius: 40, padding: rtl ? '6px 30px 10px' : '10px 30px' }}>{bi(SERIES.name)}</span>
      <span style={{ background: YELLOW, color: INK, borderRadius: 12, padding: rtl ? '5px 22px 9px' : '9px 22px', rotate: rtl ? '3deg' : '-3deg' }}>{bi(SERIES.label(ep.number))}</span>
    </div>
  );
};

/** One line of handwriting appearing in the reading direction, the pen riding its end. `waits`: it stays there, not sure, until `next`. */
export const InkLine: React.FC<{ text: string; at: number; dur: number; size: number; color: string; next?: number; waits?: boolean }> = ({ text, at, dur, size, color, next = Infinity, waits }) => {
  const frame = useCurrentFrame();
  const { lang, rtl } = useLang();
  const p = interpolate(frame, [at, at + dur], [0, 1], clamp);
  const edge = -4 + p * 108;
  const mask = `linear-gradient(${rtl ? 'to left' : 'to right'}, #000 ${edge - 3}%, transparent ${edge + 2}%)`;
  // The pen lingers a moment at the end of the line, then lifts; at `next` it is already on another one.
  const lift = waits ? 0.32 * tween(frame, [at + dur + 6, at + dur + 20]) : tween(frame, [at + dur + 2, at + dur + 8]);
  const hop = Math.sin(frame * 1.5) * 5;
  return (
    <div style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap', opacity: frame < at ? 0 : 1 }}>
      <div style={{ padding: '0.5em 0.14em', margin: '-0.5em -0.14em', fontFamily: chalkFont(lang), fontWeight: 700, fontSize: size, lineHeight: '100px', color, maskImage: mask, WebkitMaskImage: mask }}>{text}</div>
      {lift < 1 && frame < next ? (
        <svg width="10" height="10" style={{ position: 'absolute', overflow: 'visible', top: 62 + (p < 1 ? hop : 0) - lift * 60, [rtl ? 'right' : 'left']: `${Math.min(100, Math.max(0, edge))}%`, opacity: waits ? 1 : 1 - lift }}>
          <g transform={rtl ? 'translate(10 0) scale(-1 1)' : undefined}>
            <g transform="rotate(-52)">
              <path d="M 0 0 L 34 -13 L 34 13 Z" fill="#f4d9b8" />
              <path d="M 0 0 L 12 -5 L 12 5 Z" fill={color} />
              <rect x="34" y="-13" width="210" height="26" rx="4" fill={color} />
              <rect x="34" y="-13" width="210" height="9" rx="4" fill="#ffffff" opacity="0.28" />
              <rect x="232" y="-15" width="34" height="30" rx="8" fill={INK} />
            </g>
          </g>
        </svg>
      ) : null}
    </div>
  );
};

/** The blue and the red of her pens. */
export const PENS = { blue: '#26357f', red: '#d42a2a' } as const;

/** A page of her diary: the yellow cover's edge round it, `rows` ruled lines from `first` down, `pitch` apart, the margin, the holes. Inside an SVG. */
export const PageArt: React.FC<{ x: number; y: number; w: number; h: number; rows?: number; first?: number; pitch?: number; margin?: number; holes?: number[] }> = ({ x, y, w, h, rows = 8, first = 186, pitch = 100, margin = 108, holes = [170, 500, 830] }) => (
  <>
    <rect x={x - 16} y={y - 8} width={w + 34} height={h + 34} rx="28" fill="#6b4116" opacity="0.35" transform="translate(6 18)" />
    <rect x={x - 14} y={y - 12} width={w + 28} height={h + 28} rx="28" fill="#e0a41f" />
    <rect x={x + 6} y={y + 6} width={w} height={h} rx="18" fill="#e9dfc8" />
    <rect x={x} y={y} width={w} height={h} rx="18" fill="#fffaf0" />
    {Array.from({ length: rows }, (_, i) => (
      <path key={i} d={`M ${x + 26} ${y + first + i * pitch} H ${x + w - 26}`} stroke="#c9dcef" strokeWidth="4" />
    ))}
    <path d={`M ${x + margin} ${y} V ${y + h}`} stroke="#f0a4a4" strokeWidth="4" />
    {holes.map((q) => (
      <circle key={q} cx={x + 50} cy={y + q} r="17" fill="#b98350" />
    ))}
  </>
);

/** Pen strokes drawn one after the other, over the page's lines. */
const Sketch: React.FC<{ at: number; dur: number; strokes: string[]; x: number; y: number }> = ({ at, dur, strokes, x, y }) => {
  const frame = useCurrentFrame();
  const each = dur / strokes.length;
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke="#26357f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
      {strokes.map((d, i) => {
        const p = interpolate(frame, [at + i * each, at + (i + 1) * each], [0, 1], clamp);
        return p > 0 ? <path key={i} d={d} pathLength={1} strokeDasharray={p < 1 ? `${p} 2` : undefined} /> : null;
      })}
    </g>
  );
};

/** A line of the diary: its words, and the frames it is written between. */
export type DiaryLine = { text: Bi; at: number; dur: number };

/**
 * The page that closes an episode: her diary open on her desk, the day in blue
 * ink, then the verdict in red, and only then, small, whose app it was. The
 * page slides in at `at`.
 */
export const DiaryPage: React.FC<{
  at: number;
  lines: DiaryLine[];
  /** The series' own, unless the day was not like the others: then `words`, the usual beginning, and what comes after it on the next line. */
  verdict: { at: number; dur: number; words?: [DiaryLine, DiaryLine] };
  logo: number;
  /** What she adds under the verdict, on one line or two: it leads back to the first line of the film. */
  ps?: DiaryLine | DiaryLine[];
  /** A small ink drawing at the foot of the page: SVG paths in a 740 × 350 box, drawn one after the other. */
  sketch?: { at: number; dur: number; strokes: string[] };
  /** A few words in red beside the drawing, from its end. */
  note?: Bi;
}> = ({ at, lines, verdict, logo, ps: after, sketch, note }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bi = useBi();
  const { dir, rtl, font } = useLang();
  const ps = after === undefined ? [] : Array.isArray(after) ? after : [after];
  const red: DiaryLine[] = verdict.words ?? [{ text: SERIES.verdict, at: verdict.at, dur: verdict.dur }];
  const p = spring({ frame: frame - at, fps, config: { damping: 17, stiffness: 120 } });
  const l = spring({ frame: frame - logo, fps, config: { damping: 15, stiffness: 150 } });
  const PAGE = { x: 84, y: 300, w: 912, h: 1000 };
  // Nothing is still while she writes: the page settles a hair closer.
  const near = 1 + 0.02 * tween(frame, [at, at + 150], [0, 1], (t) => t);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #c08a52 0%, #a87140 100%)', overflow: 'hidden' }}>
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
        {[140, 470, 830, 1240, 1610].map((y, i) => (
          <path key={y} d={`M 0 ${y} Q 300 ${y + (i % 2 ? 26 : -20)} 620 ${y + 6} T 1080 ${y - 8}`} stroke="#8f5c31" strokeWidth="5" fill="none" opacity="0.35" />
        ))}
        <rect x="0" y="0" width="1080" height="1920" fill="#fff3d6" opacity="0.06" />
      </svg>
      <AbsoluteFill style={{ translate: `0px ${(1 - p) * 1500}px`, rotate: `${(rtl ? -1 : 1) * (-1.6 + (1 - p) * 7)}deg`, scale: String(near), transformOrigin: '540px 800px' }}>
        <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <g transform={rtl ? 'translate(1080 0) scale(-1 1)' : undefined}>
            <PageArt {...PAGE} />
            {sketch ? <g transform={ps.length ? `translate(${(PAGE.x + 134) * 0.22 + 60} ${(PAGE.y + 716) - (PAGE.y + 632) * 0.76}) scale(0.76)` : undefined}><Sketch {...sketch} x={PAGE.x + 134} y={PAGE.y + 632} /></g> : null}
          </g>
        </svg>
        <div dir={dir} style={{ position: 'absolute', top: PAGE.y + (rtl ? 88 : 96), left: rtl ? PAGE.x + 30 : PAGE.x + 136, right: rtl ? 1080 - PAGE.x - PAGE.w + 136 : 1080 - PAGE.x - PAGE.w + 20 }}>
          {lines.map((line, i) => (
            <div key={i} style={{ height: 100 }}>
              <InkLine text={bi(line.text)} at={line.at} dur={line.dur} next={lines[i + 1]?.at ?? verdict.at} size={rtl ? 70 : 78} color={PENS.blue} />
            </div>
          ))}
          {red.map((line, i) => (
            <div key={i} style={{ height: 100, marginTop: i === 0 && red.length === 1 ? 100 : 0 }}>
              <InkLine text={bi(line.text)} at={line.at} dur={line.dur} next={red[i + 1]?.at} waits={i < red.length - 1} size={rtl ? (red.length > 1 ? 92 : 104) : red.length > 1 ? 88 : 76} color={PENS.red} />
            </div>
          ))}
          {ps.map((line, i) => (
            <div key={i} style={{ height: 100 }}>
              <InkLine text={bi(line.text)} at={line.at} dur={line.dur} next={ps[i + 1]?.at} size={rtl ? 56 : 58} color={PENS.blue} />
            </div>
          ))}
        </div>
        {sketch && note ? (
          <div dir={dir} style={{ position: 'absolute', top: PAGE.y + 868, insetInlineStart: PAGE.x + 468, rotate: rtl ? '4deg' : '-4deg' }}>
            <InkLine text={bi(note)} at={sketch.at + sketch.dur} dur={16} size={rtl ? 60 : 66} color={PENS.red} />
          </div>
        ) : null}
      </AbsoluteFill>
      <div style={{ position: 'absolute', top: 1352, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: Math.min(1, l * 1.4), translate: `0px ${(1 - l) * 40}px` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, direction: 'ltr', background: '#fff', borderRadius: 26, padding: '12px 28px', boxShadow: '0 10px 0 rgba(80,45,10,0.22)' }}>
          <LogoMark width={58} violet={APP.logo.violet} ink={APP.logo.ink} />
          <span style={{ fontFamily: OUTFIT, fontWeight: 700, fontSize: 50, letterSpacing: -0.8, color: APP.logo.violet, lineHeight: 1.1 }}>
            Mauri<span style={{ color: APP.logo.ink }}>School</span>
          </span>
        </div>
        <div dir={dir} style={{ fontFamily: font, fontWeight: 700, fontSize: 32, color: '#fff7e6' }}>
          {bi(SERIES.hashtag)}
        </div>
      </div>
      <Sfx at={at} name="paper" volume={0.55} />
      {lines.map((line, i) => (
        <Sfx key={i} at={line.at} name="chalk" volume={0.12} rate={1.3} length={line.dur} />
      ))}
      {ps.map((line, i) => (
        <Sfx key={i} at={line.at} name="chalk" volume={0.12} rate={1.3} length={line.dur} />
      ))}
      {sketch ? <Sfx at={sketch.at} name="chalk" volume={0.1} rate={1.4} length={sketch.dur} /> : null}
      {red.map((line, i) => (
        <Sfx key={i} at={line.at} name="chalk" volume={0.16} rate={1.15} length={line.dur} />
      ))}
    </AbsoluteFill>
  );
};
