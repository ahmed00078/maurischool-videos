// Reading and writing WAV files, and finding the speech in them.
import { readFileSync, writeFileSync } from 'node:fs';

/** A 16-bit WAV as mono samples from -1 to 1. */
export const readWav = (path) => {
  const b = readFileSync(path);
  let ch = 1;
  let sr = 44100;
  for (let o = 12; o + 8 <= b.length; ) {
    const id = b.toString('latin1', o, o + 4);
    const n = b.readUInt32LE(o + 4);
    if (id === 'fmt ') {
      ch = b.readUInt16LE(o + 10);
      sr = b.readUInt32LE(o + 12);
    }
    if (id === 'data') {
      const N = Math.floor(Math.min(n, b.length - o - 8) / 2 / ch);
      const x = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        let s = 0;
        for (let c = 0; c < ch; c++) s += b.readInt16LE(o + 8 + (i * ch + c) * 2);
        x[i] = s / ch / 32768;
      }
      return { x, sr };
    }
    o += 8 + n + (n % 2);
  }
  throw new Error(`${path}: no sound in it`);
};

export const writeWav = (path, x, sr) => {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + x.length * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2);
  writeFileSync(path, b);
};

/** When the speech starts and ends, in seconds: the first and last 10 ms within `under` dB of the loudest. */
export const speechIn = ({ x, sr }, under = 34) => {
  const w = Math.round(sr * 0.01);
  const env = [];
  for (let i = 0; i + w <= x.length; i += w) {
    let s = 0;
    for (let k = i; k < i + w; k++) s += x[k] ** 2;
    env.push(Math.sqrt(s / w));
  }
  const floor = Math.max(...env) * 10 ** (-under / 20);
  const a = env.findIndex((v) => v > floor);
  let z = env.length - 1;
  while (z > a && env[z] <= floor) z--;
  return [(a * w) / sr, ((z + 1) * w) / sr];
};
