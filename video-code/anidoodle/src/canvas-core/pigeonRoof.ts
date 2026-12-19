// THE PIGEON ROOF: a wordless 66 s short film (DealDock). Ukiyo-e woodblock, shot like a real shoot:
// each scene is one continuous action on one set, filmed from several camera setups, cut on action.
// Story, coverage and edit: brands/dealdock/pieces/2026-12-12_net90-doodle/pigeon-roof-story.md
// Pure in (frame, env): rng(seed) only. Sound: pigeonRoofAudio.ts (frame-cued foley + ambience beds).
import { Ctx, Env, Gfx, P, RISOLINE, oval, rng, softBox, turn, poly } from "./core";
import { Film } from "./film";
import { KEY, sm, blk, key, tf, pigeon, DAY, DUSK, feather, vgrad, painter, rot, ORANGE, INK, PAPERC, text, wrapText, pill, card, type Pose, type Tone } from "./dealStories";
import { pigeonRoofAudio } from "./pigeonRoofAudio";

const FPS = 30, BPM = 60, SEC = 30, DURATION = 67 * SEC;
const cl = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t), ease = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); }, lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
type Cam = { x: number; y: number; z: number };
const camAt = (a: Cam, b: Cam, t: number): Cam => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) });
const jit = (t: number, amp: number, seed: number): [number, number] => [Math.sin(t * 2.3 + seed) * amp + Math.sin(t * 5.1 + seed * 2) * amp * 0.4, Math.cos(t * 1.9 + seed) * amp + Math.sin(t * 4.3 + seed) * amp * 0.4];

// ───────────── the stage: camera with depth layers (parallax), paper finish ─────────────
type Layer = (depth: number, fn: () => void) => void;
const shoot = (ctx: Ctx, env: Env, frame: number, cam: Cam, draw: (g: Gfx, L: Layer) => void, after?: (g: Gfx) => void, bg = "#efe2cc") => {
  const g = new Gfx(ctx, env, frame, RISOLINE);
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0); ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1920);
  const L: Layer = (d, fn) => { const z = 1 + (cam.z - 1) * d, cx = 540 + (cam.x - 540) * d, cy = 960 + (cam.y - 960) * d; g.push(540 - cx * z, 960 - cy * z, z); fn(); g.pop(); };
  draw(g, L); after?.(g);
  g.paper("paper", 0.18); g.paper("risoSpeck", 0.08);
  return g;
};

// ───────────── cast and props ─────────────
const SKIN = "#e8cfb2", WOOD = "#d9b98a", WOOD_D = "#8c6a44", CORD = "#b6413d", GREYCORD = "#8d8f93";
// a rolled scroll, lying or carried: wood-coloured paper, dark end caps, a cord band
const scrollItem = (g: Gfx, x: number, y: number, rotD: number, s: number, seed: number, cord = GREYCORD) => {
  const b = turn(softBox(x, y, 64 * s, 18 * s, 5, 12), x, y, rotD); blk(g, b, WOOD); key(g, b, 2.2 * Math.sqrt(s), seed);
  [-28, 28].forEach((dx) => blk(g, turn(softBox(x + dx * s, y, 8 * s, 22 * s, 4, 8), x, y, rotD), WOOD_D));
  blk(g, turn(softBox(x, y, 7 * s, 20 * s, 4, 8), x, y, rotD), cord);
};
// the scroll a standing bird carries on its leg
const legScroll = (g: Gfx, x: number, y: number, s: number, d: number, seed: number, cord = CORD) => { scrollItem(g, x + 4 * s * d, y + 30 * s, -6 * d, 0.85 * s, seed, cord); key(g, [[x + 2 * s * d, y + 18 * s], [x + 2 * s * d, y + 26 * s]], 2.2, seed + 5, false, { color: cord }); };
const redBird = (g: Gfx, x: number, y: number, s: number, d: number, seed: number, peck = false, tone: Tone = DAY) => { pigeon(g, x, y, s, d, seed, tone, peck); legScroll(g, x, y, s, d, seed + 30); };
// a cheap distant pigeon for the crowd: one block, one line, one eye
const pigeonLite = (g: Gfx, x: number, y: number, s: number, d: number, seed: number, t: Tone, peck: boolean) => {
  const T = tf(x, y, s, d), body = sm(T(peck ? [[-36, -6], [-6, -20], [26, -16], [44, 6], [36, 14], [0, 20], [-34, 12]] : [[-36, -6], [-6, -20], [16, -32], [26, -44], [42, -40], [40, -24], [32, 10], [0, 20], [-34, 12]]));
  blk(g, body, t.body); blk(g, sm(T([[-30, -2], [-6, -12], [14, -6], [-6, 6]])), t.wing);
  key(g, body, t.line * Math.sqrt(s) * 0.9, seed);
  const e = T([peck ? [36, 2] : [34, -36]])[0]; g.group("plain", () => g.fill(oval(e[0], e[1], 2.6 * s, 2.6 * s, 8), "#c0574f", 1));
};
// a bird in flight, facing d, wings on a beat (k in -1..1), with optional cargo
const flyer = (g: Gfx, x: number, y: number, s: number, d: number, seed: number, wt: number, cargo: "none" | "red" | "reply" = "none", tone: Tone = DUSK) => {
  const T = tf(x, y, s, d), k = Math.sin(wt), up = k;
  const body = sm(T([[-40, 0], [-10, -12], [30, -12], [52, -4], [30, 8], [-10, 10], [-44, 8]]));
  const hd = sm(T([[34, -14], [48, -24], [62, -18], [60, -6], [44, -4]]));
  const farW = sm(T([[0, -8], [-14, -52 * up], [-40, -100 * up], [-64, -118 * up], [-58, -96 * up], [-50, -70 * up], [-30, -26 * Math.sign(up || 1)], [-14, -4]]), true, 4);
  const nearW = sm(T([[6, -8], [4, -60 * up], [-6, -118 * up], [6, -136 * up], [20, -128 * up], [30, -116 * up], [40, -98 * up], [46, -64 * up], [40, -8]]), true, 4);
  const tail = sm(T([[-38, -2], [-80, -14], [-86, 4], [-78, 18], [-40, 8]]));
  blk(g, farW, tone.wing); blk(g, tail, tone.wing); blk(g, body, tone.body); blk(g, hd, tone.body);
  if (cargo !== "none") { const c = T([[4, 24]])[0]; scrollItem(g, c[0], c[1], -6 * d, s, seed + 40, cargo === "red" ? CORD : "#2d5b8a"); }
  blk(g, nearW, tone.belly);
  [farW, tail, body, hd, nearW].forEach((p, i) => key(g, p, 2.8 * Math.sqrt(s), seed + i));
  key(g, T([[62, -14], [72, -12], [62, -9]]), 2, seed + 9);
  g.group("plain", () => { const e = T([[52, -16]])[0]; g.fill(oval(e[0], e[1], 3.2 * s, 3.2 * s, 8), "#c0574f", 1); });
};
const wingT = (t: number, rate = 10) => t * rate;

// ───────────── SET 1: the painter's roof (S2, S3, S4, S5-B/C, end) ─────────────
type Sky = "dawn" | "morning" | "day" | "sunset" | "dusk";
const SKIES: Record<Sky, [number, string][]> = {
  dawn: [[0, "#3e5680"], [0.55, "#b4a5b4"], [1, "#ead7c4"]],
  morning: [[0, "#7b9cc2"], [0.6, "#cfd7d6"], [1, "#efe6d4"]],
  day: [[0, "#6f93bd"], [0.6, "#c4d2d8"], [1, "#e9e4d6"]],
  sunset: [[0, "#2f4470"], [0.5, "#b9675a"], [1, "#e6a983"]],
  dusk: [[0, "#182f55"], [0.38, "#4f6f96"], [0.7, "#c9bdb4"], [1, "#ecdcc7"]],
};
const R = (t: number): P => [-40 + 1160 * t, 1190 - 250 * t], E = (t: number): P => [-140 + 1360 * t, 2000 - 120 * t];
const onRoof = (u: number, v: number): P => { const a = R(u), b = E(u); return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; };
type Bird = { x: number; y: number; s: number; d: number; ph: number; seed: number; board?: boolean };
const CROWD: Bird[] = (() => {
  const r = rng(9100), out: Bird[] = [];
  for (let i = 0; i < 6000 && out.length < 150; i++) {
    const u = r(), v = 0.06 + r() * 0.92, [x, y] = onRoof(u, v);
    if (x < -40 || x > 1120 || y > 1900) continue;
    if (x > 290 && x < 660 && y > 980 && y < 1490) continue; // the painter
    if (x > 540 && x < 960 && y > 1110 && y < 1480) continue; // the board
    if (out.some((b) => Math.hypot(b.x - x, b.y - y) < 46 + v * 30)) continue;
    out.push({ x, y, s: 0.6 + v * 0.9, d: r() < 0.5 ? 1 : -1, ph: r(), seed: 12000 + i * 13 });
  }
  return out;
})();
const BOARD_BIRDS: Bird[] = Array.from({ length: 9 }, (_, i) => { const r = rng(9300 + i); const u = (i % 3) / 3 + 0.1 + r() * 0.1, v = Math.floor(i / 3) / 3 + 0.25; return { x: 580 + u * 340, y: 1180 + v * 260 - u * 70, s: 0.9 + r() * 0.15, d: r() < 0.5 ? 1 : -1, ph: r(), seed: 13000 + i * 17, board: true }; });

type RoofState = {
  t: number; sky: Sky; n?: number; ridge?: number; pose?: Pose; board?: "blank" | "teapot" | "stroke"; teapot?: number; sweep?: number;
  pile?: number; tower?: number; towerWobble?: number; boardBirds?: boolean; fg?: boolean; moon?: boolean; ordered?: number;
  actors?: (g: Gfx) => void; // birds and props that act in this shot, drawn in roof space after the painter
  over?: (g: Gfx) => void; // in front of everything (falling things)
  noPainter?: boolean;
};
const birdLife = (b: Bird, t: number) => { const c = (t * 0.55 + b.ph) % 1; return { peck: c > 0.55 && c < 0.8, bob: Math.sin((t + b.ph * 7) * 6) * 1.5 }; };
const roofSet = (g: Gfx, L: Layer, st: RoofState) => {
  const r = rng(7000), t = st.t, sky = st.sky, dark = sky === "dusk", warm = sky === "sunset";
  const tone: Tone = dark ? DUSK : DAY;
  L(0.25, () => {
    vgrad(g, SKIES[sky], 0, 980, [-700, -500, 1780, 1100]);
    if (st.moon ?? dark) { g.group("plain", () => { g.fill(oval(745, 560, 150, 150, 40), "#f3e9d3", 1); g.fill(oval(745, 560, 150, 150, 40), "#e7d9bd", 0.35); }); key(g, oval(745, 560, 150, 150, 40), 2.2, 7001, true, { opacity: 0.6 }); }
    if (warm) { g.group("plain", () => g.fill(oval(300, 800, 120, 120, 36), "#f2c49c", 0.9)); }
    const drift = t * 6;
    [[[0, 300], [180, 286], [330, 300], [300, 318], [120, 322], [0, 318]], [[560, 712], [760, 696], [1000, 708], [1080, 704], [1080, 726], [840, 734], [600, 730]]].forEach((c, i) => { const p = sm((c as P[]).map(([x, y]) => [x + drift * (i ? -0.6 : 1), y] as P)); blk(g, p, warm ? "#e8c3a8" : "#dfd3c4", 0.9); key(g, p, 2, 7002 + i, true, { opacity: 0.7 }); });
  });
  L(0.5, () => {
    const hills = sm([[-400, 900], [0, 880], [140, 800], [300, 846], [470, 770], [650, 836], [830, 790], [1080, 850], [1400, 820], [1400, 980], [-400, 980]], true, 8);
    blk(g, hills, warm ? "#8b7f93" : "#8d9cad"); key(g, hills.slice(0, Math.floor(hills.length * 0.75)), 2, 7020, false, { opacity: 0.6 });
    [[700, 92], [748, 74], [796, 58], [842, 44]].forEach(([y, w], i) => { const roof: P[] = [[206 - w - 18, y + 14], [206 - w, y], [206, y - 30], [206 + w, y], [206 + w + 18, y + 14], [206, y - 8]]; blk(g, roof, "#5b6878"); key(g, poly(roof, 6), 2, 7030 + i, true, { opacity: 0.7 }); blk(g, softBox(206, y + 26, w * 1.1, 34, 4, 10), "#9aa6b4"); });
    key(g, [[206, 640], [206, 700]], 2.4, 7040, false);
    for (let row = 0; row < 3; row++) for (let i = -2; i < 10; i++) {
      const w = 120 + r() * 60, x = i * 145 - 40 + row * 50 + r() * 30, y = 900 + row * 46, h = 30 + r() * 12;
      const roof: P[] = [[x - 12, y + h], [x + 10, y], [x + w - 10, y], [x + w + 12, y + h]], wall: P[] = [[x, y + h], [x + w, y + h], [x + w, y + h + 34], [x, y + h + 34]];
      blk(g, wall, row === 2 ? "#d8cbb8" : "#c6c3c0"); blk(g, roof, row === 2 ? "#4a5563" : "#6c7888"); key(g, poly(roof, 8), 2, 7100 + row * 20 + i, true, { opacity: 0.75 });
      if (r() < 0.5) blk(g, softBox(x + w * 0.6, y + h + 16, 18, 14, 4, 8), dark || warm ? "#f1d9a8" : "#b8b3a8", 0.8);
    }
  });
  L(1, () => {
    blk(g, [R(-0.3), R(1.3), E(1.3), E(-0.3)], "#5d6670");
    g.group("plain", () => { for (let i = -12; i < 56; i++) { const a = i / 44, b = (i + 0.45) / 44; g.fill([R(a), R(b), E(b), E(a)], "#4c5560", 1); } });
    vgrad(g, [[0, "rgba(24,30,40,0)"], [1, "rgba(24,30,40,0.35)"]], 1300, 1920, [-400, 1000, 1480, 2100]);
    g.group("ink", () => {
      for (let i = -12; i <= 56; i++) { const a = i / 44; g.pen([R(a), E(a)], { w: 1.8, color: KEY, seed: 7200 + i + 12, opacity: 0.7 }); }
      for (let k = 1; k < 12; k++) { const u = Math.pow(k / 12, 1.35); g.pen([onRoof(-0.3, u), onRoof(1.3, u)], { w: 1.6 + u * 1.6, color: KEY, seed: 7250 + k, opacity: 0.55 }); }
    });
    blk(g, [R(-0.3), R(1.3), [R(1.3)[0], R(1.3)[1] - 38], [R(-0.3)[0], R(-0.3)[1] - 38]], "#363c45"); key(g, [[R(-0.3)[0], R(-0.3)[1] - 38], [R(1.3)[0], R(1.3)[1] - 38]], 3.6, 7300, false); key(g, [R(-0.3), R(1.3)], 3, 7301, false);
    for (let i = -6; i < 32; i++) { const p = R(i / 26 + 0.01); blk(g, oval(p[0], p[1] - 19, 12, 12, 10), "#4a515c"); key(g, oval(p[0], p[1] - 19, 12, 12, 10), 1.8, 7310 + i + 6); }
    const orn = sm([[930, 1000], [944, 930], [990, 896], [1040, 900], [1060, 940], [1030, 968], [1000, 946], [990, 976], [1000, 1000]]);
    blk(g, orn, "#3e4550"); key(g, orn, 3.2, 7340);
    // ridge birds: a few by default, an ordered row after the re-print
    const ridgeN = st.ridge ?? 0, ord = st.ordered ?? 0;
    for (let i = 0; i < ridgeN; i++) { const u0 = 0.04 + i * 0.068 + ((i * 37) % 10) * 0.002, u1 = 0.03 + i * 0.07; const p = R(lerp(u0, u1, ord)); const b = { ph: (i * 0.37) % 1 } as Bird, lf = birdLife(b, t); pigeon(g, p[0], p[1] - 44 + lf.bob, 0.85, ord > 0.5 ? 1 : (i % 3 ? 1 : -1), 7400 + i * 12, dark ? DUSK : tone, !ord && lf.peck); }
    // the signboard
    const sb: P[] = [[560, 1206], [920, 1130], [948, 1392], [588, 1470]];
    blk(g, sb, "#dcbd8c"); g.group("plain", () => g.fill([[560, 1206], [920, 1130], [924, 1160], [564, 1238]], "#c7a676", 0.6));
    g.group("ink", () => { g.pen(poly(sb, 12), { closed: true, w: 4, color: KEY, seed: 7500 }); for (let i = 1; i < 7; i++) { const u = i / 7; g.pen([[560 + 28 * u, 1206 + 264 * u], [920 + 28 * u, 1130 + 262 * u]], { w: 1.4, color: "#9c7a4e", seed: 7501 + i, opacity: 0.6 }); } [[610, 1470, 600, 1560], [930, 1390, 950, 1480]].forEach(([a, b, c, d], i) => g.pen([[a, b], [c, d]], { w: 4, color: KEY, seed: 7511 + i })); });
    const tp = st.board === "teapot" ? (st.teapot ?? 1) : 0;
    if (tp > 0) teapot(g, 754, 1300, 1, tp);
    if (st.board === "stroke") g.group("ink", () => g.pen([[640, 1280], [690, 1262], [720, 1300], [700, 1344]], { w: 14, color: KEY, seed: 7510 }));
    // scrolls piled round his knees
    const pile = Math.floor(st.pile ?? 0); for (let i = 0; i < pile; i++) { const q = rng(7600 + i); scrollItem(g, 300 + q() * 330 + (i % 2) * 20, 1440 + q() * 90 - (i > 20 ? 40 : 0), q() * 60 - 30, 0.9 + q() * 0.3, 7610 + i * 7); }
    // the tower of unopened scrolls beside him
    const th = st.tower ?? 0; if (th > 0) { const wob = st.towerWobble ?? 0; for (let i = 0; i < th; i++) { const sway = Math.sin(t * 7) * wob * i * 0.6; scrollItem(g, 262 + sway + ((i * 7) % 5) - 2, 1440 - i * 22, ((i * 13) % 9) - 4, 1.05, 7700 + i * 5); } }
    // the crowd (count n), birds behind the painter first
    const n = Math.min(st.n ?? 0, CROWD.length), vis = CROWD.slice(0, n).sort((a, b) => a.y - b.y);
    const behind = vis.filter((b) => b.y < 1260), front = vis.filter((b) => b.y >= 1260);
    const drawB = (b: Bird) => { const lf = birdLife(b, t); (b.s < 0.95 ? pigeonLite : pigeon)(g, b.x, b.y + lf.bob, b.s, b.d, b.seed, tone, lf.peck); };
    behind.forEach(drawB);
    if (!st.noPainter) painter(g, { wind: t * 5, ...(st.pose ?? {}) });
    if (st.boardBirds) BOARD_BIRDS.forEach(drawB);
    st.actors?.(g);
    front.forEach(drawB);
  });
  if (st.fg) L(1.25, () => { pigeon(g, 70, 1690, 3.4, 1, 7900, tone, Math.sin(t * 2) > 0.6); pigeon(g, 1040, 1800, 3.0, -1, 7920, tone, Math.sin(t * 2 + 2) > 0.3); });
  L(1, () => st.over?.(g));
  L(0, () => vgrad(g, [[0, "rgba(10,18,36,0.35)"], [1, "rgba(10,18,36,0)"]], 0, 260, [0, 0, 1080, 260]));
};
// the teapot sign, brushed on in three strokes (p 0..1)
const teapot = (g: Gfx, x: number, y: number, s: number, p: number) => g.group("ink", () => {
  const T = tf(x, y, s, 1), sp = (a: number) => cl((p - a) * 3);
  g.pen(T(sm([[-60, 10], [-50, -40], [0, -56], [50, -40], [60, 10], [40, 50], [-40, 50]], true, 5)), { closed: true, w: 12, color: KEY, seed: 7520, progress: sp(0) });
  g.pen(T(sm([[60, -10], [96, -36], [110, -60]], false, 5)), { w: 10, color: KEY, seed: 7521, progress: sp(0.33) });
  g.pen(T(sm([[-60, -20], [-96, -10], [-92, 30], [-60, 30]], false, 5)), { w: 10, color: KEY, seed: 7522, progress: sp(0.5) });
  g.pen(T([[-20, -64], [0, -76], [20, -64]]), { w: 10, color: KEY, seed: 7523, progress: sp(0.66) });
});

// the camera setups on the roof set (one master and its coverage)
const RA: Cam = { x: 540, y: 960, z: 1 }, RB: Cam = { x: 600, y: 1250, z: 1.75 }, RC: Cam = { x: 470, y: 1090, z: 3.4 }, RD: Cam = { x: 760, y: 1290, z: 2.3 };
// over-the-shoulder: his dark shoulder and hat or head, out of focus, cut by the frame (screen space)
const otsShoulder = (g: Gfx, hat: boolean) => { const s = sm([[-80, 1920], [-80, 1180], [120, 1100], [300, 1180], [380, 1500], [360, 1920]]); blk(g, s, "#1d2b47"); if (hat) { const h = sm([[-120, 1120], [120, 900], [380, 1110], [120, 1160]]); blk(g, h, "#8a7048"); } else blk(g, oval(120, 1010, 150, 160, 24), "#1f1d1d"); };
const dayStamp = (g: Gfx, n: number, a = 1) => { if (a <= 0) return; const b = softBox(160, 300, 150, 64, 4, 16); blk(g, b, "#b6413d", 0.9 * a); key(g, b, 2.4, 9900 + n); text(g, `Day ${n}`, 160, 312, 700, 34, "#f6ecd8", "center"); };

// ───────────── SET 2: the town from the air (S1) ─────────────
const townSet = (g: Gfx, L: Layer, t: number, sky: Sky, crowdRoof: number) => {
  const r = rng(5000);
  L(0.2, () => { vgrad(g, SKIES[sky], -400, 1000, [-1400, -1400, 2500, 1100]); g.group("plain", () => g.fill(oval(820, 520, 90, 90, 30), "#f6e7cf", 0.9)); });
  L(0.45, () => { const hills = sm([[-1200, 900], [-600, 760], [0, 860], [400, 740], [900, 840], [1500, 760], [2200, 880], [2200, 1200], [-1200, 1200]], true, 8); blk(g, hills, "#9aa6b8"); key(g, hills.slice(0, 50), 2, 5001, false, { opacity: 0.5 });
    // pagoda
    [[700, 92], [748, 74], [796, 58], [842, 44]].forEach(([y, w], i) => { const x = 1300, roof: P[] = [[x - w - 18, y + 14], [x - w, y], [x, y - 30], [x + w, y], [x + w + 18, y + 14], [x, y - 8]]; blk(g, roof, "#5b6878"); key(g, poly(roof, 6), 2, 5030 + i, true, { opacity: 0.7 }); }); });
  L(1, () => {
    for (let row = 0; row < 9; row++) for (let i = -8; i < 16; i++) {
      const sc = 0.7 + row * 0.22, w = (120 + r() * 60) * sc, x = i * 150 * sc - 200 + (row % 2) * 70, y = 940 + row * row * 14 + row * 40, h = (30 + r() * 12) * sc;
      const roof: P[] = [[x - 12, y + h], [x + 10, y], [x + w - 10, y], [x + w + 12, y + h]];
      const isIt = row === 6 && i === 3;
      blk(g, roof, isIt ? "#4f5762" : row % 2 ? "#5c6878" : "#6c7888"); key(g, poly(roof, 8), 1.6 + row * 0.2, 5100 + row * 40 + i, true, { opacity: 0.75 });
      if (isIt && crowdRoof > 0) { const q = rng(5900); for (let k = 0; k < 90 * crowdRoof; k++) { const u = q(), v = q(); pigeonLite(g, x + 10 + u * (w - 10), y + 6 + v * (h - 4), 0.28 * sc, q() < 0.5 ? 1 : -1, 5910 + k, DAY, q() < 0.3); } }
    }
    // dawn mist bands
    g.group("plain", () => { [980, 1160, 1420].forEach((y, i) => g.fill(sm([[-1400, y], [2600, y - 20], [2600, y + 40], [-1400, y + 60]]), "#efe6da", 0.35 - i * 0.07)); });
  });
};

// ───────────── SET 3: across the lane, the rival's roof (S5) ─────────────
const rivalSet = (g: Gfx, L: Layer, t: number, banner: number, cheer: number, scrollOpen: number, birdOn: boolean) => {
  L(0.25, () => vgrad(g, SKIES.morning, 0, 1100, [-600, -400, 1700, 1200]));
  L(0.5, () => { const hills = sm([[-400, 760], [200, 680], [700, 740], [1400, 680], [1400, 900], [-400, 900]], true, 8); blk(g, hills, "#9fb0bf"); });
  L(1, () => {
    // the rival's house: roof, wall, a window with a sill
    const roof: P[] = [[60, 900], [200, 700], [900, 700], [1040, 900]]; blk(g, roof, "#4a5563"); key(g, poly(roof, 10), 3.4, 6001);
    g.group("ink", () => { for (let i = 0; i < 22; i++) g.pen([[200 + i * 32, 702], [60 + i * 45, 898]], { w: 1.6, color: KEY, seed: 6010 + i, opacity: 0.6 }); });
    const wall: P[] = [[100, 900], [1000, 900], [1000, 1500], [100, 1500]]; blk(g, wall, "#d8cbb8"); key(g, poly(wall, 10), 3, 6002);
    g.group("ink", () => { for (let i = 1; i < 6; i++) g.pen([[100 + i * 150, 900], [100 + i * 150, 1500]], { w: 2.4, color: "#6b4a2e", seed: 6040 + i, opacity: 0.8 }); });
    const win: P[] = [[420, 1000], [720, 1000], [720, 1200], [420, 1200]]; blk(g, win, "#2a2f3a"); key(g, poly(win, 8), 3, 6003);
    const sill: P[] = [[400, 1200], [740, 1200], [740, 1222], [400, 1222]]; blk(g, sill, "#6b4a2e"); key(g, poly(sill, 8), 2.6, 6004);
    // the rival, rust robe, seen from behind, in the window
    const rb = sm([[480, 1200], [500, 1090], [560, 1060], [620, 1090], [650, 1200]]); blk(g, rb, "#8a4a32"); key(g, rb, 3, 6005); blk(g, oval(565, 1048, 34, 36, 14), "#1f1d1d"); key(g, oval(565, 1048, 34, 36, 14), 2.4, 6006);
    if (scrollOpen > 0) { const w = 40 + 200 * scrollOpen, s = poly([[565 - w / 2, 1080], [565 + w / 2, 1080], [565 + w / 2, 1160], [565 - w / 2, 1160]], 6); blk(g, s, "#efe3c6"); key(g, s, 2.2, 6007); }
    if (birdOn) redBird(g, 680, 1186, 1.0, -1, 6050, Math.sin(t * 3) > 0.7);
    // the festival banner rising up the wall on ropes
    if (banner > 0) { const top = lerp(1500, 760, banner), b: P[] = [[180, top], [920, top], [920, top + 560], [180, top + 560]]; blk(g, b, "#b23a33"); key(g, poly(b, 10), 4, 6060);
      g.group("ink", () => { g.pen(sm([[400, top + 120], [550, top + 90], [700, top + 130]], false, 6), { w: 18, color: "#f4e6cf", seed: 6061 }); g.pen([[550, top + 160], [550, top + 420]], { w: 18, color: "#f4e6cf", seed: 6062 }); g.pen(sm([[420, top + 300], [550, top + 270], [680, top + 300]], false, 6), { w: 16, color: "#f4e6cf", seed: 6063 }); });
      blk(g, softBox(550, top + 480, 90, 70, 5, 12), "#f4e6cf"); key(g, [[200, top], [200, 600]], 2, 6064, false); key(g, [[900, top], [900, 600]], 2, 6065, false); }
    // the lane and the crowd, hats bobbing as they cheer
    const lane: P[] = [[-300, 1500], [1400, 1500], [1400, 2100], [-300, 2100]]; blk(g, lane, "#b9ab95");
    const q = rng(6100); for (let i = 0; i < 34; i++) { const x = -60 + q() * 1200, y = 1560 + q() * 320, hop = cheer * Math.max(0, Math.sin(t * 9 + i)) * 24, s = 0.8 + (y - 1560) / 320 * 0.6; const body = sm([[x - 40 * s, y + 90 * s], [x - 30 * s, y - hop], [x + 30 * s, y - hop], [x + 40 * s, y + 90 * s]]); blk(g, body, ["#2c4677", "#7a2f2c", "#5d6670", "#8a6a3a"][i % 4]); key(g, body, 2.2, 6110 + i); const h = sm([[x - 46 * s, y - hop], [x, y - 44 * s - hop], [x + 46 * s, y - hop]]); blk(g, h, "#c9a56a"); key(g, h, 2, 6160 + i); if (cheer > 0 && i % 3 === 0) key(g, [[x + 30 * s, y - hop + 10], [x + 60 * s, y - hop - 70 * s * cheer]], 5, 6200 + i, false); }
  });
};

// ───────────── INSERTS: close details, drawn big ─────────────
const insSky = (g: Gfx, sky: Sky) => vgrad(g, SKIES[sky], 0, 1920);
// a hand-held scroll unrolling, seen over his shoulder: content is what's written on it
type ScrollContent = "teapot" | "heart" | "follow" | "blank" | "festival";
const insScroll = (g: Gfx, t: number, content: ScrollContent, open: number, flip = 0, sky: Sky = "morning") => {
  insSky(g, sky); g.group("plain", () => g.fill([[0, 1100], [1080, 960], [1080, 1920], [0, 1920]], "#4c5560", 1));
  const h = 160 + 760 * open, cx = 540 + jit(t, 3, 1)[0], top = 860 - h / 2;
  const fw = flip > 0 ? Math.abs(Math.cos(flip * Math.PI)) : 1, w = 560 * fw;
  const paper: P[] = [[cx - w / 2, top], [cx + w / 2, top], [cx + w / 2, top + h], [cx - w / 2, top + h]]; blk(g, paper, "#efe3c6"); key(g, poly(paper, 8), 3, 8800);
  [top, top + h].forEach((y, i) => { const rod = softBox(cx, y, w + 70, 34, 5, 14); blk(g, rod, WOOD_D); key(g, rod, 3, 8801 + i); });
  if (content === "festival") { blk(g, softBox(cx, top + 14, 30, 40, 4, 8), CORD); }
  // his hands at the rods
  [[cx - w / 2 - 20, top + h - 10], [cx + w / 2 + 20, top + h - 10]].forEach(([x, y], i) => { const hd = sm([[x - 40, y + 30], [x - 30, y - 30], [x + 20, y - 36], [x + 40, y + 10], [x + 10, y + 60]]); blk(g, hd, SKIN); key(g, hd, 3, 8810 + i); const sl = sm([[x - 90, y + 300], [x - 60, y + 40], [x + 40, y + 50], [x + 70, y + 300]]); blk(g, sl, "#2c4677"); key(g, sl, 3, 8812 + i); });
  if (open < 0.55 || fw < 0.4) return;
  const a = cl((open - 0.55) / 0.4), y0 = top + 120, ink = (pts: P[], w0: number, sd: number) => g.group("ink", () => g.pen(pts, { w: w0, color: KEY, seed: sd, progress: a }));
  if (content === "teapot") { teapot(g, cx, y0 + 260, 1.9, a); }
  if (content === "heart") ink(sm([[cx, y0 + 380], [cx - 170, y0 + 200], [cx - 120, y0 + 60], [cx, y0 + 140], [cx + 120, y0 + 60], [cx + 170, y0 + 200], [cx, y0 + 380]], false, 6), 16, 8820);
  if (content === "follow") { pigeonLite(g, cx - 120, y0 + 260, 1.6, 1, 8830, DAY, false); pigeonLite(g, cx + 140, y0 + 260, 1.6, -1, 8831, DAY, false); ink(sm([[cx - 40, y0 + 120], [cx + 20, y0 + 60], [cx + 80, y0 + 120]], false, 5), 8, 8832); ink([[cx + 70, y0 + 100], [cx + 80, y0 + 122], [cx + 56, y0 + 124]], 8, 8833); }
  if (content === "festival") { const B: P[] = [[cx - 200, y0 + 40], [cx + 200, y0 + 40], [cx + 200, y0 + 460], [cx - 200, y0 + 460]]; g.group("ink", () => g.pen(poly(B, 8), { closed: true, w: 6, color: "#b23a33", seed: 8840, progress: a })); ink([[cx - 60, y0 + 80], [cx - 60, y0 + 420]], 8, 8841); ink([[cx + 60, y0 + 80], [cx + 60, y0 + 420]], 8, 8842); ink(sm([[cx - 150, y0 + 150], [cx, y0 + 110], [cx + 150, y0 + 150]], false, 5), 10, 8843); ink(sm([[cx - 160, y0 + 300], [cx, y0 + 260], [cx + 160, y0 + 300]], false, 5), 10, 8844); if (a > 0.6) { const seal = softBox(cx + 150, y0 + 520, 80, 80, 4, 14); blk(g, seal, "#b23a33"); key(g, seal, 2.4, 8845); } }
};
// ECU: the red cord on a leg, feathers out of focus behind (rack focus: f 0 = feathers sharp, 1 = cord sharp)
const insCord = (g: Gfx, t: number, f: number, lift: number) => {
  insSky(g, "dawn");
  const fo = 1 - f * 0.55; // the feather layer goes soft (paler) as focus racks to the cord
  for (let i = 0; i < 9; i++) { const y = 160 + i * 120, fth = sm([[-100, y], [500, y - 60], [1180, y + 20], [1180, y + 140], [500, y + 90], [-100, y + 130]]); blk(g, fth, i % 2 ? "#9aa4b0" : "#8a95a3", fo); key(g, fth, 3, 8700 + i, true, { opacity: 0.6 * fo }); }
  const ly = 1500 - lift * 500, belly = sm([[-200, ly - 1500], [1280, ly - 1500], [1280, ly - 520], [760, ly - 380], [300, ly - 400], [-200, ly - 560]]); blk(g, belly, "#b8c0c8", 0.95); key(g, belly, 3, 8719, true, { opacity: 0.5 });
  const leg = sm([[520, ly - 420], [566, ly - 420], [572, ly + 160], [514, ly + 160]]); blk(g, leg, "#a8524f"); key(g, leg, 4, 8720);
  g.group("ink", () => { for (let i = 0; i < 9; i++) g.pen(sm([[516, ly - 380 + i * 58], [543, ly - 366 + i * 58], [570, ly - 376 + i * 58]], false, 3), { w: 2, color: "#7a3532", seed: 8730 + i, opacity: 0.7 }); });
  [[-1, 0], [0, 1], [1, 0]].forEach(([dx], i) => { const toe = sm([[543, ly + 150], [543 + dx * 150, ly + 300], [543 + dx * 160, ly + 318], [543 + dx * 20, ly + 170]]); blk(g, toe, "#a8524f"); key(g, toe, 3, 8760 + i); });
  scrollItem(g, 560, ly + 40, -8, 5.2, 8740, CORD); key(g, sm([[520, ly - 70], [600, ly - 60], [650, ly - 10], [610, ly + 10]], false, 5), 7, 8750, false, { color: CORD }); blk(g, oval(620, ly + 80, 56, 56, 20), "#4a1e1c"); key(g, oval(620, ly + 80, 56, 56, 20), 3, 8751);
};
// close on the board: the brush tip laying down strokes (the teapot), hand entering
const insBrush = (g: Gfx, t: number, p: number, angle: number) => {
  g.group("plain", () => g.fill([[0, 0], [1080, 0], [1080, 1920], [0, 1920]], "#dcbd8c", 1));
  g.group("ink", () => { for (let i = 0; i < 16; i++) g.pen([[0, i * 130 + 40], [1080, i * 130 + 20]], { w: 2.2, color: "#a5835a", seed: 8600 + i, opacity: 0.5 }); });
  teapot(g, 540, 960, 3.2, p);
  const tip = [540 + Math.cos(t * 5) * 160, 820 + Math.sin(t * 3.4) * 200] as P; rot(g, tip[0], tip[1], angle, () => { const sh = poly([[tip[0] - 14, tip[1] - 700], [tip[0] + 14, tip[1] - 700], [tip[0] + 10, tip[1] - 60], [tip[0] - 10, tip[1] - 60]], 6); blk(g, sh, "#6b4a2e"); key(g, sh, 3, 8610); const b = sm([[tip[0] - 26, tip[1] - 70], [tip[0] + 26, tip[1] - 70], [tip[0] + 10, tip[1]], [tip[0], tip[1] + 20], [tip[0] - 10, tip[1]]]); blk(g, b, KEY); const hd = sm([[tip[0] - 70, tip[1] - 520], [tip[0] - 20, tip[1] - 600], [tip[0] + 60, tip[1] - 560], [tip[0] + 70, tip[1] - 440], [tip[0] - 30, tip[1] - 400]]); blk(g, hd, SKIN); key(g, hd, 3, 8611); });
};
const insRice = (g: Gfx, t: number) => {
  insSky(g, "day"); g.group("plain", () => g.fill([[0, 900], [1080, 820], [1080, 1920], [0, 1920]], "#4c5560", 1));
  const drop = seg(t, 0.1, 0.45), gy = lerp(820, 1300, drop); blk(g, oval(560, gy, 14, 9, 10), "#f4efe2"); key(g, oval(560, gy, 14, 9, 10), 2, 8501);
  const fing = sm([[300, 520], [480, 700], [560, 760], [600, 720], [500, 600], [330, 420]]); blk(g, fing, SKIN); key(g, fing, 3, 8502);
  const peckT = seg(t, 0.55, 0.75) - seg(t, 0.78, 0.95); pigeon(g, 860 - peckT * 120, 1360, 4.2, -1, 8510, DAY, peckT > 0.3);
};
// the tower of scrolls, tilting up (y 0 = bottom, 1 = top) with a wobble at the top
const insTower = (g: Gfx, t: number, y: number, wob: number) => {
  insSky(g, "day");
  const off = y * 1600; for (let i = 0; i < 26; i++) { const sway = Math.sin(t * 6) * wob * i * 1.4; scrollItem(g, 540 + sway + ((i * 7) % 9) * 3 - 12, 1800 - i * 90 + off, ((i * 13) % 11) - 5, 3.8, 8400 + i * 5); }
};
const insBrushDrop = (g: Gfx, t: number) => {
  insSky(g, "morning"); g.group("plain", () => g.fill([[0, 1300], [1080, 1200], [1080, 1920], [0, 1920]], "#4c5560", 1));
  const f = seg(t, 0.25, 0.85), by = lerp(900, 1900, f * f), br = lerp(0, 50, f);
  rot(g, 560, by, br, () => { const sh = poly([[548, by - 520], [572, by - 520], [568, by], [552, by]], 6); blk(g, sh, "#6b4a2e"); key(g, sh, 3, 8301); blk(g, sm([[540, by], [580, by], [566, by + 80], [560, by + 100], [554, by + 80]]), KEY); });
  const open = seg(t, 0.1, 0.35), hd = sm([[340, 700], [560, 640 - open * 40], [700, 700], [720, 820 + open * 60], [560, 900 + open * 30], [380, 880]]); blk(g, hd, SKIN); key(g, hd, 3.6, 8310);
  const sl = sm([[-60, 600], [360, 660], [400, 920], [-60, 1000]]); blk(g, sl, "#2c4677"); key(g, sl, 3.6, 8311);
};
// the high angle down to the street: the hung teapot sign, the customer waving up
const streetSet = (g: Gfx, t: number, hang: number) => {
  g.group("plain", () => g.fill([[0, 0], [1080, 0], [1080, 1920], [0, 1920]], "#b9ab95", 1));
  g.group("ink", () => { for (let i = 0; i < 14; i++) g.pen([[0, i * 150], [1080, i * 150 + 40]], { w: 1.6, color: "#8f8270", seed: 8200 + i, opacity: 0.5 }); });
  const eave: P[] = [[-20, -20], [1100, -20], [1100, 330], [-20, 420]]; blk(g, eave, "#4c5560"); key(g, poly(eave, 8), 4, 8210);
  const sy = lerp(260, 520, ease(hang)), sign: P[] = [[340, sy], [740, sy - 30], [760, sy + 230], [360, sy + 260]]; blk(g, sign, "#dcbd8c"); key(g, poly(sign, 8), 4, 8211); teapot(g, 550, sy + 120, 0.95, 1);
  key(g, [[360, sy], [360, 300]], 3, 8212, false); key(g, [[740, sy - 30], [740, 280]], 3, 8213, false);
  // the customer below, foreshortened from above: hat, shoulders, a waving arm
  const wave = Math.sin(t * 10) * 0.5, cx = 560, cy = 1350;
  const shoulders = sm([[cx - 150, cy + 60], [cx, cy - 10], [cx + 150, cy + 60], [cx, cy + 160]]); blk(g, shoulders, "#7a2f2c"); key(g, shoulders, 3, 8220);
  const hat = oval(cx, cy + 20, 110, 90, 24); blk(g, hat, "#c9a56a"); key(g, hat, 3, 8221);
  rot(g, cx + 120, cy + 40, -0.6 + wave, () => { const arm = sm([[cx + 110, cy + 40], [cx + 160, cy - 160], [cx + 200, cy - 150], [cx + 150, cy + 50]]); blk(g, arm, "#7a2f2c"); key(g, arm, 3, 8222); blk(g, oval(cx + 182, cy - 176, 30, 30, 12), SKIN); key(g, oval(cx + 182, cy - 176, 30, 30, 12), 2.4, 8223); });
};
const titleCard = (g: Gfx, a: number) => {
  g.group("plain", () => g.fill([[0, 0], [1080, 0], [1080, 1920], [0, 1920]], "#1c2233", 1));
  g.group("plain", () => { const c = g.cur; c.globalAlpha = a; });
  text(g, "The Pigeon Roof", 540, 950, 700, 84, `rgba(243,233,211,${a})`, "center");
  const seal = softBox(540, 1050, 54, 54, 4, 12); blk(g, seal, CORD, a); key(g, seal, 2, 8101, true, { opacity: a });
};

// ───────────── SET 4: the re-print, the DealDock inbox (S6, end) ─────────────
type MergeState = { t: number; line: number; cards: number; land: number; draft: number; press: number; brush?: number };
const mergeSet = (g: Gfx, L: Layer, st: MergeState) => {
  const t = st.t;
  L(0.3, () => { vgrad(g, [[0, "#182f55"], [0.5, "#4f6f96"], [1, "#d6c8bb"]], 0, 720, [-400, -400, 1480, 760]); g.group("plain", () => g.fill(oval(880, 330, 110, 110, 36), "#f3e9d3", 1)); key(g, oval(880, 330, 110, 110, 36), 2.2, 8001, true, { opacity: 0.6 }); });
  L(1, () => {
    const R2 = (u: number): P => [-40 + 1160 * u, 700 - 150 * u], E2 = (u: number): P => [-140 + 1360 * u, 2000 - 60 * u];
    blk(g, [R2(-0.2), R2(1.2), E2(1.2), E2(-0.2)], "#5d6670");
    g.group("plain", () => { for (let i = -6; i < 36; i++) { const a = i / 30, b = (i + 0.45) / 30; g.fill([R2(a), R2(b), E2(b), E2(a)], "#4c5560", 1); } });
    blk(g, [R2(-0.2), R2(1.2), [R2(1.2)[0], R2(1.2)[1] - 40], [R2(-0.2)[0], R2(-0.2)[1] - 40]], "#363c45"); key(g, [R2(-0.2), R2(1.2)], 3, 8141, false);
    // the flock hops from a scatter into an even row (line 0..1)
    for (let i = 0; i < 11; i++) { const q = rng(8190 + i), u = 0.03 + i * 0.09, p = R2(u), sx = 100 + q() * 900, sy = 900 + q() * 600, k = ease(cl(st.line * 1.6 - i * 0.06)), hop = Math.sin(k * Math.PI) * 60; pigeon(g, lerp(sx, p[0], k), lerp(sy, p[1] - 46, k) - hop, 0.9, 1, 8200 + i * 12, DUSK); }
    const bx0 = 300, by0 = 640, bx1 = 1010, by1 = 1470;
    card(g, bx0 - 22, by0 - 22, bx1 + 22, by1 + 22, "#6b4a2e", 8300, KEY, 4); card(g, bx0, by0, bx1, by1, "#e2c99f", 8301, KEY, 3);
    const show = (i: number) => cl(st.cards * 6 - i); // each card stamps in on its own beat
    const stamp = (i: number, fn: () => void) => { const a = show(i); if (a <= 0) return; const s = 1 + (1 - ease(a)) * 0.12; g.push(655 * (1 - s), 1055 * (1 - s), s); fn(); g.pop(); };
    stamp(0, () => { const tile = softBox(350, 700, 64, 64, 4, 18); blk(g, tile, INK); key(g, tile, 2.4, 8330); text(g, "d", 350, 718, 700, 46, ORANGE, "center"); key(g, oval(372, 680, 6, 6, 10), 2.2, 8331, true, { color: ORANGE }); text(g, "DealDock", 400, 714, 700, 36, INK); pill(g, 930, 702, "Example", "#efe2cc", INK, 18); });
    stamp(1, () => { card(g, 330, 760, 980, 960, PAPERC, 8340, ORANGE, 4); g.group("plain", () => g.fill([[333, 762], [347, 762], [347, 962], [333, 962]], ORANGE, 1)); text(g, "Brand enquiry", 480, 804, 700, 28, INK); pill(g, 870, 796, "Likely deal", ORANGE, INK, 19); wrapText(g, "Hi! We'd love to work with you on our winter launch. Budget is set. What are your rates?", 480, 846, 470, 400, 23, 31, "#33302c"); });
    ([["Can you promote my page for free?", "Review", "#e9e4da"], ["Follow for follow?", "Low", "#dedad2"], ["Nice post!", "Low", "#dedad2"]] as const).forEach(([msg, tag, bg], i) => stamp(2 + i, () => { const y0 = 1172 + i * 96; card(g, 330, y0, 980, y0 + 80, bg, 8400 + i * 10, KEY, 2.4); pigeonLite(g, 384, y0 + 56, 0.55, 1, 8450 + i * 12, DAY, Math.sin(t * 3 + i) > 0.6); text(g, msg, 440, y0 + 50, 400, 23, "#4a4640"); pill(g, 920, y0 + 40, tag, "#c9c3b8", INK, 18); }));
    if (st.draft > 0) { const a = ease(st.draft); g.push(0, (1 - a) * 30, 1); card(g, 360, 968, 980, 1150, "#fde6d2", 8370, KEY, 2.6); text(g, "Draft reply, in your voice", 384, 1006, 700, 22, "#8a3f10"); if (a > 0.4) wrapText(g, "Thank you, I'd love to! Could you share the deliverables and dates?", 384, 1046, 560, 400, 23, 31, INK); const pr = st.press, s = 1 - 0.08 * Math.sin(cl(pr) * Math.PI); g.push(900 * (1 - s), 1118 * (1 - s), s); pill(g, 900, 1118, pr >= 1 ? "Approved" : "Approve", ORANGE, INK, 21); g.pop(); g.pop(); }
    // the scroll pigeon lands on the top card (land 0..1: from off-frame right)
    if (st.land > 0) { const k = ease(st.land); if (k < 1) flyer(g, lerp(1200, 410, k), lerp(500, 840, k) - Math.sin(k * Math.PI) * 80, 0.95, -1, 8350, wingT(t, 14), "red", DAY); else redBird(g, 410, 860, 0.95, 1, 8350, Math.sin(t * 3) > 0.8); }
    if (st.brush !== undefined) { const b = st.brush, tipx = 900, tipy = lerp(1000, 1108, b); const sh = poly([[tipx - 8, tipy - 420], [tipx + 8, tipy - 420], [tipx + 6, tipy - 40], [tipx - 6, tipy - 40]], 6); blk(g, sh, "#6b4a2e"); key(g, sh, 2.6, 8360); blk(g, sm([[tipx - 16, tipy - 44], [tipx + 16, tipy - 44], [tipx + 6, tipy], [tipx, tipy + 12], [tipx - 6, tipy]]), KEY); }
    g.push(-250, 330, 1); painter(g, { wind: t * 5, smile: st.press >= 1 ? 1 : 0 }); g.pop();
  });
};
// the ink wipe: a broad dark brush band crossing the frame (p 0..1, covers fully at 0.5)
const inkWipe = (g: Gfx, p: number) => { const x = lerp(-1300, 1300, p), band = sm([[x - 700, -100], [x + 700, -100], [x + 760, 2020], [x - 640, 2020]]); blk(g, band, "#1c2233"); key(g, band, 6, 9990); };

// ───────────── THE EDIT: one entry per second (setups from the story file) ─────────────
type Draw = (ctx: Ctx, env: Env, frame: number, t: number) => void; // t: seconds within this shot, 0..1
const R0 = (sky: Sky, st: Partial<RoofState>, cam: (t: number) => Cam, after?: (g: Gfx, t: number) => void): Draw => (ctx, env, frame, t) => shoot(ctx, env, frame, cam(t), (g, L) => roofSet(g, L, { t: frame / FPS, sky, ...st, ...(st as { dyn?: (t: number) => Partial<RoofState> }).dyn?.(t) } as RoofState), after ? (g) => after(g, t) : undefined);
type Dyn = Partial<RoofState> & { dyn?: (t: number) => Partial<RoofState> };
const roof = (sky: Sky, st: Dyn, cam: Cam | ((t: number) => Cam), after?: (g: Gfx, t: number) => void): Draw => R0(sky, st, typeof cam === "function" ? cam : () => cam, after);
const shake = (c: Cam, t: number, amp: number, sd: number): Cam => { const [a, b] = jit(t * 3, amp, sd); return { x: c.x + a, y: c.y + b, z: c.z }; };
const flood = (day: number) => ({ 2: { n: 12, ridge: 5, pile: 0 }, 3: { n: 40, ridge: 9, pile: 10 }, 4: { n: 120, ridge: 12, pile: 26, boardBirds: true, fg: true }, 5: { n: 150, ridge: 12, pile: 40, boardBirds: true, fg: true, tower: 14 } } as Record<number, Dyn>)[day];
const paint = (t: number, amp = 0.06) => Math.sin(t * Math.PI * 4) * amp;
const sec = (s: number) => s * SEC;

const EDIT: [number, Draw][] = [
  // ACT 1 · HOOK
  [0, (c, e, f, t) => shoot(c, e, f, RA, (g) => insCord(g, t, ease(t * 1.4), 0))],
  [1, (c, e, f, t) => shoot(c, e, f, { x: 540, y: lerp(1100, 900, t), z: lerp(1.6, 1, ease(t)) }, (g, L) => { L(0.3, () => insSky(g, "dawn")); L(1, () => { blk(g, [[-200, 1500], [1300, 1400], [1300, 2200], [-200, 2200]], "#4c5560"); flyer(g, 540, lerp(1380, 760, ease(t)), 3.2, 1, 8000, wingT(f / FPS, 16), "red", DAY); feather(g, 380, lerp(1300, 1500, t), t * 90, 3, 8010); }); })],
  [2, (c, e, f, t) => shoot(c, e, f, { x: lerp(-200, 300, t), y: lerp(700, 860, t), z: 1.2 }, (g, L) => { townSet(g, L, f / FPS, "dawn", 1); L(1.3, () => flyer(g, lerp(-160, 300, t) + 60, lerp(700, 820, t) + 40, 0.9, 1, 8020, wingT(f / FPS, 14), "red", DUSK)); })],
  [3, (c, e, f, t) => shoot(c, e, f, { x: lerp(300, 790, ease(t)), y: lerp(860, 1700, ease(t)), z: lerp(1.2, 2.4, ease(t)) }, (g, L) => { townSet(g, L, f / FPS, "dawn", 1); L(1, () => flyer(g, lerp(380, 780, t), lerp(900, 1660, ease(t)), 0.55, 1, 8021, wingT(f / FPS, 12), "red", DUSK)); })],
  [4, (c, e, f, t) => shoot(c, e, f, RA, (g) => titleCard(g, ease(t * 3)), undefined, "#1c2233")],
  // ACT 2 · DAY 1
  [5, roof("morning", { n: 2, ridge: 2, board: "stroke", dyn: (t) => ({ pose: { arm: paint(t) } }) }, (t) => camAt(RA, { x: 560, y: 1000, z: 1.06 }, t), (g, t) => dayStamp(g, 1, ease(t * 4)))],
  [6, roof("morning", { n: 2, ridge: 2, board: "stroke", dyn: (t) => ({ pose: { arm: lerp(0, 0.5, seg(t, 0.6, 1)) }, actors: (g) => { const k = ease(t / 0.6); if (k < 1) flyer(g, lerp(980, 700, k), lerp(1000, 1440, k), 1.1, -1, 8030, wingT(t, 16), "none", DAY); else { pigeon(g, 700, 1450, 1.15, -1, 8030, DAY); legScroll(g, 700, 1450, 1.15, -1, 8031, GREYCORD); } } }) }, RB)],
  [7, (c, e, f, t) => shoot(c, e, f, RA, (g) => { insScroll(g, f / FPS, "teapot", ease(t * 1.3)); otsShoulder(g, false); })],
  [8, roof("morning", { n: 2, ridge: 2, board: "stroke", dyn: (t) => ({ pose: { smile: ease(t * 2), head: Math.sin(t * Math.PI * 2) * 0.06 } }) }, RC)],
  [9, (c, e, f, t) => shoot(c, e, f, RA, (g) => insBrush(g, f / FPS, ease(t), Math.sin(t * 12) * 0.08))],
  [10, (c, e, f, t) => shoot(c, e, f, { x: 540, y: lerp(800, 960, ease(t)), z: 1 }, (g) => streetSet(g, f / FPS, t))],
  [11, (c, e, f, t) => shoot(c, e, f, RA, (g) => insRice(g, t))],
  [12, roof("sunset", { n: 2, ridge: 3, board: "teapot", dyn: (t) => ({ pose: { arm: -Math.sin(t * Math.PI) * 0.7, head: -Math.sin(t * Math.PI) * 0.18, smile: 0.6 } }) }, (t) => camAt(RA, { x: 600, y: 960, z: 1 }, ease(t)))],
  [13, roof("sunset", { n: 2, ridge: 3, board: "teapot", dyn: (t) => ({ pose: { smile: 0.6 }, actors: (g) => [0, 1, 2].forEach((i) => { const k = ease(t * 1.4 - i * 0.15), p = R(0.42 + i * 0.07); if (k < 1) flyer(g, lerp(1150, p[0], k), lerp(820, p[1] - 44, k), 0.8, -1, 8040 + i * 9, wingT(t + i, 15), "none", DAY); else pigeon(g, p[0], p[1] - 44, 0.85, -1, 8040 + i * 9, DAY); }) }) }, RB)],
  [14, roof("sunset", { n: 2, ridge: 6, board: "teapot", dyn: (t) => ({ pose: { smile: 1, arm: t < 0.3 ? -0.15 * Math.sin(t * 40) : 0 } }) }, RC)],
  // ACT 3 · THE FLOOD
  [15, roof("morning", { ...flood(2), board: "stroke", dyn: (t) => ({ pose: { arm: paint(t) } }) }, RA, (g, t) => dayStamp(g, 2, ease(t * 4)))],
  [16, (c, e, f, t) => shoot(c, e, f, RA, (g) => insScroll(g, f / FPS, "heart", ease(t * 1.5)))],
  [17, (c, e, f, t) => shoot(c, e, f, RA, (g) => insScroll(g, f / FPS, "follow", ease(t * 1.5)))],
  [18, (c, e, f, t) => shoot(c, e, f, RA, (g) => insScroll(g, f / FPS, "blank", ease(t * 2), seg(t, 0.45, 0.95)))],
  [19, roof("morning", { ...flood(2), board: "stroke", dyn: (t) => ({ pose: { head: 0.12 * ease(t * 2), smile: 0 } }) }, RC)],
  [20, roof("day", { ...flood(3), board: "stroke", dyn: (t) => ({ pose: { arm: paint(t) } }) }, RA, (g, t) => dayStamp(g, 3, ease(t * 4)))],
  [21, roof("day", { ...flood(3), board: "stroke", dyn: (t) => ({ pose: { head: t > 0.5 ? 0.05 : 0 }, over: (g) => { const k = ease(t / 0.5); scrollItem(g, 452, lerp(700, 1018, k), k * 200, 1, 8050); } }) }, (t) => shake(RB, t, 6, 1))],
  [22, roof("day", { ...flood(3), board: "stroke", dyn: (t) => ({ pose: { arm: -0.6 * Math.sin(t * Math.PI) }, over: (g) => [0, 1, 2].forEach((i) => scrollItem(g, lerp(700 + i * 60, 1150 + i * 40, ease(t * 1.3)), 1250 + i * 50 + t * 80, t * 160, 1, 8060 + i * 7)) }) }, (t) => ({ x: lerp(620, 860, ease(t)), y: 1290, z: 2.3 }), (g) => otsShoulder(g, false))],
  [23, roof("day", { ...flood(4), board: "stroke", dyn: (t) => ({ pose: { arm: paint(t) } }) }, (t) => camAt(RA, { x: 540, y: 980, z: 1.04 }, t), (g, t) => dayStamp(g, 4, ease(t * 4)))],
  [24, roof("day", { ...flood(4), board: "stroke", dyn: (t) => ({ pose: { hat: lerp(0.01, 1, ease(t * 1.4)) } }) }, RC)],
  [25, roof("day", { ...flood(4), board: "stroke", dyn: (t) => ({ pose: { hat: 1, arm: paint(t) } }) }, (t) => camAt({ x: 700, y: 1300, z: 2.0 }, { x: 740, y: 1290, z: 2.4 }, t), (g) => otsShoulder(g, true))],
  [26, roof("day", { ...flood(4), board: "stroke", dyn: (t) => ({ pose: { hat: 1, arm: paint(t) }, tower: Math.floor(lerp(3, 14, t)) }) }, RB)],
  [27, (c, e, f, t) => shoot(c, e, f, RA, (g) => insTower(g, f / FPS, ease(t), 0))],
  [28, (c, e, f, t) => shoot(c, e, f, RA, (g) => insTower(g, f / FPS, 1, 1 - t))],
  [29, roof("day", { ...flood(4), board: "stroke", tower: 14, dyn: (t) => ({ pose: { hat: 1, arm: paint(t) } }) }, RB)],
  // ACT 4 · THE ONE
  [30, roof("dusk", { ...flood(4), board: "stroke", tower: 14, dyn: (t) => ({ pose: { hat: 1, arm: paint(t, 0.03) }, actors: (g) => flyer(g, 745 + Math.cos(t * 3) * 260, 620 + Math.sin(t * 3) * 90, 1.1, Math.sin(t * 3) > 0 ? -1 : 1, 8070, wingT(t, 10), "red") }) }, (t) => camAt({ x: 640, y: 560, z: 1.25 }, RA, ease(t)))],
  [31, (c, e, f, t) => shoot(c, e, f, RA, (g) => { insSky(g, "dusk"); g.group("ink", () => { for (let i = 0; i < 8; i++) { const y = 200 + i * 220, x = 1200 - ((f * 40 + i * 300) % 1600); g.pen([[x, y], [x + 260, y]], { w: 3, color: "#dfd3c4", seed: 8080 + i, opacity: 0.5 }); } }); flyer(g, 540, 900 + Math.sin(t * 6) * 20, 6, -1, 8081, wingT(f / FPS, 9), "red"); })],
  [32, roof("dusk", { ...flood(4), board: "stroke", tower: 14, dyn: (t) => ({ pose: { hat: 1, arm: paint(t, 0.03) }, actors: (g) => { const p = R(0.55); const k = ease(t / 0.4), back = seg(t, 0.45, 1); flyer(g, lerp(900, p[0], k) + back * 120, lerp(760, p[1] - 70, k) - back * 160, 1, -1, 8090, wingT(t, 14), "red"); } }) }, RA)],
  [33, roof("dusk", { ...flood(4), board: "stroke", tower: 14, pose: { hat: 1 } }, (t) => shake({ x: 760, y: 1250, z: 2.6 }, t, 10, 3))],
  [34, roof("dusk", { ...flood(4), board: "stroke", tower: 14, dyn: (t) => ({ pose: { hat: 1, arm: paint(t, 0.03) }, actors: (g) => { const k = ease(t / 0.6); if (k < 1) flyer(g, lerp(800, 540, k), lerp(900, 1130, k), 0.9, -1, 8100, wingT(t, 16), "red", DAY); else redBird(g, 540, 1142, 0.9, -1, 8100, false); } }) }, RB)],
  [35, roof("dusk", { ...flood(4), board: "stroke", tower: 14, dyn: (t) => ({ pose: { hat: 1 }, actors: (g) => redBird(g, 540, 1142, 0.9, -1, 8100, (t > 0.15 && t < 0.35) || (t > 0.55 && t < 0.75)) }) }, { x: 510, y: 1100, z: 5.2 })],
  [36, roof("dusk", { ...flood(4), board: "stroke", tower: 14, dyn: (t) => ({ pose: { hat: 1, arm: -0.5 * ease(t) }, actors: (g) => redBird(g, 540, 1142, 0.9, -1, 8100, false) }) }, RC)],
  [37, roof("dusk", { ...flood(4), board: "stroke", tower: 14, dyn: (t) => ({ pose: { hat: 1, arm: lerp(-0.5, -1.1, ease(t / 0.3)) + 0.9 * seg(t, 0.4, 1) }, actors: (g) => { const k = ease(t / 0.4); if (k < 1) flyer(g, lerp(540, 600, k), lerp(1130, 1190, k) - Math.sin(k * Math.PI) * 60, 0.9, 1, 8100, wingT(t, 18), "red", DAY); else redBird(g, 600, 1200, 0.9, 1, 8100, false); } }) }, RB)],
  [38, roof("dusk", { ...flood(4), board: "stroke", tower: 14, dyn: (t) => ({ pose: { hat: 1, arm: 0.35 * Math.sin(t * Math.PI) }, actors: (g) => { const k = ease(t / 0.5); if (t < 0.25) redBird(g, 600, 1200, 0.9, 1, 8100, false); else flyer(g, lerp(600, 780, k), lerp(1190, 1010, k), 0.9, 1, 8100, wingT(t, 18), "red", DAY); } }) }, RB)],
  [39, roof("dusk", { ...flood(4), board: "stroke", tower: 14, pose: { hat: 1 }, dyn: (t) => ({ actors: (g) => { const p = R(0.72); redBird(g, p[0], p[1] - 44, 0.9, -1, 8110, false, DUSK); feather(g, p[0] - 20, p[1] - 64 - t * 30, t * 60, 0.7, 8115); } }) }, (t) => camAt({ x: 870, y: 980, z: 3.0 }, { x: 870, y: 980, z: 3.3 }, t))],
  [40, roof("dusk", { ...flood(4), board: "stroke", tower: 14, fg: true, dyn: (t) => ({ pose: { hat: 1, arm: paint(t, 0.03) }, actors: (g) => flyer(g, lerp(860, 520, t), 560 - t * 20, 1.35, -1, 7010, wingT(t, 6), "red") }) }, (t) => camAt({ x: 640, y: 760, z: 1.15 }, RA, ease(t)))],
  [41, roof("dusk", { ...flood(4), board: "stroke", tower: 14, dyn: (t) => ({ pose: { hat: lerp(1, 0.35, seg(t, 0.1, 0.4)) + lerp(0, 0.65, seg(t, 0.65, 0.95)), head: -0.1 * (seg(t, 0.1, 0.4) - seg(t, 0.65, 0.95)) } }) }, RC)],
  // ACT 5 · THE RIVAL
  [42, (c, e, f, t) => shoot(c, e, f, { x: 540, y: 1150, z: 1 }, (g, L) => rivalSet(g, L, f / FPS, 0, 0.3, 0, true), (g) => dayStamp(g, 5, ease(t * 4)))],
  [43, roof("morning", { ...flood(5), board: "stroke", dyn: (t) => ({ pose: { lean: 0.18 * ease(t), head: -0.08 * ease(t) } }) }, (t) => camAt(RB, { x: 560, y: 1200, z: 2.0 }, t))],
  [44, (c, e, f, t) => shoot(c, e, f, { x: 560, y: 1150, z: 1.3 }, (g, L) => rivalSet(g, L, f / FPS, 0, 0.5, 0, true), (g) => otsShoulder(g, false))],
  [45, (c, e, f, t) => shoot(c, e, f, { x: 640, y: 1150, z: lerp(1.3, 3.6, ease(t * 3)) }, (g, L) => rivalSet(g, L, f / FPS, 0, 0.5, 0, true))],
  [46, (c, e, f, t) => shoot(c, e, f, { x: 565, y: 1100, z: 2.2 }, (g, L) => rivalSet(g, L, f / FPS, 0, 0.5, ease(t), false))],
  [47, (c, e, f, t) => shoot(c, e, f, { x: 540, y: 960, z: lerp(1, 1.08, t) }, (g) => insScroll(g, f / FPS, "festival", ease(t * 1.2)))],
  [48, (c, e, f, t) => shoot(c, e, f, { x: 540, y: lerp(1300, 1000, ease(t)), z: 1.05 }, (g, L) => rivalSet(g, L, f / FPS, ease(t), 1, 1, false))],
  [49, roof("morning", { ...flood(5), board: "stroke", dyn: (t) => ({ pose: { lean: 0.18, head: -0.08 + 0.05 * ease(t), smile: 0 } }) }, RC)],
  [50, (c, e, f, t) => shoot(c, e, f, RA, (g) => insBrushDrop(g, t))],
  [51, roof("morning", { ...flood(5), board: "stroke", dyn: (t) => ({ pose: { brush: false, head: 0.1 }, over: (g) => { const k = ease(t); scrollItem(g, lerp(700, 1150, k), lerp(1500, 1900, k * k), k * 400, 1.2, 8120); } }) }, (t) => camAt({ x: 500, y: 1250, z: 1.5 }, { x: 540, y: 1000, z: 1.05 }, ease(t)))],
  // ACT 6 · THE RE-PRINT
  [52, (c, e, f, t) => t < 0.5 ? shoot(c, e, f, RA, (g, L) => roofSet(g, L, { t: f / FPS, sky: "morning", ...flood(5), board: "stroke", pose: { brush: false, head: 0.1 } } as RoofState), (g) => inkWipe(g, t)) : shoot(c, e, f, { x: 540, y: 960, z: 0.98 }, (g, L) => mergeSet(g, L, { t: f / FPS, line: 0, cards: 0, land: 0, draft: 0, press: 0 }), (g) => inkWipe(g, t))],
  [53, (c, e, f, t) => shoot(c, e, f, { x: 540, y: 960, z: lerp(0.98, 1.05, t) }, (g, L) => mergeSet(g, L, { t: f / FPS, line: ease(t), cards: 0, land: 0, draft: 0, press: 0 }))],
  [54, (c, e, f, t) => shoot(c, e, f, { x: lerp(540, 620, t), y: lerp(960, 1000, t), z: lerp(1.05, 1.25, t) }, (g, L) => mergeSet(g, L, { t: f / FPS, line: 1, cards: t * 0.55, land: 0, draft: 0, press: 0 }))],
  [55, (c, e, f, t) => shoot(c, e, f, { x: lerp(620, 655, t), y: lerp(1000, 1020, t), z: lerp(1.25, 1.35, t) }, (g, L) => mergeSet(g, L, { t: f / FPS, line: 1, cards: 0.55 + t * 0.45, land: 0, draft: 0, press: 0 }))],
  [56, (c, e, f, t) => shoot(c, e, f, { x: 655, y: lerp(1000, 860, ease(t)), z: lerp(1.35, 1.75, ease(t)) }, (g, L) => mergeSet(g, L, { t: f / FPS, line: 1, cards: 1, land: t / 0.7, draft: 0, press: 0 }))],
  [57, (c, e, f, t) => shoot(c, e, f, { x: 655, y: lerp(860, 1060, ease(t)), z: 1.75 }, (g, L) => mergeSet(g, L, { t: f / FPS, line: 1, cards: 1, land: 1, draft: ease(t * 1.4), press: 0 }))],
  [58, (c, e, f, t) => shoot(c, e, f, { x: 880, y: 1090, z: 3.2 }, (g, L) => mergeSet(g, L, { t: f / FPS, line: 1, cards: 1, land: 1, draft: 1, press: seg(t, 0.35, 0.6) + (t > 0.6 ? 1 : 0), brush: Math.sin(seg(t, 0.1, 0.7) * Math.PI) }))],
  [59, roof("dusk", { ridge: 12, ordered: 1, board: "teapot", dyn: (t) => ({ pose: { smile: 1 }, actors: (g) => flyer(g, lerp(380, 900, t), 560 - t * 60, 1.35, 1, 7010, wingT(t, 6), "reply") }) }, (t) => camAt(RA, { x: 640, y: 760, z: 1.15 }, ease(t)))],
  [60, roof("dusk", { ridge: 12, ordered: 1, board: "teapot", dyn: (t) => ({ pose: { hat: lerp(1, 0, ease(t * 1.5)) > 0.05 ? lerp(1, 0, ease(t * 1.5)) : 0, head: -0.06, smile: ease(t * 1.5) } }) }, RC)],
  // ACT 7 · END
  [61, (c, e, f, t) => endCard(c, e, f, 61 + t * 6)],
];
const endCard = (c: Ctx, e: Env, f: number, s: number) => shoot(c, e, f, { x: 540, y: 960, z: lerp(1.03, 1, ease((s - 61) / 5)) }, (g, L) => roofSet(g, L, { t: f / FPS, sky: "dusk", ridge: 12, ordered: 1, board: "teapot", pose: { smile: 1, wind: f / 6 } } as RoofState), (g) => {
  const a1 = ease((s - 62) * 2), a2 = ease((s - 65) * 2);
  if (a1 > 0) { const b = softBox(540, 400, 900, 150, 5, 20); blk(g, b, "#f3e9d3", 0.92 * a1); key(g, b, 3, 9800, true, { opacity: a1 }); text(g, "Answer the scroll", 540, 380, 700, 56, `rgba(29,26,25,${a1})`, "center"); text(g, "before it flies.", 540, 446, 700, 56, `rgba(29,26,25,${a1})`, "center"); }
  if (s >= 64) { const k = ease((s - 64) * 1.5); if (k < 1) flyer(g, lerp(1150, 860, k), lerp(200, 330, k), 0.7, -1, 9810, wingT(s, 14), "red", DAY); else redBird(g, 860, 330, 0.7, -1, 9810, false); const tile = softBox(540, 1380, 56, 56, 4, 16); blk(g, tile, INK, k); text(g, "d", 540, 1396, 700, 40, ORANGE, "center"); text(g, "DealDock", 540, 1450, 700, 30, `rgba(243,233,211,${k})`, "center"); }
  if (a2 > 0) { const b = softBox(540, 1260, 560, 110, 5, 18); blk(g, b, ORANGE, a2); key(g, b, 3, 9820, true, { opacity: a2 }); text(g, "Comment PILOT", 540, 1278, 700, 52, `rgba(25,29,27,${a2})`, "center"); }
});

const shots = EDIT.map(([s, draw], i) => { const start = sec(s), end = i + 1 < EDIT.length ? sec(EDIT[i + 1][0]) : DURATION; return { id: `s${s}`, start, end, draw: (ctx: Ctx, local: number, env: Env) => draw(ctx, env, start + local, local / (end - start)) }; });

export const pigeonRoof: Film = {
  meta: { title: "pigeonRoof", W: 1080, H: 1920, fps: FPS, bpm: BPM, durationFrames: DURATION, raster: "cpu", kind: "story", holds: [[sec(63), sec(64), "reading the line"], [sec(65), DURATION, "CTA hold"]], poster: sec(40) + 10 },
  assets: { images: {} },
  shots,
  audio: pigeonRoofAudio,
};
