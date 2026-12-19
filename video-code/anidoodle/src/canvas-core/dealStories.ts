// DealDock wordless story Reels: four key frames, one per story, each in its own style.
// Every frame shows the problem moment: the good offer (golden carp, sealed bottle, wedding
// order, commission scroll) getting lost in a flood of everything else. The DealDock merge
// frame comes after a story is picked. Original characters only. Pure in (frame, env).
import { Ctx, Env, Gfx, P, PENCIL, RISOLINE, oval, rng, softBox, turn, poly } from "./core";
import { smooth } from "./gallery";
import { brush, JIAO, NONG, ZHONG, DAN, QING, type Brush } from "./sumiEKit";
import { ground as sumiPaper, finish as sumiFinish, seal as sumiSeal } from "./sumiE";

const SUMI_M = { nib: 1, taper: 1, pressure: 1, retrace: false, wobble: 0, rough: 0 };
type BO = Partial<Brush>;
const bs = (ctrl: P[], w: number, ink: number, seed: number, o: BO = {}): Brush => ({ ctrl, w, ink, press: [[0, 0.35], [0.12, 1], [0.85, 0.95], [1, 0.3]], load: 1, dry: 0.12, split: 0.4, bleed: 0.45, slow: [[0.02, 0.4], [0.98, 0.3]], seed, ...o });
const even: [number, number][] = [[0, 0.8], [0.5, 1], [1, 0.8]];
const ring = (cx: number, cy: number, rx: number, ry: number, a0 = -2.2, turns = 1.08, n = 16): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (i / n) * turns * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as P; });
const vgrad = (g: Gfx, stops: [number, string][], y0: number, y1: number, box: [number, number, number, number] = [0, 0, 1080, 1920]) => g.group("plain", () => {
  const c = g.cur, [x0, ya, x1, yb] = box; g.touch(x0, ya, x1, yb); const gr = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([t, col]) => gr.addColorStop(t, col)); c.fillStyle = gr; c.fillRect(x0, ya, x1 - x0, yb - ya);
});

// ───────────── 1. THE FISHERMAN'S NET · sumi-e ─────────────
// Dawn. He untangles a net full of weeds and an old sandal; the great red carp swims away behind him.
const cinnabar = (g: Gfx, blobs: [number, number, number, number][]) => g.group("plain", () => {
  const k = g.cur; k.fillStyle = "#b8352b"; k.globalAlpha = 0.72;
  blobs.forEach(([x, y, rx, ry]) => { g.touch(x - rx - 4, y - ry - 4, x + rx + 4, y + ry + 4); k.beginPath(); k.ellipse(x, y, rx, ry, -0.08, 0, Math.PI * 2); k.fill(); }); k.globalAlpha = 1;
}, { blend: "multiply" });
export const drawFisherman = (ctx: Ctx, frame: number, env: Env) => {
  const g = new Gfx(ctx, env, frame, SUMI_M as typeof PENCIL), o: Brush[] = [], r = rng(4000);
  sumiPaper(g);
  // far mountains in clear ink, mist between
  o.push(bs([[40, 720], [190, 560], [320, 650], [470, 520], [660, 680]], 120, QING, 4001, { wet: 1, bleed: 0.9, dry: 0.02, press: [[0, 0.4], [0.5, 1], [1, 0.5]] }));
  o.push(bs([[540, 720], [720, 610], [900, 680], [1060, 600]], 96, 0.13, 4002, { wet: 1, bleed: 0.9, dry: 0.02 }));
  // water: a few ripples
  for (let i = 0; i < 11; i++) { const y = 1110 + i * 50 + r() * 12, x = 40 + r() * 700, L = 140 + r() * 260; o.push(bs([[x, y], [x + L / 2, y - 3], [x + L, y]], 3.5, i % 3 ? QING : DAN, 4010 + i, { press: even, bleed: 0, dry: 0.25 })); }
  // the boat and its reflection
  o.push(bs([[150, 1306], [340, 1326], [520, 1304]], 34, 0.14, 4029, { wet: 1, bleed: 0.8, dry: 0.02 }));
  o.push(bs([[108, 1212], [200, 1266], [340, 1282], [480, 1266], [582, 1204]], 46, NONG, 4030, { press: [[0, 0.2], [0.2, 1], [0.8, 1], [1, 0.2]] }));
  o.push(bs([[100, 1206], [340, 1236], [592, 1198]], 8, JIAO, 4031, { press: even }));
  // the fisherman, hunched over the net, conical hat
  o.push(bs([[314, 1124], [302, 1172], [292, 1230]], 86, ZHONG, 4040, { press: [[0, 0.5], [0.4, 1], [1, 1]] }));
  o.push(bs([[296, 1120], [342, 1112], [384, 1142]], 40, ZHONG, 4041));
  o.push(bs([[246, 1104], [320, 1060], [396, 1102]], 34, JIAO, 4042, { press: [[0, 0.3], [0.5, 1], [1, 0.3]] }));
  o.push(bs([[236, 1108], [404, 1106]], 8, JIAO, 4043, { press: even }));
  o.push(bs([[352, 1140], [400, 1170], [430, 1188]], 16, NONG, 4044)); o.push(bs([[330, 1152], [380, 1192], [418, 1204]], 16, NONG, 4045));
  // the net heaped on the bow: mesh, weeds hanging into the water, an old sandal, three tiddlers
  for (let i = 0; i < 9; i++) { o.push(bs([[404 + i * 17, 1156], [446 + i * 17, 1242]], 2.4, DAN, 4050 + i, { press: even, bleed: 0 })); o.push(bs([[540 - i * 17, 1156], [494 - i * 17, 1242]], 2.4, DAN, 4060 + i, { press: even, bleed: 0 })); }
  for (let i = 0; i < 8; i++) { const x = 420 + r() * 130, y = 1150 + r() * 60; o.push(bs([[x, y], [x + 18, y + 14], [x + 4, y + 30], [x + 22, y + 46 + (i > 5 ? 50 : 0)]], 6, NONG, 4070 + i, { press: [[0, 1], [1, 0.2]] })); }
  o.push(bs([[566, 1206], [574, 1250], [560, 1300], [572, 1340]], 7, NONG, 4080, { press: [[0, 1], [1, 0.1]] }));
  o.push(bs(ring(516, 1166, 22, 10, -2, 1.05, 12), 6, JIAO, 4081, { press: even }));
  [[440, 1198], [470, 1214], [500, 1192]].forEach(([x, y], i) => o.push(bs([[x, y], [x + 26, y - 4]], 10, DAN, 4082 + i, { press: [[0, 0.2], [0.5, 1], [1, 0.2]], bleed: 0 })));
  // the great carp, swimming away behind his back
  o.push(bs([[662, 1432], [742, 1418], [822, 1410], [884, 1414]], 78, 0.24, 4100, { press: [[0, 0.15], [0.25, 0.8], [0.6, 1], [0.9, 0.82], [1, 0.35]], wet: 0.3, dry: 0.03 }));
  o.push(bs([[672, 1428], [610, 1384]], 28, DAN, 4101, { press: [[0, 1], [1, 0.15]] })); o.push(bs([[672, 1436], [612, 1478]], 28, DAN, 4102, { press: [[0, 1], [1, 0.15]] }));
  o.push(bs([[756, 1384], [798, 1366], [832, 1386]], 14, DAN, 4103)); o.push(bs([[842, 1444], [820, 1474]], 13, DAN, 4104, { press: [[0, 1], [1, 0.2]] }));
  [[760, 1414], [790, 1420], [736, 1426]].forEach(([x, y], i) => o.push(bs([[x - 8, y - 6], [x, y + 2], [x + 8, y - 6]], 2.6, DAN, 4105 + i, { press: even, bleed: 0 })));
  o.push(bs(ring(790, 1436, 190, 30, 0.1, 0.42, 14), 3, QING, 4110, { press: even, bleed: 0 }));
  o.push(bs(ring(790, 1436, 240, 40, 0.15, 0.36, 14), 2.6, QING, 4111, { press: even, bleed: 0 }));
  // reeds, lower right
  [[968, 1780, 938, 1290], [1000, 1780, 990, 1360], [930, 1780, 892, 1410]].forEach(([a, b, c, d], i) => o.push(bs([[a, b], [(a + c) / 2 + 6, (b + d) / 2], [c, d]], 8, NONG, 4120 + i, { press: [[0, 1], [1, 0.4]] })));
  [[946, 1500, 860, 1440], [990, 1560, 1060, 1470], [920, 1620, 850, 1580], [1000, 1440, 1050, 1380]].forEach(([a, b, c, d], i) => o.push(bs([[a, b], [(a + c) / 2, (b + d) / 2 - 16], [c, d]], 12, ZHONG, 4130 + i, { press: [[0, 0.5], [0.4, 1], [1, 0.05]] })));
  o.forEach((b) => brush(g, b));
  cinnabar(g, [[852, 1404, 24, 16], [782, 1404, 32, 17], [722, 1428, 18, 11]]);
  brush(g, bs([[864, 1400], [866, 1403]], 8, JIAO, 4140, { bleed: 0 }));
  brush(g, bs([[884, 1420], [906, 1434]], 2.4, NONG, 4141, { press: even, bleed: 0 }));
  sumiSeal(g, 1, { x: 930, y: 290, s: 66 });
  sumiFinish(g);
};

// ───────────── 2. THE LIGHTHOUSE KEEPER · soft painterly night ─────────────
// Bottles wash up all night. The one with the red wax seal is buried; its ship sails away.
const bottle = (g: Gfx, x: number, y: number, rot: number, glass: string, seed: number, s = 1, wax = "") => {
  const body = turn(softBox(x, y, 28 * s, 66 * s, 4, 16), x, y, rot), neck = turn(softBox(x, y - 44 * s, 11 * s, 24 * s, 4, 10), x, y, rot), note = turn(softBox(x, y + 4 * s, 12 * s, 30 * s, 6, 10), x, y, rot);
  g.group("paint", () => { g.form(body, glass, "#1d2c3a", { seed, light: [-3, -4], alpha: 0.92 }); g.form(neck, glass, "#1d2c3a", { seed: seed + 1, alpha: 0.92 }); g.fill(note, "#e9e1cc", 0.75); });
  g.group("plain", () => { g.fill(turn(softBox(x - 7 * s, y - 6 * s, 3 * s, 40 * s, 6, 8), x, y, rot), "#dfeaf0", 0.45); });
  if (wax) { const cap = turn(oval(x, y - 58 * s, 10 * s, 8 * s, 10), x, y, rot); g.group("plain", () => g.glow(cap[0][0], cap[0][1] + 6 * s, 26 * s, "#e88a95", 0.8)); g.group("paint", () => g.form(cap, wax, "#6e1f2a", { seed: seed + 3 })); }
};
export const drawLighthouse = (ctx: Ctx, frame: number, env: Env) => {
  const g = new Gfx(ctx, env, frame, PENCIL), r = rng(5000);
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0); ctx.fillStyle = "#1b2540"; ctx.fillRect(0, 0, 1080, 1920);
  vgrad(g, [[0, "#121a33"], [0.6, "#2b3c63"], [1, "#55657f"]], 0, 1000, [0, 0, 1080, 1004]);
  vgrad(g, [[0, "#3a5a73"], [1, "#1a2c3e"]], 1000, 1390, [0, 1000, 1080, 1392]);
  g.group("plain", () => { const c = g.cur; for (let i = 0; i < 90; i++) { const x = r() * 1080, y = r() * 900, s = 0.8 + r() * 2.2; g.touch(x - 3, y - 3, x + 3, y + 3); c.globalAlpha = 0.3 + r() * 0.6; c.fillStyle = "#f3efe2"; c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; });
  g.group("plain", () => { g.glow(840, 330, 50, "#f3efe2", 0.55); g.fill(oval(840, 330, 44, 44, 24), "#f4efdf", 0.95); g.fill(oval(826, 318, 9, 7, 10), "#dcd5c2", 0.6); g.fill(oval(852, 344, 6, 5, 10), "#dcd5c2", 0.6); });
  g.group("plain", () => { for (let i = 0; i < 14; i++) { const y = 1012 + i * 22, w = 120 - i * 6 + r() * 30; g.fill(softBox(840 + (r() - 0.5) * 30, y, w, 4, 6, 8), "#e9e4d4", 0.35 - i * 0.018); } });
  // the ship with the seal on its flag, already leaving
  g.group("paint", () => { g.form([[730, 986], [930, 986], [900, 1014], [758, 1014]], "#2a2b33", "#15161b", { seed: 5010 }); g.form([[822, 980], [822, 860], [890, 970]], "#d8d2c2", "#8d8a86", { seed: 5011 }); g.form([[812, 980], [812, 880], [760, 970]], "#cfc8b8", "#8d8a86", { seed: 5012 }); g.form([[822, 860], [856, 868], [822, 878]], "#b03a48", "#6e1f2a", { seed: 5013 }); });
  g.group("plain", () => { g.fill(softBox(818, 920, 4, 130, 4, 6), "#24252c", 1); g.fill(oval(837, 869, 5, 4, 8), "#f1d9dc", 0.9); });
  // the beam, sweeping out to sea, missing the beach
  g.group("plain", () => { const c = g.cur; g.touch(290, 300, 1080, 620); const gr = c.createLinearGradient(300, 0, 1080, 0); gr.addColorStop(0, "rgba(255,244,222,0.42)"); gr.addColorStop(1, "rgba(255,244,222,0)"); c.fillStyle = gr; g.path(c, [[300, 498], [1080, 330], [1080, 600], [300, 526]]); c.fill(); });
  // rock and lighthouse
  g.group("paint", () => g.form([[0, 1160], [120, 1120], [300, 1140], [440, 1210], [520, 1330], [470, 1400], [0, 1410]], "#323846", "#191c24", { seed: 5020, light: [-8, -8] }));
  const tower: P[] = [[184, 1186], [214, 568], [326, 568], [356, 1186]];
  g.group("paint", () => { g.form(tower, "#e6e1d6", "#8e8a86", { seed: 5021, light: [-10, -6] }); [0, 1, 2].forEach((i) => { const y0 = 700 + i * 170, y1 = y0 + 70, k0 = (y0 - 568) / 618, k1 = (y1 - 568) / 618; g.form([[214 - 30 * k0, y0], [326 + 30 * k0, y0], [326 + 30 * k1, y1], [214 - 30 * k1, y1]], "#9b4a52", "#5e2930", { seed: 5022 + i }); }); });
  g.group("plain", () => { g.glow(270, 512, 70, "#fff1d6", 0.85); g.fill(softBox(270, 516, 92, 84, 6, 12), "#fff6e2", 0.95); });
  g.group("paint", () => { g.form([[212, 478], [270, 420], [328, 478]], "#2b2f3a", "#16181f", { seed: 5030 }); g.form(softBox(270, 566, 140, 18, 6, 10), "#2b2f3a", "#16181f", { seed: 5031 }); });
  g.group("plain", () => [236, 270, 304].forEach((x) => g.fill(softBox(x, 516, 4, 84, 4, 6), "#3a3e48", 0.9)));
  // the beach and foam
  g.group("paint", () => { g.form([[0, 1400], [300, 1370], [700, 1384], [1080, 1366], [1080, 1920], [0, 1920]], "#6c6358", "#3c362f", { seed: 5040, light: [-2, -6] }); g.wash([[0, 1396], [420, 1374], [1080, 1366], [1080, 1392], [420, 1400], [0, 1420]], "#cfd7d6", { alpha: 0.5, seed: 5041 }); });
  // the pile of bottles; the sealed one is buried near the bottom
  const spots: [number, number, number][] = [];
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI, d = Math.sqrt(r()); spots.push([640 + Math.cos(a) * 320 * d * (r() < 0.5 ? -1 : 1), 1720 - Math.sin(a) * 260 * d, (r() - 0.5) * 140]); }
  spots.sort((p, q) => p[1] - q[1]);
  const glass = ["#5f8f7a", "#4f7590", "#7d9a6a", "#6a8aa6", "#8aa08a", "#5d7a94"];
  spots.forEach(([x, y, rt], i) => { if (i === 64) bottle(g, 700, 1716, 64, "#6f9480", 5200, 1.15, "#b03a48"); bottle(g, x, y, rt, glass[i % glass.length], 5300 + i * 5, 0.95 + r() * 0.3); });
  // the keeper, with a lantern, sorting the pile one bottle at a time, his back to the sea
  g.group("plain", () => g.glow(250, 1528, 70, "#ffe9c4", 0.7));
  g.group("paint", () => {
    g.form([[226, 1700], [214, 1600], [236, 1552], [298, 1552], [318, 1602], [306, 1700]], "#3c4a5e", "#1f2733", { seed: 5500, light: [-5, -6] });
    g.form(oval(266, 1526, 30, 32, 14), "#d9b29a", "#8f6a58", { seed: 5501 }); g.form([[228, 1514], [266, 1480], [304, 1514], [266, 1506]], "#2b2f3a", "#16181f", { seed: 5502 });
    g.form([[298, 1570], [338, 1546], [350, 1520]], "#3c4a5e", "#1f2733", { seed: 5503 }); g.form(softBox(240, 1560, 22, 34, 4, 10), "#f6e7c8", "#b99f72", { seed: 5504 });
  });
  bottle(g, 356, 1500, -20, "#5f8f7a", 5510, 1);
  g.paper("paper", 0.1); g.vignette("rgba(10,14,28,0.35)");
};

// ───────────── 3. THE MAIL-SLOT BAKERY · clay ─────────────
// Letters pour through the slot and bury the baker; the wedding-cake order sits at the bottom,
// and the couple who sent it walk away outside.
const envl = (g: Gfx, x: number, y: number, rot: number, col: string, sh: string, seed: number, w = 96, h = 64) => {
  const shp = turn(softBox(x, y, w, h, 7, 18), x, y, rot);
  g.group("paint", () => { g.wash(turn(softBox(x + 6, y + 10, w, h, 7, 14), x, y, rot), "#3d2a24", { alpha: 0.22, seed: seed + 9, dx: 0, dy: 0, shrink: 1, rim: false }); g.form(shp, col, sh, { seed, light: [-4, -6], hi: [x - w * 0.25, y - h * 0.25, w * 0.12, h * 0.07, rot] }); });
  g.group("plain", () => g.fill(turn([[x - w / 2 + 6, y - h / 2 + 6], [x, y + 6], [x + w / 2 - 6, y - h / 2 + 6]], x, y, rot), sh, 0.35));
};
const clayBall = (g: Gfx, pts: P[], col: string, sh: string, seed: number, hi?: number[]) => g.group("paint", () => g.form(pts, col, sh, { seed, light: [-8, -10], hi }));
export const drawBakery = (ctx: Ctx, frame: number, env: Env) => {
  const g = new Gfx(ctx, env, frame, PENCIL), r = rng(6000);
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0); ctx.fillStyle = "#a8d8cc"; ctx.fillRect(0, 0, 1080, 1920);
  g.group("paint", () => { g.form([[0, 1300], [1080, 1300], [1080, 1600], [0, 1600]], "#86c4b3", "#5c9a89", { seed: 6001 }); g.form([[0, 1600], [1080, 1600], [1080, 1920], [0, 1920]], "#c98d5f", "#8f5c38", { seed: 6002, light: [0, -8] }); });
  g.group("plain", () => { for (let i = 1; i < 6; i++) g.fill(softBox(540, 1600 + i * 58, 1080, 3, 6, 8), "#8f5c38", 0.35); });
  // shop window with the couple walking away outside
  g.group("paint", () => { g.form(softBox(870, 690, 360, 600, 8, 20), "#e7d2b6", "#a98a66", { seed: 6010 }); });
  vgrad(g, [[0, "#cfeaf6"], [1, "#f4ecdc"]], 410, 970, [710, 410, 1030, 972]);
  g.group("paint", () => { g.form([[710, 900], [1030, 880], [1030, 972], [710, 972]], "#b9d7a4", "#7fa36b", { seed: 6011 }); });
  [[860, 900, "#e9a3ad"], [922, 902, "#6f93c4"]].forEach(([x, y, c], i) => { const X = x as number, Y = y as number; clayBall(g, softBox(X, Y - 40, 40, 70, 4, 14), c as string, i ? "#45679a" : "#b46a78", 6020 + i); clayBall(g, oval(X, Y - 92, 20, 21, 14), "#e9b896", "#b07c5c", 6024 + i); clayBall(g, softBox(X - 8, Y + 6, 12, 26, 4, 8), "#5b4b45", "#2f2622", 6026 + i); clayBall(g, softBox(X + 8, Y + 6, 12, 26, 4, 8), "#5b4b45", "#2f2622", 6028 + i); });
  g.group("plain", () => { g.fill(softBox(870, 690, 14, 600, 4, 8), "#a98a66", 1); g.fill(softBox(870, 690, 360, 14, 4, 8), "#a98a66", 1); });
  // the door and its mail slot
  g.group("paint", () => { g.form(softBox(210, 1110, 300, 980, 6, 24), "#4f7cc0", "#2e5390", { seed: 6030, light: [-10, -8] }); g.form(softBox(210, 820, 190, 230, 6, 18), "#cfe6f2", "#8fb2c8", { seed: 6031 }); g.form(oval(320, 1130, 16, 16, 14), "#b9bec6", "#6f7682", { seed: 6032, hi: [314, 1124, 4, 3, 0] }); g.form(softBox(210, 1062, 160, 38, 5, 14), "#b9bec6", "#6f7682", { seed: 6033 }); });
  g.group("plain", () => g.fill(softBox(210, 1064, 130, 14, 6, 10), "#1f2a3a", 1));
  // the counter, half buried
  g.group("paint", () => { g.form(softBox(870, 1300, 420, 60, 6, 14), "#b27a50", "#7a4f30", { seed: 6040 }); g.form(softBox(870, 1450, 400, 260, 6, 16), "#c98d5f", "#8f5c38", { seed: 6041 }); });
  // the waterfall of letters out of the slot
  for (let i = 0; i < 18; i++) { const t = i / 17, x = 240 + t * 300 + (r() - 0.5) * 30, y = 1080 + t * t * 220 + (r() - 0.5) * 40; envl(g, x, y, (r() - 0.5) * 70, "#fbf7ef", "#d6cbb9", 6100 + i * 11, 80, 54); }
  // the pile
  const pile: [number, number, number][] = [];
  for (let i = 0; i < 120; i++) { const a = r() * Math.PI, d = Math.sqrt(r()); pile.push([600 + Math.cos(a) * 470 * d, 1760 - Math.sin(a) * 470 * d, (r() - 0.5) * 80]); }
  pile.sort((p, q) => p[1] - q[1]);
  // the baker, buried to the chest, arms up, letters in both hands
  const baker = () => {
    clayBall(g, softBox(560, 1360, 190, 170, 4, 18), "#fbf7f0", "#cfc4b2", 6500);
    clayBall(g, oval(560, 1220, 96, 92, 22), "#f3c7a8", "#c99272", 6501, [520, 1180, 20, 12, -0.5]);
    clayBall(g, [[478, 1150], [470, 1060], [500, 1010], [560, 990], [620, 1010], [650, 1060], [642, 1150]], "#ffffff", "#d6d0c6", 6502, [520, 1040, 18, 10, -0.4]);
    clayBall(g, softBox(560, 1150, 180, 36, 5, 14), "#f4f1ea", "#cfc8bb", 6503);
    [[-1, 470], [1, 650]].forEach(([s, x], i) => { clayBall(g, [[x, 1320], [x + s * 70, 1200], [x + s * 96, 1100], [x + s * 70, 1094], [x + s * 40, 1196], [x - s * 10, 1300]], "#fbf7f0", "#cfc4b2", 6510 + i); clayBall(g, oval(x + s * 86, 1088, 26, 24, 14), "#f3c7a8", "#c99272", 6514 + i); envl(g, x + s * 96, 1050, s * 18, "#fbf7ef", "#d6cbb9", 6516 + i * 3, 86, 58); });
    g.group("plain", () => { [[528, 1214], [592, 1214]].forEach(([x, y]) => { g.fill(oval(x, y, 15, 17, 16), "#ffffff", 1); g.fill(oval(x, y + 3, 9, 10, 14), "#2a1f1d", 1); g.fill(oval(x - 3, y - 1, 3, 3, 8), "#ffffff", 1); }); g.fill(oval(560, 1268, 13, 15, 14), "#7a3b48", 1); g.fill(oval(500, 1250, 18, 11, 12), "#f0909f", 0.55); g.fill(oval(620, 1250, 18, 11, 12), "#f0909f", 0.55); });
    [[504, 1180, -1], [616, 1180, 1]].forEach(([x, y, s]) => g.group("plain", () => g.fill(turn(softBox(x, y, 30, 6, 4, 8), x, y, s * 14), "#5a4038", 0.9)));
  };
  pile.forEach(([x, y, rt], i) => { if (i === 30) baker(); if (i === 104) envl(g, 760, 1700, -8, "#f2b8c6", "#c97f93", 6900, 120, 80); if (i === 104) clayBall(g, (() => { const pts: P[] = []; for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; pts.push([760 + 16 * Math.sin(t) ** 3, 1702 - (16 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16]); } return pts; })(), "#c2405a", "#7e2236", 6901); envl(g, x, y, rt, i % 9 === 0 ? "#efe6d6" : "#fbf7ef", "#d6cbb9", 6200 + i * 7); });
  g.paper("risoMottle", 0.06); g.vignette("rgba(60,40,30,0.18)");
};

// ───────────── 4. THE PIGEON ROOF · ukiyo-e woodblock, shot like a film still ─────────────
// Dusk over a tiled town. A sign-painter sits on his ridge, lost in a blank signboard, while his
// roof fills with pigeons. High above, across the moon, the one pigeon carrying the commission
// scroll gives up and flies away. Layers, like a camera: foreground birds cropped by the frame,
// the painter in the middle, the town and hills fading into the bokashi sky behind.
// Woodblock grammar: one black keyblock line, flat colour blocks printed slightly off register,
// bokashi (graded wipe) on the sky and the ridge, wood grain in the paper. No cast shadows.
const KEY = "#1d1a19", OFF: P = [3, 2];
const sm = (pts: P[], closed = true, per = 6): P[] => smooth(pts, closed, per);
const blk = (g: Gfx, pts: P[], col: string, a = 1) => g.group("plain", () => g.fill(pts.map(([x, y]) => [x + OFF[0], y + OFF[1]] as P), col, a));
const key = (g: Gfx, pts: P[], w: number, seed: number, closed = true, o: { color?: string; opacity?: number } = {}) => g.group("ink", () => g.pen(pts, { closed, w, color: o.color ?? KEY, seed, opacity: o.opacity ?? 1 }));
const tf = (x: number, y: number, s: number, d: number) => (pts: P[]): P[] => pts.map(([a, b]) => [x + a * s * d, y + b * s] as P);

// a rock pigeon in profile, facing d (1 right, -1 left); peck lowers the head to the ground
type Tone = { body: string; wing: string; belly: string; line: number };
const DAY: Tone = { body: "#9aa4b0", wing: "#7d8794", belly: "#b8c0c8", line: 3 };
const DUSK: Tone = { body: "#55606e", wing: "#454f5c", belly: "#7b8591", line: 2.6 };
const pigeon = (g: Gfx, x: number, y: number, s: number, d: number, seed: number, t: Tone = DAY, peck = false) => {
  const T = tf(x, y, s, d);
  const head: P[] = peck ? [[34, -6], [46, 4], [54, 14], [44, 18], [30, 8]] : [[18, -40], [30, -50], [42, -46], [46, -36], [38, -28]];
  const body = sm(T([[-30, -8], [-6, -22], [16, -30], ...(peck ? [[30, -14], [40, 0]] as P[] : [[22, -40], [38, -30]] as P[]), [40, -8], [32, 12], [10, 22], [-22, 18], [-62, 12], [-66, 4], [-34, -4]]));
  const hd = sm(T(head)), wing = sm(T([[16, -14], [-8, -18], [-42, -6], [-56, 4], [-24, 10], [8, 4]]));
  const beak: P[] = T(peck ? [[50, 16], [58, 24], [46, 22]] : [[44, -44], [56, -40], [44, -36]]);
  const neck = sm(T(peck ? [[18, -18], [34, -8], [30, 6], [16, -2]] : [[16, -30], [32, -40], [36, -24], [20, -18]]));
  const eye: P = T([peck ? [44, 6] : [36, -42]])[0];
  blk(g, body, t.body); blk(g, hd, t.body); blk(g, sm(T([[-10, 8], [26, 4], [32, 12], [10, 22], [-18, 18]])), t.belly); blk(g, neck, "#5f8f7e", 0.9); blk(g, neck.map(([a, b]) => [a + 4 * s * d, b + 6 * s] as P), "#7d6a9a", 0.5); blk(g, wing, t.wing);
  g.group("plain", () => { [[-18, -4], [-32, 0]].forEach(([a, b]) => g.fill(sm(T([[a, b - 4], [a + 10, b - 6], [a + 8, b + 4], [a - 2, b + 6]])), "#2b2f36", 0.9)); g.fill(beak, "#cfa995", 1); });
  key(g, body, t.line * s ** 0.5, seed); key(g, hd, t.line * s ** 0.5, seed + 1); key(g, wing, t.line * 0.9 * s ** 0.5, seed + 2); key(g, beak, 2 * s ** 0.5, seed + 3);
  [[2, 20, 0, 32], [14, 20, 14, 32]].forEach(([a, b, c, e], i) => key(g, T([[a, b], [c, e], [c + 6, e + 2]]), 2.6 * s ** 0.5, seed + 4 + i, false, { color: "#a8524f" }));
  g.group("plain", () => { g.fill(oval(eye[0], eye[1], 3.6 * s, 3.6 * s, 10), "#c0574f", 1); g.fill(oval(eye[0], eye[1], 1.8 * s, 1.8 * s, 8), KEY, 1); });
};
// the one that leaves: wings up mid-beat, the commission scroll tied on with a red cord
const flier = (g: Gfx, x: number, y: number, s: number, seed: number, wingT: number) => {
  const T = tf(x, y, s, 1), up = 0.6 + 0.4 * Math.sin(wingT);
  const body = sm(T([[-40, 0], [-10, -12], [30, -12], [52, -4], [30, 8], [-10, 10], [-44, 8]]));
  const hd = sm(T([[34, -14], [48, -24], [62, -18], [60, -6], [44, -4]]));
  const farW = sm(T([[0, -8], [-14, -52 * up], [-40, -100 * up], [-64, -118 * up], [-58, -96 * up], [-50, -70 * up], [-30, -30], [-14, -4]]), true, 4);
  const nearW = sm(T([[6, -8], [4, -60 * up], [-6, -118 * up], [6, -136 * up], [20, -128 * up], [30, -116 * up], [40, -98 * up], [46, -64 * up], [40, -8]]), true, 4);
  const tail = sm(T([[-38, -2], [-80, -14], [-86, 4], [-78, 18], [-40, 8]]));
  const scroll = turn(softBox(x + 2 * s, y + 24 * s, 64 * s, 18 * s, 5, 12), x, y + 24 * s, -6);
  blk(g, farW, "#3e4754"); blk(g, tail, "#4a5563"); blk(g, body, "#55606e"); blk(g, hd, "#55606e"); blk(g, scroll, "#d9b98a"); [-28, 28].forEach((dx) => blk(g, turn(softBox(x + (2 + dx) * s, y + 24 * s, 8 * s, 22 * s, 4, 8), x, y + 24 * s, -6), "#8c6a44")); blk(g, turn(softBox(x + 2 * s, y + 24 * s, 7 * s, 20 * s, 4, 8), x, y + 24 * s, -6), "#b6413d"); blk(g, nearW, "#626d7b");
  [farW, tail, body, hd, nearW, scroll].forEach((p, i) => key(g, p, 3, seed + i));
  [[-6, -118, 4, -60], [8, -128, 16, -62], [22, -116, 28, -60], [34, -100, 38, -56]].forEach(([a, b, c, d], i) => key(g, T([[a, b * up], [c, d * up]]), 1.6, seed + 20 + i, false, { opacity: 0.75 }));
  blk(g, sm(T([[10, -30 * up], [30, -40 * up], [42, -26 * up], [22, -16]])), "#7d8794");
  key(g, T([[2, 14], [0, 22]]), 2.4, seed + 8, false, { color: "#b6413d" }); key(g, T([[62, -14], [72, -12], [62, -9]]), 2.2, seed + 9);
  g.group("plain", () => { const e = T([[52, -16]])[0]; g.fill(oval(e[0], e[1], 3.4, 3.4, 8), "#c0574f", 1); g.fill(oval(e[0] - 0.5, e[1], 1.6, 1.6, 8), KEY, 1); });
  [[-150, 30], [-190, 60], [-130, 80]].forEach(([a, b], i) => key(g, T([[a, b], [a - 90, b + 18]]), 1.8, seed + 10 + i, false, { opacity: 0.55 }));
};
const feather = (g: Gfx, x: number, y: number, rot: number, s: number, seed: number) => { const f = turn(sm([[x - 14 * s, y], [x, y - 5 * s], [x + 16 * s, y - 1 * s], [x, y + 5 * s]]), x, y, rot); blk(g, f, "#e6e2da"); key(g, f, 1.8, seed); key(g, turn([[x - 18 * s, y], [x + 16 * s, y]], x, y, rot), 1.4, seed + 1, false); };

export type Pose = { arm?: number; head?: number; smile?: number; hat?: number; wind?: number; brush?: boolean; lean?: number };
const rot = (g: Gfx, cx: number, cy: number, r: number, fn: () => void) => { if (!r) { fn(); return; } g.push(cx, cy, 1, r); g.push(-cx, -cy, 1); fn(); g.pop(); g.pop(); };
// a conical straw hat (kasa) pulled low: lo 0 = sitting high on the head, 1 = brim over the eyes
const kasa = (g: Gfx, lo: number) => { const y = 1036 + lo * 30, h = sm([[366, y + 14], [452, y - 46], [540, y + 12], [452, y + 24]]); blk(g, h, "#c9a56a"); key(g, h, 3, 7690); g.group("ink", () => { for (let i = 1; i < 6; i++) g.pen([[452, y - 44], [366 + i * 29, y + 14 + Math.sin(i) * 3]], { w: 1.4, color: "#7a5a32", seed: 7691 + i, opacity: 0.7 }); }); };
const painter = (g: Gfx, P0: Pose = {}) => {
  const { arm = 0, head: hr = 0, smile = 0, hat = 0, wind = 0, brush: hasBrush = true, lean = 0 } = P0;
  rot(g, 450, 1420, lean, () => {
  // the painter: kneeling on the slope in profile, facing his board, brush on the wood, eyes only on the work
  // (seated on his heels: soles behind, knees forward; a wide kimono sleeve hanging from the painting arm)
  const coat = sm([[404, 1146], [448, 1132], [498, 1144], [526, 1190], [540, 1262], [566, 1330], [598, 1380], [594, 1418], [500, 1430], [392, 1428], [352, 1400], [356, 1320], [372, 1220]]);
  blk(g, coat, "#2c4677");
  g.group("plain", () => { const c = g.cur; c.save(); g.path(c, coat.map(([x, y]) => [x + OFF[0], y + OFF[1]] as P)); c.clip(); for (let row = 0; row < 7; row++) for (let i = 0; i < 7; i++) { const x = 368 + i * 36 + (row % 2) * 18, y = 1180 + row * 38; g.fill(sm([[x - 14, y + 6], [x - 10, y - 4], [x, y - 8], [x + 10, y - 4], [x + 14, y + 6], [x + 8, y + 1], [x, y - 2], [x - 8, y + 1]]), "#dfe3e6", 0.85); } c.restore(); });
  key(g, coat, 3.6, 7601);
  const sash = sm([[364, 1300], [536, 1290], [544, 1318], [366, 1330]]); blk(g, sash, "#7a2f2c"); key(g, sash, 2.4, 7602);
  const soles = sm([[336, 1404], [362, 1392], [372, 1420], [346, 1432]]); blk(g, soles, "#e8cfb2"); key(g, soles, 2.4, 7603);
  key(g, sm([[400, 1360], [470, 1352], [560, 1372]], false), 2.2, 7604, false, { opacity: 0.8 });
  // left hand at the lap, holding the ink dish
  const dish = sm([[436, 1340], [496, 1336], [490, 1352], [442, 1356]]); blk(g, dish, "#2a2a2e"); key(g, dish, 2.4, 7605); blk(g, oval(466, 1340, 20, 4, 10), "#0e0e10");
  const lh = sm([[486, 1332], [504, 1324], [516, 1336], [506, 1352], [488, 1350]]); blk(g, lh, "#e8cfb2"); key(g, lh, 2.4, 7606);
  rot(g, 484, 1172, arm, () => {
  // the painting arm: a hanging sleeve, then a forearm, a hand gripping the brush upright, its tip on the board
  const sleeve = sm([[480, 1160], [540, 1196], [584, 1236], [574, 1262], [548, 1300], [516, 1306], [500, 1270], [478, 1210]]);
  blk(g, sleeve, "#2c4677"); key(g, sleeve, 3.2, 7607); key(g, sm([[512, 1220], [540, 1262], [530, 1296]], false), 1.8, 7608, false, { opacity: 0.7 });
  const fore = sm([[574, 1232], [606, 1250], [602, 1266], [570, 1256]]); blk(g, fore, "#e8cfb2"); key(g, fore, 2.4, 7609);
  if (hasBrush) { key(g, [[628, 1218], [644, 1302]], 5, 7610, false, { color: "#6b4a2e" });
  const tip = sm([[640, 1298], [652, 1300], [654, 1320], [648, 1338], [640, 1320]]); blk(g, tip, KEY); key(g, tip, 2, 7611); }
  const hand = sm([[606, 1244], [622, 1232], [640, 1236], [644, 1254], [634, 1268], [614, 1266]]); blk(g, hand, "#e8cfb2"); key(g, hand, 2.6, 7612);
  [[624, 1244, 638, 1246], [622, 1252, 638, 1256], [620, 1260, 634, 1264]].forEach(([a, b, c, d], i) => key(g, [[a, b], [c, d]], 1.6, 7613 + i, false, { opacity: 0.8 }));
  });
  rot(g, 452, 1140, hr, () => {
  // the head in profile: topknot, red headband whose tails fly back in the wind, a calm, absorbed face
  const head = sm([[408, 1074], [424, 1036], [460, 1030], [488, 1046], [498, 1068], [508, 1086], [498, 1094], [502, 1104], [494, 1110], [490, 1126], [466, 1134], [434, 1130], [414, 1110]]);
  blk(g, head, "#e8cfb2"); key(g, head, 3, 7620);
  const neck = sm([[430, 1128], [470, 1132], [478, 1150], [432, 1152]]); blk(g, neck, "#e8cfb2");
  const hair = sm([[404, 1100], [400, 1056], [418, 1030], [458, 1024], [488, 1040], [476, 1052], [444, 1056], [432, 1076], [422, 1100]]); blk(g, hair, "#1f1d1d"); key(g, hair, 2.2, 7621);
  const bun = sm([[412, 1028], [420, 1006], [440, 1004], [446, 1024]]); blk(g, bun, "#1f1d1d"); key(g, bun, 2, 7622);
  const band = sm([[400, 1050], [488, 1040], [490, 1054], [402, 1066]]); blk(g, band, "#b6413d"); key(g, band, 2, 7623);
  const wv = Math.sin(wind) * 10, wv2 = Math.sin(wind + 1.7) * 10, tail1 = sm([[404, 1056], [370, 1034 + wv * 0.5], [334, 1036 + wv], [356, 1048 + wv * 0.6], [384, 1062]]), tail2 = sm([[404, 1060], [372, 1070 + wv2 * 0.5], [338, 1086 + wv2], [366, 1088 + wv2 * 0.6], [396, 1070]]);
  [tail1, tail2].forEach((t, i) => { blk(g, t, "#b6413d"); key(g, t, 2, 7624 + i); });
  key(g, sm([[426, 1084], [418, 1094], [424, 1106], [432, 1100]], false), 2.2, 7626, false);
  key(g, [[474, 1076], [490, 1074]], 2.6, 7627, false); key(g, [[478, 1084], [490, 1084]], 2.2, 7628, false);
  g.group("plain", () => g.fill(oval(486, 1086, 2.6, 2.6, 8), KEY, 1));
  key(g, smile ? sm([[486, 1110], [492, 1114 + 4 * smile], [500, 1110 - 2 * smile]], false, 4) : [[490, 1114], [498, 1114]], 2, 7629, false);
  g.group("plain", () => g.fill(oval(470, 1100, 9, 5, 8), "#e9a3ad", 0.45 + 0.25 * smile));
  if (hat > 0) kasa(g, hat);
  });
  });
};

export const drawPigeonRoof = (ctx: Ctx, frame: number, env: Env) => {
  const g = new Gfx(ctx, env, frame, RISOLINE), r = rng(7000);
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0); ctx.fillStyle = "#efe2cc"; ctx.fillRect(0, 0, 1080, 1920);
  // sky: prussian blue wiped down into a pale dusk (bokashi), the moon a disc of bare paper
  vgrad(g, [[0, "#182f55"], [0.38, "#4f6f96"], [0.7, "#c9bdb4"], [1, "#ecdcc7"]], 0, 980, [0, 0, 1080, 980]);
  g.group("plain", () => { g.fill(oval(745, 560, 150, 150, 40), "#f3e9d3", 1); g.fill(oval(745, 560, 150, 150, 40), "#e7d9bd", 0.35); });
  key(g, oval(745, 560, 150, 150, 40), 2.2, 7001, true, { opacity: 0.6 });
  // bands of cloud, flat and outlined, the way woodblocks print them
  [[[0, 300], [180, 286], [330, 300], [300, 318], [120, 322], [0, 318]], [[560, 712], [760, 696], [1000, 708], [1080, 704], [1080, 726], [840, 734], [600, 730]]].forEach((c, i) => { const p = sm(c as P[]); blk(g, p, "#dfd3c4", 0.9); key(g, p, 2, 7002 + i, true, { opacity: 0.7 }); });
  // the scroll pigeon crossing the moon
  flier(g, 690, 560, 1.35, 7010, frame * 0.5);
  // distant hills and a temple roof, fading into the dusk
  const hills = sm([[0, 880], [140, 800], [300, 846], [470, 770], [650, 836], [830, 790], [1080, 850], [1080, 980], [0, 980]], true, 8);
  blk(g, hills, "#8d9cad"); key(g, hills.slice(0, Math.floor(hills.length * 0.75)), 2, 7020, false, { opacity: 0.6 });
  [[700, 92], [748, 74], [796, 58], [842, 44]].forEach(([y, w], i) => { const roof: P[] = [[206 - w - 18, y + 14], [206 - w, y], [206, y - 30], [206 + w, y], [206 + w + 18, y + 14], [206, y - 8]]; blk(g, roof, "#5b6878"); key(g, poly(roof, 6), 2, 7030 + i, true, { opacity: 0.7 }); blk(g, softBox(206, y + 26, w * 1.1, 34, 4, 10), "#9aa6b4"); });
  key(g, [[206, 640], [206, 700]], 2.4, 7040, false);
  // the town: rows of small tiled roofs below the hills
  for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) {
    const w = 120 + r() * 60, x = i * 145 - 40 + row * 50 + r() * 30, y = 900 + row * 46, h = 30 + r() * 12;
    const roof: P[] = [[x - 12, y + h], [x + 10, y], [x + w - 10, y], [x + w + 12, y + h]], wall: P[] = [[x, y + h], [x + w, y + h], [x + w, y + h + 34], [x, y + h + 34]];
    blk(g, wall, row === 2 ? "#d8cbb8" : "#c6c3c0"); blk(g, roof, row === 2 ? "#4a5563" : "#6c7888"); key(g, poly(roof, 8), 2, 7100 + row * 20 + i, true, { opacity: 0.75 }); key(g, poly(wall, 8), 1.6, 7150 + row * 20 + i, true, { opacity: 0.5 });
    if (r() < 0.5) blk(g, softBox(x + w * 0.6, y + h + 16, 18, 14, 4, 8), "#f1d9a8", 0.8);
  }
  // the painter's roof, sweeping toward us: ridge up to the right, round tiles running down to the eave
  const R = (t: number): P => [-40 + 1160 * t, 1190 - 250 * t], E = (t: number): P => [-140 + 1360 * t, 2000 - 120 * t];
  blk(g, [R(0), R(1), E(1), E(0)], "#5d6670");
  g.group("plain", () => { for (let i = 0; i < 44; i++) { const t = i / 44, t2 = (i + 0.45) / 44; g.fill([R(t), R(t2), E(t2), E(t)], "#4c5560", 1); } });
  vgrad(g, [[0, "rgba(24,30,40,0)"], [1, "rgba(24,30,40,0.35)"]], 1300, 1920, [0, 1000, 1080, 1920]);
  g.group("ink", () => {
    for (let i = 0; i <= 44; i++) { const t = i / 44; g.pen([R(t), E(t)], { w: 1.8, color: KEY, seed: 7200 + i, opacity: 0.7 }); }
    for (let k = 1; k < 12; k++) { const u = Math.pow(k / 12, 1.35); g.pen([[R(0)[0] + (E(0)[0] - R(0)[0]) * u, R(0)[1] + (E(0)[1] - R(0)[1]) * u], [R(1)[0] + (E(1)[0] - R(1)[0]) * u, R(1)[1] + (E(1)[1] - R(1)[1]) * u]], { w: 1.6 + u * 1.6, color: KEY, seed: 7250 + k, opacity: 0.55 }); }
  });
  // ridge cap with its round tile ends and a curling ridge-end ornament at the right
  blk(g, [R(0), R(1), [R(1)[0], R(1)[1] - 38], [R(0)[0], R(0)[1] - 38]], "#363c45"); key(g, [[R(0)[0], R(0)[1] - 38], [R(1)[0], R(1)[1] - 38]], 3.6, 7300, false); key(g, [R(0), R(1)], 3, 7301, false);
  for (let i = 0; i < 26; i++) { const p = R(i / 26 + 0.01); blk(g, oval(p[0], p[1] - 19, 12, 12, 10), "#4a515c"); key(g, oval(p[0], p[1] - 19, 12, 12, 10), 1.8, 7310 + i); }
  const orn = sm([[930, 1000], [944, 930], [990, 896], [1040, 900], [1060, 940], [1030, 968], [1000, 946], [990, 976], [1000, 1000]]);
  blk(g, orn, "#3e4550"); key(g, orn, 3.2, 7340); key(g, sm([[1000, 930], [1024, 918], [1036, 938], [1016, 946]]), 2.2, 7341);
  // pigeons along the ridge, dark against the dusk
  for (let i = 0; i < 13; i++) { const t = 0.04 + i * 0.068 + r() * 0.02; if (t > 0.78) break; const p = R(t); pigeon(g, p[0], p[1] - 44, 0.85 + r() * 0.15, r() < 0.55 ? 1 : -1, 7400 + i * 12, DUSK, r() < 0.2); }
  // the signboard, propped on the slope, one stroke begun
  const sb: P[] = [[560, 1206], [920, 1130], [948, 1392], [588, 1470]];
  blk(g, sb, "#dcbd8c"); g.group("plain", () => g.fill([[560, 1206], [920, 1130], [924, 1160], [564, 1238]], "#c7a676", 0.6));
  g.group("ink", () => { g.pen(poly(sb, 12), { closed: true, w: 4, color: KEY, seed: 7500 }); for (let i = 1; i < 7; i++) { const u = i / 7; g.pen([[560 + 28 * u, 1206 + 264 * u], [920 + 28 * u, 1130 + 262 * u]], { w: 1.4, color: "#9c7a4e", seed: 7501 + i, opacity: 0.6 }); } g.pen([[640, 1280], [690, 1262], [720, 1300], [700, 1344]], { w: 14, color: KEY, seed: 7510 }); [[610, 1470, 600, 1560], [930, 1390, 950, 1480]].forEach(([a, b, c, d], i) => g.pen([[a, b], [c, d]], { w: 4, color: KEY, seed: 7511 + i })); });
  pigeon(g, 760, 1150, 1.05, -1, 7520); pigeon(g, 880, 1124, 1.0, 1, 7530, DAY, true);
  painter(g);
  // pigeons around him, pecking, preening
  [[250, 1300, 1.25, 1, false], [520, 1500, 1.3, -1, true], [700, 1560, 1.4, 1, false], [210, 1470, 1.35, 1, true], [880, 1520, 1.35, -1, false], [560, 1424, 0.95, 1, false]].forEach(([x, y, s, d, p], i) => pigeon(g, x as number, y as number, s as number, d as number, 7700 + i * 12, DAY, p as boolean));
  // drifting feathers
  [[300, 980, 20], [520, 1000, -30], [860, 1240, 40], [140, 1180, -10]].forEach(([x, y, a], i) => feather(g, x, y, a, 1.4, 7800 + i * 3));
  // foreground: two big birds close to the lens, cropped by the frame
  pigeon(g, 70, 1690, 3.4, 1, 7900); pigeon(g, 1040, 1800, 3.0, -1, 7920, DAY, true);
  vgrad(g, [[0, "rgba(10,18,36,0.35)"], [1, "rgba(10,18,36,0)"]], 0, 260, [0, 0, 1080, 260]);
  g.paper("paper", 0.18); g.paper("risoSpeck", 0.08);
};

void poly;


// ───────────── 4b. THE MERGE · the signboard becomes the DealDock inbox ─────────────
// The camera pushes in on the board. The flock has settled into a neat row on the ridge; each
// message is a card, and the low ones have a pigeon sitting on them. The scroll pigeon came
// back and stands on the top card, the likely deal, with a reply already drafted for the
// painter to approve. Still a woodblock print: keylines, flat blocks, paper grain.
// TRUE CLAIMS ONLY (offer-and-claims.md): sorts by likely value, sends unsure ones to review,
// drafts replies in the creator's voice that the creator approves. Messages labelled Example.
const ORANGE = "#FF7A1A", INK = "#191D1B", PAPERC = "#fbf5e8";
const font = (wt: number, px: number) => `${wt} ${px}px "Segoe UI", Arial, sans-serif`;
const text = (g: Gfx, t: string, x: number, y: number, wt: number, px: number, col: string, align: CanvasTextAlign = "left") => g.group("plain", () => { const c = g.cur; c.font = font(wt, px); c.fillStyle = col; c.textAlign = align; c.textBaseline = "alphabetic"; const m = c.measureText(t).width, l = align === "right" ? x - m : align === "center" ? x - m / 2 : x; g.touch(l - 4, y - px, l + m + 4, y + px * 0.35); c.fillText(t, x, y); });
const wrapText = (g: Gfx, t: string, x: number, y: number, maxW: number, wt: number, px: number, lh: number, col: string) => { const c = g.cur; c.font = font(wt, px); let line = "", yy = y; t.split(" ").forEach((wd) => { const tryL = line ? line + " " + wd : wd; if (c.measureText(tryL).width > maxW && line) { text(g, line, x, yy, wt, px, col); line = wd; yy += lh; } else line = tryL; }); if (line) text(g, line, x, yy, wt, px, col); };
const pill = (g: Gfx, cx: number, cy: number, label: string, bg: string, fg: string, px = 20) => { const c = g.cur; c.font = font(700, px); const w = c.measureText(label).width + 28, b = softBox(cx, cy, w, px + 16, 8, 20); blk(g, b, bg); key(g, b, 2, Math.round(cx + cy)); text(g, label, cx, cy + px * 0.36, 700, px, fg, "center"); return w; };
const card = (g: Gfx, x0: number, y0: number, x1: number, y1: number, fill: string, seed: number, edge = KEY, ew = 2.8) => { const b = poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 10); blk(g, b, fill); key(g, b, ew, seed, true, { color: edge }); };

export const drawMerge = (ctx: Ctx, frame: number, env: Env) => {
  const g = new Gfx(ctx, env, frame, RISOLINE);
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0); ctx.fillStyle = "#efe2cc"; ctx.fillRect(0, 0, 1080, 1920);
  // the same dusk, the moon higher now that the camera has pushed in
  vgrad(g, [[0, "#182f55"], [0.5, "#4f6f96"], [1, "#d6c8bb"]], 0, 720, [0, 0, 1080, 720]);
  g.group("plain", () => g.fill(oval(880, 330, 110, 110, 36), "#f3e9d3", 1)); key(g, oval(880, 330, 110, 110, 36), 2.2, 8001, true, { opacity: 0.6 });
  const cl = sm([[0, 420], [200, 404], [360, 420], [330, 438], [140, 442], [0, 438]]); blk(g, cl, "#dfd3c4", 0.9); key(g, cl, 2, 8002, true, { opacity: 0.7 });
  // the roof, closer
  const R = (t: number): P => [-40 + 1160 * t, 700 - 150 * t], E = (t: number): P => [-140 + 1360 * t, 2000 - 60 * t];
  blk(g, [R(0), R(1), E(1), E(0)], "#5d6670");
  g.group("plain", () => { for (let i = 0; i < 30; i++) { const t = i / 30, t2 = (i + 0.45) / 30; g.fill([R(t), R(t2), E(t2), E(t)], "#4c5560", 1); } });
  g.group("ink", () => { for (let i = 0; i <= 30; i++) { const t = i / 30; g.pen([R(t), E(t)], { w: 1.8, color: KEY, seed: 8100 + i, opacity: 0.6 }); } });
  blk(g, [R(0), R(1), [R(1)[0], R(1)[1] - 40], [R(0)[0], R(0)[1] - 40]], "#363c45"); key(g, [[R(0)[0], R(0)[1] - 40], [R(1)[0], R(1)[1] - 40]], 3.6, 8140, false); key(g, [R(0), R(1)], 3, 8141, false);
  // the flock, settled: an even, quiet row on the ridge
  for (let i = 0; i < 11; i++) { const t = 0.03 + i * 0.09; const p = R(t); pigeon(g, p[0], p[1] - 46, 0.9, 1, 8200 + i * 12, DUSK); }
  // the signboard, close up: a dark wood frame round a pale board
  const bx0 = 300, by0 = 640, bx1 = 1010, by1 = 1470;
  card(g, bx0 - 22, by0 - 22, bx1 + 22, by1 + 22, "#6b4a2e", 8300, KEY, 4);
  card(g, bx0, by0, bx1, by1, "#e2c99f", 8301, KEY, 3);
  g.group("ink", () => { for (let i = 1; i < 14; i++) g.pen([[bx0 + 6, by0 + i * 60], [bx1 - 6, by0 + i * 60 - 4]], { w: 1.3, color: "#a5835a", seed: 8310 + i, opacity: 0.5 }); });
  // header: the logo tile, the name, and the Example label
  const tile = softBox(350, 700, 64, 64, 4, 18); blk(g, tile, INK); key(g, tile, 2.4, 8330);
  text(g, "d", 350, 718, 700, 46, ORANGE, "center"); key(g, oval(372, 680, 6, 6, 10), 2.2, 8331, true, { color: ORANGE });
  text(g, "DealDock", 400, 714, 700, 36, INK);
  pill(g, 930, 702, "Example", "#efe2cc", INK, 18);
  // card 1: the likely deal, ringed in the brand colour, the scroll pigeon standing on it
  card(g, 330, 760, 980, 960, PAPERC, 8340, ORANGE, 4);
  g.group("plain", () => g.fill([[330 + OFF[0], 760 + OFF[1]], [344 + OFF[0], 760 + OFF[1]], [344 + OFF[0], 960 + OFF[1]], [330 + OFF[0], 960 + OFF[1]]], ORANGE, 1));
  pigeon(g, 410, 860, 0.95, 1, 8350);
  const sc = turn(softBox(412, 912, 70, 18, 5, 12), 412, 912, -4); blk(g, sc, "#d9b98a"); key(g, sc, 2.4, 8360); blk(g, turn(softBox(412, 912, 7, 20, 4, 8), 412, 912, -4), "#b6413d");
  text(g, "Brand enquiry", 480, 804, 700, 28, INK);
  pill(g, 870, 796, "Likely deal", ORANGE, INK, 19);
  wrapText(g, "Hi! We'd love to work with you on our winter launch. Budget is set. What are your rates?", 480, 846, 470, 400, 23, 31, "#33302c");
  // the drafted reply, waiting for his approval
  card(g, 360, 968, 980, 1150, "#fde6d2", 8370, KEY, 2.6);
  text(g, "Draft reply, in your voice", 384, 1006, 700, 22, "#8a3f10");
  wrapText(g, "Thank you, I'd love to! Could you share the deliverables and dates?", 384, 1046, 560, 400, 23, 31, INK);
  pill(g, 900, 1118, "Approve", ORANGE, INK, 21);
  // the rest, sorted below, each with a pigeon sitting on it
  ([["Can you promote my page for free?", "Review", "#e9e4da"], ["Follow for follow?", "Low", "#dedad2"], ["Nice post!", "Low", "#dedad2"]] as const).forEach(([msg, tag, bg], i) => {
    const y0 = 1172 + i * 96; card(g, 330, y0, 980, y0 + 80, bg, 8400 + i * 10, KEY, 2.4);
    pigeon(g, 384, y0 + 56, 0.55, 1, 8450 + i * 12);
    text(g, msg, 440, y0 + 50, 400, 23, "#4a4640");
    pill(g, 920, y0 + 40, tag, "#c9c3b8", INK, 18);
  });
  // the painter turns from the board to read it: we reuse him, smaller, at the left
  g.push(-250, 330, 1); painter(g); g.pop();
  // a last feather settling
  feather(g, 230, 900, -20, 1.4, 8500); feather(g, 1040, 1520, 30, 1.2, 8503);
  vgrad(g, [[0, "rgba(10,18,36,0.35)"], [1, "rgba(10,18,36,0)"]], 0, 240, [0, 0, 1080, 240]);
  g.paper("paper", 0.16); g.paper("risoSpeck", 0.06);
};

export { KEY, OFF, sm, blk, key, tf, pigeon, DAY, DUSK, flier, feather, vgrad, painter, rot, ORANGE, INK, PAPERC, text, wrapText, pill, card };
export type { Tone };
