// THE PIGEON ROOF: sound. All original, synthesised in code, seeded (same samples every render).
// Two layers, both cued to the picture in pigeonRoof.ts:
//  1. FOLEY: one sound per on-screen action, at the frame it happens (flaps, coos, pecks, brush on
//     wood, paper, hat, taps, clatter, stamps), panned to where it is in frame.
//  2. BEDS: the ambience of each place and time: wind, dawn birds, the town, a roof of pigeons whose
//     cooing grows with the crowd, dusk crickets, the lane crowd.
// Soft by rule (brands/dealdock/strategy/rejected-and-preferences.md): rounded attacks, low-passed tops,
// one riser (52 s) and one impact (47 s). Master: about -14 LUFS, peaks under -1 dBFS.
const DUR = 67;
type Buf = Float32Array;

const mkRng = (seed: number) => { let s = (Math.floor(seed) >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

export const pigeonRoofAudio = (sr: number): [Float32Array, Float32Array] => {
  const N = Math.ceil(sr * DUR), L = new Float32Array(N), R = new Float32Array(N);
  const len = (s: number) => Math.max(1, Math.round(s * sr));
  const noise = (n: number, seed: number) => { const r = mkRng(seed), b = new Float32Array(n); for (let i = 0; i < n; i++) b[i] = r() * 2 - 1; return b; };
  const lp = (b: Buf, fc: number) => { const a = 1 - Math.exp((-2 * Math.PI * fc) / sr); let y = 0; for (let i = 0; i < b.length; i++) { y += a * (b[i] - y); b[i] = y; } return b; };
  const hp = (b: Buf, fc: number) => { const a = 1 - Math.exp((-2 * Math.PI * fc) / sr); let y = 0; for (let i = 0; i < b.length; i++) { y += a * (b[i] - y); b[i] = b[i] - y; } return b; };
  // resonant band-pass (state variable); the centre may glide via fn(i)
  const bp = (b: Buf, fc: number | ((i: number) => number), q = 1) => { let lo = 0, band = 0; const damp = 1 / q; for (let i = 0; i < b.length; i++) { const f = 2 * Math.sin((Math.PI * Math.min(sr / 6, typeof fc === "number" ? fc : fc(i))) / sr); const hi = b[i] - lo - damp * band; band += f * hi; lo += f * band; b[i] = band; } return b; };
  const env = (b: Buf, atk: number, dec: number) => { const a = len(atk); for (let i = 0; i < b.length; i++) b[i] *= i < a ? i / a : Math.exp(-(i - a) / (dec * sr)); return b; };
  const shape = (b: Buf, f: (x: number) => number) => { for (let i = 0; i < b.length; i++) b[i] *= f(i / b.length); return b; };
  const sine = (n: number, f: (t: number) => number, ph = 0) => { const b = new Float32Array(n); let p = ph; for (let i = 0; i < n; i++) { p += (2 * Math.PI * f(i / sr)) / sr; b[i] = Math.sin(p); } return b; };
  const mix = (...bs: [Buf, number][]) => { const n = Math.max(...bs.map(([b]) => b.length)), o = new Float32Array(n); bs.forEach(([b, g]) => { for (let i = 0; i < b.length; i++) o[i] += b[i] * g; }); return o; };
  const peakN = (b: Buf, to = 1) => { let m = 1e-9; for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i])); for (let i = 0; i < b.length; i++) b[i] *= to / m; return b; };
  const db = (d: number) => Math.pow(10, d / 20);
  // place a mono sound at time t (seconds), gain in dB, pan -1..1 (equal power)
  const put = (t: number, b: Buf, gDb: number, pan = 0) => { const g = db(gDb), a = ((Math.max(-1, Math.min(1, pan)) + 1) * Math.PI) / 4, gl = Math.cos(a) * g, gr = Math.sin(a) * g, o = Math.round(t * sr); for (let i = 0; i < b.length; i++) { const k = o + i; if (k < 0 || k >= N) continue; L[k] += b[i] * gl; R[k] += b[i] * gr; } };
  let SEED = 100; const sd = () => (SEED += 7919);

  // ───────── the foley kit ─────────
  const flap = (s = 1) => { const n = len(0.14); return peakN(mix([env(bp(noise(n, sd()), 900 + 300 * s, 0.9), 0.004, 0.035), 1], [env(lp(noise(n, sd()), 260), 0.006, 0.05), 0.9])); };
  const flutter = (t0: number, dur: number, rate: number, gDb: number, pan = 0, pan1 = pan) => { const k = Math.max(1, Math.round(dur * rate)), r = mkRng(t0 * 1000 + 3); for (let i = 0; i < k; i++) { const u = i / k; put(t0 + i / rate + (r() - 0.5) * 0.012, flap(0.8 + 0.4 * r()), gDb - 2 * Math.abs(u - 0.5), pan + (pan1 - pan) * u); } };
  const land = () => peakN(mix([env(lp(noise(len(0.12), sd()), 400), 0.003, 0.03), 1], [env(bp(noise(len(0.12), sd()), 2200, 2), 0.001, 0.012), 0.4]));
  const coo = (f0: number, seed: number) => { const r = mkRng(seed), n = len(0.95), out = new Float32Array(n), syl: [number, number, number][] = [[0, 0.22, 1.0], [0.27, 0.62, 1.16], [0.66, 0.95, 0.88]];
    syl.forEach(([a, b, k], j) => { const m = len(b - a), f = f0 * k * (1 + (r() - 0.5) * 0.04); const s = mix([sine(m, (t) => f * (1 + 0.025 * Math.sin(2 * Math.PI * 6 * t)) * (1 - (0.06 * t) / (b - a))), 1], [sine(m, () => 2 * f), 0.25], [lp(noise(m, seed + j), 700), 0.18]); shape(s, (x) => Math.sin(Math.PI * x) ** 1.4 * (j === 1 ? 1 : 0.75)); for (let i = 0; i < m && len(a) + i < n; i++) out[len(a) + i] += s[i]; });
    return peakN(lp(out, 1300)); };
  const peck = () => peakN(mix([env(hp(noise(len(0.03), sd()), 2200), 0.0005, 0.004), 1], [env(sine(len(0.03), () => 1700), 0.0005, 0.008), 0.5]));
  const brush = (dur: number) => { const n = len(dur), b = bp(noise(n, sd()), 2600, 0.6); shape(b, (x) => Math.sin(Math.PI * x) ** 0.8); const r = mkRng(sd()); for (let i = 0; i < n; i += len(0.004 + r() * 0.01)) b[i] += (r() - 0.5) * 0.6; return peakN(lp(b, 5200)); };
  const rustle = (dur: number, dens = 70, fc = 3500) => { const n = len(dur), out = new Float32Array(n), r = mkRng(sd()); const k = Math.round(dur * dens); for (let j = 0; j < k; j++) { const m = len(0.005 + r() * 0.02), g = bp(noise(m, sd()), fc * (0.6 + r() * 0.8), 1.2); env(g, 0.001, 0.006); const o = Math.floor(r() * Math.max(1, n - m)), amp = (0.3 + r()) * Math.sin(Math.PI * (o / n)); for (let i = 0; i < m; i++) out[o + i] += g[i] * amp; } return peakN(lp(out, 6000)); };
  const woodTap = (f = 520) => peakN(mix([env(sine(len(0.18), () => f), 0.001, 0.04), 1], [env(sine(len(0.18), () => f * 2.3), 0.001, 0.02), 0.5], [env(bp(noise(len(0.05), sd()), 1800, 1.5), 0.0005, 0.006), 0.4]));
  const thud = (f = 150, dec = 0.09) => peakN(mix([env(sine(len(0.3), (t) => f * (1 - 0.35 * Math.min(1, t / 0.1))), 0.003, dec), 1], [env(lp(noise(len(0.3), sd()), 300), 0.002, 0.03), 0.5]));
  const whoosh = (dur: number, f0 = 400, f1 = 1600) => { const n = len(dur), b = bp(noise(n, sd()), (i) => f0 + (f1 - f0) * Math.sin((Math.PI * i) / n), 0.8); return peakN(shape(b, (x) => Math.sin(Math.PI * x) ** 1.5)); };
  const clink = () => peakN(mix(...[2600, 4150, 5300].map((f, i) => [env(sine(len(0.35), () => f), 0.0008, 0.07 - i * 0.015), 1 / (i + 1)] as [Buf, number])));
  const bell = (f0 = 196, dur = 5) => peakN(mix(...([[1, 1, 3.2], [2.01, 0.5, 2.2], [2.76, 0.35, 1.6], [4.07, 0.2, 1.0], [5.4, 0.12, 0.7]] as const).map(([k, a, d]) => [env(sine(len(dur), (t) => f0 * k * (1 + 0.0015 * Math.sin(2 * Math.PI * 1.3 * t))), 0.004, d), a] as [Buf, number])));
  const chime = (f0: number) => peakN(mix(...([[1, 1, 1.4], [2.74, 0.4, 0.8], [5.1, 0.2, 0.4]] as const).map(([k, a, d]) => [env(sine(len(2), () => f0 * k), 0.002, d), a] as [Buf, number])));
  const windChime = () => { const o = new Float32Array(len(2.6)), r = mkRng(sd()); [0, 0.18, 0.41, 0.66, 1.0].forEach((t, i) => { const c = chime(1250 + r() * 700); for (let k = 0; k < c.length && len(t) + k < o.length; k++) o[len(t) + k] += c[k] * (0.9 - i * 0.12); }); return peakN(o); };
  const taiko = () => peakN(mix([env(sine(len(1.2), (t) => 88 * (1 - 0.4 * Math.min(1, t / 0.25))), 0.004, 0.35), 1], [env(lp(noise(len(0.4), sd()), 380), 0.002, 0.05), 0.6], [env(bp(noise(len(0.1), sd()), 1200, 1), 0.001, 0.01), 0.25]));
  const creak = (dur: number, f = 7) => { const n = len(dur), o = new Float32Array(n), r = mkRng(sd()); for (let i = 0; i < n; i += len(1 / (f * 12 * (0.7 + r() * 0.6)))) o[i] = r() - 0.3; bp(o, 700, 6); return peakN(shape(o, (x) => Math.sin(Math.PI * x))); };
  const riser = (dur: number) => { const n = len(dur), a = bp(noise(n, sd()), (i) => 300 + 2400 * (i / n) ** 2, 2), b = sine(n, (t) => 110 + 110 * (t / dur)); return peakN(shape(mix([a, 1], [b, 0.25]), (x) => x ** 2 * (x > 0.95 ? (1 - x) * 20 : 1))); };
  const click = () => peakN(env(sine(len(0.05), () => 2300), 0.0006, 0.008));
  const cloth = (dur: number) => peakN(shape(bp(noise(len(dur), sd()), 1300, 0.7), (x) => Math.sin(Math.PI * x)));
  const birdChirp = () => peakN(env(sine(len(0.08), (t) => 3200 + 1600 * Math.sin((Math.PI * t) / 0.08)), 0.005, 0.03));

  // ───────── beds ─────────
  // a gain curve over the whole film from keyframes [t, dB]
  const curve = (pts: [number, number][]) => (t: number) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + ((y - x) * (t - a)) / (b - a); } return pts[pts.length - 1][1]; };
  const OFF = -80;
  const bed = (b: Buf, gain: (t: number) => number, pan = 0, other?: Buf) => { const a = ((pan + 1) * Math.PI) / 4, cl = Math.cos(a), cr = Math.sin(a); let g = gain(0), k = db(g); for (let i = 0; i < N; i++) { if (i % 256 === 0) { g = gain(i / sr); k = g < -79 ? 0 : db(g); } if (!k) continue; L[i] += b[i] * k * cl; R[i] += (other ?? b)[i] * k * cr; } };
  // wind: brown noise, low-passed, slowly breathing, a separate take per side
  const wind = (seed: number) => { const b = lp(lp(noise(N, seed), 320), 500), r = mkRng(seed + 1); let ph = r() * 6; for (let i = 0; i < N; i++) { ph += (2 * Math.PI * 0.11) / sr; b[i] *= 0.6 + 0.4 * Math.sin(ph) * Math.sin(ph * 0.37 + 1); } return peakN(b); };
  bed(wind(11), curve([[0, -38], [3.9, -36], [4, OFF], [4.95, OFF], [5, -40], [12, -40], [12.5, -37], [30, -34], [41, -33], [42, -40], [52, -38], [61, -35], [67, -40]]), -0.4, wind(12));
  // the town murmur (far, daytime)
  const town = (() => { const b = new Float32Array(N); for (let v = 0; v < 6; v++) { const x = bp(noise(N, 40 + v), 380 + v * 90, 3), r = mkRng(60 + v); let ph = r() * 9; for (let i = 0; i < N; i++) { ph += (2 * Math.PI * (2.5 + v * 0.6)) / sr; b[i] += x[i] * Math.max(0, Math.sin(ph) * Math.sin(ph * 0.21)); } } return peakN(lp(b, 900)); })();
  bed(town, curve([[0, OFF], [4.95, OFF], [5, -44], [12, -44], [12.5, -50], [15, -44], [30, -52], [41.9, -52], [42, -40], [47, -46], [49, -42], [51.9, -46], [52, OFF]]), 0.2);
  // the roof's pigeons: coos at a density that follows the crowd on screen
  const crowd = curve([[0, 0], [2.9, 0], [3, 30], [3.95, 60], [4, 0], [5, 1.5], [15, 4], [20, 9], [23, 22], [25, 14], [30, 18], [41.9, 18], [42, 4], [43, 22], [43.9, 22], [44, 4], [49, 4], [49.1, 20], [50, 4], [51, 22], [52, 0], [53, 3], [60.9, 3], [61, 2], [67, 2]]);
  { const r = mkRng(777); for (let t = 0; t < DUR; t += 0.05) { const c = crowd(t); if (r() < c * 0.01) put(t + r() * 0.05, coo(270 + r() * 120, Math.floor(r() * 1e6)), -30 - r() * 10, r() * 1.6 - 0.8); if (r() < c * 0.004) flutter(t, 0.12 + r() * 0.2, 14, -36 - r() * 6, r() * 1.6 - 0.8); } }
  // dawn and morning birds, far away
  { const birds = curve([[0, 1], [3.9, 1], [4, 0], [5, 1], [12, 1], [12.5, 0], [15, 0.8], [29.9, 0.6], [30, 0], [41.9, 0], [42, 1], [51.9, 1], [52, 0]]), r = mkRng(888); for (let t = 0; t < DUR; t += 0.1) if (r() < birds(t) * 0.12) { const p = r() * 2 - 1, k = 1 + Math.floor(r() * 3), g = -44 - r() * 6; for (let j = 0; j < k; j++) put(t + j * 0.11, birdChirp(), g, p); } }
  // dusk crickets: soft trills
  { const cr = curve([[0, 0], [12, 0], [12.5, 0.4], [14.9, 0.4], [15, 0], [29.9, 0], [30, 0.8], [41.9, 0.8], [42, 0], [52.5, 0], [53, 0.8], [67, 0.8]]), r = mkRng(999); for (let t = 0; t < DUR; t += 0.4) if (r() < cr(t) * 0.6) { const n = len(0.18), f = 4300 + r() * 400, b = sine(n, () => f), pr = 28 + r() * 8; shape(b, (x) => Math.max(0, Math.sin(2 * Math.PI * pr * x * 0.18)) * Math.sin(Math.PI * x)); put(t + r() * 0.3, b, -50 - r() * 4, r() * 1.8 - 0.9); } }
  // the lane crowd across the street (act 5), then the cheer
  const lane = (() => { const b = new Float32Array(N); for (let v = 0; v < 10; v++) { const x = bp(noise(N, 300 + v), 420 + v * 70, 4), r = mkRng(400 + v); let ph = r() * 9; const rate = 3 + v * 0.4; for (let i = 0; i < N; i++) { ph += (2 * Math.PI * rate) / sr; b[i] += x[i] * Math.max(0, Math.sin(ph)); } } return peakN(lp(b, 1500)); })();
  bed(lane, curve([[0, OFF], [41.95, OFF], [42, -42], [43, -44], [44, -36], [46, -38], [47, -48], [48, -40], [48.2, -26], [49, -30], [49.5, -44], [51, -50], [51.95, -50], [52, OFF]]), 0.3);

  // ───────── the foley, cued to the edit (seconds; matches pigeonRoof.ts) ─────────
  const beats = (t0: number, t1: number, rate: number) => { const o: number[] = []; for (let k = 0; k < 40; k++) { const t = t0 + (Math.PI / 2 + 2 * Math.PI * k) / rate; if (t < t1) o.push(t); } return o; };
  // ACT 1
  put(0.25, cloth(0.3), -30); put(0.7, flap(0.7), -26);
  flutter(1.02, 0.6, 12, -16); put(1.4, bell(196, 5), -34, -0.5);
  put(2.0, whoosh(1.0, 300, 900), -30); beats(2, 4, 14).forEach((t) => put(t, flap(0.8), -26, -0.2 + (t - 2) * 0.3));
  put(3.0, whoosh(0.9, 500, 1400), -28, 0.3);
  put(4.15, woodTap(330), -20);
  // ACT 2 · DAY 1
  put(5.08, thud(120, 0.05), -32, -0.6); [5.05, 5.55].forEach((t) => put(t, brush(0.32), -26, 0.15));
  flutter(6.0, 0.6, 15, -20, 0.6, 0.2); put(6.6, land(), -24, 0.2); put(6.72, coo(330, 61), -22, 0.2); put(6.75, cloth(0.25), -34);
  put(7.02, rustle(0.75, 50, 2400), -22); put(7.05, whoosh(0.7, 700, 1400), -34); put(7.78, woodTap(700), -26);
  put(8.25, cloth(0.35), -32);
  [9.04, 9.36, 9.53, 9.69].forEach((t, i) => put(t, brush(i ? 0.18 : 0.32), -19, 0.1 * i - 0.1));
  put(10.05, creak(0.5, 5), -30); put(10.58, woodTap(420), -20); put(10.7, rustle(0.6, 25, 900), -40, 0.3);
  put(11.42, click(), -34); [11.62, 11.72, 11.83].forEach((t) => put(t, peck(), -22, 0.3));
  put(12.15, windChime(), -30, -0.3); put(12.25, cloth(0.6), -32);
  [0, 1, 2].forEach((i) => { flutter(13.0 + i * 0.1, 0.6, 15, -24, 0.7, 0.2 - i * 0.1); put(13.71 + i * 0.11, land(), -28, 0.2 - i * 0.1); }); put(13.95, coo(300, 131), -28);
  [14.04, 14.11, 14.19].forEach((t) => put(t, click(), -30));
  // ACT 3 · THE FLOOD
  put(15.03, thud(100, 0.05), -32, -0.6); [15.05, 15.55].forEach((t) => put(t, brush(0.3), -27, 0.15));
  put(16.02, rustle(0.65, 50, 2600), -22);
  put(17.02, rustle(0.65, 50, 2600), -22);
  put(18.02, rustle(0.5, 50, 2600), -22); put(18.6, whoosh(0.3, 1200, 2600), -28); put(18.72, rustle(0.15, 120, 3800), -26);
  put(19.15, cloth(0.5), -34);
  put(20.03, thud(100, 0.05), -32, -0.6); [20.05, 20.55].forEach((t) => put(t, brush(0.3), -28, 0.15));
  put(21.2, whoosh(0.3, 900, 1800), -32); put(21.5, thud(210, 0.06), -20); put(21.52, rustle(0.15, 100, 2200), -28);
  put(22.05, whoosh(0.55, 500, 1500), -22, 0.2); put(22.15, rustle(0.8, 60, 1800), -24, 0.5);
  put(23.03, thud(100, 0.05), -32, -0.6); flutter(23.2, 0.4, 14, -30, -0.4); flutter(23.6, 0.3, 14, -32, 0.5);
  put(24.05, rustle(0.7, 40, 1500), -24);
  [25.05, 25.55].forEach((t) => put(t, brush(0.3), -22));
  for (let k = 0; k < 11; k++) put(26.05 + k * 0.09, woodTap(380 + (k % 3) * 40), -34, -0.4);
  [27.05, 27.3, 27.55, 27.8].forEach((t, i) => put(t, woodTap(330 * Math.pow(1.122, i * 2)), -30));
  put(28.0, creak(0.85, 9), -26);
  // ACT 4 · THE ONE
  put(30.05, bell(174, 5), -32, -0.4); beats(30, 31, 10).forEach((t) => put(t, flap(0.7), -30, 0.4));
  put(31.0, whoosh(1.0, 300, 800), -26); beats(31, 32, 9).forEach((t) => put(t, flap(1), -18)); put(31.2, chime(880), -40);
  flutter(32.0, 0.4, 16, -24, 0.5, 0.1); put(32.42, thud(260, 0.04), -24, 0.1); put(32.46, coo(380, 323), -22, 0.1); flutter(32.46, 0.5, 16, -26, 0.1, 0.4);
  flutter(33.0, 1.0, 14, -26);
  flutter(34.0, 0.6, 16, -22, 0.5, 0); put(34.6, land(), -26); put(34.62, cloth(0.2), -32); put(34.82, coo(360, 341), -30);
  [35.16, 35.56].forEach((t) => put(t, mix([thud(420, 0.02), 1], [peck(), 0.4]), -16));
  put(36.2, cloth(0.7), -30, -0.1);
  put(37.0, whoosh(0.3, 600, 1600), -18); flutter(37.0, 0.4, 18, -22, 0, 0.3); put(37.42, land(), -26, 0.3);
  put(38.05, whoosh(0.5, 400, 1200), -22); put(38.08, rustle(0.5, 40, 1400), -28, 0.3); flutter(38.25, 0.7, 16, -24, 0.3, 0.7);
  beats(40, 41, 6).forEach((t) => put(t, flap(0.6), -24, 0.4 - (t - 40) * 0.8)); put(40.0, bell(174, 6), -30, -0.3);
  put(41.1, rustle(0.3, 40, 1500), -28); put(41.65, rustle(0.3, 40, 1500), -28);
  // ACT 5 · THE RIVAL
  put(42.03, thud(100, 0.05), -34, -0.6);
  put(43.2, clink(), -30, 0.2); put(43.62, clink(), -32, 0.25); put(43.1, cloth(0.5), -32);
  put(45.08, chime(660), -26); put(45.5, coo(340, 451), -32, 0.4);
  put(46.02, rustle(0.95, 40, 2000), -26); put(46.05, whoosh(0.9, 600, 1200), -36);
  put(47.3, taiko(), -12);
  put(48.0, creak(1.0, 6), -28);
  put(50.2, cloth(0.3), -32); put(50.86, woodTap(560), -18); put(50.96, woodTap(600), -26); put(51.03, woodTap(640), -32);
  put(51.4, rustle(0.5, 30, 1200), -32, 0.4);
  // ACT 6 · THE RE-PRINT
  put(52.1, whoosh(0.8, 300, 1100), -20); put(52.15, rustle(0.7, 60, 2000), -28); put(52.3, riser(3.9), -26);
  for (let i = 0; i < 11; i++) { const t = 53.05 + i * 0.065; put(t, flap(0.7), -26, -0.8 + i * 0.16); put(t + 0.16, land(), -34, -0.8 + i * 0.16); }
  [54.0, 54.3, 54.61, 54.91, 55.26].forEach((t) => { put(t, thud(110, 0.05), -24); put(t + 0.01, rustle(0.12, 80, 2600), -32); });
  put(55.3, rustle(0.5, 50, 2200), -30);
  flutter(56.0, 0.7, 16, -22, 0.7, -0.3); put(56.7, land(), -22, -0.3); put(56.72, chime(1046), -24);
  put(57.05, brush(0.5), -24); put(57.1, rustle(0.3, 50, 2600), -32);
  put(58.38, thud(300, 0.02), -28); put(58.45, click(), -18); put(58.47, chime(1318), -30);
  beats(59, 60, 6).forEach((t) => put(t, flap(0.6), -22, -0.4 + (t - 59) * 0.8));
  put(60.05, rustle(0.6, 40, 1500), -26); put(60.6, windChime(), -28, 0.2);
  // ACT 7 · END
  put(62.0, thud(95, 0.06), -24); put(62.02, rustle(0.15, 80, 2400), -30);
  flutter(64.0, 0.65, 16, -26, 0.8, 0.4); put(64.67, land(), -28, 0.4);
  put(65.0, thud(95, 0.06), -22); put(65.02, rustle(0.15, 80, 2400), -30); put(65.6, bell(196, 5), -30);

  // ───────── master: soften the top, level to about -14 LUFS, soft-limit under -1 dBFS ─────────
  lp(L, 9000); lp(R, 9000);
  const kw = (b: Buf) => { const x = hp(Float32Array.from(b), 60), pr = bp(Float32Array.from(b), 2500, 0.5); for (let i = 0; i < x.length; i++) x[i] += pr[i] * 0.6; return x; };
  const kl = kw(L), kr = kw(R), win = len(0.4), hop = len(0.1), ms: number[] = [];
  for (let o = 0; o + win < N; o += hop) { let s = 0; for (let i = o; i < o + win; i++) s += kl[i] * kl[i] + kr[i] * kr[i]; ms.push(s / win); }
  const lu = (m: number) => -0.691 + 10 * Math.log10(m + 1e-12);
  const g1 = ms.filter((m) => lu(m) > -70), m1 = g1.reduce((a, b) => a + b, 0) / Math.max(1, g1.length), g2 = g1.filter((m) => lu(m) > lu(m1) - 10), lufs = lu(g2.reduce((a, b) => a + b, 0) / Math.max(1, g2.length));
  const gain = db(-14 - lufs), c = db(-1.5), k0 = c * 0.7, k1 = c * 0.3;
  const lim = (x: number) => (Math.abs(x) < k0 ? x : Math.sign(x) * (k0 + k1 * Math.tanh((Math.abs(x) - k0) / k1)));
  for (let i = 0; i < N; i++) { L[i] = lim(L[i] * gain); R[i] = lim(R[i] * gain); }
  return [L, R];
};
