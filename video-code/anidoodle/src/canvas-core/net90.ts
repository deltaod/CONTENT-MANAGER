// Net-90 (DealDock, wordless doodle Reel). Storybook pencil + watercolour.
// Look still: DAY 74. A creator who posted on day 1 still waits; the fee rides a snail around the calendar.
// Original characters. Pure in (frame, env): rng(seed) only.
import { Ctx, Env, GRAPHITE, Gfx, P, PENCIL, TINT, arc, line, oval, rng, softBox, tube, turn } from "./core";
import { Film } from "./film";
import { brush, JIAO, NONG, ZHONG, DAN, QING, type Brush } from "./sumiEKit";
import { drawFisherman, drawLighthouse, drawBakery, drawPigeonRoof, drawMerge } from "./dealStories";
import { ground as sumiPaper, finish as sumiFinish, seal as sumiSeal } from "./sumiE";

const FPS = 30, BPM = 60, DURATION = 990;
const SKIN = "#f7dcc6", SKIN_SH = "#d9a98f", BEARD = "#c9b39b", BEARD_SH = "#8f7865", HAIR = "#7a6457";
const SHIRT = "#9cbfe3", SHIRT_SH = "#5f86b5", POT = "#c7b3e0", POT_SH = "#8f7bb0", SAGE = "#a9cfa6", SAGE_SH = "#6f9b6a";
const DRY = "#cdbb8f", DRY_SH = "#9c8a62", BAG = "#b8dcb2", BAG_SH = "#6f9b6a", SHELL = "#d9c8ee", SHELL_SH = "#9b86c4";

const GLYPH: Record<string, P[][]> = {
  D: [[[0, 0], [0, 1]], [[0, 0], [0.55, 0.06], [0.9, 0.5], [0.55, 0.94], [0, 1]]],
  A: [[[0, 1], [0.45, 0], [0.9, 1]], [[0.2, 0.6], [0.7, 0.6]]],
  Y: [[[0, 0], [0.45, 0.5], [0.9, 0]], [[0.45, 0.5], [0.45, 1]]],
  "7": [[[0, 0.04], [0.85, 0], [0.3, 1]]],
  "4": [[[0.65, 1], [0.65, 0]], [[0.65, 0], [0, 0.66], [0.9, 0.66]]],
  M: [[[0, 1], [0.05, 0], [0.45, 0.6], [0.85, 0], [0.9, 1]]],
  O: [[[0.45, 0], [0.85, 0.2], [0.9, 0.6], [0.6, 1], [0.2, 0.95], [0, 0.5], [0.15, 0.1], [0.45, 0]]],
  N: [[[0, 1], [0, 0], [0.85, 1], [0.85, 0]]],
  T: [[[0, 0], [0.9, 0]], [[0.45, 0], [0.45, 1]]],
  H: [[[0, 0], [0, 1]], [[0.85, 0], [0.85, 1]], [[0, 0.5], [0.85, 0.5]]],
  "$": [[[0.8, 0.15], [0.5, 0], [0.15, 0.12], [0.15, 0.38], [0.5, 0.5], [0.85, 0.62], [0.85, 0.88], [0.5, 1], [0.12, 0.88]], [[0.5, -0.14], [0.5, 1.14]]],
  "?": [[[0.1, 0.25], [0.3, 0], [0.7, 0], [0.85, 0.25], [0.5, 0.5], [0.45, 0.72]], [[0.45, 0.92], [0.47, 0.98]]],
  "3": [[[0.05, 0.05], [0.7, 0], [0.75, 0.3], [0.35, 0.48], [0.8, 0.65], [0.7, 0.98], [0, 0.95]]],
};
const letter = (g: Gfx, text: string, x: number, y: number, h: number, seed: number, color = GRAPHITE, w = 6.5) => {
  let cx = x;
  g.group("ink", () => [...text].forEach((ch, i) => { if (ch === " ") { cx += h * 0.45; return; } (GLYPH[ch] ?? []).forEach((s, j) => g.pen(s.map(([u, v]) => [cx + u * h * 0.62, y + v * h] as P), { w, color, seed: seed + i * 7 + j, wobble: 0.8, taper: 0.5 })); cx += h * 0.72; }));
};

const limb = (g: Gfx, a: P, b: P, bow: number, r: number, fill: string, shade: string, seed: number) => {
  const shape = tube(line(a, b, bow), r, r * 0.85, true);
  g.group("paint", () => g.form(shape, fill, shade, { seed, light: [-4, -5] }));
  g.group("ink", () => g.pen(shape, { closed: true, w: 4.6, seed: seed + 1, wobble: 0.7, taper: 0.5 }));
};

const calendar = (g: Gfx, crossed: number) => {
  const cx = 540, cy = 640, w = 620, h = 520, box = softBox(cx, cy, w, h, 6, 28), head = softBox(cx, cy - h / 2 + 52, w - 8, 96, 6, 20);
  g.group("paint", () => { g.wash(oval(cx + 18, cy + 22, w * 0.52, h * 0.52, 12), "#7d6fa8", { alpha: 0.14, seed: 61 }); g.form(box, TINT.white, "#d6cfc4", { seed: 62, light: [-8, -9] }); g.form(head, TINT.sky, "#6f93c4", { seed: 63, light: [-4, -5] }); });
  const x0 = cx - w / 2 + 22, y0 = cy - h / 2 + 108, cw = (w - 44) / 7, ch = (h - 128) / 5;
  g.group("ink", () => {
    g.pen(box, { closed: true, w: 6, seed: 64, wobble: 1, taper: 0.6 }); g.pen(line([cx - w / 2 + 8, y0 - 8], [cx + w / 2 - 8, y0 - 8], 2), { w: 4.4, seed: 65 });
    [-1, 1].forEach((s, i) => { g.pen(oval(cx + s * 170, cy - h / 2 + 2, 14, 26, 9), { closed: true, w: 4.4, seed: 66 + i, wobble: 0.4 }); });
    for (let r = 1; r < 5; r++) g.pen(line([x0, y0 + r * ch], [x0 + 7 * cw, y0 + r * ch], 1.5), { w: 2.6, seed: 70 + r, opacity: 0.7, retrace: false });
    for (let c = 1; c < 7; c++) g.pen(line([x0 + c * cw, y0], [x0 + c * cw, y0 + 5 * ch], 1.5), { w: 2.6, seed: 80 + c, opacity: 0.7, retrace: false });
    for (let i = 0; i < crossed; i++) { const c = i % 7, r = Math.floor(i / 7), px = x0 + c * cw + cw / 2, py = y0 + r * ch + ch / 2, s = Math.min(cw, ch) * 0.3, k = rng(200 + i)() * 0.2; g.pen(line([px - s, py - s * (1 - k)], [px + s, py + s], 1), { w: 4, color: "#4a6fb3", seed: 210 + i * 2, wobble: 0.5, retrace: false }); g.pen(line([px + s * (1 - k), py - s], [px - s, py + s], -1), { w: 4, color: "#4a6fb3", seed: 211 + i * 2, wobble: 0.5, retrace: false }); }
  });
  letter(g, "DAY 74", cx - 178, cy - h / 2 + 22, 62, 300, "#fffaf3");
};

const snail = (g: Gfx, frame: number) => {
  const body: P[] = [[-120, 0], [-118, -22], [-90, -34], [40, -34], [86, -40], [112, -58], [126, -50], [120, -20], [96, 0]];
  g.group("paint", () => { g.wash(oval(-10, 8, 130, 12, 10), "#7d6fa8", { alpha: 0.3, seed: 401 }); g.form(body, SAGE, SAGE_SH, { seed: 402, light: [-3, -4] }); g.form(oval(-30, -92, 78, 72, 14), SHELL, SHELL_SH, { seed: 403, light: [-6, -7] }); });
  g.group("ink", () => {
    g.pen(body, { closed: true, w: 4.6, seed: 404, wobble: 0.6, taper: 0.5 }); g.pen(oval(-30, -92, 78, 72, 14), { closed: true, w: 5, seed: 405, wobble: 0.8, taper: 0.6 });
    const sp: P[] = Array.from({ length: 30 }, (_, i) => { const a = i * 0.42, r = 62 - i * 2; return [-30 + Math.cos(a) * r, -92 + Math.sin(a) * r * 0.92] as P; }); g.pen(sp, { w: 3.4, seed: 406, wobble: 0.4, retrace: false, opacity: 0.85 });
    [[100, -56, 128, -110], [114, -54, 152, -100]].forEach(([a, b, c, d], i) => { g.pen(line([a, b], [c, d], i ? 6 : -6), { w: 3.6, seed: 407 + i, wobble: 0.3 }); g.pen(oval(c, d, 7, 7, 7), { closed: true, w: 3, seed: 409 + i }); });
    g.pen(arc(112, -36, 10, 6, 0.1 * Math.PI, 0.9 * Math.PI, 5), { w: 2.8, seed: 411, retrace: false });
    g.hatch(-60, -60, 40, { n: 5, len: 18, angle: -0.9, seed: 412, opacity: 0.35 });
  });
  const bag: P[] = [[-62, -150], [-80, -190], [-74, -232], [-50, -250], [-20, -250], [6, -232], [12, -190], [-4, -150]];
  const wave = Math.sin(frame * 0.25) * 10;
  g.group("paint", () => { g.form(bag, BAG, BAG_SH, { seed: 420, light: [-4, -5], hi: [-58, -228, 10, 6, -20] }); g.form(oval(-34, -262, 20, 10, 9), BAG, BAG_SH, { seed: 421 }); });
  g.group("ink", () => {
    g.pen(bag, { closed: true, w: 4.6, seed: 422, wobble: 0.6, taper: 0.5 }); g.pen(oval(-34, -262, 20, 10, 9), { closed: true, w: 3.6, seed: 423 });
    g.pen(line([-52, -252], [-16, -252], 2), { w: 3.6, seed: 424, color: "#6f5f8f" });
    [[-48, -205], [-22, -205]].forEach(([x, y]) => { const k: Ctx = g.cur; g.touch(x - 8, y - 8, x + 8, y + 8); k.fillStyle = GRAPHITE; k.beginPath(); k.ellipse(x, y, 4.5, 6, 0, 0, Math.PI * 2); k.fill(); k.fillStyle = "#fffaf3"; k.beginPath(); k.arc(x - 1.5, y - 2, 1.8, 0, Math.PI * 2); k.fill(); });
    g.pen(arc(-35, -188, 10, 7, 0.15 * Math.PI, 0.85 * Math.PI, 5), { w: 3, seed: 425, retrace: false });
    g.pen(line([6, -200], [44, -244 + wave], -8), { w: 4, seed: 426 }); g.pen(oval(48, -250 + wave, 9, 9, 8), { closed: true, w: 3.4, seed: 427 });
    [[62, -262], [66, -246], [58, -276]].forEach(([x, y], i) => g.pen(line([x, y + wave], [x + 14, y - 4 + wave]), { w: 2.6, seed: 428 + i, opacity: 0.7, retrace: false }));
  });
  g.group("paint", () => { g.wash(oval(-62, -186, 9, 5, 6), TINT.blush, { alpha: 0.6, seed: 431, dx: 0, dy: 0, shrink: 1, rim: false }); g.wash(oval(-10, -186, 9, 5, 6), TINT.blush, { alpha: 0.6, seed: 432, dx: 0, dy: 0, shrink: 1, rim: false }); });
};

const creator = (g: Gfx, frame: number) => {
  const breathe = Math.sin(frame * 0.12) * 3;
  const seat = oval(0, -200, 120, 26, 14);
  g.group("paint", () => { g.wash(oval(10, 6, 170, 16, 12), "#7d6fa8", { alpha: 0.3, seed: 501 }); g.form(seat, "#e3cfb4", "#b39675", { seed: 502, light: [-4, -5] }); });
  g.group("ink", () => { g.pen(seat, { closed: true, w: 4.6, seed: 503, wobble: 0.6 }); [[-90, -186, -104, 0], [90, -186, 104, 0], [-30, -178, -36, -10], [30, -178, 36, -10]].forEach(([a, b, c, d], i) => g.pen(line([a, b], [c, d], i % 2 ? 2 : -2), { w: i > 1 ? 3.4 : 4.6, seed: 504 + i, opacity: i > 1 ? 0.6 : 0.95 })); });
  limb(g, [-40, -214], [-54, -26], -8, 22, "#8aa3c9", "#566f99", 510); limb(g, [40, -214], [60, -26], 8, 22, "#8aa3c9", "#566f99", 514);
  [[-62, -14, -1], [70, -14, 1]].forEach(([x, y, s], i) => { const shoe: P[] = [[x - 26 * s, y - 10], [x + 4 * s, y - 18], [x + 38 * s, y - 6], [x + 40 * s, y + 10], [x - 28 * s, y + 12]]; g.group("paint", () => g.form(shoe, "#e9a3ad", "#c46d7e", { seed: 520 + i })); g.group("ink", () => g.pen(shoe, { closed: true, w: 4.4, seed: 522 + i, wobble: 0.5 })); });
  const torso: P[] = [[-78, -380 + breathe], [-40, -404 + breathe], [40, -404 + breathe], [78, -380 + breathe], [92, -300], [86, -220], [50, -196], [-50, -196], [-86, -220], [-92, -300]];
  g.group("paint", () => g.form(torso, SHIRT, SHIRT_SH, { seed: 530, light: [-7, -8] }));
  g.group("ink", () => { g.pen(torso, { closed: true, w: 5.4, seed: 531, wobble: 0.9, taper: 0.6 }); g.hatch(52, -250, 40, { n: 6, len: 22, angle: -0.95, seed: 532, opacity: 0.35 }); });
  limb(g, [-76, -370], [-70, -236], -22, 17, SHIRT, SHIRT_SH, 540); g.group("paint", () => g.form(oval(-66, -226, 20, 18, 10), SKIN, SKIN_SH, { seed: 543 })); g.group("ink", () => g.pen(oval(-66, -226, 20, 18, 10), { closed: true, w: 4, seed: 544 }));
  limb(g, [76, -370], [128, -300], 20, 17, SHIRT, SHIRT_SH, 546);
  const phone = turn(softBox(150, -350, 62, 108, 5, 18), 150, -350, 8), scr = turn(softBox(150, -352, 48, 86, 5, 16), 150, -350, 8);
  g.group("paint", () => { g.form(phone, "#5b5560", "#2f2b33", { seed: 550 }); g.wash(scr, "#e8eef7", { alpha: 0.95, seed: 551, dx: 0, dy: 0, shrink: 1, rim: false }); g.form(oval(130, -298, 20, 18, 10), SKIN, SKIN_SH, { seed: 552 }); });
  g.group("ink", () => { g.pen(phone, { closed: true, w: 4.2, seed: 553 }); g.pen(turn(line([136, -360], [166, -356]), 150, -350, 8), { w: 3, seed: 554, opacity: 0.45, retrace: false }); g.pen(oval(130, -298, 20, 18, 10), { closed: true, w: 4, seed: 555 }); });
  const hc: P = [0, -500 + breathe];
  const head = oval(hc[0], hc[1], 84, 90, 16);
  g.group("paint", () => { [-1, 1].forEach((s) => g.form(oval(s * 86, hc[1] + 6, 14, 22, 9), SKIN, SKIN_SH, { seed: 560 + s })); g.form(head, SKIN, SKIN_SH, { seed: 562, light: [-9, -10], hi: [-36, hc[1] - 40, 16, 8, -28] }); });
  g.group("ink", () => { [-1, 1].forEach((s) => g.pen(oval(s * 86, hc[1] + 6, 14, 22, 9), { closed: true, w: 3.8, seed: 563 + s })); g.pen(head, { closed: true, w: 5.6, seed: 566, wobble: 0.9, taper: 0.6 }); });
  const beard: P[] = [[-70, hc[1] + 30], [-40, hc[1] + 70], [0, hc[1] + 84], [40, hc[1] + 70], [70, hc[1] + 30], [76, hc[1] + 130], [58, -300], [70, -150], [52, -40], [96, -6], [130, 4], [70, 8], [10, -10], [-20, 6], [-90, 8], [-60, -14], [-48, -150], [-62, -300], [-76, hc[1] + 130]];
  g.group("paint", () => g.form(beard, BEARD, BEARD_SH, { seed: 570, light: [-5, -6] }));
  g.group("ink", () => {
    g.pen(beard, { closed: true, w: 5, seed: 571, wobble: 1.2, taper: 0.6 });
    for (let i = 0; i < 9; i++) { const x = -44 + i * 11, r = rng(580 + i); g.pen([[x, hc[1] + 96], [x + (r() - 0.5) * 30, -330], [x + (r() - 0.5) * 34, -150 - r() * 60]], { w: 2.4, color: BEARD_SH, seed: 590 + i, opacity: 0.55, retrace: false }); }
    g.pen(arc(0, hc[1] + 66, 24, 14, 1.15 * Math.PI, 1.85 * Math.PI, 6), { w: 3.8, seed: 600 });
  });
  g.group("paint", () => g.wash([[-82, hc[1] - 40], [-60, hc[1] - 92], [-10, hc[1] - 104], [44, hc[1] - 96], [84, hc[1] - 44], [50, hc[1] - 62], [10, hc[1] - 54], [-30, hc[1] - 66]], HAIR, { alpha: 0.85, seed: 610 }));
  g.group("ink", () => { for (let i = 0; i < 8; i++) { const a = -2.7 + i * 0.22; g.pen([[Math.cos(a) * 80, hc[1] + Math.sin(a) * 86], [Math.cos(a) * 104, hc[1] + Math.sin(a) * 104 - 8], [Math.cos(a + 0.1) * 92, hc[1] + Math.sin(a + 0.1) * 118]], { w: 3.4, color: "#4f3f36", seed: 620 + i, wobble: 0.5, retrace: false }); } });
  g.group("ink", () => {
    [-1, 1].forEach((s, i) => { const x = s * 32, y = hc[1] - 4, k: Ctx = g.cur; g.touch(x - 14, y - 10, x + 14, y + 14); k.fillStyle = GRAPHITE; k.beginPath(); k.ellipse(x, y + 4, 7, 6, 0, 0, Math.PI * 2); k.fill(); g.pen(line([x - 16, y - 2], [x + 16, y - 2], -1), { w: 4.2, seed: 630 + i }); g.pen(arc(x, y + 14, 12, 5, 0.15 * Math.PI, 0.85 * Math.PI, 5), { w: 2.4, seed: 632 + i, opacity: 0.55, retrace: false }); g.pen(line([x - 12 * s, y - 22], [x + 14 * s, y - 16], 0), { w: 3.6, seed: 634 + i }); });
    g.pen(arc(4, hc[1] + 34, 12, 7, 1.1 * Math.PI, 1.9 * Math.PI, 6), { w: 3.2, seed: 636, opacity: 0.85, retrace: false });
  });
  g.group("paint", () => [-1, 1].forEach((s) => g.wash(oval(s * 52, hc[1] + 24, 14, 8, 8), TINT.blush, { alpha: 0.4, seed: 640 + s, dx: 0, dy: 0, shrink: 1, rim: false })));
  g.group("ink", () => g.pen([[60, hc[1] + 20], [96, hc[1] + 6], [86, hc[1] - 14], [118, hc[1] - 30]], { w: 2.6, seed: 650, opacity: 0.5, retrace: false }));
};

const plant = (g: Gfx) => {
  const pot: P[] = [[-62, -150], [62, -150], [50, 0], [-50, 0]], rim = softBox(0, -158, 140, 30, 5, 14);
  g.group("paint", () => { g.wash(oval(6, 6, 80, 10, 10), "#7d6fa8", { alpha: 0.3, seed: 701 }); g.form(pot, POT, POT_SH, { seed: 702, light: [-4, -5] }); g.form(rim, POT, POT_SH, { seed: 703 }); });
  g.group("ink", () => { g.pen(pot, { closed: true, w: 4.6, seed: 704 }); g.pen(rim, { closed: true, w: 4.4, seed: 705 }); });
  const stems: P[][] = [[[0, -170], [6, -260], [-30, -300], [-70, -270]], [[14, -170], [40, -240], [86, -246], [104, -200]], [[-10, -170], [-16, -220], [-44, -232]]];
  stems.forEach((s, i) => { g.group("ink", () => g.pen(s, { w: 4, color: "#8a7a52", seed: 710 + i, wobble: 0.6 })); const e = s[s.length - 1], leaf = turn(oval(e[0], e[1] + 16, 12, 26, 9), e[0], e[1], i === 1 ? -20 : 20); g.group("paint", () => g.form(leaf, DRY, DRY_SH, { seed: 720 + i })); g.group("ink", () => g.pen(leaf, { closed: true, w: 3.2, seed: 730 + i })); });
  const fallen = turn(oval(150, -6, 26, 10, 9), 150, -6, 12);
  g.group("paint", () => g.form(fallen, DRY, DRY_SH, { seed: 740 })); g.group("ink", () => g.pen(fallen, { closed: true, w: 3, seed: 741 }));
};

// cobweb in the top-right corner of the wall
const cobweb = (g: Gfx, x: number, y: number, s: number) => {
  g.group("ink", () => {
    const ang = [0.0, 0.4, 0.8, 1.2, 1.57].map((a) => Math.PI / 2 + a); // pointing down-left from the corner
    ang.forEach((a, i) => g.pen(line([x, y], [x + Math.cos(a) * s, y + Math.sin(a) * s], 1), { w: 2, seed: 800 + i, opacity: 0.55, retrace: false }));
    [0.35, 0.62, 0.9].forEach((k, j) => g.pen(ang.map((a) => [x + Math.cos(a) * s * k, y + Math.sin(a) * s * k] as P), { w: 1.8, seed: 810 + j, opacity: 0.5, retrace: false }));
    const sx = x - s * 0.42, sy = y + s * 0.9;
    g.pen(line([sx, y + s * 0.3], [sx, sy]), { w: 1.6, seed: 820, opacity: 0.6, retrace: false });
    const k: Ctx = g.cur; g.touch(sx - 10, sy - 10, sx + 10, sy + 10); k.fillStyle = GRAPHITE; k.beginPath(); k.arc(sx, sy, 6, 0, Math.PI * 2); k.fill();
  });
};

const drawDay74 = (ctx: Ctx, frame: number, env: Env) => {
  const g = new Gfx(ctx, env, frame, PENCIL), W = env.W, H = env.H;
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0); ctx.fillStyle = "#fbf6ea"; ctx.fillRect(0, 0, W, H);
  g.group("paint", () => {
    g.wash([[56, 150], [400, 136], [760, 150], [1028, 140], [1030, 700], [1022, 1300], [1030, 1540], [700, 1552], [360, 1540], [50, 1550], [44, 1100], [52, 600]], "#e9e2f2", { alpha: 0.55, seed: 2 });
    g.wash(oval(540, 640, 420, 380, 12), "#f6e3c9", { alpha: 0.42, seed: 3 });
    g.wash([[40, 1520], [360, 1500], [720, 1512], [1040, 1498], [1036, 1700], [520, 1716], [44, 1704]], "#e6cfae", { alpha: 0.62, seed: 4 });
    g.wash([[60, 1540], [400, 1528], [700, 1536], [700, 1560], [380, 1570], [70, 1566]], "#c9ad86", { alpha: 0.35, seed: 5 });
  });
  g.group("ink", () => { g.pen([[44, 1512], [360, 1498], [720, 1510], [1040, 1496]], { w: 4.6, seed: 6, opacity: 0.7 }); g.pen(turn(oval(540, 640, 360, 300, 12), 540, 640, 3), { closed: true, w: 1.6, color: "#8d90a6", seed: 7, opacity: 0.4, wobble: 3 }); });
  calendar(g, 33);
  g.group("ink", () => { const lap = oval(540, 650, 370, 330, 44); for (let i = 0; i < lap.length; i += 2) g.pen(line(lap[i], lap[(i + 1) % lap.length]), { w: 3.2, color: "#7d6fa8", seed: 900 + i, opacity: 0.6, retrace: false }); });
  g.push(812, 958, 0.92); snail(g, frame); g.pop();
  cobweb(g, 1028, 150, 120);
  g.push(330, 1530, 1); creator(g, frame); g.pop();
  g.push(820, 1530, 1); plant(g); g.pop();
  g.group("paint", () => { const c = g.cur, r = rng(41); for (let i = 0; i < 40; i++) { const x = 120 + r() * 840, y = 900 + r() * 520; g.touch(x - 4, y - 4, x + 4, y + 4); c.globalAlpha = 0.35 + r() * 0.3; c.fillStyle = "#b8a6d6"; c.beginPath(); c.arc(x, y, 1 + r() * 2.4, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; });
  g.paper("paper", 0.13); g.vignette("rgba(90,60,80,0.12)"); g.paper("coldpress", 0.2);
};

// ───────────────────────── "The Two Doors" ─────────────────────────
// Same offer, two creators. A said yes at once; B asked 3 things first.
// Twist frame (months later): top, A chases the runaway fee through a maze; bottom, B in a hammock as a coin drops in a jar.
const A_SHIRT = "#9cbfe3", A_SHIRT_SH = "#5f86b5", B_SHIRT = "#a9cfa6", B_SHIRT_SH = "#6f9b6a";
const HEDGE = "#9cc79a", HEDGE_SH = "#5f8f62", JAR = "#dfeaf3", COIN = "#e8d9a8", COIN_SH = "#b9a56a";

type Face = "panic" | "calm";
const head = (g: Gfx, c: P, r: number, face: Face, seed: number, hair: string) => {
  const h = oval(c[0], c[1], r, r * 1.06, 16);
  g.group("paint", () => { [-1, 1].forEach((s) => g.form(oval(c[0] + s * r * 1.02, c[1] + 6, r * 0.17, r * 0.26, 9), SKIN, SKIN_SH, { seed: seed + s })); g.form(h, SKIN, SKIN_SH, { seed: seed + 2, light: [-8, -9], hi: [c[0] - r * 0.4, c[1] - r * 0.45, r * 0.2, r * 0.1, -28] }); g.wash([[c[0] - r, c[1] - r * 0.3], [c[0] - r * 0.7, c[1] - r * 1.05], [c[0], c[1] - r * 1.2], [c[0] + r * 0.7, c[1] - r * 1.05], [c[0] + r, c[1] - r * 0.3], [c[0] + r * 0.4, c[1] - r * 0.7], [c[0] - r * 0.3, c[1] - r * 0.72]], hair, { alpha: 0.9, seed: seed + 3 }); });
  g.group("ink", () => {
    [-1, 1].forEach((s) => g.pen(oval(c[0] + s * r * 1.02, c[1] + 6, r * 0.17, r * 0.26, 9), { closed: true, w: 3.6, seed: seed + 4 + s })); g.pen(h, { closed: true, w: 5.4, seed: seed + 7, wobble: 0.9, taper: 0.6 });
    const k: Ctx = g.cur;
    [-1, 1].forEach((s, i) => {
      const x = c[0] + s * r * 0.38, y = c[1] - r * 0.04;
      if (face === "panic") { g.pen(oval(x, y, r * 0.17, r * 0.2, 10), { closed: true, w: 3.2, seed: seed + 10 + i }); g.touch(x - 10, y - 10, x + 10, y + 10); k.fillStyle = GRAPHITE; k.beginPath(); k.arc(x + s * 2, y + 2, r * 0.07, 0, Math.PI * 2); k.fill(); g.pen(line([x - s * r * 0.2, y - r * 0.32], [x + s * r * 0.14, y - r * 0.4], 0), { w: 3.6, seed: seed + 12 + i }); }
      else { g.pen(arc(x, y - 2, r * 0.17, r * 0.1, 0.1 * Math.PI, 0.9 * Math.PI, 6), { w: 3.6, seed: seed + 10 + i }); g.pen(arc(x, y - r * 0.3, r * 0.16, r * 0.06, 1.15 * Math.PI, 1.85 * Math.PI, 5), { w: 3.2, seed: seed + 12 + i }); }
    });
    if (face === "panic") { const m = oval(c[0] + 2, c[1] + r * 0.5, r * 0.16, r * 0.2, 10); g.pen(m, { closed: true, w: 3.6, seed: seed + 14 }); g.touch(c[0] - 20, c[1] + r * 0.3, c[0] + 20, c[1] + r * 0.7); k.fillStyle = "#7a3b48"; k.globalAlpha = 0.85; k.beginPath(); k.ellipse(c[0] + 2, c[1] + r * 0.52, r * 0.12, r * 0.15, 0, 0, Math.PI * 2); k.fill(); k.globalAlpha = 1; }
    else g.pen(arc(c[0], c[1] + r * 0.36, r * 0.26, r * 0.18, 0.12 * Math.PI, 0.88 * Math.PI, 7), { w: 3.6, seed: seed + 14 });
  });
  g.group("paint", () => [-1, 1].forEach((s) => g.wash(oval(c[0] + s * r * 0.62, c[1] + r * 0.28, r * 0.17, r * 0.1, 8), TINT.blush, { alpha: 0.5, seed: seed + 20 + s, dx: 0, dy: 0, shrink: 1, rim: false })));
};
const handAt = (g: Gfx, c: P, seed: number) => { g.group("paint", () => g.form(oval(c[0], c[1], 17, 15, 10), SKIN, SKIN_SH, { seed })); g.group("ink", () => g.pen(oval(c[0], c[1], 17, 15, 10), { closed: true, w: 3.8, seed: seed + 1 })); };
const shoeAt = (g: Gfx, c: P, dir: number, seed: number) => { const s: P[] = [[c[0] - 22 * dir, c[1] - 9], [c[0] + 4 * dir, c[1] - 15], [c[0] + 32 * dir, c[1] - 4], [c[0] + 33 * dir, c[1] + 9], [c[0] - 24 * dir, c[1] + 10]]; g.group("paint", () => g.form(s, "#e9a3ad", "#c46d7e", { seed })); g.group("ink", () => g.pen(s, { closed: true, w: 4, seed: seed + 1 })); };

// A: running flat out to the right, ground at y=0
const runnerA = (g: Gfx, frame: number) => {
  const bob = Math.abs(Math.sin(frame * 0.5)) * -10;
  const hip: P = [0, -170 + bob], neck: P = [40, -300 + bob];
  limb(g, hip, [-96, -40], -16, 19, "#8aa3c9", "#566f99", 1010); shoeAt(g, [-110, -28], -1, 1014);
  limb(g, [neck[0] - 8, neck[1] + 20], [-60, -250 + bob], 14, 15, A_SHIRT, A_SHIRT_SH, 1016); handAt(g, [-66, -250 + bob], 1019);
  const torso = tube([neck, [22, -236 + bob], hip], 46, 40, true);
  g.group("paint", () => g.form(torso, A_SHIRT, A_SHIRT_SH, { seed: 1020, light: [-6, -7] })); g.group("ink", () => { g.pen(torso, { closed: true, w: 5.2, seed: 1021, wobble: 0.8, taper: 0.6 }); g.hatch(30, -210 + bob, 34, { n: 5, len: 18, angle: -0.9, seed: 1022, opacity: 0.35 }); });
  limb(g, hip, [96, -64], 18, 19, "#8aa3c9", "#566f99", 1024); limb(g, [96, -64], [78, -8], -6, 16, "#8aa3c9", "#566f99", 1027); shoeAt(g, [92, -6], 1, 1030);
  limb(g, [neck[0] + 6, neck[1] + 24], [150, -300 + bob], -14, 15, A_SHIRT, A_SHIRT_SH, 1032); handAt(g, [160, -304 + bob], 1035);
  head(g, [76, -392 + bob], 66, "panic", 1040, HAIR);
  // sweat and speed
  g.group("paint", () => [[-6, -440], [-26, -404]].forEach(([x, y], i) => g.form(turn([[x, y + bob - 16], [x + 8, y + bob], [x, y + bob + 8], [x - 8, y + bob]], x, y + bob, -20), "#cfe3f5", "#7fa7d1", { seed: 1060 + i })));
  g.group("ink", () => { [[-6, -440], [-26, -404]].forEach(([x, y], i) => g.pen(turn([[x, y + bob - 16], [x + 8, y + bob], [x, y + bob + 8], [x - 8, y + bob]], x, y + bob, -20), { closed: true, w: 2.4, seed: 1062 + i })); [[-150, -300], [-170, -230], [-140, -160]].forEach(([x, y], i) => g.pen(line([x, y], [x - 70, y + 4], 2), { w: 3, seed: 1066 + i, opacity: 0.55, retrace: false })); });
  g.group("paint", () => [[-140, -6, 26], [-180, -14, 18], [-210, -4, 12]].forEach(([x, y, r], i) => g.wash(oval(x, y, r, r * 0.7, 9), "#d8ccb6", { alpha: 0.7, seed: 1070 + i })));
};

// the runaway fee: a money sack on little legs, looking back with a grin
const runawayBag = (g: Gfx, frame: number) => {
  const step = Math.sin(frame * 0.6) * 12, bob = Math.abs(Math.sin(frame * 0.6)) * -8;
  [[-16, step], [18, -step]].forEach(([x, d], i) => g.group("ink", () => { g.pen(line([x, -36 + bob], [x + d, -4], i ? 3 : -3), { w: 4.4, seed: 1100 + i }); g.pen(oval(x + d + 6, -2, 11, 6, 8), { closed: true, w: 3.6, seed: 1102 + i }); }));
  const bag: P[] = [[-46, -30], [-64, -80], [-56, -128], [-30, -148], [8, -148], [34, -128], [42, -80], [26, -30]].map(([x, y]) => [x, y + bob] as P);
  g.group("paint", () => { g.wash(oval(-8, 4, 60, 9, 10), "#5f6f5a", { alpha: 0.25, seed: 1104 }); g.form(bag, BAG, BAG_SH, { seed: 1105, light: [-4, -5], hi: [-40, -118 + bob, 10, 6, -20] }); g.form(oval(-11, -160 + bob, 22, 11, 9), BAG, BAG_SH, { seed: 1106 }); });
  g.group("ink", () => {
    g.pen(bag, { closed: true, w: 4.8, seed: 1107, wobble: 0.6, taper: 0.5 }); g.pen(oval(-11, -160 + bob, 22, 11, 9), { closed: true, w: 3.6, seed: 1108 }); g.pen(line([-32, -148 + bob], [10, -148 + bob], 2), { w: 3.6, seed: 1109, color: "#6f5f8f" });
    const k: Ctx = g.cur; [[-42, -108], [-20, -110]].forEach(([x, y]) => { g.touch(x - 8, y - 8 + bob, x + 8, y + 8 + bob); k.fillStyle = GRAPHITE; k.beginPath(); k.ellipse(x - 3, y + bob, 4.5, 6, 0, 0, Math.PI * 2); k.fill(); });
    g.pen(arc(-30, -96 + bob, 14, 9, 0.1 * Math.PI, 0.9 * Math.PI, 6), { w: 3.2, seed: 1112, retrace: false });
    g.pen(line([30, -86 + bob], [74, -110 + bob], -6), { w: 4, seed: 1113 }); g.pen(oval(78, -112 + bob, 9, 9, 8), { closed: true, w: 3.4, seed: 1114 });
    [[86, -60], [96, -96], [80, -130]].forEach(([x, y], i) => g.pen(line([x, y + bob], [x + 46, y + bob - 2], 2), { w: 2.8, seed: 1115 + i, opacity: 0.5, retrace: false }));
  });
  letter(g, "$", -26, -96 + bob, 46, 1110, "#3f6b3c", 5.5); // so it reads as money at a glance
};

const hedge = (g: Gfx, x0: number, x1: number, top: number, base: number, seed: number) => {
  const pts: P[] = [[x0, base], [x0 - 4, top + 20], [x0 + 18, top], [(x0 + x1) / 2, top - 10], [x1 - 18, top + 2], [x1 + 4, top + 22], [x1, base]];
  g.group("paint", () => g.form(pts, HEDGE, HEDGE_SH, { seed, light: [-6, -7] }));
  g.group("ink", () => { g.pen(pts, { closed: true, w: 4.6, seed: seed + 1, wobble: 1.2 }); const r = rng(seed + 2); for (let i = 0; i < Math.floor((x1 - x0) / 34); i++) { const x = x0 + 16 + r() * (x1 - x0 - 32), y = top + 26 + r() * (base - top - 50); g.pen(arc(x, y, 12, 8, 1.1 * Math.PI, 1.9 * Math.PI, 5), { w: 2.4, color: HEDGE_SH, seed: seed + 10 + i, opacity: 0.7, retrace: false }); } });
};

// B: lying in a hammock, arm behind the head, legs crossed
const hammockB = (g: Gfx, frame: number) => {
  const sway = Math.sin(frame * 0.08) * 6;
  // posts
  [[150, 1290, 1780], [830, 1290, 1780]].forEach(([x, t, b], i) => { const post = softBox(x, (t + b) / 2, 34, b - t, 8, 14); g.group("paint", () => g.form(post, "#d9bf9c", "#9c7f5c", { seed: 1200 + i })); g.group("ink", () => { g.pen(post, { closed: true, w: 4.4, seed: 1202 + i }); g.hatch(x + 6, (t + b) / 2, 20, { n: 8, len: 30, angle: -1.4, seed: 1204 + i, opacity: 0.3 }); }); });
  const L: P = [166, 1400], R: P = [814, 1400], sag = (t: number): P => [L[0] + (R[0] - L[0]) * t, L[1] + Math.sin(Math.PI * t) * 190 + sway * Math.sin(Math.PI * t)];
  const bed: P[] = [...Array.from({ length: 13 }, (_, i) => sag(i / 12)), ...Array.from({ length: 13 }, (_, i) => { const p = sag(1 - i / 12); return [p[0], p[1] - 70 * Math.sin(Math.PI * (1 - i / 12))] as P; })];
  // person lies along the hammock
  const hd: P = [300, 1430 + sway * 0.5];
  limb(g, [430, 1500 + sway], [700, 1480 + sway], -30, 22, "#8aa3c9", "#566f99", 1210); limb(g, [430, 1508 + sway], [690, 1520 + sway], -24, 22, "#8aa3c9", "#566f99", 1213);
  shoeAt(g, [716, 1468 + sway], 1, 1216); shoeAt(g, [710, 1510 + sway], 1, 1218);
  const torso = tube([[350, 1470 + sway], [400, 1500 + sway], [460, 1508 + sway]], 50, 46, true);
  g.group("paint", () => g.form(torso, B_SHIRT, B_SHIRT_SH, { seed: 1220, light: [-6, -8] })); g.group("ink", () => g.pen(torso, { closed: true, w: 5, seed: 1221, wobble: 0.8 }));
  limb(g, [360, 1450 + sway], [262, 1372 + sway], 20, 15, B_SHIRT, B_SHIRT_SH, 1222);
  head(g, hd, 58, "calm", 1230, "#5a4a40");
  handAt(g, [258, 1384 + sway], 1250);
  limb(g, [390, 1474 + sway], [470, 1450 + sway], -10, 15, B_SHIRT, B_SHIRT_SH, 1252); handAt(g, [478, 1450 + sway], 1255);
  // hammock net over the body's lower half
  g.group("paint", () => g.wash(bed, "#c7b3e0", { alpha: 0.75, seed: 1260 }));
  g.group("ink", () => { g.pen(bed, { closed: true, w: 4.8, seed: 1261, wobble: 0.7 }); for (let i = 1; i < 12; i++) { const p = sag(i / 12); g.pen(line([p[0], p[1]], [p[0], p[1] - 66 * Math.sin(Math.PI * i / 12)]), { w: 2, color: "#8f7bb0", seed: 1262 + i, opacity: 0.6, retrace: false }); } g.pen(line([150, 1330], L, 4), { w: 3.6, seed: 1280 }); g.pen(line([830, 1330], R, -4), { w: 3.6, seed: 1281 }); });
  // zzz-free contentment: a little hum line
  g.group("ink", () => g.pen([[330, 1350], [350, 1330], [370, 1344], [392, 1322]], { w: 2.6, seed: 1290, opacity: 0.55, retrace: false }));
};

const COINS: P[] = [[938, 1578], [984, 1578], [938, 1566], [984, 1566], [960, 1554], [938, 1554], [960, 1542]];
const jarWithCoin = (g: Gfx, frame: number) => {
  // side table
  const top = softBox(960, 1600, 150, 22, 5, 12);
  g.group("paint", () => { g.form(top, "#d9bf9c", "#9c7f5c", { seed: 1300 }); g.wash(oval(960, 1784, 90, 10, 10), "#7d6f5a", { alpha: 0.25, seed: 1301 }); });
  g.group("ink", () => { g.pen(top, { closed: true, w: 4.2, seed: 1302 }); g.pen(line([910, 1612], [904, 1780]), { w: 4.2, seed: 1303 }); g.pen(line([1010, 1612], [1016, 1780]), { w: 4.2, seed: 1304 }); });
  const jar: P[] = [[910, 1590], [904, 1500], [918, 1470], [1002, 1470], [1016, 1500], [1010, 1590]];
  g.group("paint", () => { g.form(jar, JAR, "#9fb6c9", { seed: 1305, light: [-4, -6], hi: [924, 1500, 8, 26, 0] }); COINS.forEach(([x, y], i) => g.form(oval(x, y, 22, 8, 12), COIN, COIN_SH, { seed: 1306 + i })); });
  g.group("ink", () => COINS.forEach(([x, y], i) => g.pen(oval(x, y, 22, 8, 12), { closed: true, w: 2.6, seed: 1340 + i, opacity: 0.85 })));
  g.group("ink", () => { g.pen(jar, { closed: true, w: 4.4, seed: 1312 }); g.pen(oval(960, 1470, 46, 9, 10), { closed: true, w: 3.6, seed: 1313 }); });
  // the coin, mid-drop (with its $)
  const y = 1380 + ((frame * 6) % 60);
  g.group("paint", () => g.form(oval(960, y, 22, 22, 12), COIN, COIN_SH, { seed: 1320, hi: [952, y - 8, 5, 3, 0] }));
  g.group("ink", () => { g.pen(oval(960, y, 22, 22, 12), { closed: true, w: 3.8, seed: 1321 }); g.pen(oval(960, y, 13, 13, 10), { closed: true, w: 2.4, seed: 1322, opacity: 0.4 }); [[-14, -60], [0, -70], [14, -60]].forEach(([dx, dy], i) => g.pen(line([960 + dx, y + dy], [960 + dx, y + dy + 30]), { w: 2.6, seed: 1323 + i, opacity: 0.5, retrace: false })); [[-46, 1452], [52, 1446]].forEach(([dx, yy], i) => g.pen([[960 + dx - 8, yy], [960 + dx + 8, yy], [960 + dx, yy], [960 + dx, yy - 8], [960 + dx, yy + 8]], { w: 2.4, seed: 1330 + i, color: "#9b86c4", retrace: false })); });
  letter(g, "$", 952, y - 12, 24, 1335, "#8a7440", 3);
};

// A's world: a rain cloud, a lost-way signpost, the offer he signed without reading
const rainCloud = (g: Gfx, frame: number) => {
  const cl: P[] = [[110, 430], [104, 396], [140, 372], [176, 340], [236, 334], [276, 356], [318, 352], [350, 384], [344, 428]];
  g.group("paint", () => g.form(cl, "#aeb8c2", "#7d8794", { seed: 1800, light: [-5, -6] }));
  g.group("ink", () => { g.pen(cl, { closed: true, w: 4.4, seed: 1801, wobble: 1 }); for (let i = 0; i < 9; i++) { const x = 130 + i * 26, y = 446 + ((frame * 9 + i * 17) % 40); g.pen(line([x, y], [x - 6, y + 20]), { w: 2.6, color: "#6f93c4", seed: 1802 + i, opacity: 0.75, retrace: false }); } });
};
const signpost = (g: Gfx) => {
  const x = 452;
  g.group("paint", () => { g.form(softBox(x, 800, 16, 200, 4, 8), "#d9bf9c", "#9c7f5c", { seed: 1820 }); g.form([[x - 70, 726], [x + 40, 726], [x + 64, 744], [x + 40, 762], [x - 70, 762]], "#efe2c8", "#b39a72", { seed: 1821 }); g.form([[x + 70, 780], [x - 40, 780], [x - 64, 798], [x - 40, 816], [x + 70, 816]], "#efe2c8", "#b39a72", { seed: 1822 }); });
  g.group("ink", () => { g.pen(softBox(x, 800, 16, 200, 4, 8), { closed: true, w: 3.6, seed: 1823 }); g.pen([[x - 70, 726], [x + 40, 726], [x + 64, 744], [x + 40, 762], [x - 70, 762]], { closed: true, w: 3.6, seed: 1824 }); g.pen([[x + 70, 780], [x - 40, 780], [x - 64, 798], [x - 40, 816], [x + 70, 816]], { closed: true, w: 3.6, seed: 1825 }); });
  letter(g, "?", x - 16, 734, 22, 1826, GRAPHITE, 3.4); letter(g, "?", x + 2, 788, 22, 1828, GRAPHITE, 3.4);
};
const crumpledOffer = (g: Gfx) => {
  const pg = turn([[60, 760], [118, 750], [128, 800], [112, 836], [66, 840], [54, 800]], 92, 795, -14);
  g.group("paint", () => g.form(pg, TINT.white, "#cfc6b8", { seed: 1840 }));
  g.group("ink", () => { g.pen(pg, { closed: true, w: 3.6, seed: 1841, wobble: 1.6 }); [0, 1, 2].forEach((i) => g.pen(turn(line([70, 772 + i * 16], [112, 770 + i * 16]), 92, 795, -14), { w: 2, seed: 1842 + i, opacity: 0.55, retrace: false })); g.pen(turn([[104, 812], [114, 826], [124, 808]], 92, 795, -14), { w: 3, color: "#b55a6a", seed: 1846 }); });
};

// B's phone: the payment landed
const paidPhone = (g: Gfx) => {
  const ph = turn(softBox(500, 1408, 50, 86, 5, 14), 500, 1408, 10), sc = turn(softBox(500, 1408, 38, 66, 4, 12), 500, 1408, 10);
  g.group("paint", () => { g.form(ph, "#5b5560", "#2f2b33", { seed: 1860 }); g.wash(sc, "#e9f5ea", { alpha: 0.95, seed: 1861, dx: 0, dy: 0, shrink: 1, rim: false }); g.form(oval(500, 1408, 13, 13, 12), "#7cc48a", "#3f8a55", { seed: 1862 }); });
  g.group("ink", () => { g.pen(ph, { closed: true, w: 3.8, seed: 1863 }); g.pen([[493, 1408], [498, 1414], [508, 1401]], { w: 3, color: "#fffaf3", seed: 1864 }); });
  // the notification bubble pops above: coin + tick
  const bub = softBox(574, 1306, 132, 66, 6, 22);
  g.group("paint", () => { g.form(bub, TINT.white, "#d6cfc4", { seed: 1870 }); g.form(oval(544, 1306, 20, 20, 12), COIN, COIN_SH, { seed: 1871 }); g.form(oval(604, 1306, 20, 20, 12), "#7cc48a", "#3f8a55", { seed: 1872 }); });
  g.group("ink", () => { g.pen(bub, { closed: true, w: 3.6, seed: 1873 }); g.pen([[530, 1338], [518, 1366], [552, 1340]], { w: 3.4, seed: 1874 }); g.pen(oval(544, 1306, 20, 20, 12), { closed: true, w: 3, seed: 1875 }); g.pen(oval(604, 1306, 20, 20, 12), { closed: true, w: 3, seed: 1876 }); g.pen([[594, 1306], [601, 1314], [614, 1297]], { w: 3.4, color: "#fffaf3", seed: 1877 }); });
  letter(g, "$", 537, 1294, 22, 1878, "#8a7440", 3);
};

// the clipboard with 3 ticks, nailed to B's post
const clipboard = (g: Gfx) => {
  const cx = 830, cy = 1215, board = softBox(cx, cy, 160, 210, 6, 18), sheet = softBox(cx, cy + 10, 132, 172, 5, 14), clip = softBox(cx, cy - 104, 60, 24, 4, 10);
  g.group("paint", () => { g.form(board, "#d9bf9c", "#9c7f5c", { seed: 1400 }); g.form(sheet, TINT.white, "#d6cfc4", { seed: 1401 }); g.form(clip, "#b9b2c6", "#7f7892", { seed: 1402 }); });
  const ix = cx + 26, rows = [cy - 46, cy + 8, cy + 62];
  g.group("ink", () => {
    g.pen(board, { closed: true, w: 4.4, seed: 1403 }); g.pen(clip, { closed: true, w: 3.4, seed: 1404 });
    rows.forEach((y, i) => g.pen([[cx - 56, y], [cx - 44, y + 14], [cx - 18, y - 14]], { w: 5, color: "#3f8a55", seed: 1405 + i }));
    // 1 pay date: a little calendar
    const cal = softBox(ix, rows[0], 44, 38, 4, 8); g.pen(cal, { closed: true, w: 3, seed: 1410 }); g.pen(line([ix - 22, rows[0] - 8], [ix + 22, rows[0] - 8]), { w: 2.6, seed: 1411, retrace: false }); g.pen(line([ix - 8, rows[0] - 26], [ix - 8, rows[0] - 16]), { w: 2.6, seed: 1412 }); g.pen(line([ix + 8, rows[0] - 26], [ix + 8, rows[0] - 16]), { w: 2.6, seed: 1413 });
    // 2 usage: a clock (for how long)
    g.pen(oval(ix, rows[1], 20, 20, 12), { closed: true, w: 3, seed: 1414 }); g.pen([[ix, rows[1] - 12], [ix, rows[1]], [ix + 10, rows[1] + 6]], { w: 2.8, seed: 1415, retrace: false });
    // 3 deliverables: a play button (the Reel)
    g.pen(softBox(ix, rows[2], 44, 34, 4, 8), { closed: true, w: 3, seed: 1416 }); g.pen([[ix - 6, rows[2] - 9], [ix + 9, rows[2]], [ix - 6, rows[2] + 9], [ix - 6, rows[2] - 9]], { w: 2.8, seed: 1417, retrace: false });
  });
  g.group("paint", () => g.wash(softBox(ix, rows[0] + 6, 40, 22, 3, 6), TINT.sky, { alpha: 0.5, seed: 1418, dx: 0, dy: 0, shrink: 1, rim: false }));
};

const drawTwist = (ctx: Ctx, frame: number, env: Env) => {
  const g = new Gfx(ctx, env, frame, PENCIL), W = env.W, H = env.H;
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0); ctx.fillStyle = "#fbf6ea"; ctx.fillRect(0, 0, W, H);
  // two colour worlds, torn apart along the middle
  const tear = (y: number): P[] => Array.from({ length: 23 }, (_, i) => [40 + i * 45, y + (rng(77 + i)() - 0.5) * 22] as P);
  g.group("paint", () => {
    g.wash([[44, 130], [400, 118], [760, 128], [1036, 120], ...tear(960).reverse()], "#cfd8d2", { alpha: 0.7, seed: 1500 });
    g.wash(oval(700, 400, 360, 220, 12), "#b9c4c9", { alpha: 0.45, seed: 1501 });
    g.wash([...tear(990), [1036, 1830], [520, 1842], [44, 1830]], "#f8dcc4", { alpha: 0.7, seed: 1502 });
    g.wash(oval(600, 1110, 220, 170, 12), "#ffe3b8", { alpha: 0.55, seed: 1503 });
    g.wash([[40, 1780], [520, 1770], [1040, 1778], [1036, 1840], [44, 1842]], "#d9c09a", { alpha: 0.55, seed: 1504 });
  });
  g.group("ink", () => { g.pen(tear(960), { w: 3, seed: 1505, opacity: 0.6 }); g.pen(tear(990), { w: 3, seed: 1506, opacity: 0.6 }); });
  // top: the maze (cloudy), A chasing the fee
  g.group("ink", () => { const r = rng(1510); for (let i = 0; i < 5; i++) { const x = 140 + i * 190 + r() * 30, y = 300 + r() * 50; g.pen(arc(x, y, 50, 22, Math.PI, 2 * Math.PI, 7), { w: 2.6, color: "#8d96a0", seed: 1511 + i, opacity: 0.5, retrace: false }); } });
  hedge(g, 40, 360, 560, 880, 1520); hedge(g, 520, 1040, 520, 880, 1540); hedge(g, 860, 1040, 640, 900, 1560);
  g.group("ink", () => g.pen([[40, 900], [400, 892], [760, 902], [1040, 894]], { w: 4.2, seed: 1580, opacity: 0.7 }));
  rainCloud(g, frame); signpost(g); crumpledOffer(g);
  g.push(240, 910, 0.95); runnerA(g, frame); g.pop();
  g.push(700, 908, 1); runawayBag(g, frame); g.pop();
  // bottom: the sunny hammock, B relaxing, a coin dropping into the jar
  g.group("ink", () => { const sx = 600, sy = 1100; g.pen(oval(sx, sy, 46, 46, 12), { closed: true, w: 3.4, color: "#c9973a", seed: 1600, opacity: 0.8 }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.pen(line([sx + Math.cos(a) * 62, sy + Math.sin(a) * 62], [sx + Math.cos(a) * 84, sy + Math.sin(a) * 84]), { w: 2.8, color: "#c9973a", seed: 1601 + i, opacity: 0.7, retrace: false }); } });
  g.group("paint", () => g.wash(oval(600, 1100, 44, 44, 12), "#ffe9a3", { alpha: 0.6, seed: 1610 }));
  g.group("ink", () => g.pen([[40, 1782], [520, 1772], [1040, 1780]], { w: 4.2, seed: 1611, opacity: 0.7 }));
  hammockB(g, frame); paidPhone(g); clipboard(g); jarWithCoin(g, frame);
  letter(g, "MONTH 3", 330, 196, 56, 1700);
  g.paper("paper", 0.13); g.vignette("rgba(90,60,80,0.12)"); g.paper("coldpress", 0.2);
};


// ───────────────────────── "The Two Doors", sumi-e version ─────────────────────────
// Same twist frame, painted: one soft brush, five dilutions of ink, no outlines, no colour but
// cinnabar (the sun and the seal). Every mark below is one brush stroke (ctrl points, width, ink).
const SUMI_M = { nib: 1, taper: 1, pressure: 1, retrace: false, wobble: 0, rough: 0 };
type BO = Partial<Brush>;
const bs = (ctrl: P[], w: number, ink: number, seed: number, o: BO = {}): Brush => ({ ctrl, w, ink, press: [[0, 0.35], [0.12, 1], [0.85, 0.95], [1, 0.3]], load: 1, dry: 0.12, split: 0.4, bleed: 0.45, slow: [[0.02, 0.4], [0.98, 0.3]], seed, ...o });
const tf = (ox: number, oy: number, k: number) => (pts: P[]): P[] => pts.map(([x, y]) => [ox + x * k, oy + y * k] as P);
const ring = (cx: number, cy: number, rx: number, ry: number, a0 = -2.2, turns = 1.08, n = 16): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (i / n) * turns * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as P; });
const even: [number, number][] = [[0, 0.8], [0.5, 1], [1, 0.8]];
const inkWord = (out: Brush[], text: string, x: number, y: number, h: number, ink: number, w: number, seed: number) => {
  let cx = x; [...text].forEach((ch, i) => { if (ch === " ") { cx += h * 0.45; return; } (GLYPH[ch] ?? []).forEach((st, j) => out.push(bs(st.map(([u, v]) => [cx + u * h * 0.62, y + v * h] as P), w, ink, seed + i * 9 + j, { press: [[0, 0.6], [0.2, 1], [0.8, 1], [1, 0.5]], dry: 0.05 }))); cx += h * 0.72; });
};
const box = (out: Brush[], cx: number, cy: number, w: number, h: number, bw: number, ink: number, seed: number) => {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
  [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0 - bw * 0.3]]].forEach((l, i) => out.push(bs(l as P[], bw, ink, seed + i, { press: even, dry: 0.04 })));
};

const sumiStrokes = (frame: number): Brush[] => {
  const o: Brush[] = [], rr = rng(3000);
  // ── top: month 3, a rain shower over A, the hedges, A lost and chasing ──
  inkWord(o, "MONTH 3", 330, 190, 58, JIAO, 9, 3001);
  for (let i = 0; i < 5; i++) o.push(bs([[96 + i * 8, 352 + i * 14], [180 + i * 30, 330 + i * 10], [300 + i * 10, 344 + i * 12]], 46, DAN, 3010 + i, { wet: 1, bleed: 0.9, dry: 0.02 }));
  for (let i = 0; i < 26; i++) { const x = 70 + rr() * 380, y = 420 + rr() * 420 + ((frame * 14 + i * 37) % 60); o.push(bs([[x, y], [x - 16, y + 54]], 3.5, QING, 3020 + i, { press: [[0, 0.2], [0.3, 1], [1, 0.1]], bleed: 0 })); }
  // hedges: side-laid wide strokes of light ink, one breath each
  [[40, 360, 580, 880], [520, 1040, 540, 880], [860, 1040, 650, 900]].forEach(([x0, x1, t, b], h) => { for (let r = 0; r < 4; r++) { const y = t + 40 + (r * (b - t - 60)) / 3; o.push(bs([[x0 + 10, y + rr() * 12], [(x0 + x1) / 2, y - 8], [x1 - 10, y + rr() * 12]], 96, QING, 3060 + h * 10 + r, { edge: 0.6, streak: true, dry: 0.3, split: 0.7, bleed: 0.3 })); } });
  o.push(bs([[40, 902], [540, 896], [1040, 900]], 6, DAN, 3100, { streak: true, dry: 0.4 }));
  // signpost: two arrow boards pointing opposite ways, a ? on each
  o.push(bs([[452, 905], [450, 700]], 16, ZHONG, 3110));
  o.push(bs([[388, 742], [470, 740], [516, 744]], 34, DAN, 3111, { press: [[0, 0.8], [0.8, 1], [1, 0.1]] }));
  o.push(bs([[520, 798], [440, 796], [392, 800]], 34, DAN, 3112, { press: [[0, 0.8], [0.8, 1], [1, 0.1]] }));
  inkWord(o, "?", 438, 727, 26, JIAO, 4.5, 3113); inkWord(o, "?", 452, 783, 26, JIAO, 4.5, 3116);
  // the offer A signed without reading, crumpled behind him
  o.push(bs([[64, 770], [116, 754], [126, 806], [108, 840], [62, 838], [56, 790], [66, 772]], 5, ZHONG, 3120, { press: even, dry: 0.05 }));
  [0, 1, 2].forEach((i) => o.push(bs([[72, 782 + i * 16], [110, 776 + i * 16]], 3, DAN, 3121 + i, { press: even, bleed: 0 })));
  // creator A, running flat out (local coords, floor y=0)
  const a = tf(240, 910, 0.95), bob = Math.abs(Math.sin(frame * 0.5)) * -10;
  o.push(bs(a([[40, -316 + bob], [20, -240 + bob], [0, -170 + bob]]), 46, NONG, 3200));
  o.push(bs(a([[0, -170 + bob], [-50, -96], [-100, -34]]), 24, NONG, 3201)); o.push(bs(a([[-126, -26], [-92, -20]]), 20, JIAO, 3202));
  o.push(bs(a([[0, -170 + bob], [80, -84], [84, -14]]), 24, NONG, 3203)); o.push(bs(a([[78, -8], [116, -6]]), 20, JIAO, 3204));
  o.push(bs(a([[30, -300 + bob], [-20, -270 + bob], [-58, -252 + bob]]), 17, NONG, 3205));
  o.push(bs(a([[50, -300 + bob], [110, -312 + bob], [158, -306 + bob]]), 17, NONG, 3206));
  o.push(bs(a(ring(76, -392 + bob, 62, 66)), 9, NONG, 3207, { press: even, dry: 0.06 }));
  [[30, -446], [56, -460], [86, -462], [112, -448]].forEach(([x, y], i) => o.push(bs(a([[x, y + bob], [x - 10, y - 24 + bob]]), 12, JIAO, 3208 + i, { press: [[0, 1], [1, 0.1]] })));
  [[56, -398], [100, -398]].forEach(([x, y], i) => { o.push(bs(a(ring(x, y + bob, 11, 12, -2, 1.05, 10)), 3.5, JIAO, 3214 + i, { press: even, bleed: 0 })); o.push(bs(a([[x + 1, y + 1 + bob], [x + 3, y + 3 + bob]]), 8, JIAO, 3216 + i, { bleed: 0 })); });
  [[44, -426], [94, -432]].forEach(([x, y], i) => o.push(bs(a([[x - 10, y + 6 + bob], [x + 14, y - 4 + bob]]), 5, JIAO, 3218 + i, { press: even })));
  o.push(bs(a(ring(80, -350 + bob, 10, 13, -2, 1.05, 10)), 5, JIAO, 3220, { press: even }));
  [[-4, -444], [-26, -412]].forEach(([x, y], i) => o.push(bs(a([[x, y + bob], [x - 6, y + 18 + bob]]), 9, DAN, 3221 + i, { press: [[0, 0.2], [1, 1]] })));
  [[-150, -300], [-170, -230], [-140, -160]].forEach(([x, y], i) => o.push(bs(a([[x, y], [x - 80, y + 4]]), 6, QING, 3224 + i, { streak: true, dry: 0.6 })));
  // the fee: a money sack with a $ on it, running off on little legs, grinning back
  const m = tf(700, 908, 1), mb = Math.abs(Math.sin(frame * 0.6)) * -8, st = Math.sin(frame * 0.6) * 12;
  o.push(bs(m([[-16, -36 + mb], [-16 + st, -4]]), 7, NONG, 3300)); o.push(bs(m([[18, -36 + mb], [18 - st, -4]]), 7, NONG, 3301));
  o.push(bs(m([[-12, -30 + mb], [-12, -90 + mb], [-12, -138 + mb]]), 108, DAN, 3302, { press: [[0, 0.95], [0.5, 1], [0.85, 0.75], [1, 0.4]], wet: 0.4, dry: 0.02 }));
  o.push(bs(m([[-38, -150 + mb], [14, -150 + mb]]), 10, JIAO, 3303, { press: even })); o.push(bs(m([[-26, -166 + mb], [2, -162 + mb]]), 22, NONG, 3304));
  inkWord(o, "$", 674, 822 + mb, 48, JIAO, 6, 3305);
  [[-40, -116], [-16, -118]].forEach(([x, y], i) => o.push(bs(m([[x, y + mb], [x + 2, y + 4 + mb]]), 9, JIAO, 3308 + i, { bleed: 0 })));
  o.push(bs(m([[-44, -104 + mb], [-28, -96 + mb], [-10, -104 + mb]]), 4, JIAO, 3310, { press: even }));
  o.push(bs(m([[30, -90 + mb], [56, -104 + mb], [78, -114 + mb]]), 8, NONG, 3311));
  [[90, -60], [100, -96], [84, -130]].forEach(([x, y], i) => o.push(bs(m([[x, y + mb], [x + 50, y - 2 + mb]]), 5, QING, 3312 + i, { streak: true, dry: 0.6 })));
  // the torn edge between the two halves: one dry stroke
  o.push(bs([[30, 962], [300, 952], [560, 970], [820, 956], [1050, 966]], 10, DAN, 3400, { streak: true, dry: 0.5, split: 0.9 }));
  // ── bottom: B at ease in a hammock between two bamboo posts ──
  [150, 830].forEach((x, j) => [1780, 1660, 1530, 1400].forEach((y, i) => o.push(bs([[x, y], [x + 1, y - 118]], 26, ZHONG, 3410 + j * 10 + i, { press: [[0, 1.05], [0.1, 0.9], [0.9, 0.9], [1, 1.05]], slow: [[0.02, 0.6], [0.98, 0.5]] }))));
  o.push(bs([[30, 1784], [540, 1776], [1050, 1782]], 6, DAN, 3430, { streak: true, dry: 0.4 }));
  // B lying back, arm behind the head, legs crossed, phone in hand
  o.push(bs(ring(300, 1430, 54, 56), 8, NONG, 3500, { press: even, dry: 0.06 }));
  [[262, 1386], [284, 1378], [306, 1378]].forEach(([x, y], i) => o.push(bs([[x, y], [x - 14, y - 16]], 12, JIAO, 3501 + i, { press: [[0, 1], [1, 0.1]] })));
  [[282, 1428], [322, 1428]].forEach(([x, y], i) => o.push(bs([[x - 10, y], [x, y + 6], [x + 10, y]], 4, JIAO, 3505 + i, { press: even })));
  o.push(bs([[284, 1452], [302, 1464], [322, 1452]], 4.5, JIAO, 3507, { press: even }));
  o.push(bs([[352, 1446], [300, 1380], [258, 1376]], 15, NONG, 3508));
  o.push(bs([[352, 1470], [410, 1500], [462, 1508]], 46, NONG, 3509));
  o.push(bs([[448, 1500], [580, 1484], [700, 1474]], 22, ZHONG, 3510)); o.push(bs([[448, 1512], [580, 1516], [692, 1520]], 22, ZHONG, 3511));
  o.push(bs([[700, 1470], [730, 1462]], 18, JIAO, 3512)); o.push(bs([[692, 1520], [722, 1514]], 18, JIAO, 3513));
  o.push(bs([[392, 1476], [440, 1460], [478, 1448]], 15, NONG, 3514));
  // the hammock, a wet light wash, and its ropes
  const sag = (t: number): P => [166 + 648 * t, 1400 + Math.sin(Math.PI * t) * 190];
  o.push(bs(Array.from({ length: 9 }, (_, i) => sag(i / 8)), 64, DAN, 3520, { wet: 1, bleed: 0.8, dry: 0.03, press: [[0, 0.3], [0.5, 1], [1, 0.3]] }));
  o.push(bs([[150, 1330], [166, 1400]], 4, ZHONG, 3521, { press: even })); o.push(bs([[830, 1330], [814, 1400]], 4, ZHONG, 3522, { press: even }));
  // the phone: paid, a tick on its screen, and the notification above (a coin and a tick)
  box(o, 500, 1404, 44, 76, 6, JIAO, 3530);
  o.push(bs([[488, 1404], [497, 1414], [512, 1394]], 6, JIAO, 3535, { press: even }));
  o.push(bs(ring(578, 1304, 74, 36, -2.6, 1.04, 20), 5, ZHONG, 3536, { press: even }));
  o.push(bs([[540, 1336], [522, 1364], [556, 1338]], 4, ZHONG, 3537, { press: even }));
  o.push(bs(ring(548, 1304, 19, 19, -2, 1.05, 12), 4, NONG, 3538, { press: even })); inkWord(o, "$", 541, 1292, 22, JIAO, 3.6, 3539);
  o.push(bs([[594, 1304], [604, 1316], [622, 1290]], 8, JIAO, 3542, { press: even }));
  // the clipboard: 3 ticks, one per question (pay date, how long they can use it, what to make)
  box(o, 830, 1215, 160, 210, 9, ZHONG, 3550); o.push(bs([[806, 1110], [854, 1110]], 18, JIAO, 3555, { press: even }));
  const cx = 830, rows = [1169, 1223, 1277], ix = cx + 28;
  rows.forEach((y, i) => o.push(bs([[cx - 58, y], [cx - 46, y + 14], [cx - 18, y - 16]], 10, JIAO, 3556 + i, { press: [[0, 0.6], [0.4, 1], [1, 0.3]] })));
  box(o, ix, rows[0], 40, 34, 3.5, NONG, 3560); o.push(bs([[ix - 20, rows[0] - 6], [ix + 20, rows[0] - 6]], 3, NONG, 3565, { press: even })); [-8, 8].forEach((d, i) => o.push(bs([[ix + d, rows[0] - 24], [ix + d, rows[0] - 14]], 3.5, JIAO, 3566 + i, { press: even })));
  o.push(bs(ring(ix, rows[1], 18, 18, -2, 1.05, 12), 3.5, NONG, 3568, { press: even })); o.push(bs([[ix, rows[1] - 11], [ix, rows[1]], [ix + 9, rows[1] + 6]], 3.5, JIAO, 3569, { press: even }));
  box(o, ix, rows[2], 42, 32, 3.5, NONG, 3570); o.push(bs([[ix - 6, rows[2] - 9], [ix + 9, rows[2]], [ix - 6, rows[2] + 9], [ix - 6, rows[2] - 9]], 3.5, JIAO, 3575, { press: even }));
  // the jar on its stool, coins stacked, one more dropping in
  o.push(bs([[884, 1600], [1036, 1600]], 12, ZHONG, 3580)); o.push(bs([[912, 1606], [906, 1780]], 9, ZHONG, 3581)); o.push(bs([[1008, 1606], [1014, 1780]], 9, ZHONG, 3582));
  o.push(bs([[910, 1474], [904, 1540], [912, 1592], [1008, 1592], [1016, 1540], [1010, 1474]], 5, DAN, 3583, { press: even }));
  o.push(bs(ring(960, 1472, 50, 9, -3, 1.05, 14), 4, DAN, 3584, { press: even }));
  [[938, 1580], [984, 1580], [938, 1566], [984, 1566], [960, 1552], [938, 1552], [960, 1538]].forEach(([x, y], i) => o.push(bs([[x - 18, y], [x + 18, y]], 11, ZHONG, 3590 + i, { press: [[0, 0.5], [0.5, 1], [1, 0.5]], bleed: 0.2 })));
  const cy = 1380 + ((frame * 6) % 60);
  o.push(bs(ring(960, cy, 22, 22, -2, 1.05, 12), 5, NONG, 3600, { press: even })); inkWord(o, "$", 953, cy - 12, 24, JIAO, 3.6, 3601);
  [-14, 0, 14].forEach((d, i) => o.push(bs([[960 + d, cy - 62 - (i === 1 ? 8 : 0)], [960 + d, cy - 34]], 3, QING, 3605 + i, { press: even, bleed: 0 })));
  return o;
};

const sunDisc = (g: Gfx, x: number, y: number, r: number) => g.group("plain", () => {
  const k = g.cur, rg = rng(3700); g.touch(x - r - 6, y - r - 6, x + r + 6, y + r + 6); k.fillStyle = "#b8352b"; k.globalAlpha = 0.78;
  k.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, rr = r * (1 + (rg() - 0.5) * 0.03); i ? k.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : k.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } k.closePath(); k.fill(); k.globalAlpha = 1;
}, { blend: "multiply" });

const drawTwistSumi = (ctx: Ctx, frame: number, env: Env) => {
  const g = new Gfx(ctx, env, frame, SUMI_M as typeof PENCIL);
  sumiPaper(g);
  sunDisc(g, 600, 1100, 62);
  sumiStrokes(frame).forEach((b) => brush(g, b));
  sumiSeal(g, 1, { x: 940, y: 250, s: 66 });
  sumiFinish(g);
};

export const net90: Film = {
  meta: { title: "net90", W: 1080, H: 1920, fps: FPS, bpm: BPM, durationFrames: DURATION, raster: "cpu" },
  assets: { images: {} },
  // shot order is temporary: the look frame being reviewed sits at frame 0
  shots: [{ id: "twistSumi", start: 0, end: 270, draw: drawTwistSumi }, { id: "twist", start: 270, end: 570, draw: drawTwist }, { id: "day74", start: 570, end: 840, draw: drawDay74 }, { id: "fisherman", start: 840, end: 870, draw: drawFisherman }, { id: "lighthouse", start: 870, end: 900, draw: drawLighthouse }, { id: "bakery", start: 900, end: 930, draw: drawBakery }, { id: "pigeons", start: 930, end: 960, draw: drawPigeonRoof }, { id: "merge", start: 960, end: 990, draw: drawMerge }],
};
