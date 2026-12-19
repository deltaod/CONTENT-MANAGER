// Original audio for "Exposure", synthesised from scratch (no samples, no licences needed).
//   music-box.wav  12 s cute music-box loop (C - Am - F - G arpeggios, 100 BPM)
//   sad-wah.wav    "wah wah wah waaah" sting (four descending brassy notes, vibrato on the last)
// Run from studio/: node jobs/exposure-ep1/synth-audio.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const SR = 48000;
const OUT = 'public/jobs/exposure-ep1/audio';
mkdirSync(OUT, { recursive: true });

const writeWav = (file, samples) => {
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  const gain = peak > 0 ? 0.7 / peak : 1; // peak at about -3 dBFS
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((v, i) => buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * gain * 32767))), 44 + i * 2));
  writeFileSync(`${OUT}/${file}`, buf);
  console.log(`Wrote ${OUT}/${file}`);
};
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Music box: each note = bell-like sine + octave partial, fast attack, exponential decay; a soft low note per bar.
{
  const len = 12, n = SR * len, out = new Float32Array(n);
  const beat = 60 / 100 / 2; // eighth notes at 100 BPM
  const chords = [[72, 76, 79, 84], [69, 72, 76, 81], [65, 69, 72, 77], [67, 71, 74, 79]]; // C, Am, F, G
  const pattern = [0, 1, 2, 3, 2, 1, 2, 1];
  const addNote = (t0, midi, amp, decay) => {
    const f = hz(midi), start = Math.round(t0 * SR);
    for (let i = 0; i < SR * 2.2 && start + i < n; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.004) * Math.exp(-t * decay);
      out[start + i] += amp * env * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 6) + 0.08 * Math.sin(2 * Math.PI * f * 3.01 * t) * Math.exp(-t * 9));
    }
  };
  let step = 0;
  for (let t = 0; t < len - 0.3; t += beat, step++) {
    const chord = chords[Math.floor(step / 8) % 4];
    addNote(t, chord[pattern[step % 8]], 0.22, 3.2);
    if (step % 8 === 0) addNote(t, chord[0] - 24, 0.18, 1.6);
  }
  // Gentle fade at the very end so the loop can be cut anywhere with a short fade.
  for (let i = 0; i < SR * 0.3; i++) out[n - 1 - i] *= i / (SR * 0.3);
  writeWav('music-box.wav', Array.from(out));
}

// Sad trombone: brassy tone (harmonics with falling brightness), a "wah" swell per note, vibrato on the last.
{
  const notes = [[62, 0.42], [61, 0.42], [60, 0.42], [59, 1.25]]; // D4 C#4 C4 B3
  const total = notes.reduce((s, [, d]) => s + d, 0) + 0.2;
  const out = new Float32Array(Math.round(total * SR));
  let pos = 0, phase = 0;
  notes.forEach(([midi, dur], k) => {
    const len = Math.round(dur * SR);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const last = k === notes.length - 1;
      const vib = last ? Math.sin(2 * Math.PI * 5.5 * t) * 0.025 * Math.min(1, t / 0.3) : 0;
      const f = hz(midi) * (1 + vib) * (1 - (last ? 0.03 * (t / dur) : 0.012 * (t / dur)));
      phase += (2 * Math.PI * f) / SR;
      const wah = Math.min(1, t / 0.07) * (last ? Math.exp(-Math.max(0, t - 0.9) * 4) : Math.exp(-Math.max(0, t - dur + 0.08) * 40));
      const bright = 0.35 + 0.65 * Math.min(1, t / 0.12);
      let v = 0;
      for (let h = 1; h <= 9; h++) v += (Math.sin(phase * h) / h) * Math.pow(bright, h - 1);
      out[pos + i] += v * wah;
    }
    pos += len;
  });
  writeWav('sad-wah.wav', Array.from(out));
}
