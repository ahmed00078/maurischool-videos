// Synthesizes the sounds of « Le journal de Mme Fatimetou »: node scripts/make-diary-sfx.mjs
//   public/shared/sfx/door.wav       a wooden door shutting: a thud and its latch
//   public/shared/sfx/door-open.wav  the same door opening: the handle, then a creak
//   public/shared/sfx/hush.wav       « chuuut »
//   public/shared/sfx/murmur.wav     a classroom talking all at once, louder and louder (7 s; cut it where it must stop)
//   public/shared/sfx/shout.wav      a cartoon shout: a brass stab and a slap
//   public/shared/sfx/run.wav        someone running up, nearer and nearer, then the door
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
