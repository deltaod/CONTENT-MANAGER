import React from "react";
import { AbsoluteFill, Audio, Composition, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import type { Bg, Content, FloatKind } from "./cues";
import { HI } from "./content";
import { EN } from "./content-en";

/*
 * DealDock reel "Brand deal reply", motion graphics only, no character. Two voice versions share this design:
 * Hinglish (content.ts) and English (content-en.ts). makeReel() builds one composition per version.
 * 9:16, 30 fps. Timing follows the supplied Priya take. Brand chat is fictional sample data. No money amounts.
 * Edit words, timings and camera beats in the content files; backgrounds and sounds in cues.ts.
 */
const { fontFamily } = loadFont("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });
const FPS = 30;
const W = 1080;
const H = 1920;
const A = (p: string) => staticFile(`clients/dealdock/brand-deal-reply/${p}`);
const C = { ink: "#191D1B", yellow: "#F9D84A", white: "#FFFFFF", purple: "#6B3FD1", red: "#FF4D5A", green: "#2BD47D", grey: "#8A9196" };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p); };
const easeOut = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const backOut = (v: number) => { const p = clamp(v); const s = 2.2; return 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2); };
const ramp = (t: number, a: number, d: number) => ease((t - a) / d);
const pop = (t: number, a: number, d = 0.35) => backOut((t - a) / d);
const on = (t: number, a: number, b: number) => t >= a && t < b;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const linearShown = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/* ------------------------------------------------------------------ themes */
type Theme = { bg: string; bg2: string; fg: string; hl: string; hlFg: string; float: string; pattern: "dots" | "rays" | "rings" | "grid" | "stripes" | "blobs" | "sky" };
const THEMES: Record<Bg, Theme> = {
  ink: { bg: C.ink, bg2: "#2E3436", fg: C.white, hl: C.yellow, hlFg: C.ink, float: C.yellow, pattern: "dots" },
  yellow: { bg: C.yellow, bg2: "#FFE88A", fg: C.ink, hl: C.ink, hlFg: C.yellow, float: C.ink, pattern: "rays" },
  purple: { bg: "#5530C2", bg2: "#7E58EE", fg: C.white, hl: C.yellow, hlFg: C.ink, float: C.white, pattern: "rings" },
  white: { bg: "#F3EFE6", bg2: C.white, fg: C.ink, hl: C.purple, hlFg: C.white, float: C.purple, pattern: "grid" },
  red: { bg: C.red, bg2: "#FF7C86", fg: C.white, hl: C.ink, hlFg: C.white, float: C.white, pattern: "stripes" },
  green: { bg: C.green, bg2: "#7DF2B4", fg: C.ink, hl: C.ink, hlFg: C.white, float: C.ink, pattern: "rays" },
  pink: { bg: "#FF8FB1", bg2: "#FFC6D7", fg: C.ink, hl: C.ink, hlFg: C.white, float: C.white, pattern: "blobs" },
  grey: { bg: "#353A3C", bg2: "#4D5355", fg: C.white, hl: "#D4D8DA", hlFg: C.ink, float: "#A9AFB2", pattern: "dots" },
  sky: { bg: "#20306E", bg2: "#7EC8FF", fg: C.white, hl: C.yellow, hlFg: C.ink, float: C.white, pattern: "sky" },
};
function makeReel(K: Content) {
const { TX, T, M, SCENES, IMPACTS, SFX } = K;
const sceneIndex = (t: number) => { let i = 0; while (i + 1 < SCENES.length && SCENES[i + 1].at <= t) i++; return i; };
const themeAt = (t: number) => THEMES[SCENES[sceneIndex(t)].bg];

const Pattern: React.FC<{ th: Theme; t: number }> = ({ th, t }) => {
  switch (th.pattern) {
    case "dots":
      return <AbsoluteFill style={{ backgroundImage: `radial-gradient(${th.float}33 4px, transparent 4px)`, backgroundSize: "84px 84px", backgroundPosition: `${(t * 3) % 84}px ${(t * 8) % 84}px` }} />;
    case "rays":
      return (
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <g transform={`translate(540 860) rotate(${t * 2.5})`}>
            {Array.from({ length: 18 }, (_, i) => <path key={i} d="M0 0 L2400 -210 L2400 210 Z" transform={`rotate(${i * 20})`} fill={th.bg2} opacity={0.35} />)}
          </g>
        </svg>
      );
    case "rings":
      return (
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {Array.from({ length: 7 }, (_, k) => { const r = 160 + k * 230 + Math.sin(t * 0.4) * 12; return <circle key={k} cx={540} cy={900} r={r} fill="none" stroke={th.bg2} strokeWidth={26} opacity={0.22} />; })}
        </svg>
      );
    case "grid":
      return <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.purple}1c 3px, transparent 3px), linear-gradient(90deg, ${C.purple}1c 3px, transparent 3px)`, backgroundSize: "108px 108px", backgroundPosition: `${(t * 6) % 108}px ${(t * 6) % 108}px` }} />;
    case "stripes":
      return <AbsoluteFill style={{ backgroundImage: `repeating-linear-gradient(45deg, ${th.bg2}88 0 60px, transparent 60px 120px)`, backgroundPosition: `${(t * 25) % 170}px 0` }} />;
    case "blobs":
      return (
        <AbsoluteFill>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", width: 900, height: 900, borderRadius: 450, left: 540 - 450 + Math.sin(t * 0.22 + i * 1.7) * 420, top: 960 - 450 + Math.cos(t * 0.18 + i * 2.3) * 700, background: `radial-gradient(circle, ${i % 2 ? th.bg2 : "#FF6E9B"} 0%, transparent 65%)` }} />
          ))}
        </AbsoluteFill>
      );
    case "sky": {
      // day and night cycle: one day per M.dayFlip seconds for 4 days, then daylight
      const lt = Math.max(0, t - M.flipStart);
      const ph = lt < M.dayFlip * 4 ? (lt / M.dayFlip) % 1 : 0.5;
      const day = Math.sin(Math.PI * ph);
      const top = `rgb(${lerp(14, 70, day)},${lerp(20, 150, day)},${lerp(60, 240, day)})`;
      const bot = `rgb(${lerp(50, 255, day)},${lerp(40, 200, day)},${lerp(110, 150, day)})`;
      const ang = Math.PI * (1 - ph);
      return (
        <AbsoluteFill style={{ background: `linear-gradient(${top}, ${bot})` }}>
          <div style={{ position: "absolute", left: 540 + Math.cos(ang) * 520 - 90, top: 1250 - Math.sin(ang) * 820 - 90, width: 180, height: 180, borderRadius: 90, background: day > 0.3 ? "#FFE27A" : "#F2F4FF", boxShadow: `0 0 120px ${day > 0.3 ? "#FFD34D" : "#AEB8FF"}` }} />
          {day < 0.4 && Array.from({ length: 40 }, (_, i) => <div key={i} style={{ position: "absolute", left: rnd(i) * W, top: rnd(i + 50) * 1100, width: 6, height: 6, borderRadius: 3, background: C.white, opacity: (0.4 - day) * 2 }} />)}
          <div style={{ position: "absolute", left: -100, right: -100, bottom: -200, height: 640, borderRadius: "50%", background: `rgb(${lerp(20, 40, day)},${lerp(40, 160, day)},${lerp(40, 90, day)})` }} />
        </AbsoluteFill>
      );
    }
  }
};

const BgLayer: React.FC<{ th: Theme; t: number }> = ({ th, t }) => (
  <AbsoluteFill style={{ background: th.pattern === "sky" ? th.bg : `radial-gradient(circle at 50% ${40 + Math.sin(t / 4) * 3}%, ${th.bg2} 0%, ${th.bg} 70%)` }}>
    <Pattern th={th} t={t} />
  </AbsoluteFill>
);

const WIPE = 0.45;
const Backdrop: React.FC<{ t: number }> = ({ t }) => {
  const i = sceneIndex(t);
  const s = SCENES[i];
  const th = THEMES[s.bg];
  const p = (t - s.at) / WIPE;
  if (i === 0 || p >= 1 || s.wipe === "cut") return <BgLayer th={th} t={t} />;
  const prev = THEMES[SCENES[i - 1].bg];
  const e = easeOut(p);
  const cx = s.x ?? 540;
  const cy = s.y ?? 960;
  let clip = "none";
  let extra: React.ReactNode = null;
  let scale = 1;
  switch (s.wipe) {
    case "circle": clip = `circle(${e * 2300}px at ${cx}px ${cy}px)`; break;
    case "slide": clip = `polygon(${lerp(130, -30, e)}% 0, 130% 0, 130% 100%, ${lerp(130, -30, e) + 30}% 100%)`; break;
    case "zoom": clip = `inset(${(1 - e) * 50}% ${(1 - e) * 50}% round ${(1 - e) * 200}px)`; scale = lerp(1.4, 1, e); break;
    case "bars": {
      clip = p < 0.5 ? "inset(0 0 100% 0)" : "none";
      extra = Array.from({ length: 6 }, (_, k) => {
        const q = clamp((p - k * 0.05) / 0.7);
        const y = q < 0.5 ? lerp(100, 0, easeOut(q * 2)) : lerp(0, -100, ease((q - 0.5) * 2));
        return <div key={k} style={{ position: "absolute", left: (k * W) / 6, width: W / 6 + 2, top: 0, height: H, background: k % 2 ? th.hl : th.bg2, transform: `translateY(${y}%)` }} />;
      });
      break;
    }
    case "glitch": {
      clip = "none";
      extra = p < 0.6 ? Array.from({ length: 7 }, (_, k) => (
        <div key={k} style={{ position: "absolute", left: (rnd(k + Math.floor(t * 30)) - 0.5) * 200, top: rnd(k * 3 + Math.floor(t * 30)) * H, width: W * 1.2, height: 30 + rnd(k + 9) * 120, background: k % 2 ? "#00F0FF" : "#FF2BD6", opacity: 0.55, mixBlendMode: "screen" }} />
      )) : null;
      break;
    }
  }
  return (
    <AbsoluteFill>
      <BgLayer th={prev} t={t} />
      <AbsoluteFill style={{ clipPath: clip, transform: `scale(${scale})` }}><BgLayer th={th} t={t} /></AbsoluteFill>
      {extra}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------- icons */
type IconKind = FloatKind | "reel" | "story" | "post" | "deal" | "stop" | "warn" | "funnel";
const Icon: React.FC<{ kind: IconKind; size?: number; color?: string; fill?: string }> = ({ kind, size = 140, color = C.ink, fill = "none" }) => {
  const s = { width: size, height: size, display: "block" };
  const sw = 9;
  const k = { fill: "none", stroke: color, strokeWidth: sw, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "reel": return <svg viewBox="0 0 100 100" style={s}><rect x="10" y="10" width="80" height="80" rx="22" {...k} /><polygon points="42,38 64,50 42,62" fill={color} /><line x1="10" y1="30" x2="90" y2="30" {...k} strokeWidth={6} /></svg>;
    case "story": return <svg viewBox="0 0 100 100" style={s}><circle cx="50" cy="50" r="38" {...k} strokeDasharray="20 8" /><circle cx="50" cy="50" r="22" fill={color} /></svg>;
    case "post": return <svg viewBox="0 0 100 100" style={s}><rect x="12" y="12" width="76" height="76" rx="12" {...k} /><circle cx="36" cy="38" r="9" fill={color} /><polyline points="16,80 42,54 58,68 70,58 86,76" {...k} strokeWidth={7} /></svg>;
    case "calendar": return <svg viewBox="0 0 100 100" style={s}><rect x="10" y="18" width="80" height="72" rx="12" {...k} fill={fill} /><line x1="10" y1="40" x2="90" y2="40" {...k} /><line x1="30" y1="8" x2="30" y2="26" {...k} /><line x1="70" y1="8" x2="70" y2="26" {...k} /></svg>;
    case "clock": return <svg viewBox="0 0 100 100" style={s}><circle cx="50" cy="50" r="40" {...k} fill={fill} /><line x1="50" y1="50" x2="50" y2="24" {...k} /><line x1="50" y1="50" x2="68" y2="58" {...k} /></svg>;
    case "wallet": return <svg viewBox="0 0 100 100" style={s}><rect x="8" y="24" width="84" height="62" rx="14" {...k} fill={fill} /><rect x="58" y="44" width="34" height="22" rx="8" fill={color} /><path d="M20 24 L66 10 L72 24" {...k} /></svg>;
    case "eye": return <svg viewBox="0 0 100 100" style={s}><path d="M6 50 Q50 6 94 50 Q50 94 6 50 Z" {...k} fill={fill} /><circle cx="50" cy="50" r="15" fill={color} /></svg>;
    case "chat": return <svg viewBox="0 0 100 100" style={s}><path d="M12 18 H88 V68 H44 L24 86 V68 H12 Z" {...k} fill={fill} /><circle cx="34" cy="43" r="6" fill={color} /><circle cx="50" cy="43" r="6" fill={color} /><circle cx="66" cy="43" r="6" fill={color} /></svg>;
    case "deal": return <svg viewBox="0 0 100 100" style={s}><path d="M8 46 L28 30 L44 40 L56 30 L92 46 L74 70 L56 80 L30 68 Z" fill={C.yellow} stroke={color} strokeWidth={7} strokeLinejoin="round" /><path d="M38 52 L52 64 M46 46 L60 58 M54 42 L66 52" stroke={color} strokeWidth={6} strokeLinecap="round" /></svg>;
    case "bookmark": return <svg viewBox="0 0 100 100" style={s}><path d="M24 8 H76 V92 L50 72 L24 92 Z" {...k} fill={fill} /></svg>;
    case "heart": return <svg viewBox="0 0 100 100" style={s}><path d="M50 86 C10 60 6 34 22 22 C34 13 46 20 50 30 C54 20 66 13 78 22 C94 34 90 60 50 86 Z" fill={fill === "none" ? color : fill} /></svg>;
    case "play": return <svg viewBox="0 0 100 100" style={s}><circle cx="50" cy="50" r="42" {...k} /><polygon points="40,32 70,50 40,68" fill={color} /></svg>;
    case "question": return <svg viewBox="0 0 100 100" style={s}><path d="M32 34 C32 14 68 14 68 34 C68 48 50 48 50 64" {...k} strokeWidth={13} /><circle cx="50" cy="84" r="7" fill={color} /></svg>;
    case "dot": return <svg viewBox="0 0 100 100" style={s}><circle cx="50" cy="50" r="22" fill={color} /></svg>;
    case "ring": return <svg viewBox="0 0 100 100" style={s}><circle cx="50" cy="50" r="34" {...k} strokeWidth={10} /></svg>;
    case "bell": return <svg viewBox="0 0 100 100" style={s}><path d="M24 70 C28 60 26 44 30 36 C36 22 64 22 70 36 C74 44 72 60 76 70 Z" {...k} fill={fill} /><circle cx="50" cy="80" r="7" fill={color} /></svg>;
    case "star": return <svg viewBox="0 0 100 100" style={s}><polygon points="50,6 62,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 38,38" fill={color} /></svg>;
    case "x": return <svg viewBox="0 0 100 100" style={s}><path d="M22 22 L78 78 M78 22 L22 78" {...k} strokeWidth={16} /></svg>;
    case "check": return <svg viewBox="0 0 100 100" style={s}><path d="M16 52 L40 76 L86 26" {...k} strokeWidth={14} /></svg>;
    case "plus": return <svg viewBox="0 0 100 100" style={s}><path d="M50 16 V84 M16 50 H84" {...k} strokeWidth={14} /></svg>;
    case "box": return <svg viewBox="0 0 100 100" style={s}><path d="M50 8 L90 28 V72 L50 92 L10 72 V28 Z M10 28 L50 48 L90 28 M50 48 V92" {...k} fill={fill} /></svg>;
    case "sweat": return <svg viewBox="0 0 100 100" style={s}><path d="M50 8 C66 36 78 52 78 66 C78 82 64 92 50 92 C36 92 22 82 22 66 C22 52 34 36 50 8 Z" fill="#7FD3FF" stroke={color} strokeWidth={5} /></svg>;
    case "plane": return <svg viewBox="0 0 100 100" style={s}><path d="M8 46 L92 10 L66 90 L48 58 Z M48 58 L92 10" {...k} fill={fill} strokeWidth={7} /></svg>;
    case "cloud": return <svg viewBox="0 0 100 100" style={s}><path d="M22 74 C6 74 6 52 22 50 C22 32 46 28 52 42 C60 30 82 34 80 52 C96 52 96 74 80 74 Z" fill={color} opacity={0.9} /></svg>;
    case "spark": return <svg viewBox="0 0 100 100" style={s}><path d="M50 4 C54 40 60 46 96 50 C60 54 54 60 50 96 C46 60 40 54 4 50 C40 46 46 40 50 4 Z" fill={color} /></svg>;
    case "stop": return <svg viewBox="0 0 100 100" style={s}><polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill={C.red} stroke={C.white} strokeWidth={5} /></svg>;
    case "warn": return <svg viewBox="0 0 100 100" style={s}><path d="M50 8 L94 88 H6 Z" fill={C.yellow} stroke={color} strokeWidth={6} strokeLinejoin="round" /><path d="M50 36 V60" stroke={color} strokeWidth={10} strokeLinecap="round" /><circle cx="50" cy="74" r="6" fill={color} /></svg>;
    default: return null;
  }
};

/* --------------------------------------------------------- floating layer */
const Floaters: React.FC<{ t: number }> = ({ t }) => {
  const i = sceneIndex(t);
  const s = SCENES[i];
  const th = THEMES[s.bg];
  const N = 8;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: N }, (_, k) => {
        const depth = [0.55, 0.85, 1.25][k % 3];
        const kind = s.float[k % s.float.length];
        const seed = i * 31 + k;
        const sx = rnd(seed) * (W + 120) - 60;
        const span = H + 300;
        const y = ((rnd(seed + 7) * span - (t - s.at) * 30 * depth) % span + span) % span - 150;
        const x = sx + Math.sin(t * 0.4 * depth + k) * 18;
        const size = (46 + rnd(seed + 3) * 50) * depth;
        const rot = Math.sin(t * 0.5 + k) * 6 + (rnd(seed + 5) - 0.5) * 60;
        const enter = pop(t, s.at + 0.05 + (k % 8) * 0.03, 0.4);
        return (
          <div key={k} style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${enter})`, opacity: depth < 0.7 ? 0.14 : depth < 1 ? 0.24 : 0.34, filter: depth < 0.7 ? "blur(3px)" : "none" }}>
            <Icon kind={kind} size={size} color={th.float} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- primitives */
const Words: React.FC<{ t: number; at: number; text: string; size?: number; color?: string; hl?: string[]; hlBg?: string; hlFg?: string; gap?: number; style?: React.CSSProperties }> = ({ t, at, text, size = 92, color, hl = [], hlBg, hlFg, gap = 0.07, style }) => {
  const th = themeAt(t);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${size * 0.12}px ${size * 0.26}px`, fontFamily, fontWeight: 900, fontSize: size, lineHeight: 1.05, color: color ?? th.fg, textAlign: "center", letterSpacing: -2, padding: "0 50px", ...style }}>
      {text.split(" ").map((w, i) => {
        const a = at + i * gap;
        const p = pop(t, a, 0.32);
        const isHl = hl.some((h) => h.replace(/[?!.,]/g, "").toLowerCase() === w.replace(/[?!.,]/g, "").toLowerCase());
        const sw = isHl ? ramp(t, a + 0.12, 0.25) : 0;
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", transform: `translateY(${(1 - p) * 70}px) rotate(${(1 - p) * (i % 2 ? 8 : -8)}deg) scale(${0.4 + 0.6 * p})`, opacity: clamp((t - a) * 8), color: isHl ? hlFg ?? th.hlFg : undefined, padding: isHl ? "0 18px" : 0, zIndex: 1 }}>
            {isHl && <span style={{ position: "absolute", left: 0, top: "6%", bottom: "2%", width: `${sw * 100}%`, background: hlBg ?? th.hl, borderRadius: 16, zIndex: -1 }} />}
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.white, borderRadius: 40, boxShadow: "0 30px 80px rgba(0,0,0,0.35)", color: C.ink, fontFamily, ...style }}>{children}</div>
);

const Bubble: React.FC<{ from: "brand" | "me"; text: string; shown?: number; hl?: string[]; style?: React.CSSProperties; size?: number }> = ({ from, text, shown = 1, hl = [], style, size = 38 }) => {
  const vis = text.slice(0, Math.floor(text.length * clamp(shown)));
  return (
    <div style={{ alignSelf: from === "me" ? "flex-end" : "flex-start", maxWidth: "86%", background: from === "me" ? C.purple : "#EEF0F2", color: from === "me" ? C.white : C.ink, borderRadius: 34, borderBottomRightRadius: from === "me" ? 8 : 34, borderBottomLeftRadius: from === "brand" ? 8 : 34, padding: "24px 30px", fontSize: size, fontWeight: 600, lineHeight: 1.3, fontFamily, ...style }}>
      {vis.split(/(\s+)/).map((p, i) => {
        const isHl = hl.includes(p.replace(/[?!.,]/g, "").toLowerCase());
        return <span key={i} style={isHl ? { background: C.yellow, color: C.ink, borderRadius: 10, padding: "0 6px" } : undefined}>{p}</span>;
      })}
      {shown < 1 && shown > 0 ? <span style={{ opacity: Math.floor(shown * 60) % 2 ? 1 : 0.2 }}>|</span> : null}
    </div>
  );
};

const ChatHeader: React.FC<{ name: string }> = ({ name }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 22, paddingBottom: 22, borderBottom: "2px solid #E6E8EA", marginBottom: 26 }}>
    <div style={{ width: 82, height: 82, borderRadius: 41, background: "linear-gradient(135deg,#FFB86B,#FF5E8A)", display: "grid", placeItems: "center", color: C.white, fontWeight: 900, fontSize: 40 }}>{name[0]}</div>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 38, fontWeight: 800 }}>{name}</div>
      <div style={{ fontSize: 26, color: C.grey, fontWeight: 600 }}>{TX.sample}</div>
    </div>
    <Img src={A("instagram-glyph.svg")} style={{ width: 64, height: 64 }} />
  </div>
);

const Phone: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; screen?: string }> = ({ children, style, screen = C.white }) => (
  <div style={{ position: "absolute", width: 560, height: 920, left: 260, top: 320, borderRadius: 90, background: "#0E1011", padding: 18, boxShadow: "0 50px 120px rgba(0,0,0,0.5)", ...style }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 74, background: screen, overflow: "hidden" }}>
      {children}
      <div style={{ position: "absolute", top: 18, left: "50%", width: 170, height: 44, marginLeft: -85, borderRadius: 22, background: "#0E1011" }} />
    </div>
  </div>
);

const Burst: React.FC<{ t: number; at: number; color?: string; x?: number; y?: number; n?: number }> = ({ t, at, color = C.yellow, x = 540, y = 700, n = 16 }) => {
  const p = clamp((t - at) / 0.7);
  if (p <= 0 || p >= 1) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = 80 + easeOut(p) * 460;
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * r - 10, top: y + Math.sin(a) * r - 10, width: 20 * (1 - p) + 6, height: 64 * (1 - p) + 6, background: i % 3 ? color : C.white, borderRadius: 10, transform: `rotate(${(a * 180) / Math.PI + 90}deg)`, opacity: 1 - p }} />;
      })}
    </>
  );
};

const Ripple: React.FC<{ t: number; at: number; x: number; y: number; color?: string; n?: number }> = ({ t, at, x, y, color = C.white, n = 3 }) => (
  <>
    {Array.from({ length: n }, (_, k) => {
      const p = clamp((t - at - k * 0.12) / 0.8);
      if (p <= 0 || p >= 1) return null;
      const r = 40 + easeOut(p) * 360;
      return <div key={k} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, border: `${10 * (1 - p) + 2}px solid ${color}`, opacity: 1 - p }} />;
    })}
  </>
);

const Confetti: React.FC<{ t: number; at: number; n?: number }> = ({ t, at, n = 40 }) => {
  const lt = t - at;
  if (lt < 0 || lt > 2.2) return null;
  const cols = [C.yellow, C.white, C.purple, C.red, C.ink];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const vx = (rnd(i) - 0.5) * 1500;
        const vy = -900 - rnd(i + 3) * 900;
        const x = 540 + vx * lt;
        const y = 900 + vy * lt + 1300 * lt * lt;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 22, height: 36, background: cols[i % cols.length], borderRadius: 5, transform: `rotate(${lt * 720 * (rnd(i + 8) - 0.5)}deg) scaleX(${Math.cos(lt * 12 + i)})` }} />;
      })}
    </>
  );
};

const Stamp: React.FC<{ t: number; at: number; text: string; bg: string; fg?: string; rot?: number; size?: number; shadow?: string }> = ({ t, at, text, bg, fg = C.white, rot = -7, size = 150, shadow = "rgba(0,0,0,0.3)" }) => {
  const p = clamp((t - at) / 0.22);
  const sc = p < 1 ? lerp(2.6, 1, easeOut(p)) : 1 + Math.sin(Math.PI * clamp((t - at - 0.22) / 0.2)) * -0.06;
  return (
    <div style={{ textAlign: "center", fontFamily, fontWeight: 900, fontSize: size, color: fg, transform: `scale(${sc}) rotate(${rot}deg)`, opacity: clamp((t - at) * 10) }}>
      <span style={{ background: bg, padding: "6px 46px", borderRadius: 36, boxShadow: `0 18px 0 ${shadow}`, border: `8px solid ${fg}` }}>{text}</span>
    </div>
  );
};

/* Huge numeral with echo outlines for the three questions */
const NumberSlam: React.FC<{ t: number; at: number; n: string; ask: string; askAt: number; hl: string; icon: IconKind; step: number }> = ({ t, at, n, ask, askAt, hl, icon, step }) => {
  const th = themeAt(t);
  const p = pop(t, at, 0.32);
  const ringR = 200 + easeOut((t - at) / 0.8) * 260;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <circle cx={540} cy={540} r={ringR} fill="none" stroke={th.fg} strokeWidth={14} strokeDasharray="40 30" opacity={0.25} transform={`rotate(${t * 6} 540 540)`} />
      </svg>
      <div style={{ position: "absolute", top: 270, width: "100%", display: "flex", justifyContent: "center", gap: 18, opacity: clamp((t - at) * 5) }}>
        {[1, 2, 3].map((k) => <div key={k} style={{ width: k === step ? 90 : 26, height: 26, borderRadius: 13, background: th.fg, opacity: k <= step ? 1 : 0.3 }} />)}
      </div>
      {[3, 2, 1].map((k) => (
        <div key={k} style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily, fontWeight: 900, fontSize: 400, lineHeight: 1, color: "transparent", WebkitTextStroke: `6px ${th.fg}`, opacity: 0.35 * clamp((t - at - k * 0.05) * 4) * (1 - clamp((t - at - 0.6) * 0.8)), transform: `scale(${pop(t, at + k * 0.06, 0.4) * (1 + k * 0.09)})` }}>{n}</div>
      ))}
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily, fontWeight: 900, fontSize: 400, lineHeight: 1, color: th.fg, transform: `scale(${0.3 + 0.7 * p}) rotate(${(1 - p) * -16}deg)` }}>{n}</div>
      <div style={{ position: "absolute", top: 760, width: "100%" }}><Words t={t} at={askAt} text={ask} size={TX.q1.length > 24 ? 84 : 94} hl={[hl]} /></div>
      <div style={{ position: "absolute", top: 1010, width: "100%", display: "grid", placeItems: "center" }}>
        <div style={{ width: 210, height: 210, borderRadius: 60, background: th.fg, display: "grid", placeItems: "center", transform: `scale(${pop(t, askAt + 0.45, 0.4)})` }}>
          <Icon kind={icon} size={140} color={th.bg} fill="none" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ scenes */
function Scenes({ t }: { t: number }) {
  const s: React.ReactNode[] = [];

  // 1. views pouring in on a reel
  if (on(t, T.hook, T.brandQ)) {
    const count = Math.floor(lerp(0, 124560, ease(t / 2.2)));
    s.push(
      <AbsoluteFill key="s1">
        <Phone screen="linear-gradient(160deg,#6B3FD1,#FF5E8A 60%,#F9D84A)" style={{ transform: `translateY(${(1 - pop(t, 0, 0.5)) * 1200}px) rotate(${lerp(-8, -3, ease(t / 2))}deg) scale(${lerp(0.92, 1.02, ease(t / 2.4))})` }}>
          <div style={{ position: "absolute", top: 80, left: 36, display: "flex", alignItems: "center", gap: 16, transform: `scale(${pop(t, 0.2)})` }}>
            <Img src={A("instagram-glyph.svg")} style={{ width: 66, height: 66 }} />
            <div style={{ color: C.white, fontWeight: 800, fontSize: 34 }}>Reels</div>
          </div>
          <div style={{ position: "absolute", top: 340, width: "100%", display: "grid", placeItems: "center", transform: `scale(${1 + Math.sin(t * 2.5) * 0.02})` }}><Icon kind="play" size={200} color={C.white} /></div>
          <div style={{ position: "absolute", right: 30, top: 460, display: "flex", flexDirection: "column", gap: 34, alignItems: "center" }}>
            {(["heart", "chat", "plane"] as IconKind[]).map((ic, k) => (
              <div key={ic} style={{ textAlign: "center", color: C.white, fontWeight: 800, fontSize: 26, transform: `scale(${pop(t, 0.4 + k * 0.15) * (1 + (k === 0 ? Math.abs(Math.sin(t * 9)) * 0.15 : 0))})` }}>
                <Icon kind={ic} size={78} color={C.white} />
                {Math.floor(count / [12, 160, 300][k]).toLocaleString("en-IN")}
              </div>
            ))}
          </div>
        </Phone>
        <div style={{ position: "absolute", top: 280, left: 90, right: 90, transform: `scale(${pop(t, M.viewsWord, 0.4)})` }}>
          <Card style={{ padding: "30px 40px", textAlign: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}><Icon kind="eye" size={76} color={C.purple} /><div style={{ fontSize: 40, fontWeight: 800, color: "#7B8185" }}>{TX.reelViews}</div></div>
            <div style={{ fontSize: 140, fontWeight: 900, letterSpacing: -4, lineHeight: 1.05 }}>{count.toLocaleString("en-IN")}</div>
          </Card>
        </div>
        {t > M.graph && (
          <svg width={W} height={H} style={{ position: "absolute" }}>
            <polyline points="80,1230 300,1170 470,1190 680,1090 860,1030 960,900" fill="none" stroke={C.yellow} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - ramp(t, M.graph, 0.6))} />
            <polygon points="960,900 915,918 958,950" fill={C.yellow} opacity={ramp(t, M.graph + 0.5, 0.1)} transform="scale(1)" />
          </svg>
        )}
        {Array.from({ length: 12 }, (_, i) => {
          const ph = (t * 0.9 + i * 0.083) % 1;
          return <div key={i} style={{ position: "absolute", left: 760 + Math.sin(i * 2 + t * 3) * 120, top: 1150 - ph * 800, opacity: (1 - ph) * clamp(t * 3), transform: `scale(${0.5 + ph})` }}><Icon kind="heart" size={70} color={i % 2 ? C.red : "#FF8FB1"} /></div>;
        })}
      </AbsoluteFill>,
    );
  }

  // 1b. but how will brand deals come? freeze, drain, question
  if (on(t, T.brandQ, T.refresh)) {
    const lt = t - T.brandQ;
    s.push(
      <AbsoluteFill key="s1b">
        <div style={{ filter: "grayscale(1) brightness(0.8)", opacity: 1 - ramp(t, T.brandQ + 0.6, 0.5) * 0.7 }}>
          <Phone screen="linear-gradient(160deg,#6B3FD1,#FF5E8A 60%,#F9D84A)" style={{ transform: `translateY(${easeOut(lt / 0.8) * 260}px) rotate(${-3 + easeOut(lt / 0.8) * 9}deg) scale(${1.02 - easeOut(lt / 0.8) * 0.2})` }}>
            <div style={{ position: "absolute", top: 340, width: "100%", display: "grid", placeItems: "center" }}><Icon kind="play" size={200} color={C.white} /></div>
          </Phone>
        </div>
        <div style={{ position: "absolute", top: 290, width: "100%" }}><Words t={t} at={T.brandQ + 0.1} text={TX.brandQ} size={112} hl={["brand", "deal"]} gap={0.12} /></div>
        {t >= M.qmark && (
          <div style={{ position: "absolute", top: 720, width: "100%", display: "grid", placeItems: "center", transform: `scale(${pop(t, M.qmark, 0.3)}) rotate(${Math.sin(t * 2) * 4}deg)` }}>
            <div style={{ width: 420, height: 420, borderRadius: 210, background: C.yellow, display: "grid", placeItems: "center", boxShadow: "0 30px 0 rgba(0,0,0,0.25)" }}><Icon kind="question" size={300} color={C.ink} /></div>
          </div>
        )}
        <Ripple t={t} at={M.qmark} x={540} y={930} color={C.yellow} />
      </AbsoluteFill>,
    );
  }

  // 2. refreshing an empty inbox
  if (on(t, T.refresh, T.msg)) {
    const lt = t - T.refresh;
    const pulses = M.refreshPulses.map((a) => Math.max(0, Math.sin(Math.PI * clamp((t - a) / 0.42))));
    const pull = Math.max(...pulses);
    const dead = t >= M.crickets;
    s.push(
      <AbsoluteFill key="s2">
        <div style={{ position: "absolute", top: 280, width: "100%" }}><Words t={t} at={T.refresh} text={TX.refresh} size={68} hl={["refresh", "inbox"]} gap={0.14} /></div>
        <Phone style={{ top: 430, transform: `translateX(${(1 - pop(t, T.refresh, 0.45)) * 1100}px) rotate(${pull * -2}deg)` }}>
          <div style={{ padding: "90px 40px 0", fontFamily }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Img src={A("instagram-glyph.svg")} style={{ width: 58, height: 58 }} />
              <div style={{ fontSize: 44, fontWeight: 800 }}>{TX.inboxTitle}</div>
              <div style={{ marginLeft: "auto", background: dead ? "#B5BABD" : C.red, color: C.white, fontWeight: 900, fontSize: 30, borderRadius: 24, padding: "4px 20px", transform: `rotate(${Math.sin(t * 40) * pull * 14}deg)` }}>0</div>
            </div>
            <div style={{ height: 180 * pull, display: "grid", placeItems: "center", overflow: "hidden" }}>
              <div style={{ width: 70, height: 70, borderRadius: 35, border: `10px solid ${C.purple}`, borderTopColor: "transparent", transform: `rotate(${t * 900}deg)` }} />
            </div>
            {[0, 1, 2].map((k) => <div key={k} style={{ height: 100, borderRadius: 26, background: "#F1F2F4", marginTop: 24, opacity: dead ? 0.35 : 0.8, transform: `translateY(${pull * 40}px)` }} />)}
            <div style={{ marginTop: 40, textAlign: "center", fontSize: 46, color: "#9AA0A4", fontWeight: 800, transform: `scale(${dead ? pop(t, M.crickets) * 1.15 : 1})` }}>{TX.noMessages}</div>
          </div>
        </Phone>
        {dead && (
          <div style={{ position: "absolute", top: 1110, left: lerp(-200, 1200, ramp(t, M.crickets, 1.2)), transform: `rotate(${(t - M.crickets) * 600}deg)` }}>
            <svg width={160} height={160} viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#C8A97A" strokeWidth={6} /><path d="M20 40 C40 20 70 30 80 55 M25 65 C45 45 60 70 75 30 M35 85 C40 50 70 50 65 15" stroke="#C8A97A" strokeWidth={5} fill="none" /></svg>
          </div>
        )}
        {lt < 0 ? null : null}
      </AbsoluteFill>,
    );
  }

  // 3. a brand messages
  if (on(t, T.msg, T.ask3)) {
    const open = t >= M.dmOpen;
    s.push(
      <AbsoluteFill key="s3">
        {!open ? (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 300, left: 60, right: 60, transform: `translateY(${(1 - pop(t, T.msg, 0.4)) * -600}px) translateX(${Math.sin(t * 70) * 6 * clamp(1 - (t - T.msg) * 1.5)}px)` }}>
              <Card style={{ display: "flex", alignItems: "center", gap: 26, padding: "30px 36px", borderRadius: 46 }}>
                <Img src={A("instagram-glyph.svg")} style={{ width: 90, height: 90 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 40, fontWeight: 900 }}>{TX.brandName}</div>
                  <div style={{ fontSize: 32, fontWeight: 600, color: C.grey }}>{TX.notif}</div>
                </div>
                <div style={{ fontSize: 28, color: C.grey, fontWeight: 700 }}>now</div>
              </Card>
            </div>
            <div style={{ position: "absolute", top: 680, width: "100%", display: "grid", placeItems: "center", transform: `rotate(${Math.sin(t * 18) * 22 * clamp(1.4 - (t - T.msg))}deg)`, transformOrigin: "50% 0" }}>
              <div style={{ transform: `scale(${pop(t, T.msg + 0.15, 0.4)})` }}><Icon kind="bell" size={380} color={C.yellow} fill={C.yellow} /></div>
            </div>
          </AbsoluteFill>
        ) : (
          <Card style={{ position: "absolute", left: 60, right: 60, top: 330, padding: 44, transform: `scale(${lerp(0.6, 1, pop(t, M.dmOpen, 0.4))})` }}>
            <ChatHeader name={TX.brandName} />
            <Bubble from="brand" text={TX.brandDM} size={46} />
          </Card>
        )}
        {open && Array.from({ length: 8 }, (_, i) => {
          const ph = clamp((t - M.dmOpen - i * 0.08) / 1);
          return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(i) * 460 * ph - 40, top: 950 + Math.sin(i * 1.7) * 200 * ph - ph * 300, opacity: 1 - ph }}><Icon kind="heart" size={80} color={i % 2 ? C.yellow : C.red} /></div>;
        })}
      </AbsoluteFill>,
    );
  }

  // 3b. typing INTERESTED!!! then RUKO!
  if (on(t, T.ask3, M.three)) {
    const stop = t >= M.stop;
    const typed = TX.typedReply.slice(0, Math.floor(TX.typedReply.length * clamp((t - T.ask3) / 1.0)));
    const cur = typed.slice(-1);
    const rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
    s.push(
      <AbsoluteFill key="s3b">
        <Card style={{ position: "absolute", left: 60, right: 60, top: 290, padding: 44, filter: stop ? "grayscale(0.6)" : "none", transform: `translateX(${stop ? Math.sin(t * 80) * 16 * clamp(1 - (t - M.stop) * 2) : 0}px)` }}>
          <ChatHeader name={TX.brandName} />
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <Bubble from="brand" text={TX.brandDM} size={34} />
            <Bubble from="me" text={typed} size={56} style={{ minHeight: 60, fontWeight: 900, textDecoration: stop ? "line-through" : "none" }} />
          </div>
        </Card>
        <div style={{ position: "absolute", left: 40, right: 40, top: 830, padding: 26, borderRadius: 40, background: "rgba(14,16,17,0.85)", transform: `translateY(${(1 - pop(t, T.ask3, 0.4)) * 700}px)` }}>
          {rows.map((r) => (
            <div key={r} style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 12 }}>
              {r.split("").map((ch) => {
                const lit = !stop && ch === cur;
                return <div key={ch} style={{ width: 80, height: 92, borderRadius: 16, background: lit ? C.yellow : "#3A4042", color: lit ? C.ink : C.white, fontSize: 44, fontWeight: 800, display: "grid", placeItems: "center", transform: `translateY(${lit ? 8 : 0}px) scale(${lit ? 1.18 : 1})` }}>{ch}</div>;
              })}
            </div>
          ))}
        </div>
        {stop && (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 400, width: "100%", display: "grid", placeItems: "center", transform: `scale(${pop(t, M.stop, 0.28)}) rotate(${lerp(-30, -6, ease((t - M.stop) / 0.3))}deg)` }}>
              <div style={{ position: "relative", width: 640, height: 640 }}>
                <Icon kind="stop" size={640} />
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily, fontWeight: 900, fontSize: 200, color: C.white, letterSpacing: -4 }}>{TX.stop}</div>
              </div>
            </div>
            <Burst t={t} at={M.stop} color={C.white} x={540} y={720} n={20} />
          </AbsoluteFill>
        )}
      </AbsoluteFill>,
    );
  }

  // 3c. ask these three things
  if (on(t, M.three, T.n1)) {
    const icons: IconKind[] = ["box", "calendar", "wallet"];
    s.push(
      <AbsoluteFill key="s3c">
        <div style={{ position: "absolute", top: 290, width: "100%" }}><Words t={t} at={M.three} text={TX.ask3} size={100} hl={["3"]} /></div>
        <div style={{ position: "absolute", top: 600, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 34 }}>
          {M.tiles.map((a, i) => {
            const p = pop(t, a, 0.35);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 34, background: C.white, borderRadius: 40, padding: "20px 32px", transform: `translateX(${(1 - p) * (i % 2 ? 1200 : -1200)}px) rotate(${(1 - p) * 10}deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.35)" }}>
                <div style={{ width: 130, height: 130, borderRadius: 34, background: C.yellow, display: "grid", placeItems: "center", fontFamily, fontWeight: 900, fontSize: 84, color: C.ink }}>{i + 1}</div>
                <div style={{ flex: 1, fontFamily, fontWeight: 900, fontSize: 64, color: C.ink }}>{TX.tiles[i]}</div>
                <Icon kind={icons[i]} size={100} color={C.purple} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>,
    );
  }

  // 4. number one: deliverables
  if (on(t, T.n1, T.matlab)) s.push(<NumberSlam key="s4" t={t} at={T.n1} n="01" ask={TX.q1} askAt={T.deliv} hl="Deliverables" icon="box" step={1} />);
  if (on(t, T.matlab, T.n2)) {
    const icons: IconKind[] = ["reel", "story", "post"];
    const done = t >= M.itemsDone;
    s.push(
      <AbsoluteFill key="s4b">
        <div style={{ position: "absolute", top: 280, width: "100%" }}><Words t={t} at={T.matlab} text={TX.q1More} size={100} hl={["content"]} /></div>
        <div style={{ position: "absolute", top: 540, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 40 }}>
          {M.items.map((a, i) => {
            const p = pop(t, a, 0.4);
            const ck = pop(t, M.itemsDone + i * 0.12, 0.3);
            return (
              <Card key={i} style={{ display: "flex", alignItems: "center", gap: 36, padding: "24px 44px", transform: `translateX(${(1 - p) * (i % 2 ? 1200 : -1200)}px) rotate(${(1 - p) * 8}deg) scale(${1 + Math.max(0, 1 - Math.abs(t - a - 0.3) * 4) * 0.06})` }}>
                <div style={{ width: 140, height: 140, borderRadius: 40, background: "#F1ECFF", display: "grid", placeItems: "center" }}><Icon kind={icons[i]} size={130} color={C.purple} /></div>
                <div style={{ fontSize: 84, fontWeight: 900, flex: 1 }}>{TX.items[i]}</div>
                <div style={{ width: 110, height: 110, borderRadius: 30, background: done ? C.green : C.yellow, display: "grid", placeItems: "center", fontSize: 70, fontWeight: 900 }}>
                  {done ? <div style={{ transform: `scale(${ck})` }}><Icon kind="check" size={80} color={C.ink} /></div> : "?"}
                </div>
              </Card>
            );
          })}
        </div>
      </AbsoluteFill>,
    );
  }

  // 5. number two: timeline
  if (on(t, T.n2, T.kab)) s.push(<NumberSlam key="s5" t={t} at={T.n2} n="02" ask={TX.q2} askAt={T.timeline} hl="Timeline" icon="clock" step={2} />);
  if (on(t, T.kab, T.n3)) {
    const fill = ramp(t, T.kab + 0.3, 1.9);
    s.push(
      <AbsoluteFill key="s5b">
        <div style={{ position: "absolute", top: 280, width: "100%" }}><Words t={t} at={T.kab} text={TX.q2More} size={92} hl={["banana", "create", "post"]} /></div>
        <Card style={{ position: "absolute", left: 90, right: 90, top: 500, padding: 40, transform: `scale(${pop(t, T.kab, 0.4)})` }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 12 }}>
            {Array.from({ length: 28 }, (_, d) => {
              const lit = d / 28 < fill;
              const isCreate = d === 9 && t >= M.create;
              const isPost = d === 23 && t >= M.post;
              return <div key={d} style={{ height: 92, borderRadius: 18, background: isPost ? C.green : isCreate ? C.yellow : lit ? "#E3DAFF" : "#F1F2F4", display: "grid", placeItems: "center", fontSize: 34, fontWeight: 800, color: C.ink, transform: `scale(${isCreate ? pop(t, M.create) : isPost ? pop(t, M.post) : 1})` }}>{d + 1}</div>;
            })}
          </div>
          <div style={{ position: "relative", height: 18, background: "#E6E8EA", borderRadius: 9, margin: "50px 10px 10px" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: C.purple, borderRadius: 9 }} />
          </div>
        </Card>
        {[[TX.create, M.create, 250, C.yellow], [TX.post, M.post, 760, C.green]].map(([label, at, x, col]) => (
          <div key={label as string} style={{ position: "absolute", top: 1110, left: (x as number) - 150, width: 300, textAlign: "center", transform: `translateY(${(1 - pop(t, at as number, 0.4)) * 400}px)` }}>
            <div style={{ background: col as string, borderRadius: 30, padding: "18px 0", fontFamily, fontSize: 58, fontWeight: 900, color: C.ink, boxShadow: "0 16px 0 rgba(0,0,0,0.25)" }}>{label as string}</div>
          </div>
        ))}
      </AbsoluteFill>,
    );
  }

  // 6. number three: budget and payment date
  if (on(t, T.n3, T.payment)) s.push(<NumberSlam key="s6" t={t} at={T.n3} n="03" ask={TX.q3} askAt={T.budget} hl="Budget" icon="wallet" step={3} />);
  if (on(t, T.payment, T.awk)) {
    s.push(
      <AbsoluteFill key="s6b">
        <div style={{ position: "absolute", top: 280, width: "100%" }}><Words t={t} at={T.payment} text={TX.q3More} size={104} hl={["Payment", "paid"]} /></div>
        <div style={{ position: "absolute", top: 580, width: "100%", display: "flex", justifyContent: "center", gap: 46 }}>
          <Card style={{ width: 400, padding: 44, textAlign: "center", transform: `translateY(${(1 - pop(t, T.payment, 0.4)) * 900}px) rotate(-5deg)` }}>
            <Icon kind="wallet" size={240} color={C.purple} />
            <div style={{ fontSize: 50, fontWeight: 900, marginTop: 10 }}>{TX.budgetCard}</div>
            <div style={{ marginTop: 16, display: "inline-grid", placeItems: "center", width: 90, height: 90, borderRadius: 45, background: C.green, transform: `scale(${pop(t, M.budgetCheck)})` }}><Icon kind="check" size={64} color={C.ink} /></div>
          </Card>
          <Card style={{ width: 400, padding: 44, textAlign: "center", transform: `translateY(${(1 - pop(t, T.payment + 0.36, 0.4)) * 900}px) rotate(5deg)` }}>
            <div style={{ position: "relative", display: "inline-block" }}>
              <Icon kind="calendar" size={240} color={C.purple} />
              <svg width={240} height={240} viewBox="0 0 100 100" style={{ position: "absolute", left: 0, top: 0 }}>
                <ellipse cx="50" cy="64" rx="26" ry="20" fill="none" stroke={C.red} strokeWidth={7} strokeDasharray={150} strokeDashoffset={150 * (1 - ramp(t, M.dateCircle, 0.5))} transform="rotate(-12 50 64)" />
              </svg>
            </div>
            <div style={{ fontSize: 50, fontWeight: 900, marginTop: 10 }}>{TX.dateCard}</div>
          </Card>
        </div>
      </AbsoluteFill>,
    );
  }

  // 7. awkward to ask? totally normal
  if (on(t, T.awk, T.aise)) {
    const normal = t >= T.normal;
    const wob = Math.sin(t * 6) * 0.08;
    const needle = normal ? lerp(0.2 + wob, 0.92, backOut((t - T.normal) / 0.5)) : lerp(0.5, 0.12 + wob, ramp(t, M.awkWord - 0.3, 0.6));
    const ang = lerp(-90, 90, needle);
    s.push(
      <AbsoluteFill key="s7">
        <div style={{ position: "absolute", top: 280, width: "100%", transform: normal ? "none" : `rotate(${Math.sin(t * 3) * 1.2}deg)` }}>
          {!normal ? <Words t={t} at={T.awk} text={TX.awkward} size={108} hl={["awkward?"]} /> : <Stamp t={t} at={T.normal} text={TX.normal} bg={C.ink} fg={C.white} size={124} />}
        </div>
        <div style={{ position: "absolute", top: 640, left: 90, width: 900, height: 560, transform: `scale(${pop(t, T.awk + 0.3, 0.4)})` }}>
          <svg width={900} height={560} viewBox="0 0 900 560">
            <path d="M90 470 A360 360 0 0 1 450 110" fill="none" stroke={C.red} strokeWidth={70} />
            <path d="M450 110 A360 360 0 0 1 810 470" fill="none" stroke={C.green} strokeWidth={70} />
            <g transform={`rotate(${ang} 450 470)`}><polygon points="438,470 462,470 450,150" fill={C.ink} /></g>
            <circle cx={450} cy={470} r={44} fill={C.ink} />
          </svg>
          <div style={{ position: "absolute", left: 0, top: 500, fontFamily, fontWeight: 900, fontSize: 50, color: C.ink, opacity: normal ? 0.4 : 1 }}>{TX.meterLow}</div>
          <div style={{ position: "absolute", right: 0, top: 500, fontFamily, fontWeight: 900, fontSize: 50, color: C.ink, opacity: normal ? 1 : 0.4 }}>{TX.meterHigh}</div>
        </div>
        {!normal && [0, 1, 2].map((k) => {
          const ph = ((t - T.awk) * 0.8 + k * 0.33) % 1;
          return <div key={k} style={{ position: "absolute", left: [180, 820, 500][k], top: 600 + ph * 450, opacity: 1 - ph }}><Icon kind="sweat" size={110} color={C.ink} /></div>;
        })}
        {normal && <Confetti t={t} at={T.normal} />}
        {normal && <Burst t={t} at={T.normal} color={C.ink} y={330} n={18} />}
      </AbsoluteFill>,
    );
  }

  // 8. reply template, keywords pop out as chips
  if (on(t, T.aise, T.noReply)) {
    const sent = t >= T.tpl1End;
    const fly = clamp((t - T.tpl1End) / 0.6);
    s.push(
      <AbsoluteFill key="s8">
        <div style={{ position: "absolute", top: 280, width: "100%" }}><Words t={t} at={T.aise} text={TX.replyTitle} size={104} hl={["reply"]} /></div>
        <Card style={{ position: "absolute", left: 60, right: 60, top: 410, padding: 44, transform: `scale(${pop(t, T.aise + 0.3, 0.45)}) translateY(${sent ? -easeOut(fly) * 60 : 0}px)` }}>
          <ChatHeader name={TX.brandName} />
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Bubble from="brand" text={TX.brandShort} size={36} />
            {t >= T.tpl1 - 0.1 && <Bubble from="me" size={40} shown={sent ? 1 : linearShown(t, T.tpl1, T.tpl1End)} hl={TX.chips1} text={TX.template1} />}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 26 }}>
            <div style={{ background: sent ? C.green : C.purple, color: sent ? C.ink : C.white, fontWeight: 900, fontSize: 42, borderRadius: 30, padding: "16px 44px", transform: `scale(${sent ? 1 + Math.sin(Math.PI * clamp((t - T.tpl1End) / 0.3)) * 0.25 : 1})` }}>{sent ? "Sent ✓" : "Send"}</div>
          </div>
        </Card>
        {TX.chips1.map((w, i) => {
          const at = M.chips1At[i];
          if (t < at) return null;
          const p = pop(t, at, 0.4);
          return (
            <div key={w} style={{ position: "absolute", left: [70, 410, 690][i], top: lerp(1000, 1160, p), transform: `scale(${p}) rotate(${[-4, 3, -3][i]}deg)` }}>
              <div style={{ background: C.yellow, color: C.ink, fontFamily, fontWeight: 900, fontSize: 38, borderRadius: 24, padding: "12px 22px", boxShadow: "0 14px 0 rgba(0,0,0,0.3)" }}>✓ {w}</div>
            </div>
          );
        })}
        {sent && fly < 1 && <div style={{ position: "absolute", left: lerp(840, 1300, ease(fly)), top: lerp(1100, 200, ease(fly)), transform: `rotate(-25deg) scale(${1 + fly})` }}><Icon kind="plane" size={160} color={C.white} fill={C.purple} /></div>}
        {sent && <Burst t={t} at={T.tpl1End} color={C.white} x={840} y={1100} n={14} />}
      </AbsoluteFill>,
    );
  }

  // 9. seen, no reply
  if (on(t, T.noReply, T.days)) {
    const dots = M.seenDots.some((a) => on(t, a, a + 0.45));
    s.push(
      <AbsoluteFill key="s9">
        <Card style={{ position: "absolute", left: 80, right: 80, top: 300, padding: 44, transform: `scale(${pop(t, T.noReply, 0.4)})` }}>
          <ChatHeader name={TX.brandName} />
          <Bubble from="me" text={TX.sentShort} size={38} />
          <div style={{ textAlign: "right", fontSize: 32, color: C.grey, marginTop: 14, fontWeight: 800 }}>Seen</div>
          <div style={{ height: 90, marginTop: 20, display: "flex", gap: 14, alignItems: "center", opacity: dots ? 1 : 0.15 }}>
            {[0, 1, 2].map((k) => <div key={k} style={{ width: 28, height: 28, borderRadius: 14, background: "#B5BABD", transform: `translateY(${Math.sin(t * 12 + k) * 8}px)` }} />)}
          </div>
        </Card>
        <div style={{ position: "absolute", top: 900, width: "100%" }}><Words t={t} at={T.noReply + 0.3} text={TX.noReply} size={112} hl={["nahi", "No"]} /></div>
        <div style={{ position: "absolute", top: 1170, width: "100%", display: "grid", placeItems: "center", transform: `scale(${pop(t, T.noReply + 0.6)})` }}>
          <svg width={140} height={140} viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke={C.white} strokeWidth={6} /><line x1="50" y1="50" x2="50" y2="16" stroke={C.white} strokeWidth={6} strokeLinecap="round" transform={`rotate(${Math.floor(t * 4) * 30} 50 50)`} /></svg>
        </div>
        {Array.from({ length: 24 }, (_, i) => {
          const ph = (t * 1.6 + rnd(i)) % 1;
          return <div key={i} style={{ position: "absolute", left: rnd(i + 4) * W, top: ph * H, width: 4, height: 70, background: "#9FB4C8", opacity: 0.35 * ramp(t, M.seenDots[0] + 0.2, 0.4), transform: "rotate(12deg)" }} />;
        })}
      </AbsoluteFill>,
    );
  }

  // 9b. wait 3 to 4 days, then a polite follow up
  if (on(t, T.days, T.aurHaan)) {
    const day = t < M.flipStart ? 1 : Math.min(4, 1 + Math.floor((t - M.flipStart) / M.dayFlip));
    const ph = t < M.flipStart ? 1 : ((t - M.flipStart) % M.dayFlip) / M.dayFlip;
    const flipping = day < 4 && ph < 0.3;
    s.push(
      <AbsoluteFill key="s9b">
        <div style={{ position: "absolute", top: 280, width: "100%" }}><Words t={t} at={T.days} text={TX.days} size={98} hl={["3", "4", "follow-up"]} /></div>
        <div style={{ position: "absolute", left: 330, width: 420, top: 420, perspective: 1200 }}>
          <Card style={{ padding: 40, textAlign: "center", transform: `rotateX(${flipping ? lerp(0, 90, ph / 0.3) : 0}deg) scale(${pop(t, T.days, 0.4)})`, transformOrigin: "50% 0" }}>
            <div style={{ background: C.red, color: C.white, borderRadius: 24, fontSize: 48, fontWeight: 900, padding: 12 }}>DAY</div>
            <div style={{ fontSize: 210, fontWeight: 900, lineHeight: 1.1 }}>{day}</div>
          </Card>
        </div>
        {t >= M.followUp && (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 880, width: "100%" }}><Words t={t} at={M.followUp} text={TX.followUp} size={92} hl={["follow-up", "3", "4"]} /></div>
            <div style={{ position: "absolute", top: 1100, width: "100%", display: "grid", placeItems: "center", transform: `scale(${pop(t, M.followUp + 0.4)}) rotate(${Math.sin(t * 14) * 14 * clamp(1 - (t - M.followUp - 0.4))}deg)` }}>
              <Icon kind="bell" size={130} color={C.ink} fill={C.yellow} />
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>,
    );
  }

  // 10. never send "bas checking"
  if (on(t, T.aurHaan, T.aiseLikho)) {
    const bad = t >= T.basChecking;
    const dont = t >= M.dont;
    s.push(
      <AbsoluteFill key="s10">
        <div style={{ position: "absolute", top: 280, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
          <div style={{ transform: `scale(${pop(t, T.aurHaan, 0.4) * (1 + Math.sin(t * 10) * 0.06)})` }}><Icon kind="warn" size={150} color={C.ink} /></div>
          <Words t={t} at={T.aurHaan + 0.1} text={TX.aurHaan} size={110} style={{ padding: 0 }} />
        </div>
        {bad && (
          <AbsoluteFill>
            <div style={{ position: "absolute", top: 600, left: 120, right: 120, transform: `scale(${pop(t, T.basChecking, 0.4)}) translateX(${dont ? Math.sin(t * 60) * 12 * clamp(1 - (t - M.dont)) : 0}px)` }}>
              <Bubble from="me" text={TX.badMsg} size={86} style={{ maxWidth: "100%", textAlign: "center" }} />
            </div>
            <svg style={{ position: "absolute", left: 100, top: 540, width: 880, height: 320 }} viewBox="0 0 880 320">
              <line x1="20" y1="300" x2={20 + 840 * ramp(t, M.cross[0], 0.22)} y2={300 - 280 * ramp(t, M.cross[0], 0.22)} stroke={dont ? C.ink : C.red} strokeWidth={34} strokeLinecap="round" />
              <line x1="20" y1="20" x2={20 + 840 * ramp(t, M.cross[1], 0.22)} y2={20 + 280 * ramp(t, M.cross[1], 0.22)} stroke={dont ? C.ink : C.red} strokeWidth={34} strokeLinecap="round" />
            </svg>
            {dont && <div style={{ position: "absolute", top: 980, width: "100%" }}><Stamp t={t} at={M.dont} text={TX.dont} bg={C.ink} fg={C.white} size={TX.dont.length > 12 ? 96 : 130} rot={5} /></div>}
          </AbsoluteFill>
        )}
      </AbsoluteFill>,
    );
  }

  // 11. follow up template
  if (on(t, T.aiseLikho, T.views)) {
    const sent = t >= T.tpl2End;
    const fly = clamp((t - T.tpl2End) / 0.6);
    s.push(
      <AbsoluteFill key="s11">
        <div style={{ position: "absolute", top: 280, width: "100%" }}><Words t={t} at={T.aiseLikho} text={TX.followTitle} size={110} hl={["likho", "instead"]} /></div>
        <Card style={{ position: "absolute", left: 60, right: 60, top: 410, padding: 44, transform: `scale(${pop(t, T.aiseLikho + 0.2, 0.45)}) translateY(${sent ? -easeOut(fly) * 60 : 0}px)` }}>
          <ChatHeader name={TX.brandName} />
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Bubble from="me" text={TX.sentShort} size={30} style={{ opacity: 0.55 }} />
            <div style={{ textAlign: "center", fontSize: 30, color: C.grey, fontWeight: 800, transform: `scale(${pop(t, T.aiseLikho + 0.6)})` }}>{TX.daysLater}</div>
            {t >= T.tpl2 - 0.1 && <Bubble from="me" size={40} shown={sent ? 1 : linearShown(t, T.tpl2, T.tpl2End)} hl={TX.chips2} text={TX.template2} />}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 26 }}>
            <div style={{ background: sent ? C.green : C.purple, color: sent ? C.ink : C.white, fontWeight: 900, fontSize: 42, borderRadius: 30, padding: "16px 44px", transform: `scale(${sent ? 1 + Math.sin(Math.PI * clamp((t - T.tpl2End) / 0.3)) * 0.25 : 1})` }}>{sent ? "Sent ✓" : "Send"}</div>
          </div>
        </Card>
        {TX.chips2.map((w, i) => {
          const at = M.chips2At[i];
          if (t < at) return null;
          const p = pop(t, at, 0.4);
          return (
            <div key={w} style={{ position: "absolute", left: [110, 560][i], top: lerp(1000, 1160, p), transform: `scale(${p}) rotate(${[-4, 3][i]}deg)` }}>
              <div style={{ background: C.yellow, color: C.ink, fontFamily, fontWeight: 900, fontSize: 42, borderRadius: 24, padding: "12px 24px", boxShadow: "0 14px 0 rgba(0,0,0,0.3)" }}>✓ {w}</div>
            </div>
          );
        })}
        {sent && fly < 1 && <div style={{ position: "absolute", left: lerp(840, 1300, ease(fly)), top: lerp(1100, 200, ease(fly)), transform: `rotate(-25deg) scale(${1 + fly})` }}><Icon kind="plane" size={160} color={C.white} fill={C.purple} /></div>}
        {sent && <Burst t={t} at={T.tpl2End} color={C.white} x={840} y={1100} n={14} />}
      </AbsoluteFill>,
    );
  }

  // 12. views to attention to conversations to a deal: the funnel
  if (on(t, T.views, T.save)) {
    const tiers: [IconKind, string, number][] = [["eye", TX.step1, T.views + 0.15], ["chat", TX.step2, T.clear + 0.1], ["deal", TX.step3, M.deal]];
    const phase = t >= M.deal ? 2 : t >= T.clear ? 1 : 0;
    s.push(
      <AbsoluteFill key="s12">
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {[0, 1, 2].map((k) => {
            const top = 330 + k * 300;
            const wTop = 900 - k * 260;
            const wBot = 900 - (k + 1) * 260 + 40;
            const p = ramp(t, tiers[k][2] - 0.1, 0.35);
            return <polygon key={k} points={`${540 - wTop / 2},${top} ${540 + wTop / 2},${top} ${540 + wBot / 2},${top + 280} ${540 - wBot / 2},${top + 280}`} fill={k === phase && themeAt(t).bg !== C.yellow ? C.yellow : C.white} stroke={k === phase ? C.ink : "none"} strokeWidth={10} opacity={p * (k === phase ? 1 : 0.7)} transform={`translate(0 ${(1 - p) * 80})`} />;
          })}
        </svg>
        {tiers.map(([ic, label, at], k) => (
          <div key={k} style={{ position: "absolute", top: 345 + k * 300, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${pop(t, at, 0.4)})` }}>
            <Icon kind={ic} size={[120, 100, 100][k]} color={C.ink} />
            <div style={{ fontFamily, fontWeight: 900, fontSize: [62, 44, 42][k], color: C.ink, textAlign: "center", maxWidth: [820, 520, 360][k], lineHeight: 1.05 }}>{label}</div>
          </div>
        ))}
        {Array.from({ length: 8 }, (_, i) => {
          const ph = ((t - T.views) * 0.35 + i / 8) % 1;
          const y = lerp(-60, 1200, ph);
          const spread = y < 330 ? 420 : lerp(420, 60, clamp((y - 330) / 880));
          const ic: IconKind = y < 630 ? "eye" : y < 930 ? "chat" : "star";
          if (t < T.views + 0.2) return null;
          return <div key={i} style={{ position: "absolute", left: 540 + (rnd(i) - 0.5) * 2 * spread - 30, top: y, opacity: 0.45 }}><Icon kind={ic} size={52} color={y < 330 ? themeAt(t).float : C.purple} /></div>;
        })}
        <Burst t={t} at={M.deal} color={C.ink} x={540} y={1150} n={20} />
        {t >= M.deal && <Confetti t={t} at={M.deal} n={30} />}
      </AbsoluteFill>,
    );
  }

  // 13. save it, then the DealDock end card
  if (on(t, T.save, M.endCard)) {
    const filled = t >= M.saveTap;
    s.push(
      <AbsoluteFill key="s13">
        <div style={{ position: "absolute", top: 280, width: "100%" }}><Words t={t} at={T.save} text={TX.save} size={TX.save.length > 12 ? 112 : 140} hl={["Save"]} /></div>
        <div style={{ position: "absolute", top: 470, width: "100%", display: "grid", placeItems: "center", transform: `scale(${pop(t, T.save + 0.1, 0.4) * (filled ? 1 + Math.sin(Math.PI * clamp((t - M.saveTap) / 0.3)) * 0.2 : 1)})` }}>
          <Icon kind="bookmark" size={380} color={C.white} fill={filled ? C.yellow : "none"} />
        </div>
        <div style={{ position: "absolute", left: lerp(900, 600, ease((t - T.save - 0.2) / 0.4)), top: lerp(1180, 800, ease((t - T.save - 0.2) / 0.4)) + (filled ? 0 : Math.sin(t * 10) * 6), opacity: clamp(1 - (t - M.saveTap - 0.4) * 3), width: 90, height: 90, borderRadius: 45, background: "rgba(255,255,255,0.85)", border: `6px solid ${C.ink}` }} />
        <Ripple t={t} at={M.saveTap} x={540} y={680} color={C.yellow} />
        <Burst t={t} at={M.saveTap} color={C.yellow} x={540} y={680} n={18} />
        {t >= M.saveSub && <div style={{ position: "absolute", top: 960, width: "100%" }}><Words t={t} at={M.saveSub} text={TX.saveSub} size={84} hl={["brand", "enquiry", "inquiry"]} /></div>}
      </AbsoluteFill>,
    );
  }
  if (t >= M.endCard) {
    const lt = t - M.endCard;
    s.push(
      <AbsoluteFill key="end">
        <div style={{ position: "absolute", top: 360, width: "100%", display: "grid", placeItems: "center", transform: `scale(${pop(t, M.endCard + 0.1, 0.5)}) rotate(${(1 - pop(t, M.endCard + 0.1, 0.5)) * -30}deg)` }}>
          <div style={{ width: 380, height: 380, borderRadius: 100, background: C.white, display: "grid", placeItems: "center", boxShadow: "0 30px 0 rgba(0,0,0,0.2)" }}>
            <Img src={staticFile("clients/dealdock/character/dealdock-logo.svg")} style={{ width: 330, height: 330 }} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 800, width: "100%", textAlign: "center", fontFamily, fontWeight: 900, fontSize: 150, color: C.ink, letterSpacing: -4, transform: `translateY(${(1 - pop(t, M.endCard + 0.35, 0.45)) * 200}px)`, opacity: clamp((lt - 0.3) * 5) }}>{TX.brandSign}</div>
        <div style={{ position: "absolute", top: 1010, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${pop(t, M.endCard + 0.6, 0.4)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, background: C.ink, color: C.yellow, fontFamily, fontWeight: 900, fontSize: 60, borderRadius: 40, padding: "18px 44px" }}>
            <Icon kind="bookmark" size={64} color={C.yellow} fill={C.yellow} />{TX.save}
          </div>
        </div>
      </AbsoluteFill>,
    );
  }
  return <>{s}</>;
}

/* ------------------------------------------------------------------ camera */
// Calm camera: one slow move per section (SCENES), a small shake only on IMPACTS.
const CAM = [
  { z: 1.0, r: 0, x: 0, y: 0 }, { z: 1.025, r: -0.4, x: -8, y: 6 }, { z: 1.01, r: 0.4, x: 8, y: -4 },
  { z: 1.03, r: 0, x: 0, y: -8 }, { z: 1.015, r: -0.3, x: 6, y: 6 },
];
const camera = (t: number) => {
  const i = sceneIndex(t);
  const lt = t - SCENES[i].at;
  const a = CAM[Math.max(0, i - 1) % CAM.length];
  const b = CAM[i % CAM.length];
  const p = ease(lt / 1.2);
  const shake = IMPACTS.reduce((acc, at) => acc + (t >= at ? Math.max(0, 1 - (t - at) / 0.25) : 0), 0);
  const z = lerp(a.z, b.z, p);
  const r = lerp(a.r, b.r, p) + Math.sin(t * 50) * 0.5 * shake;
  const x = lerp(a.x, b.x, p) + Math.sin(t * 70) * 8 * shake;
  const y = lerp(a.y, b.y, p) + Math.cos(t * 60) * 6 * shake;
  return `translate(${x}px, ${y}px) rotate(${r}deg) scale(${z})`;
};

/* ---------------------------------------------------------------- composer */
const BrandDealReply: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const th = themeAt(t);
  return (
    <AbsoluteFill style={{ background: C.ink, fontFamily, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: "scale(1.02)" }}><Backdrop t={t} /></AbsoluteFill>
      <AbsoluteFill style={{ transform: camera(t) }}>
        <Floaters t={t} />
        <Scenes t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, transparent 55%, rgba(0,0,0,0.28) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 0, left: 0, height: 12, width: `${(t / T.end) * 100}%`, background: th.hl, boxShadow: "0 0 18px rgba(0,0,0,0.25)" }} />
      <Audio src={A(K.voice)} />
      <Audio src={A("music-soft.wav")} volume={(f) => K.mix.music * (1 - 0.5 * (K.env[f] ?? 0))} />
      {SFX.map(([at, file, vol], i) => {
        const from = Math.round(at * FPS);
        return (
          <Sequence key={i} from={from} durationInFrames={90} layout="none">
            <Audio src={A(file)} volume={(f) => vol * K.mix.sfx * (1 - 0.5 * (K.env[from + f] ?? 0))} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

return BrandDealReply;
}

const ReelHI = makeReel(HI);
const ReelEN = makeReel(EN);

export const BrandDealReplyComposition = () => (
  <>
    <Composition id={HI.id} component={ReelHI} durationInFrames={Math.round(HI.T.end * FPS)} fps={FPS} width={W} height={H} />
    <Composition id={EN.id} component={ReelEN} durationInFrames={Math.round(EN.T.end * FPS)} fps={FPS} width={W} height={H} />
  </>
);
