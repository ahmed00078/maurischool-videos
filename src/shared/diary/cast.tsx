import React from 'react';
import { Arm, Face, FaceFeatures, Head } from '../ui/people';

/**
 * The cast of « Le journal de Mme Fatimetou », in the kit's flat style: busts
 * 400 units wide whose body runs off the bottom. Each is a <g> in its own
 * units, placed and moved by <Puppet> (stage.tsx). One head has one job: a
 * silhouette, a colour and an object nobody else has, so a face the size of a
 * thumbnail is recognised without its name. `face` acts (where they look,
 * blinks, brows, mouth), `tilt` turns the head about the neck.
 */
export type P = { face?: Face; tilt?: number };
const rot = (tilt: number, y: number) => `rotate(${tilt} 200 ${y})`;

/* ---------- Mme Fatimetou: indigo melhfa, chalk-yellow motif, a calm look ---------- */
const NILA = { base: '#2f3f9e', light: '#5468d4', motif: '#f6dd79', edge: '#1f2b74' };
export const Teacher: React.FC<P & { diary?: boolean; lift?: number; pen?: boolean; phone?: boolean }> = ({ face = {}, tilt = 0, diary = false, lift = 0, pen = false, phone = false }) => {
  const head: Head = { cx: 200, cy: 268, r: 100, skin: '#b57a50', shade: '#93603c' };
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const cloth = (d: string, light = false) => (
    <>
      <path d={d} fill={light ? NILA.light : NILA.base} />
      <path d={d} fill={`url(#n${id})`} opacity={light ? 0.9 : 0.85} />
    </>
  );
  return (
    <g>
      <defs>
        <pattern id={`n${id}`} width="58" height="58" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)">
          <circle cx="14" cy="14" r="3.4" fill={NILA.motif} />
          <path d="M 40 32 l 3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" fill={NILA.motif} />
        </pattern>
      </defs>
      {cloth('M 26 1700 L 26 610 Q 36 474 200 456 Q 364 474 374 610 L 374 1700 Z')}
      {cloth('M 360 560 Q 210 600 26 860 L 26 990 Q 200 720 370 680 Z', true)}
      <path d="M 356 600 Q 210 640 26 900" stroke={NILA.edge} strokeWidth="5" fill="none" opacity="0.6" />
      <g transform={rot(tilt, 390)}>
        {cloth('M 200 104 Q 348 104 350 272 Q 354 430 304 490 L 96 490 Q 46 430 50 272 Q 52 104 200 104 Z')}
        <ellipse cx={head.cx} cy={head.cy + 6} rx="90" ry="110" fill={head.skin} />
        <path d="M 116 214 Q 124 176 200 172 Q 276 176 284 214 Q 262 194 200 192 Q 138 194 116 214 Z" fill="#231a18" />
        <path d="M 104 250 Q 104 148 200 142 Q 296 148 296 250 Q 288 176 200 170 Q 112 176 104 250 Z" fill={NILA.light} />
        <FaceFeatures head={head} face={{ blink: 0.22, brows: 0.35, mouth: 'smile', ...face }} />
      </g>
      {cloth('M 66 506 Q 118 444 200 466 Q 282 444 334 506 L 356 616 Q 200 532 44 616 Z')}
      <path d="M 96 480 Q 200 530 304 480" stroke={NILA.light} strokeWidth="10" fill="none" strokeLinecap="round" />
      {diary ? (
        <g>
          <g transform={`translate(0 ${-lift}) rotate(-7 178 760)`}>
            <rect x="92" y="664" width="176" height="212" rx="12" fill="#c98a12" />
            <rect x="98" y="660" width="168" height="208" rx="10" fill="#f6c445" />
            <rect x="98" y="660" width="26" height="208" rx="8" fill="#dba524" />
            <rect x="140" y="698" width="106" height="50" rx="6" fill="#fffaf0" />
            <path d="M 152 716 h 82 M 152 732 h 54" stroke="#2a1d1a" strokeWidth="5" strokeLinecap="round" />
            <path d="M 244 660 v 208" stroke="#c2456b" strokeWidth="8" />
          </g>
          <Arm from={[330, lift > 100 ? 640 : 600]} to={[262, 800 - lift]} sleeve={NILA.base} skin={head.skin} bend={60} thumb={-1} />
        </g>
      ) : null}
      {pen ? (
        <g>
          <Arm from={[72, 600]} to={[52, 560]} sleeve={NILA.base} skin={head.skin} bend={-46} thumb={1} />
          <g transform="rotate(24 60 540)">
            <rect x="54" y="446" width="14" height="112" rx="6" fill="#dc2626" />
            <path d="M 54 448 L 61 424 L 68 448 Z" fill="#2a1d1a" />
          </g>
        </g>
      ) : null}
      {phone ? (
        <g>
          <g transform="rotate(8 240 700)">
            <rect x="196" y="596" width="96" height="176" rx="16" fill="#14172a" />
            <rect x="203" y="604" width="82" height="160" rx="10" fill="#2b3150" />
          </g>
          <Arm from={[330, 600]} to={[262, 750]} sleeve={NILA.base} skin={head.skin} bend={60} thumb={-1} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- Monsieur Brahim: the veteran. Shirt and cardigan (no daraa in class), white beard, old register ---------- */
export const Brahim: React.FC<P & { register?: string; lift?: number }> = ({ face = {}, tilt = 0, register, lift = 0 }) => {
  const head: Head = { cx: 200, cy: 240, r: 106, skin: '#7f4f33', shade: '#623a24' };
  const ex = head.r * 0.36;
  const ey = head.cy - head.r * 0.02;
  return (
    <g>
      <rect x="170" y="300" width="60" height="110" rx="20" fill={head.shade} />
      <path d="M 30 1700 L 30 560 Q 40 424 160 400 L 240 400 Q 360 424 370 560 L 370 1700 Z" fill="#8a5a44" />
      <path d="M 156 400 L 200 640 L 244 400 Z" fill="#f2efe4" />
      <path d="M 200 470 V 640" stroke="#d8d2bf" strokeWidth="4" />
      <path d="M 164 396 L 200 452 L 168 486 L 140 414 Z M 236 396 L 200 452 L 232 486 L 260 414 Z" fill="#fffdf6" stroke="#d8d2bf" strokeWidth="3" />
      <path d="M 200 640 L 200 1700" stroke="#6c4433" strokeWidth="6" />
      {[690, 770, 850].map((y) => <circle key={y} cx="216" cy={y} r="8" fill="#5a3728" />)}
      <rect x="262" y="560" width="64" height="70" rx="6" fill="#7a4d39" />
      <rect x="276" y="528" width="10" height="50" rx="4" fill="#fdfbf4" />
      <rect x="292" y="520" width="10" height="58" rx="4" fill="#f3a6b8" />
      <g transform={rot(tilt, 350)}>
        <circle cx="94" cy="250" r="23" fill={head.skin} />
        <circle cx="306" cy="250" r="23" fill={head.skin} />
        <circle cx={head.cx} cy={head.cy} r={head.r} fill={head.skin} />
        <path d="M 95 236 Q 90 150 150 132 Q 112 176 112 236 Z M 305 236 Q 310 150 250 132 Q 288 176 288 236 Z" fill="#e6e2da" />
        <path d="M 94 250 Q 96 360 200 362 Q 304 360 306 250 Q 298 318 250 316 Q 226 300 200 302 Q 174 300 150 316 Q 102 318 94 250 Z" fill="#efece4" />
        <path d="M 156 292 Q 200 270 244 292 Q 222 300 200 294 Q 178 300 156 292 Z" fill="#efece4" />
        <FaceFeatures head={head} face={{ brows: 0.4, mouth: 'smile', ...face }} mouthY={head.cy + head.r * 0.62} mouthW={head.r * 0.4} />
        <g stroke="#2a1d1a" strokeWidth="5" fill="rgba(255,255,255,0.12)">
          <circle cx={head.cx - ex} cy={ey + 4} r="29" />
          <circle cx={head.cx + ex} cy={ey + 4} r="29" />
          <path d={`M ${head.cx - ex + 29} ${ey} Q ${head.cx} ${ey - 10} ${head.cx + ex - 29} ${ey}`} fill="none" />
        </g>
      </g>
      {register !== undefined ? (
        <g>
          <g transform={`translate(0 ${-lift}) rotate(6 130 760)`}>
            <rect x="40" y="650" width="190" height="232" rx="8" fill="#1d4d3a" />
            <rect x="48" y="650" width="190" height="226" rx="6" fill="#2b6b50" />
            <rect x="48" y="650" width="24" height="226" fill="#7a2a20" />
            <rect x="92" y="694" width="124" height="60" rx="4" fill="#f4e6bd" />
            <text x="154" y="736" fontSize="34" fontWeight="700" textAnchor="middle" fill="#3a2a1a" fontFamily="Outfit">{register}</text>
          </g>
          <Arm from={[66, lift > 100 ? 660 : 590]} to={[86, 830 - lift]} sleeve="#8a5a44" skin={head.skin} bend={-50} thumb={1} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- M. Diallo, the headteacher: grey suit, moustache, square glasses ---------- */
export const Director: React.FC<P> = ({ face = {}, tilt = 0 }) => {
  const head: Head = { cx: 200, cy: 236, r: 106, skin: '#5f3b28', shade: '#48291a' };
  const ex = head.r * 0.36;
  const ey = head.cy - head.r * 0.02;
  return (
    <g>
      <rect x="168" y="300" width="64" height="110" rx="20" fill={head.shade} />
      <path d="M 12 1700 L 12 560 Q 24 424 160 398 L 240 398 Q 376 424 388 560 L 388 1700 Z" fill="#4a5564" />
      <path d="M 150 398 L 200 720 L 250 398 Z" fill="#fbfbfb" />
      <path d="M 186 452 L 214 452 L 222 640 L 200 690 L 178 640 Z" fill="#b3282f" />
      <path d="M 180 430 L 220 430 L 212 460 L 188 460 Z" fill="#8f1d24" />
      <path d="M 150 396 L 96 470 L 130 500 L 112 530 L 200 740 L 172 560 Z" fill="#3b4552" />
      <path d="M 250 396 L 304 470 L 270 500 L 288 530 L 200 740 L 228 560 Z" fill="#3b4552" />
      <path d="M 288 590 h 54 l -8 -26 -12 12 -10 -16 -10 16 -8 -10 Z" fill="#fbfbfb" />
      <g transform={rot(tilt, 350)}>
        <circle cx="94" cy="246" r="23" fill={head.skin} />
        <circle cx="306" cy="246" r="23" fill={head.skin} />
        <circle cx={head.cx} cy={head.cy} r={head.r} fill={head.skin} />
        <path d="M 95 226 Q 98 122 200 120 Q 302 122 305 226 Q 296 170 262 160 Q 200 150 138 160 Q 104 170 95 226 Z" fill="#1c1718" />
        <path d="M 146 296 Q 174 270 200 282 Q 226 270 254 296 Q 226 300 200 294 Q 174 300 146 296 Z" fill="#1c1718" />
        <FaceFeatures head={head} face={{ brows: -0.3, mouth: 'flat', ...face }} mouthY={head.cy + head.r * 0.62} mouthW={head.r * 0.42} />
        <g stroke="#e8c15a" strokeWidth="5" fill="rgba(255,255,255,0.1)">
          <rect x={head.cx - ex - 29} y={ey - 22} width="58" height="46" rx="8" />
          <rect x={head.cx + ex - 29} y={ey - 22} width="58" height="46" rx="8" />
          <path d={`M ${head.cx - ex + 29} ${ey - 4} H ${head.cx + ex - 29}`} />
        </g>
      </g>
    </g>
  );
};

/* ---------- Ammi Mahmoud, the gatekeeper of the school's proverbs: white turban, tea glass ---------- */
export const Guard: React.FC<P & { tea?: boolean }> = ({ face = {}, tilt = 0, tea = false }) => {
  const head: Head = { cx: 200, cy: 256, r: 100, skin: '#b27a4e', shade: '#8f5d38' };
  return (
    <g>
      <rect x="170" y="320" width="60" height="110" rx="20" fill={head.shade} />
      <path d="M 24 1700 L 24 580 Q 36 440 160 412 L 240 412 Q 364 440 376 580 L 376 1700 Z" fill="#7d8b57" />
      <path d="M 164 408 L 200 470 L 236 408 Z" fill="#6a774a" />
      <path d="M 200 470 V 760" stroke="#64704a" strokeWidth="5" />
      {[520, 600, 680].map((y) => <circle key={y} cx="200" cy={y} r="8" fill="#5a6540" />)}
      <rect x="250" y="560" width="76" height="82" rx="6" fill="#6f7c4d" />
      <path d="M 288 470 Q 300 540 286 566" stroke="#c9c4b4" strokeWidth="5" fill="none" />
      <g transform="translate(278 560)"><rect width="22" height="40" rx="8" fill="#c0392b" /></g>
      <g transform={rot(tilt, 360)}>
        <circle cx={head.cx} cy={head.cy} r={head.r} fill={head.skin} />
        <path d="M 146 316 Q 200 372 254 316 Q 246 366 200 372 Q 154 366 146 316 Z" fill="#d9d5cb" />
        <path d="M 152 308 Q 200 284 248 308 Q 224 316 200 310 Q 176 316 152 308 Z" fill="#d9d5cb" />
        <FaceFeatures head={head} face={{ brows: 0.2, mouth: 'smirk', ...face }} mouthY={head.cy + head.r * 0.62} mouthW={head.r * 0.42} />
        <path d="M 84 236 Q 70 110 200 92 Q 330 110 316 236 Q 262 196 200 200 Q 138 196 84 236 Z" fill="#f4f1e8" />
        <path d="M 82 220 Q 180 120 318 190 M 90 170 Q 190 84 306 150 M 100 236 Q 200 160 318 226" stroke="#d6d0bf" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d="M 312 214 Q 350 300 322 420 Q 300 430 290 404 Q 316 310 296 232 Z" fill="#f4f1e8" />
        <path d="M 318 250 Q 336 330 312 410" stroke="#d6d0bf" strokeWidth="5" fill="none" />
      </g>
      {tea ? (
        <g>
          <path d="M 62 520 L 122 520 L 114 610 L 70 610 Z" fill="rgba(255,255,255,0.55)" stroke="#fff" strokeWidth="4" />
          <path d="M 66 556 L 118 556 L 113 606 L 71 606 Z" fill="#b5651d" />
          <path d="M 64 540 h 56 v 16 h -54 Z" fill="#fbf3df" />
          <Arm from={[72, 620]} to={[94, 640]} sleeve="#7d8b57" skin={head.skin} bend={-60} thumb={1} />
          <path d="M 80 490 q -10 -18 2 -36 q 10 -16 0 -34 M 106 490 q -10 -18 2 -36" stroke="#fff" strokeWidth="6" fill="none" opacity="0.6" strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- Coumba: beaded braids, an orange top, always one hand up ---------- */
export const Coumba: React.FC<P & { /** 0 to 1: her hand up, one finger. */ hand?: number }> = ({ face = {}, tilt = 0, hand = 0 }) => {
  const head: Head = { cx: 200, cy: 256, r: 112, skin: '#6e4530', shade: '#53301f' };
  const beads = ['#f6c445', '#ffffff', '#36b7a6', '#c2456b'];
  const braid = (x: number, y1: number, len: number, i: number) => (
    <g key={i}>
      <path d={`M ${x} ${y1} q ${i % 2 ? 8 : -8} ${len / 2} 0 ${len}`} stroke="#1c1516" strokeWidth="20" fill="none" strokeLinecap="round" />
      <circle cx={x} cy={y1 + len + 6} r="12" fill={beads[i % 4]} />
      <circle cx={x} cy={y1 + len + 26} r="10" fill={beads[(i + 1) % 4]} />
    </g>
  );
  return (
    <g>
      {[88, 112].map((x, i) => braid(x, 230, 180 - i * 14, i))}
      {[312, 288].map((x, i) => braid(x, 230, 180 - i * 14, i + 2))}
      <rect x="170" y="330" width="60" height="100" rx="20" fill={head.shade} />
      <path d="M 60 1700 L 60 560 Q 66 436 170 414 L 230 414 Q 334 436 340 560 L 340 1700 Z" fill="#e8743b" />
      <path d="M 160 414 Q 200 470 240 414 L 252 436 Q 200 506 148 436 Z" fill="#fff4e4" />
      <g transform={rot(tilt, 370)}>
        <circle cx={head.cx} cy={head.cy} r={head.r} fill={head.skin} />
        <path d="M 88 250 Q 82 134 200 130 Q 318 134 312 250 Q 304 196 262 176 L 200 168 L 138 176 Q 96 196 88 250 Z" fill="#1c1516" />
        <path d="M 200 132 V 170 M 160 138 L 150 178 M 240 138 L 250 178 M 122 158 L 112 200 M 278 158 L 288 200" stroke="#3b2a28" strokeWidth="5" strokeLinecap="round" />
        <circle cx="90" cy="292" r="7" fill="#f6c445" />
        <circle cx="310" cy="292" r="7" fill="#f6c445" />
        <FaceFeatures head={head} face={{ brows: 0.8, mouth: 'talk', open: 0.6, ...face }} />
      </g>
      {hand > 0 ? (
        <g transform={`translate(0 ${(1 - hand) * 420})`}>
          <rect x="358" y="196" width="17" height="66" rx="8" fill={head.skin} />
          <Arm from={[318, 560]} to={[362, 270]} sleeve="#e8743b" skin={head.skin} bend={46} thumb={-1} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- Amadou, the class rep: buttoned to the neck, takes the list very seriously ---------- */
export const Amadou: React.FC<P & { /** Where his raised hand is. */ chalk?: [number, number]; /** Degrees the stick of chalk leans from upright. */ grip?: number; /** Standing on a chair, to reach the top of the board. */ chair?: boolean }> = ({ face = {}, tilt = 0, chalk, grip = -34, chair = false }) => {
  const head: Head = { cx: 200, cy: 250, r: 114, skin: '#583524', shade: '#412416' };
  const hem = chair ? 800 : 1700;
  return (
    <g>
      {chalk ? (
        <g>
          <g transform={`rotate(${grip} ${chalk[0]} ${chalk[1]})`}>
            <rect x={chalk[0] - 9} y={chalk[1] - 74} width="18" height="70" rx="7" fill="#fffef6" stroke="#d9d6c8" strokeWidth="2" />
          </g>
          <Arm from={[308, 600]} to={chalk} sleeve="#f4f6fb" skin={head.skin} bend={50} thumb={-1} />
        </g>
      ) : null}
      {chair ? (
        <g>
          <path d="M 74 1106 L 52 1900 M 326 1106 L 348 1900 M 66 1420 L 334 1420" stroke="#8a5a2b" strokeWidth="26" strokeLinecap="round" />
          <path d="M 104 740 L 104 1070 L 188 1070 L 200 800 L 212 1070 L 296 1070 L 296 740 Z" fill="#2b3350" />
          <path d="M 92 1096 Q 92 1056 140 1056 L 190 1056 L 190 1096 Z M 308 1096 Q 308 1056 260 1056 L 210 1056 L 210 1096 Z" fill="#1c1a22" />
          <rect x="44" y="1092" width="312" height="34" rx="12" fill="#a56e38" />
        </g>
      ) : null}
      <rect x="168" y="320" width="64" height="100" rx="20" fill={head.shade} />
      <path d={`M 62 ${hem} L 62 540 Q 66 420 170 402 L 230 402 Q 334 420 338 540 L 338 ${hem} Z`} fill="#f4f6fb" />
      <path d={`M 96 ${hem - 26} L 96 520 Q 100 440 150 416 L 200 560 L 250 416 Q 300 440 304 520 L 304 ${hem - 26} Z`} fill="#2e7d5b" />
      <path d="M 150 416 L 200 560 L 250 416" stroke="#f6c445" strokeWidth="9" fill="none" />
      <path d="M 166 398 L 200 440 L 172 470 L 142 416 Z M 234 398 L 200 440 L 228 470 L 258 416 Z" fill="#ffffff" stroke="#d5deec" strokeWidth="3" />
      <circle cx="200" cy="446" r="7" fill="#c7d2e6" />
      <g transform={rot(tilt, 360)}>
        <circle cx="88" cy="262" r="23" fill={head.skin} />
        <circle cx="312" cy="262" r="23" fill={head.skin} />
        <circle cx="88" cy="262" r="11" fill={head.shade} />
        <circle cx="312" cy="262" r="11" fill={head.shade} />
        <circle cx={head.cx} cy={head.cy} r={head.r} fill={head.skin} />
        <path d="M 87 232 Q 86 132 200 128 Q 314 132 313 232 L 298 200 Q 290 178 262 178 L 138 178 Q 110 178 102 200 Z" fill="#151113" />
        <FaceFeatures head={head} face={{ brows: -0.9, mouth: 'flat', ...face }} />
      </g>
    </g>
  );
};

/* ---------- Yahya, back row: curls, a grey hoodie, one word per episode ---------- */
export const Yahya: React.FC<P & { bag?: boolean }> = ({ face = {}, tilt = 0, bag = false }) => {
  const head: Head = { cx: 200, cy: 256, r: 114, skin: '#d19d6e', shade: '#ae7a4e' };
  return (
    <g>
      <path d="M 96 470 Q 90 360 200 360 Q 310 360 304 470 Z" fill="#6d7688" />
      <rect x="168" y="330" width="64" height="100" rx="20" fill={head.shade} />
      <path d="M 54 1700 L 54 560 Q 60 432 168 416 L 232 416 Q 340 432 346 560 L 346 1700 Z" fill="#8d97aa" />
      <path d="M 130 424 Q 200 520 270 424 L 288 446 Q 200 560 112 446 Z" fill="#7a8498" />
      <path d="M 176 500 v 90 M 224 500 v 90" stroke="#f4f6fb" strokeWidth="7" strokeLinecap="round" />
      {bag ? <path d="M 92 460 Q 110 440 128 444 L 132 1700 L 100 1700 Z" fill="#c2456b" /> : null}
      <g transform={rot(tilt, 370)}>
        <circle cx="88" cy="268" r="23" fill={head.skin} />
        <circle cx="312" cy="268" r="23" fill={head.skin} />
        <circle cx={head.cx} cy={head.cy} r={head.r} fill={head.skin} />
        <g fill="#33231a">
          <path d="M 86 240 Q 84 150 200 142 Q 316 150 314 240 Q 300 200 250 196 L 150 196 Q 100 200 86 240 Z" />
          {[[98, 196, 30], [116, 156, 34], [156, 128, 36], [204, 118, 38], [250, 130, 36], [288, 160, 34], [304, 200, 28], [150, 186, 26], [196, 190, 28], [242, 188, 26]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
        </g>
        <FaceFeatures head={head} face={{ blink: 0.5, mouth: 'flat', ...face }} />
      </g>
    </g>
  );
};

/* ---------- Mariem and a classmate: the kit's girl, recoloured ---------- */
export const ScarfGirl: React.FC<P & { /** 0 to 1: a finger comes up to her lips. */ hush?: number; scarf?: string; light?: string; top?: string; skin?: string; shade?: string }> = ({ face = {}, tilt = 0, hush = 0, scarf = '#f0b429', light = '#ffd873', top = '#7a4fa3', skin = '#c08457', shade = '#9c6640' }) => {
  const head: Head = { cx: 200, cy: 262, r: 108, skin, shade };
  return (
    <g>
      <path d="M 58 1700 L 58 580 Q 66 470 200 458 Q 334 470 342 580 L 342 1700 Z" fill={top} />
      <g transform={rot(tilt, 380)}>
        <path d="M 200 104 Q 344 104 344 260 Q 346 400 300 470 L 100 470 Q 54 400 56 260 Q 56 104 200 104 Z" fill={scarf} />
        <ellipse cx={head.cx} cy={head.cy + 4} rx="98" ry="112" fill={head.skin} />
        <path d="M 96 250 Q 100 136 200 132 Q 300 136 304 250 Q 290 180 200 176 Q 110 180 96 250 Z" fill={light} />
        <FaceFeatures head={head} face={face} />
      </g>
      <path d="M 70 500 Q 110 440 200 468 Q 290 440 330 500 L 346 600 Q 200 520 54 600 Z" fill={scarf} />
      <path d="M 104 472 Q 200 520 296 472" stroke={light} strokeWidth="10" fill="none" strokeLinecap="round" />
      {hush > 0 ? (
        <g transform={`translate(0 ${(1 - hush) * 420})`}>
          <rect x="196" y="296" width="17" height="72" rx="8" fill={skin} stroke={shade} strokeWidth="2" />
          <Arm from={[316, 640]} to={[208, 382]} sleeve={top} skin={skin} bend={70} thumb={-1} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- Sidi: the family's boy (ui/people.tsx), recolourable for a classmate ---------- */
export const Sidi: React.FC<P & { skin?: string; shade?: string; straps?: string; shirt?: string }> = ({ face = {}, tilt = 0, skin = '#b3744b', shade = '#93583a', straps = '#243b7a', shirt = '#eef3fb' }) => {
  const head: Head = { cx: 200, cy: 250, r: 118, skin, shade };
  return (
    <g>
      <rect x="168" y="320" width="64" height="100" rx="20" fill={head.shade} />
      <path d="M 62 1700 L 62 540 Q 66 420 170 402 L 230 402 Q 334 420 338 540 L 338 1700 Z" fill={shirt} />
      <path d="M 200 402 L 200 1700" stroke="#d5deec" strokeWidth="4" />
      {[520, 610, 700].map((y) => <circle key={y} cx="200" cy={y} r="7" fill="#c7d2e6" />)}
      <path d="M 168 398 L 200 446 L 176 478 L 140 418 Z M 232 398 L 200 446 L 224 478 L 260 418 Z" fill="#fff" stroke="#d5deec" strokeWidth="3" />
      <path d="M 92 450 Q 110 425 132 432 L 138 1700 L 104 1700 Z M 308 450 Q 290 425 268 432 L 262 1700 L 296 1700 Z" fill={straps} />
      <rect x="212" y="520" width="54" height="62" rx="6" fill="#e2e9f5" stroke="#cfd9ea" strokeWidth="3" />
      <g transform={rot(tilt, 360)}>
        {[84, 316].map((x) => <g key={x}><circle cx={x} cy="262" r="25" fill={head.skin} /><circle cx={x} cy="262" r="12" fill={head.shade} /></g>)}
        <circle cx={head.cx} cy={head.cy} r={head.r} fill={head.skin} />
        <path d="M 84 246 Q 76 128 200 124 Q 324 128 316 246 Q 306 200 276 186 Q 244 204 206 190 Q 168 206 134 188 Q 100 200 84 246 Z" fill="#1d1a1f" />
        <path d="M 188 130 Q 196 96 226 104 Q 206 110 204 132 Z" fill="#1d1a1f" />
        <FaceFeatures head={head} face={face} />
      </g>
    </g>
  );
};
