// Synthesizes the sounds of « Le journal de Mme Fatimetou »: node scripts/make-diary-sfx.mjs
//   public/shared/sfx/door.wav       a wooden door shutting: a thud and its latch
//   public/shared/sfx/door-open.wav  the same door opening: the handle, then a creak
//   public/shared/sfx/hush.wav       « chuuut »
//   public/shared/sfx/murmur.wav     a classroom talking all at once, louder and louder (7 s; cut it where it must stop)
//   public/shared/sfx/shout.wav      a cartoon shout: a brass stab and a slap
//   public/shared/sfx/run.wav        someone running up, nearer and nearer, then the door
//   public/shared/sfx/cheer.wav      a class cheering: « ouaaais ! », and everyone claps (3 s)
//   public/shared/sfx/birds.wav      a tree full of birds leaving it all at once: wings, a few cries, then nothing (2.2 s)
//   public/shared/sfx/fly.wav        one fly in a great calm, coming, going, sitting down (3.4 s)
//   public/shared/sfx/snore.wav      a small snore, in and out (1.7 s)
//   public/shared/sfx/wind.wav       a sandstorm coming in by the window (9 s; cut it where it must stop)
//   public/shared/sfx/rain.wav       a downpour, and drops on a desk (4 s)
//   public/shared/sfx/knock.wav      three polite knocks on a wooden door
//   public/shared/sfx/plane.wav      a plane, very high, going over (7 s)
//   public/shared/sfx/shutter.wav    a wooden shutter folded back against the wall: a small creak, a soft knock
// Everything is oscillators, noise and filters, so there is nothing to license.
import { mkdirSync, writeFileSync } from 'node:fs';

const SR = 44100;
let seed = 23;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

/** A state-variable filter; call it once per sample with the input and its settings. */
const svf = () => {
  let low = 0;
  let band = 0;
  return (x, fc, q) => {
    const f = 2 * Math.sin((Math.PI * Math.min(fc, SR / 6)) / SR);
    low += f * band;
    const high = x - low - q * band;
    band += f * high;
    return { low, band, high };
  };
};

const write = (name, L, R = L, peakDb = -3) => {
  const N = L.length;
  let peak = 0;
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const gain = 10 ** (peakDb / 20) / peak;
  const buf = Buffer.alloc(44 + N * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + N * 4, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * gain)) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * gain)) * 32767), 46 + i * 4);
  }
  mkdirSync('public/shared/sfx', { recursive: true });
  writeFileSync(`public/shared/sfx/${name}.wav`, buf);
  console.log(`public/shared/sfx/${name}.wav (${(N / SR).toFixed(2)} s)`);
};

/** A short room, so the dry sounds do not sound pasted on. */
const room = (x, mix = 0.18) => {
  const out = Float32Array.from(x);
  for (const [d, g] of [[0.019, 0.5], [0.029, 0.42], [0.041, 0.35], [0.053, 0.28]]) {
    const n = Math.floor(d * SR);
    const fb = new Float32Array(x.length);
    for (let i = 0; i < x.length; i++) {
      fb[i] = x[i] + (i >= n ? fb[i - n] * g : 0);
      out[i] += (i >= n ? fb[i - n] : 0) * mix * 0.4;
    }
  }
  return out;
};

/** A thud: a falling sine with a soft knock on top, `i0` samples in. */
const thud = (x, at, gain, f0 = 70) => {
  const s0 = Math.floor(at * SR);
  const f = svf();
  let ph = 0;
  for (let i = 0; i < 0.35 * SR && s0 + i < x.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (f0 + 70 * Math.exp(-t / 0.018))) / SR;
    x[s0 + i] += (Math.sin(ph) * Math.exp(-t / 0.07) + f(rnd(), 900, 0.6).low * 0.8 * Math.exp(-t / 0.018)) * gain;
  }
};
/** A small metal click: a latch, a handle. */
const click = (x, at, gain, fc = 2600) => {
  const s0 = Math.floor(at * SR);
  const f = svf();
  for (let i = 0; i < 0.05 * SR && s0 + i < x.length; i++) {
    const t = i / SR;
    x[s0 + i] += f(rnd(), fc, 0.15).band * Math.exp(-t / 0.008) * gain;
  }
};

// ── door ──
{
  const x = new Float32Array(Math.floor(0.6 * SR));
  thud(x, 0.01, 1);
  click(x, 0.035, 0.5);
  click(x, 0.075, 0.3, 1900);
  write('door', room(x, 0.3), undefined, -3);
}

// ── door-open: a dry hinge sticks and slips, faster in the middle of the swing ──
{
  const N = Math.floor(0.75 * SR);
  const x = new Float32Array(N);
  click(x, 0.005, 0.8, 2100);
  click(x, 0.06, 0.6);
  const [f1, f2] = [svf(), svf()];
  let ph = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const u = Math.max(0, Math.min(1, (t - 0.1) / 0.55));
    const swing = Math.sin(Math.PI * u);
    ph += (90 + 150 * swing + 14 * Math.sin(2 * Math.PI * 9 * t)) / SR;
    const slip = ph % 1 < 0.06 ? 1 : 0;
    x[i] += (f1(slip, 1150 + 500 * u, 0.12).band + 0.6 * f2(slip, 2350 + 700 * u, 0.12).band) * swing * 0.9;
  }
  write('door-open', room(x, 0.28), undefined, -8);
}

// ── hush ──
{
  const N = Math.floor(0.62 * SR);
  const x = new Float32Array(N);
  const [f1, f2] = [svf(), svf()];
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.05) * Math.min(1, (0.62 - t) / 0.16) * (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, t / 0.45)));
    const n = rnd();
    x[i] = (f1(n, 2400, 0.3).band + 0.7 * f2(n, 4200, 0.4).band) * env;
  }
  write('hush', room(x, 0.12), undefined, -9);
}

// ── murmur: sixteen small voices, each a buzz through two moving vowels, in bursts of syllables ──
{
  const LEN = 7;
  const N = Math.floor(LEN * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const VOWELS = [[850, 1500], [520, 2100], [360, 2700], [560, 1000], [420, 900]];
  for (let v = 0; v < 16; v++) {
    const [f1, f2] = [svf(), svf()];
    const base = 215 + 150 * (rnd() * 0.5 + 0.5);
    const pan = rnd() * 0.7;
    const rate = 4.6 + 1.6 * rnd();
    let ph = 0;
    let on = 0;
    let vowel = VOWELS[v % 5];
    let k = -1;
    let bend = 1;
    // They come in one after the other.
    const enter = (v / 16) * 3.2;
    for (let i = 0; i < N; i++) {
      const t = i / SR;
      const syl = Math.floor(t * rate + v * 0.37);
      if (syl !== k) {
        k = syl;
        on = rnd() > -0.35 ? 0.6 + 0.4 * Math.abs(rnd()) : 0;
        vowel = VOWELS[Math.floor(Math.abs(rnd()) * 4.99)];
        bend = 1 + rnd() * 0.13;
      }
      if (t < enter || !on) {
        f1(0, 700, 0.2);
        f2(0, 1500, 0.2);
        continue;
      }
      const u = (t * rate + v * 0.37) % 1;
      ph += (base * bend * (1.06 - 0.12 * u)) / SR;
      const buzz = 1 - 2 * (ph % 1) + rnd() * 0.12;
      const env = Math.sin(Math.PI * Math.min(1, u * 1.15)) * on * Math.min(1, (t - enter) / 0.3);
      const y = (f1(buzz, vowel[0], 0.2).band + 0.55 * f2(buzz, vowel[1], 0.2).band) * Math.max(0, env) * (0.45 + 0.55 * (t / LEN));
      L[i] += y * (1 - pan);
      R[i] += y * (1 + pan);
    }
  }
  write('murmur', room(L, 0.4), room(R, 0.4), -8);
}

// ── shout: a bright brass chord bitten off, a slap on its front ──
{
  const N = Math.floor(0.95 * SR);
  const x = new Float32Array(N);
  const f = svf();
  const n1 = svf();
  const freqs = [293.7, 370, 440, 587.3];
  const ph = freqs.map(() => 0);
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const scoop = 1 - 0.09 * Math.exp(-t / 0.03);
    const vib = 1 + 0.012 * Math.sin(2 * Math.PI * 7 * t) * Math.min(1, t / 0.15);
    let brass = 0;
    freqs.forEach((fr, k) => {
      ph[k] += (fr * scoop * vib) / SR;
      brass += 1 - 2 * (ph[k] % 1);
    });
    const env = Math.min(1, t / 0.012) * (t < 0.42 ? 1 - 0.25 * (t / 0.42) : 0.75 * Math.exp(-(t - 0.42) / 0.06));
    x[i] = f(brass * 0.25, 900 + 2600 * Math.exp(-t / 0.25), 0.7).low * env + n1(rnd(), 1800, 0.5).band * Math.exp(-t / 0.02) * 0.9;
  }
  thud(x, 0, 0.8, 60);
  write('shout', room(x, 0.35), undefined, -3);
}

// ── run: slippers on a concrete floor, nearer and nearer, and the door ──
{
  const x = new Float32Array(Math.floor(1.0 * SR));
  [0, 0.09, 0.175, 0.255, 0.33, 0.4, 0.465].forEach((at, k) => {
    const near = 0.18 + 0.1 * k;
    thud(x, at, near * 0.55, 120 + (k % 2) * 25);
    click(x, at + 0.004, near * 0.9, 1500 + (k % 2) * 300);
  });
  thud(x, 0.575, 1.1, 62);
  click(x, 0.6, 0.6);
  write('run', room(x, 0.25), undefined, -3);
}

// ── cheer: the murmur's voices on one long open vowel, each sliding up and over, and hands clapping ──
{
  const N = Math.floor(3 * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  for (let v = 0; v < 18; v++) {
    const [f1, f2, f3] = [svf(), svf(), svf()];
    const base = 300 + 170 * (rnd() * 0.5 + 0.5);
    const pan = rnd() * 0.75;
    const enter = 0.02 + 0.16 * Math.abs(rnd());
    const last = 1.1 + 0.9 * Math.abs(rnd());
    const wob = 5 + 2 * rnd();
    let ph = 0;
    for (let i = 0; i < N; i++) {
      const t = i / SR - enter;
      if (t < 0 || t > last + 0.4) continue;
      const u = t / last;
      // Up like a rocket, a wobble at the top, and down.
      const pitch = base * (0.78 + 0.34 * Math.min(1, t / 0.16) - 0.22 * Math.max(0, u - 0.55)) * (1 + 0.02 * Math.sin(2 * Math.PI * wob * t));
      ph += pitch / SR;
      const buzz = 1 - 2 * (ph % 1) + rnd() * 0.25;
      // « ou » opening to « è ».
      const open = Math.min(1, Math.max(0, (t - 0.05) / 0.16));
      const env = Math.min(1, t / 0.05) * (u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.45));
      const y = (f1(buzz, 380 + 400 * open, 0.18).band + 0.6 * f2(buzz, 850 + 1050 * open, 0.18).band + 0.25 * f3(buzz, 2900, 0.2).band) * env;
      L[i] += y * (1 - pan);
      R[i] += y * (1 + pan);
    }
  }
  // Hands: each pupil claps at a pace of their own.
  for (let v = 0; v < 10; v++) {
    const pan = rnd() * 0.8;
    const f = svf();
    const tone = 1100 + 700 * rnd();
    for (let t = 0.45 + 0.4 * Math.abs(rnd()); t < 2.7; t += 0.19 + 0.07 * Math.abs(rnd())) {
      const s0 = Math.floor(t * SR);
      const g = (1.4 + 0.5 * rnd()) * (t < 1.9 ? 1 : Math.max(0, 1 - (t - 1.9) / 0.85));
      for (let i = 0; i < 0.05 * SR && s0 + i < N; i++) {
        const y = f(rnd(), tone, 0.6).band * Math.exp(-i / SR / 0.009) * g * 2.2;
        L[s0 + i] += y * (1 - pan);
        R[s0 + i] += y * (1 + pan);
      }
    }
  }
  write('cheer', room(L, 0.35), room(R, 0.35), -4);
}

// ── birds: each a burst of wing beats and a cry or two, going away to one side ──
{
  const LEN = 2.2;
  const N = Math.floor(LEN * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  for (let v = 0; v < 9; v++) {
    const [f1, f2] = [svf(), svf()];
    const t0 = 0.02 + v * 0.035;
    const rate = 13 + 4 * Math.abs(rnd());
    const tone = 900 + 700 * Math.abs(rnd());
    const pan = -0.3 + v * 0.12;
    const cries = [0.08 + 0.3 * Math.abs(rnd()), 0.55 + 0.5 * Math.abs(rnd())];
    const pitch = 2300 + 900 * Math.abs(rnd());
    let ph = 0;
    for (let i = Math.floor(t0 * SR); i < N; i++) {
      const t = i / SR - t0;
      const away = Math.exp(-t / 0.62);
      const beat = Math.max(0, Math.sin(2 * Math.PI * rate * t)) ** 2;
      const n = rnd();
      let y = (f1(n, tone, 0.6).band * 0.8 + f2(n, 300, 0.7).low * 0.5) * beat * away;
      for (const c of cries) {
        const u = (t - c) / 0.09;
        if (v % 2 === 0 && u > 0 && u < 1) {
          ph += (pitch * (1.16 - 0.34 * u)) / SR;
          y += Math.sin(2 * Math.PI * ph) * Math.sin(Math.PI * u) * 0.32 * away;
        }
      }
      L[i] += y * (1 - pan);
      R[i] += y * (1 + pan);
    }
  }
  write('birds', room(L, 0.25), room(R, 0.25), -5);
}

// ── fly: one, going round the microphone, and then it lands ──
{
  const LEN = 3.4;
  const N = Math.floor(LEN * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const [f1, f2] = [svf(), svf()];
  let ph = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const near = 0.25 + 0.75 * Math.max(0, Math.sin(2 * Math.PI * (0.34 * t + 0.04 * Math.sin(5 * t)))) ** 1.6;
    ph += (196 + 26 * near + 9 * Math.sin(2 * Math.PI * 5.3 * t) + 5 * Math.sin(2 * Math.PI * 11.7 * t)) / SR;
    const saw = 2 * (ph % 1) - 1;
    const land = t < 3.05 ? 1 : Math.max(0, 1 - (t - 3.05) / 0.05);
    const y = (f1(saw, 900 + 900 * near, 0.5).band + 0.5 * f2(saw, 2600, 0.5).band) * near * Math.min(1, t / 0.4) * land;
    const pan = 0.75 * Math.sin(2 * Math.PI * 0.41 * t);
    L[i] = y * (1 - pan);
    R[i] = y * (1 + pan);
  }
  write('fly', L, R, -12);
}

// ── snore: air through a small nose, a rattle on the way in, a puff on the way out ──
{
  const LEN = 1.7;
  const N = Math.floor(LEN * SR);
  const x = new Float32Array(N);
  const [f1, f2, f3] = [svf(), svf(), svf()];
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const a = Math.sin(Math.PI * Math.min(1, t / 0.85)) ** 1.4 * (t < 0.85 ? 1 : 0);
    const b = t > 0.98 ? Math.sin(Math.PI * Math.min(1, (t - 0.98) / 0.62)) ** 1.2 * Math.exp(-(t - 0.98) * 1.6) : 0;
    const n = rnd();
    const rattle = 0.35 + 0.65 * Math.max(0, Math.sin(2 * Math.PI * (31 + 8 * t) * t)) ** 3;
    x[i] = (f1(n, 420 + 260 * t, 0.16).band * rattle + 0.35 * f2(n, 1150, 0.3).band * rattle) * a + f3(n, 950 - 380 * (t - 0.98), 0.34).band * 0.5 * b;
  }
  write('snore', room(x, 0.2), undefined, -8);
}

// ── wind: a storm at the window, in gusts, with a whistle in the frame and sand on the paper ──
{
  const LEN = 9;
  const N = Math.floor(LEN * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const [a, b, c, d, e] = [svf(), svf(), svf(), svf(), svf()];
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const gust = 0.62 + 0.38 * Math.sin(2 * Math.PI * 0.23 * t + 0.9) * Math.sin(2 * Math.PI * 0.41 * t + 0.4);
    const flap = 0.75 + 0.25 * Math.sin(2 * Math.PI * 5.1 * t + 2 * Math.sin(2 * Math.PI * 0.7 * t));
    const [n, m] = [rnd(), rnd()];
    const low = a(n, 240 + 330 * gust, 0.5).band * 1.5 * gust;
    const whistle = b(m, 620 + 420 * gust + 40 * Math.sin(2 * Math.PI * 1.7 * t), 0.035).band * 0.16 * gust ** 3;
    const hiss = c(n, 4200, 0.7).high * 0.06 * gust * flap;
    const edge = Math.min(1, t / 0.05, (LEN - t) / 0.6);
    L[i] = (low + whistle + hiss + d(m, 420, 0.6).band * 0.3 * flap) * edge;
    R[i] = (low + whistle * 0.7 + hiss * 1.2 + e(rnd(), 380, 0.6).band * 0.3 * flap) * edge;
  }
  write('wind', L, R, -6);
}

// ── rain: a downpour outside, and the drops that come in ──
{
  const LEN = 4;
  const N = Math.floor(LEN * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const [a, b, c] = [svf(), svf(), svf()];
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const edge = Math.min(1, t / 0.04, (LEN - t) / 0.4);
    const mid = c(rnd(), 900, 0.8).band * 0.24;
    L[i] = (a(rnd(), 3400, 0.9).band * 0.3 + mid) * edge;
    R[i] = (b(rnd(), 3700, 0.9).band * 0.3 + mid) * edge;
  }
  for (let k = 0; k < 46; k++) {
    const t0 = 0.05 + (k / 46) * 3.6 + 0.05 * Math.abs(rnd());
    const f0 = 640 + 900 * Math.abs(rnd());
    const g = 0.1 + 0.16 * Math.abs(rnd());
    const pan = rnd() * 0.7;
    let ph = 0;
    for (let i = 0; i < 0.06 * SR; i++) {
      const u = i / SR;
      ph += (2 * Math.PI * f0 * (1 + 7 * u)) / SR;
      const y = Math.sin(ph) * Math.exp(-u / 0.012) * g;
      const q = Math.floor(t0 * SR) + i;
      if (q >= N) break;
      L[q] += y * (1 - pan);
      R[q] += y * (1 + pan);
    }
  }
  write('rain', L, R, -8);
}

// ── knock: three, not too loud: he was well brought up ──
{
  const x = new Float32Array(Math.floor(1.1 * SR));
  [[0, 0.85], [0.2, 0.7], [0.42, 1]].forEach(([at, g]) => {
    thud(x, 0.02 + at, 0.8 * g, 165);
    click(x, 0.02 + at, 0.5 * g, 1250);
  });
  write('knock', room(x, 0.5), undefined, -6);
}

// ── plane: far too high to be loud ──
{
  const LEN = 7;
  const N = Math.floor(LEN * SR);
  const L = new Float32Array(N);
  const R = new Float32Array(N);
  const [a, b, c] = [svf(), svf(), svf()];
  let ph = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const u = t / LEN;
    const near = Math.sin(Math.PI * u) ** 1.7;
    const n = rnd();
    // It drops as it goes over.
    const f = 1.12 - 0.24 / (1 + Math.exp(-(u - 0.5) * 9));
    ph += (118 * f) / SR;
    const y = (a(n, 210 * f, 0.6).band * 1.3 + b(n, 560 * f, 0.7).band * 0.3 + 0.05 * Math.sin(2 * Math.PI * ph) + c(n, 1500 * f, 0.4).band * 0.05 * near) * near * (0.86 + 0.14 * Math.sin(2 * Math.PI * 0.9 * t));
    const pan = 0.6 - 1.2 * u;
    L[i] = y * (1 - pan);
    R[i] = y * (1 + pan);
  }
  write('plane', L, R, -9);
}

// ── shutter: it has been oiled; it folds back against the wall ──
{
  const x = new Float32Array(Math.floor(1.2 * SR));
  const f = svf();
  let ph = 0;
  for (let i = 0; i < 0.6 * SR; i++) {
    const t = i / SR;
    ph += (74 + 60 * t + 10 * Math.sin(2 * Math.PI * 3 * t)) / SR;
    const stick = 2 * (ph % 1) - 1;
    x[i] += f(stick, 760 + 500 * t, 0.12).band * 0.05 * Math.sin((Math.PI * t) / 0.6) ** 2;
  }
  thud(x, 0.62, 0.55, 120);
  thud(x, 0.74, 0.2, 130);
  write('shutter', room(x, 0.35), undefined, -9);
}
