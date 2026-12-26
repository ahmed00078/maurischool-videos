import React from 'react';
import type { HeadPart, HeadView } from './face';
import { V2, at, blend, clamp01, curve, lerp, n1, ribbon } from './rig';

/** Hair, beards, glasses: the parts of a head that make somebody of it. All of them turn with it. */

/**
 * Short hair: a cap from ear to ear. `line` is how high the hairline is, `up`
 * how thick the hair stands over the skull, `recede` how far it has gone back
 * at the temples.
 */
export const cap = (o: { color: string; line?: number; up?: number; recede?: number; side?: number; shine?: number }): HeadPart => (v) => {
  const { color, line = 66, up = 9, recede = 6, side = 0.86, shine = 0.35 } = o;
  const { W, top } = v.look;
  const t = -(top + up) + v.p.pitch * 3;
  const tx = -v.yaw * 6;
  // the skull's own edges, a hair wider: narrower on the side we see less of
  const wL = -W * (1.03 - 0.05 * Math.max(0, -v.yaw) + 0.02 * Math.max(0, v.yaw));
  const wR = W * (1.03 - 0.05 * Math.max(0, v.yaw) + 0.02 * Math.max(0, -v.yaw));
  const hy = v.y(-line, 1.5);
  // no strand of the hairline may leave the head on the far side
  const edge = (y: number) => (y > -8 ? 1 : Math.sqrt(Math.max(0.02, 1 - ((y + 8) / (-top - 4)) ** 2)) ** 0.86);
  const p = (u: number, y: number): V2 => [Math.min(wR * edge(y) - 4, Math.max(wL * edge(y) + 4, v.x(u))), y];
  const base = v.y(-6, 0.3);
  const hairline: V2[] = [p(side * 1.06, base + 8), p(side, base + 4), p(side * 0.94, v.y(-32, 1)), p(0.68, hy + 2 - recede), p(0.3, hy - 1), p(0, hy + 1), p(-0.3, hy - 1), p(-0.68, hy + 2 - recede), p(-side * 0.94, v.y(-32, 1)), p(-side, base + 4), p(-side * 1.06, base + 8)];
  return (
    <g>
      <path
        d={`M ${n1(wL)} ${n1(base - 10)} C ${n1(wL * 1.01)} ${n1(t * 0.62)} ${n1(-W * 0.66 + tx)} ${n1(t)} ${n1(tx)} ${n1(t)} C ${n1(W * 0.66 + tx)} ${n1(t)} ${n1(wR * 1.01)} ${n1(t * 0.62)} ${n1(wR)} ${n1(base - 10)} ${curve(hairline, false)} Z`}
        fill={color}
        stroke={blend(color, '#0c0608', 0.45)}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d={ribbon([[-W * 0.62 + tx, t * 0.72], [-W * 0.3 + tx, t * 0.9], [W * 0.12 + tx, t * 0.93]], [0.5, 5, 0.5])} fill={blend(color, '#ffffff', 0.4)} opacity={shine} />
    </g>
  );
};

/** The same cap whole, for behind the head, so that no light shows between the hair and the skull. */
export const capBack = (o: { color: string; up?: number }): HeadPart => (v) => {
  const { color, up = 9 } = o;
  const { W, top } = v.look;
  const t = -(top + up) + v.p.pitch * 3;
  const tx = -v.yaw * 6;
  const base = v.y(-6, 0.3);
  const L = -W * (1.03 - 0.05 * Math.max(0, -v.yaw) + 0.02 * Math.max(0, v.yaw));
  const R = W * (1.03 - 0.05 * Math.max(0, v.yaw) + 0.02 * Math.max(0, -v.yaw));
  return <path d={`M ${n1(L)} ${n1(base)} C ${n1(L * 1.01)} ${n1(t * 0.62)} ${n1(-W * 0.66 + tx)} ${n1(t)} ${n1(tx)} ${n1(t)} C ${n1(W * 0.66 + tx)} ${n1(t)} ${n1(R * 1.01)} ${n1(t * 0.62)} ${n1(R)} ${n1(base)} Z`} fill={color} />;
};

/** A trimmed beard along the jaw, with its moustache. `y` is how high it climbs the cheek, `o` how dense it is. */
export const beard = (o: { color: string; density?: number; cheek?: number; chinless?: boolean }): HeadPart => (v) => {
  const { color, density = 0.92, cheek = 34 } = o;
  const { W, chin, mouth, nose } = v.look;
  const my = v.y(mouth.y, 1.1);
  const open = v.p.open;
  const p = (u: number, y: number, d = 1): V2 => [v.x(u), v.y(y, d)];
  const inner: V2[] = [p(0.99, -2), p(0.86, cheek * 0.6), p(0.62, cheek + 12), [v.x(0.44), my - 9], [v.x(0.36), my + 8 + open * 10], [v.x(0.2), my + 15 + open * 24], [v.x(0), my + 14 + open * 26], [v.x(-0.2), my + 15 + open * 24], [v.x(-0.36), my + 8 + open * 10], [v.x(-0.44), my - 9], p(-0.62, cheek + 12), p(-0.86, cheek * 0.6), p(-0.99, -2)];
  return (
    <g opacity={density}>
      <path d={`M ${n1(-W * 1.2)} -4 L ${n1(-W * 1.2)} ${chin + 40} L ${n1(W * 1.2)} ${chin + 40} L ${n1(W * 1.2)} -4 ${curve(inner, false)} Z`} fill={color} />
      <path d={moustachePath(v, nose.y + 11, 0.44, 7)} fill={color} />
      <path d={`M ${n1(v.x(0) - 4)} ${n1(my + 14 + open * 25)} h 8 l -2 9 h -4 Z`} fill={color} />
    </g>
  );
};

const moustachePath = (v: HeadView, y: number, reach: number, r: number) => {
  const s = v.p.smile * 4;
  const m = (u: number, dy: number): V2 => [v.x(u), v.y(y + dy, 1.15)];
  return ribbon([m(-reach, 13 - s), m(-reach * 0.68, 4 - s * 0.5), m(-reach * 0.28, 0), m(0, 2), m(reach * 0.28, 0), m(reach * 0.68, 4 - s * 0.5), m(reach, 13 - s)], [0.8, r * 0.75, r, r * 0.62, r, r * 0.75, 0.8]);
};

export const moustache = (color: string, reach = 0.4, r = 8): HeadPart => (v) => <path d={moustachePath(v, v.look.nose.y + 12, reach, r)} fill={color} stroke={blend(color, '#1a0f10', 0.35)} strokeWidth="1.4" />;

/** Glasses that turn with the head: `shape` 0 is square, 1 round. */
export const glasses = (o: { color: string; r?: number; shape?: number; w?: number; tint?: string }): HeadPart => (v) => {
  const { color, r = 27, shape = 1, w = 4.4, tint } = o;
  const { eye, W } = v.look;
  const y = v.y(eye.y + 2, 1.1);
  const lens = (d: -1 | 1) => {
    const s = Math.max(0.42, v.s(d * eye.u));
    const x = v.x(d * eye.u, 1.05);
    return { x, rx: r * s, d };
  };
  const L = lens(-1);
  const R = lens(1);
  const arm = (d: -1 | 1) => {
    const e = d < 0 ? L : R;
    const ex = d * W * (d * v.yaw > 0 ? 1 - 0.1 * Math.abs(v.yaw) : lerp(1, 0.62, Math.min(1, Math.abs(v.yaw))));
    return <path key={d} d={`M ${n1(e.x + d * e.rx)} ${n1(y - 4)} L ${n1(ex)} ${n1(v.y(2, -0.4))}`} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <g fill="none">
      {arm(-1)}
      {arm(1)}
      {[L, R].map((e) => (
        <g key={e.d}>
          <rect x={n1(e.x - e.rx)} y={n1(y - r * 0.92)} width={n1(e.rx * 2)} height={n1(r * 1.84)} rx={n1(e.rx * lerp(0.34, 1, shape))} ry={n1(r * lerp(0.34, 0.92, shape))} fill={tint ?? 'rgba(255,255,255,0.13)'} stroke={color} strokeWidth={w} />
          <path d={`M ${n1(e.x - e.rx * 0.5)} ${n1(y - r * 0.5)} l ${n1(e.rx * 0.4)} ${n1(-r * 0.16)}`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
        </g>
      ))}
      <path d={`M ${n1(L.x + L.rx)} ${n1(y - 5)} Q ${n1((L.x + R.x) / 2 + v.yaw * 4)} ${n1(y - 13)} ${n1(R.x - R.rx)} ${n1(y - 5)}`} stroke={color} strokeWidth={w} />
    </g>
  );
};

export const parts = (...p: (HeadPart | undefined)[]): HeadPart => (v, s) => <>{p.map((q, i) => <React.Fragment key={i}>{q?.(v, s)}</React.Fragment>)}</>;
export { at, clamp01 };

// ── cloth round the head ──

/** A print: given an id, the <pattern> to fill cloth with. */
export type Print = (id: string) => React.ReactNode;
type ClothLike = { base: string; light: string; shade: string; line: string };

/**
 * Cloth worn over the head and round the neck, the face in its opening: the
 * loose hood of a melhfa (some hair showing, a wide fall on the shoulders) or
 * a schoolgirl's scarf (close to the face). `front` is how high the opening
 * goes, `loose` how far it stands off the head, `fall` how wide and how low it
 * lies on the shoulders.
 */
export const hood = (o: { c: ClothLike; print?: Print; front?: number; loose?: number; fall?: [number, number]; hair?: string; sides?: number; band?: string; pinch?: number; lean?: number }): { back: HeadPart; under: HeadPart; over: HeadPart } => {
  const { c, print, front = 72, loose = 1.24, fall = [1.42, 176], hair, sides = 0.95, band, pinch = 1.02, lean = 1 } = o;
  const outer = (v: HeadView, sx: number) => {
    const { W, top } = v.look;
    const t = -top - 17 * (loose > 1.15 ? 1 : 0.5) + v.p.pitch * 4;
    const k = v.yaw * 7;
    const w = W * loose;
    const fw = W * fall[0];
    const fy = fall[1];
    const side = (d: number) => {
      const L = lean * d * 7; // one side falls looser than the other
      return {
        a: `${n1(d * w * 0.76 + k * 0.3)} ${n1(t + 1)} ${n1(d * (w * 1.06 + L) + k)} ${n1(t * 0.52)} ${n1(d * (w + L) + k)} 6`,
        b: `${n1(d * (w * 0.97 + L) + k)} 48 ${n1(d * (pinch * W + L) + k * 0.6)} 78 ${n1(d * (pinch * W + L * 1.4) + sx * 0.3)} 104`,
        c: `${n1(d * (pinch * W + L * 1.6 + 6) + sx * 0.5)} 124 ${n1(d * fw * 0.93 + sx * 0.8)} ${n1(fy - 40)} ${n1(d * fw + sx)} ${n1(fy - 14 + L)}`,
      };
    };
    const R = side(1);
    const L = side(-1);
    const rev = (q: string, end: string) => { const [x1, y1, x2, y2] = q.split(' '); return `C ${x2} ${y2} ${x1} ${y1} ${end}`; };
    const tail = (q: string) => q.split(' ').slice(4).join(' ');
    return `M ${n1(k * 0.3)} ${n1(t)} C ${R.a} C ${R.b} C ${R.c} Q ${n1(sx * 0.8)} ${n1(fy + 30)} ${tail(L.c)} ${rev(L.c, tail(L.b))} ${rev(L.b, tail(L.a))} ${rev(L.a, `${n1(k * 0.3)} ${n1(t)}`)} Z`;
  };
  const hole = (v: HeadView) => {
    const { chin, W } = v.look;
    const b = chin + v.p.open * 9 + v.p.pitch * 7 + 5;
    const f = v.y(-front, 1.5);
    const x = (u: number) => v.x(u, 1);
    const cx = v.yaw * W * 0.16;
    return `M ${n1(x(0))} ${n1(f)} C ${n1(x(0.55))} ${n1(f)} ${n1(x(sides))} ${n1(f * 0.62)} ${n1(x(sides))} ${n1(v.y(4))} C ${n1(x(sides))} ${n1(v.y(62))} ${n1(cx + W * 0.46)} ${n1(b)} ${n1(cx)} ${n1(b)} C ${n1(cx - W * 0.46)} ${n1(b)} ${n1(x(-sides))} ${n1(v.y(62))} ${n1(x(-sides))} ${n1(v.y(4))} C ${n1(x(-sides))} ${n1(f * 0.62)} ${n1(x(-0.55))} ${n1(f)} ${n1(x(0))} ${n1(f)} Z`;
  };
  return {
    back: (v, s) => <path d={outer(v, s.x * 0.35)} fill={blend(c.shade, c.line, 0.5)} />,
    under: (v) => {
      if (!hair) return null;
      const h = v.y(-front + 17, 1.4);
      const t = -v.look.top - 10;
      return (
        <g>
          <path d={`M ${n1(v.x(-1) - 10)} ${n1(v.y(-14))} Q ${n1(v.x(-0.82))} ${n1(h + 4)} ${n1(v.x(0))} ${n1(h - 9)} Q ${n1(v.x(0.82))} ${n1(h + 4)} ${n1(v.x(1) + 10)} ${n1(v.y(-14))} L ${n1(v.look.W * 1.2)} ${t} H ${n1(-v.look.W * 1.2)} Z`} fill={hair} />
          <path d={`M ${n1(v.x(0))} ${n1(h - 8)} V ${t}`} stroke={blend(hair, '#ffffff', 0.3)} strokeWidth="2.4" opacity="0.6" />
        </g>
      );
    },
    over: (v, s) => {
      const sx = s.x * 0.35;
      const { W } = v.look;
      const id = `${v.id}hd`;
      const d = `${outer(v, sx)} ${hole(v)}`;
      const fw = W * fall[0];
      const low = fall[1];
      const k = v.yaw * 7;
      const w = W * loose;
      const b = v.look.chin + v.p.open * 9 + v.p.pitch * 7;
      return (
        <g>
          <defs>
            {print?.(`${id}p`)}
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="0.7">
              <stop offset="0" stopColor={c.light} />
              <stop offset="0.45" stopColor={c.base} />
              <stop offset="1" stopColor={blend(c.base, c.shade, 0.8)} />
            </linearGradient>
            <clipPath id={`${id}c`}><path d={d} clipRule="evenodd" /></clipPath>
          </defs>
          {/* the shadow the cloth throws on the forehead and the cheek */}
          <path d={hole(v)} fill="none" stroke="#2a0f18" strokeWidth="13" opacity="0.2" clipPath={`url(#${v.id}h)`} />
          <path d={d} fillRule="evenodd" fill={`url(#${id}g)`} />
          {print ? <path d={d} fillRule="evenodd" fill={`url(#${id}p)`} /> : null}
          <g clipPath={`url(#${id}c)`}>
            <g fill={c.shade} opacity="0.62">
              <path d={ribbon([[w * 0.2 + k, -v.look.top - 12], [w * 0.8 + k, -v.look.top * 0.55], [w * 0.98 + k, 14], [w * 0.92 + k, 70]], [0.5, 5, 8, 1])} />
              <path d={ribbon([[-w * 0.3 + k, -v.look.top - 10], [-w * 0.86 + k, -v.look.top * 0.45], [-w * 0.93 + k, 40], [-fw * 0.6 + sx, low - 20]], [0.5, 4, 6, 1])} />
              <path d={ribbon([[-w * 0.72 + k, b - 34], [-W * 0.2 + k, b + 22], [fw * 0.5 + sx, b + 34], [fw * 0.98 + sx, low - 26]], [1, 7, 8, 1])} />
              <path d={ribbon([[w * 0.8 + k, b - 30], [W * 0.3 + k, b + 14], [-W * 0.2 + k, b + 22]], [1, 6, 0.5])} />
              <path d={ribbon([[-w * 0.9 + k, b - 4], [-W * 0.4 + sx, b + 42], [fw * 0.3 + sx, b + 58]], [1, 6, 0.5])} />
            </g>
            <path d={curve([[-w * 0.78 + k, b - 30], [-W * 0.2 + k, b + 13], [fw * 0.5 + sx, b + 24], [fw * 0.95 + sx, low - 36]])} fill="none" stroke={c.light} strokeWidth="4" opacity="0.8" strokeLinecap="round" />
          </g>
          <path d={outer(v, sx)} fill="none" stroke={c.line} strokeWidth="3.2" strokeLinejoin="round" />
          {/* the rolled edge round the face, thicker where the cloth turns under the chin */}
          <path d={hole(v)} fill="none" stroke={c.line} strokeWidth={band ? 13 : 7} />
          <path d={hole(v)} fill="none" stroke={band ?? c.light} strokeWidth={band ? 8 : 2.8} />
        </g>
      );
    },
  };
};

/** The howli: a long white cloth wound round the head, one end hanging. */
export const turban = (c: ClothLike): { back: HeadPart; over: HeadPart } => {
  const shape = (v: HeadView) => {
    const { W, top } = v.look;
    const k = v.yaw * 8;
    const f = v.y(-40, 1.3);
    return `M ${n1(-W * 1.1 + k * 0.4)} ${n1(v.y(-14, 0.3))} C ${n1(-W * 1.42 + k * 0.2)} ${n1(-top * 0.62)} ${n1(-W * 1.0 - k * 0.4)} ${n1(-top - 42)} ${n1(-k * 0.4)} ${n1(-top - 44)} C ${n1(W * 1.04 - k * 0.4)} ${n1(-top - 42)} ${n1(W * 1.42 + k * 0.2)} ${n1(-top * 0.62)} ${n1(W * 1.1 + k * 0.4)} ${n1(v.y(-14, 0.3))} Q ${n1(W * 0.72 + k)} ${n1(f - 8)} ${n1(k * 1.3)} ${n1(f - 14)} Q ${n1(-W * 0.72 + k)} ${n1(f - 8)} ${n1(-W * 1.1 + k * 0.4)} ${n1(v.y(-14, 0.3))} Z`;
  };
  return {
    back: (v, s) => {
      const { W } = v.look;
      const x = W * (0.98 - Math.max(0, v.yaw) * 0.3);
      const pts: V2[] = [[x, -40], [x + 16, 24], [x + 12 + s.x * 0.5, 92], [x + 20 + s.x * 1.1, 164 + s.y * 0.2]];
      return <g><path d={ribbon(pts, [14, 21, 24, 21])} fill={c.shade} stroke={c.line} strokeWidth="2.8" strokeLinejoin="round" /><path d={curve(pts.map((q) => [q[0] - 6, q[1]] as V2))} fill="none" stroke={c.line} strokeWidth="2" opacity="0.45" /></g>;
    },
    over: (v) => {
      const { W, top } = v.look;
      const k = v.yaw * 8;
      const id = `${v.id}tb`;
      const wrap = (a: V2, m: V2, z: V2, w: number, i: number, light = false) => (
        <g key={i}>
          <path d={ribbon([a, lerpQ(a, m, z, 0.3), lerpQ(a, m, z, 0.65), z], [w * 0.8, w, w, w * 0.7])} fill={light ? c.light : c.base} stroke={c.line} strokeWidth="2.4" strokeOpacity="0.8" />
          <path d={curve([a, lerpQ(a, m, z, 0.3), lerpQ(a, m, z, 0.65), z])} fill="none" stroke={c.shade} strokeWidth="2.6" opacity="0.85" transform="translate(0 4)" />
        </g>
      );
      const f = v.y(-40, 1.3);
      return (
        <g>
          <clipPath id={id}><path d={shape(v)} /></clipPath>
          <path d={shape(v)} fill={c.base} />
          <g clipPath={`url(#${id})`}>
            {wrap([-W * 1.3, -top * 0.95], [k * 0.4, -top - 56], [W * 1.24, -top * 0.5], 17, 0)}
            {wrap([-W * 1.34, -top * 0.34], [-W * 0.3 + k, -top - 26], [W * 1.1, -top * 0.98], 16, 1, true)}
            {wrap([-W * 1.36, -top * 0.62], [W * 0.2 + k, -top * 0.94], [W * 1.36, -top * 0.22], 17, 2)}
            {wrap([-W * 1.3, -12], [-W * 0.1 + k, f - 56], [W * 1.36, -top * 0.56], 15, 3, true)}
            {wrap([-W * 1.24, -30], [k * 1.2, f - 28], [W * 1.24, -10], 15, 4)}
          </g>
          <path d={shape(v)} fill="none" stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
        </g>
      );
    },
  };
};
const lerpQ = (a: V2, m: V2, z: V2, t: number): V2 => [lerp(lerp(a[0], m[0], t), lerp(m[0], z[0], t), t), lerp(lerp(a[1], m[1], t), lerp(m[1], z[1], t), t)];

/** A printed headwrap, high and knotted to one side. */
export const headwrap = (c: ClothLike, print?: Print): { over: HeadPart } => ({
  over: (v) => {
    const { W, top } = v.look;
    const k = v.yaw * 8;
    const id = `${v.id}hw`;
    const f = v.y(-66, 1.4);
    const d = `M ${n1(-W * 1.04 + k * 0.3)} ${n1(v.y(-20, 0.3))} C ${n1(-W * 1.26)} ${n1(-top * 0.7)} ${n1(-W * 1.16 - k)} ${n1(-top - 58)} ${n1(W * 0.08 - k)} ${n1(-top - 62)} C ${n1(W * 1.2 - k)} ${n1(-top - 66)} ${n1(W * 1.3)} ${n1(-top * 0.72)} ${n1(W * 1.04 + k * 0.3)} ${n1(v.y(-20, 0.3))} Q ${n1(v.x(0.6))} ${n1(f - 4)} ${n1(v.x(0))} ${n1(f - 8)} Q ${n1(v.x(-0.6))} ${n1(f - 4)} ${n1(-W * 1.04 + k * 0.3)} ${n1(v.y(-20, 0.3))} Z`;
    const kx = W * 0.6 + k;
    const ky = -top - 6;
    const petal = (a: number, l: number, w: number, i: number) => (
      <g key={i} transform={`translate(${n1(kx)} ${n1(ky)}) rotate(${a})`}>
        <path d={`M 0 0 C ${w} ${-l * 0.3} ${w * 0.9} ${-l} 0 ${-l} C ${-w * 0.9} ${-l} ${-w} ${-l * 0.3} 0 0 Z`} fill={i % 2 ? c.light : c.base} />
        <path d={`M 0 0 C ${w} ${-l * 0.3} ${w * 0.9} ${-l} 0 ${-l} C ${-w * 0.9} ${-l} ${-w} ${-l * 0.3} 0 0 Z`} fill={print ? `url(#${id}p)` : 'none'} stroke={c.line} strokeWidth="2.8" />
        <path d={`M 0 -6 V ${-l * 0.7}`} stroke={c.line} strokeWidth="2.4" opacity="0.5" strokeLinecap="round" />
      </g>
    );
    return (
      <g>
        <defs>{print?.(`${id}p`)}<clipPath id={id}><path d={d} /></clipPath></defs>
        <path d={d} fill={c.base} />
        {print ? <path d={d} fill={`url(#${id}p)`} /> : null}
        <g clipPath={`url(#${id})`}>
          {([[-1.2, 0.2, 0.62], [-1.2, 0.62, 0.86], [-1.1, 1.05, 1.05]] as const).map(([a, y0, y1], i) => (
            <path key={i} d={ribbon([[W * a, -top * y0], [W * -0.3 + k, -top * (y0 + y1) * 0.62 - 10], [kx, ky]], [6, 5, 1])} fill={c.shade} opacity="0.65" />
          ))}
          <path d={ribbon([[W * 1.2, -top * 0.2], [W * 0.98 + k, -top * 0.6], [kx, ky]], [6, 6, 1])} fill={c.shade} opacity="0.65" />
          <path d={curve([[-W * 1.1, -top * 0.42], [-W * 0.3 + k, -top * 0.94], [kx, ky]])} fill="none" stroke={c.light} strokeWidth="4" opacity="0.7" />
        </g>
        <path d={d} fill="none" stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
        {[petal(-52, 62, 24, 0), petal(48, 58, 24, 1), petal(-4, 60, 26, 2)]}
        <circle cx={n1(kx)} cy={n1(ky)} r="14" fill={c.light} stroke={c.line} strokeWidth="2.8" />
      </g>
    );
  },
});

// ── hair with a life of its own ──

const Curl: React.FC<{ pts: [number, number, number][]; color: string }> = ({ pts, color }) => (
  <g>
    {pts.map(([x, y, r], i) => <circle key={i} cx={n1(x)} cy={n1(y)} r={r + 2.4} fill={blend(color, '#0c0608', 0.55)} />)}
    {pts.map(([x, y, r], i) => <circle key={i} cx={n1(x)} cy={n1(y)} r={r} fill={color} />)}
    {pts.map(([x, y, r], i) => <path key={i} d={`M ${n1(x - r * 0.5)} ${n1(y + r * 0.1)} a ${n1(r * 0.52)} ${n1(r * 0.52)} 0 1 1 ${n1(r * 0.7)} ${n1(r * 0.36)}`} fill="none" stroke={blend(color, '#ffffff', 0.32)} strokeWidth="2.8" strokeLinecap="round" opacity="0.5" />)}
  </g>
);

/** A mop of curls that bounces a little after the head has stopped. */
export const curls = (color: string): { back: HeadPart; over: HeadPart } => ({
  back: (v, s) => {
    const { W, top } = v.look;
    const pts = Array.from({ length: 11 }, (_, i): [number, number, number] => {
      const a = rad(-196 + i * 21.2);
      return [Math.cos(a) * W * 1.05 - v.yaw * 8 + s.x * 0.2, Math.sin(a) * (top + 4) - 4 + s.y * 0.2, 25];
    });
    return <Curl pts={pts} color={color} />;
  },
  over: (v, s) => {
    const { W, top } = v.look;
    const b = (u: number, y: number, r: number): [number, number, number] => [Math.min(W * 1.02, Math.max(-W * 1.02, v.x(u * 0.98))) + s.x * 0.22, v.y(y, 1.4) + s.y * 0.25, r];
    return <Curl pts={[b(-0.96, -44, 20), b(0.96, -44, 20), b(-0.62, -top + 6, 27), b(0.62, -top + 6, 27), b(0, -top - 6, 29), b(-0.8, -72, 23), b(0.8, -72, 23), b(-0.42, -78, 24), b(0.34, -80, 25), b(-0.06, -70, 21)]} color={color} />;
  },
});
const rad = (d: number) => (d * Math.PI) / 180;

/** The lock at the crown that never lies down; it sways after every move. */
export const tuft = (color: string): HeadPart => (v, s) => {
  const { top } = v.look;
  const x = -v.yaw * 12 + 6;
  const y = -top - 6;
  const lock = (dx: number, h: number, w: number, bend: number, i: number) => (
    <path key={i} d={ribbon([[x + dx, y + 12], [x + dx + bend * 0.3 + s.x * 0.2, y - h * 0.45], [x + dx + bend + s.x * 0.6, y - h + s.y * 0.2]], [w, w * 0.8, 0.5])} fill={color} stroke={blend(color, '#0c0608', 0.45)} strokeWidth="2" strokeLinejoin="round" />
  );
  return <g>{[lock(-13, 26, 9, -16, 0), lock(12, 30, 9, 20, 1), lock(0, 44, 11, 7, 2)]}</g>;
};

/** One lock at the front that goes its own way whatever the comb says, up and over to one side. */
export const lick = (color: string, k = 1): HeadPart => (v, s) => {
  const { top } = v.look;
  const x = -v.yaw * 8 - 8;
  const y = -top;
  const [sx, sy] = [s.x * 0.45, s.y * 0.2];
  return <path d={ribbon([[x - 16, y + 24], [x - 10, y + 2], [x + 6 * k + sx * 0.4, y - 17 * k + sy * 0.5], [x + 30 * k + sx * 0.8, y - 20 * k + sy], [x + 46 * k + sx, y - 8 * k + sy]], [15 * k, 14 * k, 11 * k, 7 * k, 0.5])} fill={color} stroke={blend(color, '#0c0608', 0.45)} strokeWidth="2.2" strokeLinejoin="round" />;
};

/** Plaits with coloured beads: they hang from the hairline and swing with the head. */
export const plaits = (o: { color: string; beads: string[]; len?: number }): { back: HeadPart; over: HeadPart } => {
  const { color, beads, len = 118 } = o;
  const line = blend(color, '#0c0608', 0.5);
  const plait = (v: HeadView, s: { x: number; y: number }, x: number, y: number, l: number, i: number) => {
    const n = Math.round(l / 13);
    const items: React.ReactNode[] = [];
    const out = x > 0 ? 1 : -1;
    for (let q = 0; q <= n; q++) {
      const k = q / n;
      const px = x + out * Math.sin(k * 2.2) * 9 + s.x * 0.95 * k * k;
      const py = y + k * l + s.y * 0.35 * k;
      if (q < n - 2) items.push(<ellipse key={q} cx={n1(px)} cy={n1(py)} rx={8.6 - k * 1.6} ry="8.6" fill={color} stroke={line} strokeWidth="1.8" />, <path key={`h${q}`} d={`M ${n1(px - 4)} ${n1(py + 2)} q 4 -7 7 -2`} stroke={blend(color, '#ffffff', 0.32)} strokeWidth="1.8" fill="none" opacity="0.6" />);
      else items.push(<circle key={q} cx={n1(px)} cy={n1(py)} r="7.6" fill={beads[(i + q) % beads.length]} stroke="#3a1c1c" strokeWidth="1.8" />, <circle key={`g${q}`} cx={n1(px - 2)} cy={n1(py - 2.4)} r="2" fill="#fff" opacity="0.8" />);
    }
    return <g key={i}>{items}</g>;
  };
  return {
    back: (v, s) => <g>{([-1, 1] as const).flatMap((d) => [0.98, 0.8].map((q, i) => plait(v, s, d * v.look.W * q - v.yaw * 8, -8 + i * 10, len + i * 10, i + (d > 0 ? 4 : 0))))}</g>,
    over: (v, s) => {
      const { W, top } = v.look;
      const lines = [-0.72, -0.4, 0, 0.4, 0.72];
      return (
        <g>
          {lines.map((u) => <path key={u} d={`M ${n1(v.x(u))} ${n1(v.y(-63 + Math.abs(u) * 14, 1.4))} Q ${n1(v.x(u * 0.92) - v.yaw * 3)} ${n1(-top * 0.92)} ${n1(u * W * 0.5 - v.yaw * 6)} ${n1(-top + 2 + u * u * 12)}`} fill="none" stroke={blend(color, '#ffffff', 0.34)} strokeWidth="2.8" strokeLinecap="round" opacity="0.6" />)}
          {([-1, 1] as const).map((d) => {
            const x = d * W * 1.02 - v.yaw * 3;
            return d * v.yaw > 0.55 ? null : plait(v, s, x, v.y(-26, 0.4), len * 0.92, d > 0 ? 9 : 2);
          })}
        </g>
      );
    },
  };
};

/** Two round puffs, for a very small girl. */
export const puffs = (color: string, tie: string): { back: HeadPart; over: HeadPart } => ({
  back: (v, s) => {
    const { W, top } = v.look;
    const ball = (d: number): [number, number, number][] => {
      const x = d * W * 0.92 - v.yaw * 10 + s.x * 0.3;
      const y = -top * 0.92 + s.y * 0.35;
      return [[x + d * 14, y - 14, 25], [x + d * 28, y + 8, 22], [x + d * 6, y + 14, 22], [x, y - 24, 20], [x + d * 16, y, 28]];
    };
    return <g>{([-1, 1] as const).map((d) => <g key={d}><Curl pts={ball(d)} color={color} /></g>)}</g>;
  },
  over: (v) => {
    const { W, top } = v.look;
    return (
      <g>
        <path d={`M ${n1(v.x(0))} ${n1(v.y(-62, 1.4))} Q ${n1(v.x(0) - v.yaw * 6)} ${n1(-top)} ${n1(-v.yaw * 8)} ${n1(-top - 7)}`} stroke={blend(color, '#ffffff', 0.4)} strokeWidth="3" fill="none" opacity="0.7" />
        {([-1, 1] as const).map((d) => <circle key={d} cx={n1(d * W * 0.86 - v.yaw * 9)} cy={n1(-top * 0.82)} r="9.5" fill={tie} stroke="#5a1f3a" strokeWidth="2.4" />)}
      </g>
    );
  },
});

/** Hoops or studs at the ears. */
export const earrings = (color: string, r = 11): HeadPart => (v, s) => (
  <g>
    {([-1, 1] as const).map((d) => {
      const z = -d * v.yaw;
      if (z < -0.35) return null;
      const x = d * v.look.W * (z > 0 ? lerp(1.02, 0.66, Math.min(1, z)) : 1);
      const y = v.y(38, -0.4);
      return r > 6 ? <ellipse key={d} cx={n1(x + s.x * 0.25)} cy={n1(y + r)} rx={r * 0.8} ry={r} fill="none" stroke={color} strokeWidth="4" /> : <circle key={d} cx={n1(x)} cy={n1(y)} r={r} fill={color} />;
    })}
  </g>
);

/** A peaked cap with gold on it: the pilot. */
export const peaked = (c: ClothLike, gold: string): { back: HeadPart; over: HeadPart } => ({
  back: () => null,
  over: (v) => {
    const { W, top } = v.look;
    const k = v.yaw * 9;
    const f = v.y(-60, 1.3);
    return (
      <g strokeLinejoin="round">
        <path d={`M ${n1(-W * 1.06 + k * 0.3)} ${n1(f + 2)} C ${n1(-W * 1.5)} ${n1(-top * 0.9)} ${n1(-W * 1.1 - k)} ${n1(-top - 40)} ${n1(-k)} ${n1(-top - 40)} C ${n1(W * 1.1 - k)} ${n1(-top - 40)} ${n1(W * 1.5)} ${n1(-top * 0.9)} ${n1(W * 1.06 + k * 0.3)} ${n1(f + 2)} Z`} fill={c.base} stroke={c.line} strokeWidth="3" />
        <path d={ribbon([[-W * 0.9, -top * 0.94], [-W * 0.3 - k, -top - 26], [W * 0.4 - k, -top - 28]], [1, 5, 0.5])} fill={c.light} opacity="0.9" />
        <path d={`M ${n1(-W * 1.08 + k * 0.3)} ${n1(f - 20)} Q ${n1(k * 1.4)} ${n1(f - 38)} ${n1(W * 1.08 + k * 0.3)} ${n1(f - 20)} L ${n1(W * 1.05 + k * 0.3)} ${n1(f + 8)} Q ${n1(k * 1.5)} ${n1(f - 10)} ${n1(-W * 1.05 + k * 0.3)} ${n1(f + 8)} Z`} fill="#18223f" stroke="#0b1226" strokeWidth="2.6" />
        <path d={`M ${n1(-W * 0.84 + k)} ${n1(f + 2)} Q ${n1(k * 1.6)} ${n1(f - 14)} ${n1(W * 0.84 + k)} ${n1(f + 2)} Q ${n1(W * 0.6 + k * 1.7)} ${n1(f + 27)} ${n1(k * 1.9)} ${n1(f + 27)} Q ${n1(-W * 0.6 + k * 1.7)} ${n1(f + 27)} ${n1(-W * 0.84 + k)} ${n1(f + 2)} Z`} fill="#121a33" stroke="#080d1c" strokeWidth="2.6" />
        <path d={`M ${n1(-W * 0.56 + k * 1.6)} ${n1(f + 17)} Q ${n1(k * 1.9)} ${n1(f + 24)} ${n1(W * 0.56 + k * 1.6)} ${n1(f + 17)}`} fill="none" stroke={gold} strokeWidth="4" strokeLinecap="round" />
        <g transform={`translate(${n1(v.x(0, 1.05))} ${n1(f - 34)})`}><path d="M 0 0 L -27 -9 L -20 3 L -7 7 Z M 0 0 L 27 -9 L 20 3 L 7 7 Z" fill={gold} stroke="#7d5a14" strokeWidth="1.8" /><circle r="8.5" fill={gold} stroke="#7d5a14" strokeWidth="2" /></g>
      </g>
    );
  },
});
