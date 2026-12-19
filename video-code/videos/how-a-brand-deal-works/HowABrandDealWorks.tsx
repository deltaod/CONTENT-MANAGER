import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import { loadFont as loadDisplay } from "@remotion/google-fonts/PlayfairDisplay";
import { SPEECH, T } from "./timing";

/*
 * DealDock reel "How does a brand deal actually work?" (English, Jessica take v4). v2 direction, 25 Nov 2026.
 * The user chose the look of reference R4 (the Bluetooth explainer): flat saturated colour scenes with grain,
 * flat two-tone objects with thin outlines floating over contact shadows, thin line art (orbits, dashed arcs,
 * pins, signal rings), small two-tone labels at the top, hard colour cuts on each step, objects that act the idea out,
 * and a recap collage of tilted strips. Remixed for DealDock, not copied: our own objects, story and palette
 * (DealDock yellow and ink plus the mascot purple and lavender).
 * Brand, chats and app screens are fictional sample data. No money amounts.
 */
const { fontFamily: SANS } = loadFont("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] });
const { fontFamily: DISPLAY } = loadDisplay("normal", { weights: ["800", "900"], subsets: ["latin"] });

const FPS = 30;
const W = 1080;
const H = 1920;
const A = (p: string) => staticFile(`clients/dealdock/how-a-brand-deal-works/${p}`);
const C = {
  ink: "#191D1B", ink2: "#2B3130", yellow: "#F9D84A", yellow2: "#E3BE2C", cream: "#F3EFE6", white: "#FFFFFF",
  // v5 palette (user: change the blue): the "purple" slots now hold coral, the "lav" slots soft peach. Names kept so the scene code is unchanged.
  purple: "#E8553D", purple2: "#A8321F", lav: "#F9D9CC", lav2: "#F2B6A0", green: "#22B866", red: "#F23D4F", blue: "#3897F0", grey: "#9AA09E",
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p); };
const easeOut = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const easeIn = (v: number) => Math.pow(clamp(v), 3);
/* v4 (Huashu Design animation guide): expo-out for entrances, anticipation before a throw, follow-through after a landing. */
const expoOut = (v: number) => { const p = clamp(v); return p === 1 ? 1 : 1 - Math.pow(2, -10 * p); };
const windUp = (t: number, a: number, d = 0.22) => (t < a ? ease((t - (a - d)) / d) : 1 - easeOut((t - a) / 0.18));
const settle = (t: number, a: number, amt = 0.08) => { const l = t - a; return l <= 0 || l > 0.45 ? 0 : Math.sin((l / 0.45) * Math.PI * 2) * amt * (1 - l / 0.45); };
const backOut = (v: number) => { const p = clamp(v); const s = 1.9; return 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2); };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const pop = (t: number, a: number, d = 0.4) => (t < a ? 0 : backOut((t - a) / d));
const inn = (t: number, a: number, d = 0.3) => easeOut((t - a) / d);
const on = (t: number, a: number, b: number) => t >= a && t < b;
const bob = (t: number, k = 0, amp = 10, sp = 1.6) => Math.sin(t * sp + k) * amp;

/* ------------------------------------------------------------------ scenes and colours */
type Bg = "purple" | "lav" | "yellow" | "ink" | "cream";
const BG: Record<Bg, { bg: string; fg: string; acc: string; line: string; shadow: string }> = {
  purple: { bg: C.purple, fg: C.white, acc: C.ink, line: "rgba(255,255,255,0.75)", shadow: "rgba(90,20,8,0.38)" },
  lav: { bg: C.lav, fg: C.ink, acc: C.purple2, line: "rgba(168,50,31,0.75)", shadow: "rgba(130,50,30,0.25)" },
  yellow: { bg: C.yellow, fg: C.ink, acc: C.purple2, line: "rgba(25,29,27,0.8)", shadow: "rgba(90,60,0,0.30)" },
  ink: { bg: C.ink, fg: C.white, acc: C.yellow, line: "rgba(249,216,74,0.8)", shadow: "rgba(0,0,0,0.6)" },
  cream: { bg: C.cream, fg: C.ink, acc: C.purple, line: "rgba(25,29,27,0.7)", shadow: "rgba(0,0,0,0.2)" },
};
type Sec = { id: string; at: number; bg: Bg };
const SECS: Sec[] = [
  { id: "hook", at: 0, bg: "purple" },
  { id: "s1", at: T.s1, bg: "lav" },
  { id: "s2", at: T.s2, bg: "yellow" },
  { id: "s3", at: T.s3, bg: "ink" },
  { id: "s4", at: T.s4, bg: "purple" },
  { id: "s5", at: T.s5, bg: "lav" },
  { id: "s6", at: T.s6, bg: "ink" },
  { id: "s7", at: T.s7, bg: "yellow" },
  { id: "recap", at: T.recap, bg: "purple" },
  { id: "dd", at: T.dd, bg: "yellow" },
  { id: "sting", at: T.sting, bg: "ink" },
];
const secAt = (t: number) => { let i = 0; while (i + 1 < SECS.length && SECS[i + 1].at <= t) i++; return i; };
const secEnd = (i: number) => (i + 1 < SECS.length ? SECS[i + 1].at : T.end);

/* ------------------------------------------------------------------ labels (R4: small, two tones, top centre) */
const Word: React.FC<{ t: number; a: number; children: React.ReactNode; color: string }> = ({ t, a, children, color }) => {
  const p = inn(t, a, 0.32);
  return <span style={{ display: "inline-block", color, opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `translateY(${(1 - p) * 18}px)` }}>{children}</span>;
};
const Label: React.FC<{ t: number; bg: Bg; l1: [string, number][]; l2?: [string, number][]; out?: number; top?: number }> = ({ t, bg, l1, l2, out, top = 300 }) => {
  const th = BG[bg];
  const o = out ? 1 - ease((t - out) / 0.3) : 1;
  const line = (ws: [string, number][], color: string) => (
    <div style={{ display: "flex", gap: 18, justifyContent: "center" }}>{ws.map(([w, a], k) => <Word key={k} t={t} a={a} color={color}>{w}</Word>)}</div>
  );
  return (
    <div style={{ position: "absolute", top, left: 40, right: 40, fontFamily: SANS, fontWeight: 700, fontSize: 64, lineHeight: 1.12, letterSpacing: -0.5, opacity: o }}>
      {line(l1, th.fg)}
      {l2 && line(l2, th.acc)}
    </div>
  );
};

/* ------------------------------------------------------------------ objects (flat, two tone, thin outline) */
const OUT = C.ink;
const SW = 5;
const Shadow: React.FC<{ x: number; y: number; w: number; o?: number; bg: Bg; lift?: number }> = ({ x, y, w, o = 1, bg, lift = 0 }) => {
  const s = 1 - clamp(lift / 220) * 0.5;
  return <ellipse cx={x} cy={y} rx={(w / 2) * s} ry={(w / 11) * s} fill={BG[bg].shadow} opacity={o} />;
};

const PhoneObj: React.FC<{ w: number; h: number; screen: string; children?: React.ReactNode; body?: string }> = ({ w, h, screen, children, body = C.ink }) => (
  <g>
    <rect x={-w / 2 + 10} y={-h / 2 + 6} width={w} height={h} rx={w * 0.16} fill="rgba(0,0,0,0.25)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.16} fill={body} stroke={OUT} strokeWidth={SW} />
    <rect x={-w / 2 + w * 0.06} y={-h / 2 + w * 0.06} width={w * 0.88} height={h - w * 0.12} rx={w * 0.11} fill={screen} />
    <rect x={-w * 0.12} y={-h / 2 + w * 0.1} width={w * 0.24} height={w * 0.035} rx={w * 0.02} fill={OUT} opacity={0.85} />
    {children}
  </g>
);

const Bubble: React.FC<{ w: number; h: number; fill?: string; depth?: number; children?: React.ReactNode }> = ({ w, h, fill = C.white, depth = 18, children }) => {
  const path = (dy: number) => `M${-w / 2 + h * 0.4} ${-h / 2 + dy} H${w / 2 - h * 0.4} A${h * 0.4} ${h * 0.4} 0 0 1 ${w / 2} ${-h / 2 + h * 0.4 + dy} V${h / 2 - h * 0.4 + dy} A${h * 0.4} ${h * 0.4} 0 0 1 ${w / 2 - h * 0.4} ${h / 2 + dy} H${-w / 2 + h * 0.75} L${-w / 2 + h * 0.2} ${h / 2 + h * 0.32 + dy} L${-w / 2 + h * 0.35} ${h / 2 + dy} A${h * 0.4} ${h * 0.4} 0 0 1 ${-w / 2} ${h / 2 - h * 0.4 + dy} V${-h / 2 + h * 0.4 + dy} A${h * 0.4} ${h * 0.4} 0 0 1 ${-w / 2 + h * 0.4} ${-h / 2 + dy} Z`;
  return (
    <g>
      <path d={path(depth)} fill={C.lav2} stroke={OUT} strokeWidth={SW} />
      <path d={path(0)} fill={fill} stroke={OUT} strokeWidth={SW} />
      {children}
    </g>
  );
};

const Clipboard: React.FC<{ ticks: number[] }> = ({ ticks }) => (
  <g>
    <rect x={-200} y={-260} width={400} height={520} rx={34} fill="#A9783F" stroke={OUT} strokeWidth={SW} />
    <rect x={-170} y={-220} width={340} height={450} rx={16} fill={C.white} stroke={OUT} strokeWidth={SW} />
    <rect x={-80} y={-286} width={160} height={64} rx={18} fill={C.ink2} stroke={OUT} strokeWidth={SW} />
    <circle cx={0} cy={-254} r={12} fill={C.yellow} />
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(0 ${-120 + k * 120})`}>
        <circle cx={-110} cy={0} r={26} fill={ticks[k] > 0 ? C.green : C.cream} stroke={OUT} strokeWidth={4} />
        {ticks[k] > 0 && <path d="M-122 1 L-113 10 L-97 -8" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - ticks[k])} />}
        <rect x={-62} y={-16} width={190 - k * 30} height={14} rx={7} fill="#CFC6B6" />
        <rect x={-62} y={8} width={120} height={12} rx={6} fill="#E4DDD0" />
      </g>
    ))}
  </g>
);

const PriceTag: React.FC = () => (
  <g>
    <path d="M-150 -95 H90 L160 0 L90 95 H-150 Q-170 95 -170 75 V-75 Q-170 -95 -150 -95Z" fill={C.yellow2} stroke={OUT} strokeWidth={SW} transform="translate(8 12)" />
    <path d="M-150 -95 H90 L160 0 L90 95 H-150 Q-170 95 -170 75 V-75 Q-170 -95 -150 -95Z" fill={C.yellow} stroke={OUT} strokeWidth={SW} />
    <circle cx={95} cy={0} r={18} fill={C.ink} />
    <path d="M113 0 C170 -10 200 -60 190 -120" stroke={C.white} strokeWidth={4} fill="none" />
    <text x={-130} y={-30} fontFamily={SANS} fontWeight={900} fontSize={42} fill={C.ink}>RATE CARD</text>
    <rect x={-130} y={0} width={160} height={22} rx={11} fill={C.ink} opacity={0.25} />
    <rect x={-130} y={38} width={120} height={22} rx={11} fill={C.ink} opacity={0.18} />
  </g>
);

const Doc: React.FC<{ unfold: number; hl: number }> = ({ unfold, hl }) => {
  const ph = 190;
  const rows = [0, 1, 2, 3, 4, 5, 6];
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const s = k === 0 ? 1 : clamp(unfold * 3 - (k - 1) * 1.1);
        return (
          <g key={k} transform={`translate(0 ${-285 + k * ph}) scale(1 ${s})`}>
            <rect x={-250} y={0} width={500} height={ph} fill={k % 2 ? "#ECE6DA" : C.cream} stroke={OUT} strokeWidth={SW} />
          </g>
        );
      })}
      {unfold > 0.95 && (
        <g>
          <text x={-200} y={-215} fontFamily={SANS} fontWeight={900} fontSize={36} fill={C.ink} letterSpacing={3}>AGREEMENT</text>
          {rows.map((r) => (r === 3 ? null : <rect key={r} x={-200} y={-170 + r * 58} width={r % 2 ? 330 : 400} height={16} rx={8} fill="#CFC6B6" />))}
          <rect x={-212} y={-10} width={lerp(0, 420, hl)} height={52} rx={10} fill={C.yellow} />
          <text x={-200} y={28} fontFamily={SANS} fontWeight={800} fontSize={38} fill={C.ink}>Usage rights</text>
          <path d="M-200 240 C-170 200 -150 250 -120 220 C-100 200 -80 240 -50 225" stroke={C.ink} strokeWidth={4} fill="none" />
        </g>
      )}
    </g>
  );
};

const Clapper: React.FC<{ check?: number }> = ({ check = 0 }) => (
  <g>
    <rect x={-150} y={-70} width={300} height={200} rx={18} fill={C.ink2} stroke={OUT} strokeWidth={SW} />
    <g transform="rotate(-12 -150 -70)">
      <rect x={-150} y={-120} width={300} height={52} rx={10} fill={C.white} stroke={OUT} strokeWidth={SW} />
      {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${-130 + k * 60} -118 l30 0 l-26 48 l-30 0Z`} fill={C.ink} />)}
    </g>
    <circle cx={0} cy={30} r={46} fill={C.yellow} stroke={OUT} strokeWidth={4} />
    <path d="M-14 8 L22 30 L-14 52Z" fill={C.ink} />
    {check > 0 && (
      <g transform={`translate(110 -110) scale(${check})`}>
        <circle r={58} fill={C.green} stroke={OUT} strokeWidth={SW} />
        <path d="M-26 2 L-6 22 L28 -18" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    )}
  </g>
);

const CalendarObj: React.FC<{ n: number; s?: number }> = ({ n, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-95} y={-90} width={190} height={190} rx={26} fill={C.white} stroke={OUT} strokeWidth={SW} />
    <path d="M-95 -50 V-64 Q-95 -90 -69 -90 H69 Q95 -90 95 -64 V-50Z" fill={C.red} stroke={OUT} strokeWidth={SW} />
    <rect x={-55} y={-112} width={16} height={44} rx={8} fill={C.ink} />
    <rect x={39} y={-112} width={16} height={44} rx={8} fill={C.ink} />
    <text x={0} y={70} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={110} fill={C.ink}>{n}</text>
  </g>
);

const Envelope: React.FC = () => (
  <g>
    <rect x={-80} y={-55} width={160} height={110} rx={12} fill={C.white} stroke={OUT} strokeWidth={SW} />
    <path d="M-80 -45 L0 15 L80 -45" stroke={OUT} strokeWidth={SW} fill="none" strokeLinejoin="round" />
  </g>
);

const Verified: React.FC<{ s: number }> = ({ s }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 -50 L12 -40 L28 -42 L32 -26 L46 -18 L40 -2 L46 14 L32 22 L28 38 L12 36 L0 46 L-12 36 L-28 38 L-32 22 L-46 14 L-40 -2 L-46 -18 L-32 -26 L-28 -42 L-12 -40Z" fill={C.blue} stroke={OUT} strokeWidth={4} />
    <path d="M-17 -1 L-5 11 L19 -13" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Printer: React.FC = () => (
  <g>
    <rect x={-260} y={-90} width={520} height={150} rx={34} fill={C.ink2} stroke={OUT} strokeWidth={SW} />
    <rect x={-200} y={30} width={400} height={20} rx={10} fill={C.ink} />
    <circle cx={200} cy={-30} r={12} fill={C.green} />
  </g>
);

/* ------------------------------------------------------------------ v6 product (user: "remove this packaging, keep it simple"; image from Codex) */
/** A plain serum bottle photo with no label (assets/codex/SOURCE.md). Same footprint as before: centred on x 0, base at y 112. */
const BOTTLE_H = 300;
const BOTTLE_W = (BOTTLE_H * 406) / 1203;
const RealBottle: React.FC<{ s?: number; id: string }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <image href={A("serum-plain.png")} x={-BOTTLE_W / 2} y={112 - BOTTLE_H} width={BOTTLE_W} height={BOTTLE_H} preserveAspectRatio="xMidYMax meet" />
  </g>
);

/** A modern phone: metal frame, black bezel, island, status bar, glass glare. Children draw on the screen (centred coordinates) and are clipped. */
const RealPhone: React.FC<{ w: number; h: number; id: string; screen?: string; dark?: boolean; children?: React.ReactNode }> = ({ w, h, id, screen = C.white, dark = false, children }) => {
  const r = w * 0.17;
  const b = w * 0.045;
  const sw = w - b * 2;
  const sh = h - b * 2;
  const sr = r - b * 0.9;
  const ink = dark ? C.white : C.ink;
  const fs = w * 0.048;
  const top = -sh / 2;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-frame`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8E9398" /><stop offset="0.22" stopColor="#ECEFF1" /><stop offset="0.5" stopColor="#6F7479" />
          <stop offset="0.78" stopColor="#D6DADD" /><stop offset="1" stopColor="#5F6469" />
        </linearGradient>
        <linearGradient id={`${id}-glare`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" /><stop offset="0.38" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.39" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-clip`}><rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} rx={sr} /></clipPath>
      </defs>
      <rect x={-w / 2 + w * 0.03} y={-h / 2 + w * 0.05} width={w} height={h} rx={r} fill="rgba(0,0,0,0.28)" />
      {/* side buttons */}
      <rect x={-w / 2 - w * 0.014} y={-h / 2 + h * 0.18} width={w * 0.02} height={h * 0.05} rx={w * 0.01} fill="#7C8186" />
      <rect x={-w / 2 - w * 0.014} y={-h / 2 + h * 0.26} width={w * 0.02} height={h * 0.08} rx={w * 0.01} fill="#7C8186" />
      <rect x={-w / 2 - w * 0.014} y={-h / 2 + h * 0.36} width={w * 0.02} height={h * 0.08} rx={w * 0.01} fill="#7C8186" />
      <rect x={w / 2 - w * 0.006} y={-h / 2 + h * 0.28} width={w * 0.02} height={h * 0.12} rx={w * 0.01} fill="#7C8186" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} fill={`url(#${id}-frame)`} />
      <rect x={-w / 2 + w * 0.014} y={-h / 2 + w * 0.014} width={w - w * 0.028} height={h - w * 0.028} rx={r - w * 0.014} fill="#08090A" />
      <g clipPath={`url(#${id}-clip)`}>
        <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} fill={screen} />
        {children}
        {/* status bar */}
        <text x={-sw / 2 + sw * 0.13} y={top + fs * 1.55} fontFamily={SANS} fontWeight={700} fontSize={fs} fill={ink}>9:41</text>
        <g transform={`translate(${sw / 2 - sw * 0.3} ${top + fs * 1.2})`} fill={ink}>
          {[0, 1, 2, 3].map((k) => <rect key={k} x={k * fs * 0.28} y={-fs * 0.18 * (k + 1)} width={fs * 0.18} height={fs * 0.18 * (k + 1)} rx={fs * 0.05} />)}
          <rect x={fs * 1.55} y={-fs * 0.72} width={fs * 1.25} height={fs * 0.62} rx={fs * 0.16} fill="none" stroke={ink} strokeWidth={fs * 0.07} opacity={0.6} />
          <rect x={fs * 1.64} y={-fs * 0.63} width={fs * 0.95} height={fs * 0.44} rx={fs * 0.1} />
        </g>
        {/* island and home bar */}
        <rect x={-sw * 0.15} y={top + w * 0.03} width={sw * 0.3} height={w * 0.085} rx={w * 0.0425} fill="#000" />
        <rect x={-sw * 0.18} y={sh / 2 - w * 0.04} width={sw * 0.36} height={w * 0.014} rx={w * 0.007} fill={ink} opacity={0.5} />
        <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} fill={`url(#${id}-glare)`} />
      </g>
    </g>
  );
};

/** Small icon set for the hook orbit, the recap strips and the DealDock orbit. */
const Mini: React.FC<{ k: number; s?: number }> = ({ k, s = 1 }) => {
  const g = (c: React.ReactNode) => <g transform={`scale(${s})`}>{c}</g>;
  switch (k) {
    case 0: return g(<Bubble w={120} h={84} depth={8}><circle cx={-25} cy={0} r={8} fill={C.ink} /><circle cx={0} cy={0} r={8} fill={C.ink} /><circle cx={25} cy={0} r={8} fill={C.ink} /></Bubble>);
    case 1: return g(<g transform="scale(0.24)"><Clipboard ticks={[1, 1, 1]} /></g>);
    case 2: return g(<g transform="scale(0.42)"><PriceTag /></g>);
    case 3: return g(<g transform="scale(0.2)"><Doc unfold={1} hl={1} /></g>);
    case 4: return g(<g transform="scale(0.36)"><Clapper /></g>);
    case 5: return g(<g transform="scale(0.5)"><PhoneObj w={120} h={210} screen={C.yellow}><circle cx={30} cy={-70} r={14} fill={C.red} /></PhoneObj></g>);
    default: return g(<g><rect x={-46} y={-62} width={92} height={124} rx={8} fill={C.white} stroke={OUT} strokeWidth={4} /><rect x={-30} y={-40} width={60} height={10} rx={5} fill="#CFC6B6" /><rect x={-30} y={-16} width={44} height={10} rx={5} fill="#CFC6B6" /><circle cx={18} cy={30} r={16} fill={C.green} /></g>);
  }
};

/* ------------------------------------------------------------------ line art */
const Rings: React.FC<{ x: number; y: number; t: number; a: number; bg: Bg; n?: number; max?: number; arc?: boolean }> = ({ x, y, t, a, bg, n = 3, max = 260, arc = false }) => (
  <g>
    {Array.from({ length: n }, (_, k) => {
      const lt = t - a - k * 0.22;
      if (lt < 0) return null;
      const ph = (lt % 1.2) / 1.2;
      const r = lerp(40, max, easeOut(ph));
      return arc
        ? <path key={k} d={`M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y}`} stroke={BG[bg].line} strokeWidth={4} fill="none" opacity={1 - ph} />
        : <circle key={k} cx={x} cy={y} r={r} stroke={BG[bg].line} strokeWidth={4} fill="none" opacity={1 - ph} />;
    })}
  </g>
);
const Pin: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; a: number; bg: Bg; label: string; dark?: boolean; fs?: number }> = ({ x1, y1, x2, y2, t, a, bg, label, dark, fs = 36 }) => {
  const p = easeOut((t - a) / 0.35);
  const lp = pop(t, a + 0.2, 0.4);
  const th = BG[bg];
  const lx = lerp(x1, x2, p);
  const ly = lerp(y1, y2, p);
  const cw = fs * 0.62;
  return (
    <g opacity={t >= a ? 1 : 0}>
      <line x1={x1} y1={y1} x2={lx} y2={ly} stroke={th.line} strokeWidth={4} strokeDasharray="10 9" />
      <circle cx={x1} cy={y1} r={9} fill={th.line} />
      <g transform={`translate(${x2} ${y2}) scale(${lp})`}>
        <rect x={-(label.length * cw) / 2 - 28} y={-fs} width={label.length * cw + 56} height={fs * 2} rx={fs} fill={dark ? C.ink : C.white} stroke={OUT} strokeWidth={4} />
        <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={fs} fill={dark ? C.yellow : C.ink}>{label}</text>
      </g>
    </g>
  );
};

/** Position on an arc. */
const arcPt = (x1: number, y1: number, x2: number, y2: number, lift: number, p: number) => ({
  x: lerp(x1, x2, p),
  y: lerp(y1, y2, p) - Math.sin(Math.PI * p) * lift,
});

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>
);

/* ------------------------------------------------------------------ phone screens (fictional sample UI, no real app logos) */
const BrandAvatar: React.FC<{ r: number; id: string }> = ({ r, id }) => (
  <g>
    <defs><clipPath id={`${id}-av`}><circle r={r} /></clipPath></defs>
    <circle r={r} fill="#F3E6D3" />
    <g clipPath={`url(#${id}-av)`}><g transform={`translate(0 ${r * 0.28})`}><RealBottle s={(r * 1.5) / 280} id={`${id}-avb`} /></g></g>
  </g>
);

/** Messages inbox. At `at` the brand DM drops in as a banner and lands on top of the list. */
const Inbox: React.FC<{ t: number; at: number; sw: number; sh: number }> = ({ t, at, sw, sh }) => {
  const top = -sh / 2;
  const L = -sw / 2;
  const pp = easeOut((t - at) / 0.4);
  const ban = t < at ? 0 : t < at + 1.4 ? easeOut((t - at) / 0.3) : 1 - easeIn((t - at - 1.4) / 0.3);
  const chats: [string, string, string][] = [["Riya", "Haha see you there", "#F4B6A6"], ["Kabir", "Sent a reel", "#A9C8F0"], ["Ananya", "Thanks for the tip!", "#C9B6F2"], ["Dev", "ok done", "#F2D48A"], ["Meera", "Voice message", "#9ED8C2"]];
  const row = (y: number, k: number, name: string, msg: string, col: string) => (
    <g key={k} transform={`translate(0 ${y})`}>
      <circle cx={L + 34} cy={0} r={20} fill={col} />
      <circle cx={L + 34} cy={-5} r={7} fill="#fff" opacity={0.85} />
      <path d={`M${L + 22} 13 Q${L + 34} 1 ${L + 46} 13Z`} fill="#fff" opacity={0.85} />
      <text x={L + 64} y={-4} fontFamily={SANS} fontWeight={600} fontSize={13} fill={C.ink}>{name}</text>
      <text x={L + 64} y={13} fontFamily={SANS} fontWeight={500} fontSize={11} fill="#8A8F8D">{msg}</text>
    </g>
  );
  return (
    <g>
      <text x={L + 18} y={top + 66} fontFamily={SANS} fontWeight={800} fontSize={21} fill={C.ink}>Messages</text>
      <rect x={L + 14} y={top + 80} width={sw - 28} height={26} rx={13} fill="#EFEFEF" />
      <text x={L + 30} y={top + 97} fontFamily={SANS} fontWeight={500} fontSize={11} fill="#9A9F9D">Search</text>
      {chats.map(([n, m, c], k) => row(top + 140 + (k + pp) * 58, k, n, m, c))}
      {t >= at && (
        <g transform={`translate(0 ${top + 140}) scale(1 ${pp})`} opacity={pp}>
          <rect x={L} y={-29} width={sw} height={58} fill="#F1ECFB" />
          <g transform={`translate(${L + 34} 0)`}><BrandAvatar r={20} id="inbox" /></g>
          <text x={L + 64} y={-4} fontFamily={SANS} fontWeight={800} fontSize={13} fill={C.ink}>Glow Skin Co.</text>
          <g transform={`translate(${L + 162} -8) scale(0.16)`}><Verified s={1} /></g>
          <text x={L + 64} y={13} fontFamily={SANS} fontWeight={700} fontSize={11} fill={C.ink}>Hi! We'd love to collab</text>
          <circle cx={sw / 2 - 18} cy={0} r={5} fill={C.blue} />
        </g>
      )}
      {ban > 0 && (
        <g transform={`translate(0 ${lerp(top - 70, top + 52, ban)})`}>
          <rect x={L + 8} y={0} width={sw - 16} height={60} rx={16} fill="rgba(248,248,248,0.97)" stroke="rgba(0,0,0,0.08)" />
          <rect x={L + 18} y={13} width={34} height={34} rx={9} fill={C.purple} />
          <path d={`M${L + 25} 24 h20 a4 4 0 0 1 4 4 v8 a4 4 0 0 1 -4 4 h-12 l-6 5 v-5 h-2 a4 4 0 0 1 -4 -4 v-8 a4 4 0 0 1 4 -4Z`} fill="#fff" />
          <text x={L + 60} y={27} fontFamily={SANS} fontWeight={800} fontSize={12} fill={C.ink}>Glow Skin Co.</text>
          <text x={L + 60} y={43} fontFamily={SANS} fontWeight={500} fontSize={10.5} fill="#55595B">Hi! We'd love to collab with you</text>
          <text x={sw / 2 - 18} y={27} textAnchor="end" fontFamily={SANS} fontWeight={500} fontSize={9.5} fill="#8A8F8D">now</text>
        </g>
      )}
    </g>
  );
};

/** Brand profile page for step 1. The verified badge pops next to the name at `vAt`. */
const Profile: React.FC<{ t: number; vAt: number; sw: number; sh: number; ring: number }> = ({ t, vAt, sw, sh, ring }) => {
  const top = -sh / 2;
  const L = -sw / 2;
  const vb = pop(t, vAt, 0.45);
  const tiles = ["#F3E6D3", "#E7EFE9", "#F6DCD0", "#EDE4F7", "#F3E6D3", "#E2ECF5"];
  return (
    <g>
      <defs>
        <linearGradient id="pf-ring" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#F9D84A" /><stop offset="0.5" stopColor="#F2637A" /><stop offset="1" stopColor="#A8321F" /></linearGradient>
      </defs>
      <text x={L + 40} y={top + 150} fontFamily={SANS} fontWeight={500} fontSize={46} fill={C.ink}>‹</text>
      <text x={0} y={top + 146} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={32} fill={C.ink}>glowskinco</text>
      <g transform={`translate(0 ${top + 320})`}>
        <circle r={128} fill="none" stroke="url(#pf-ring)" strokeWidth={9} strokeDasharray="70 14" transform={`rotate(${ring})`} />
        <circle r={116} fill="#fff" />
        <BrandAvatar r={108} id="pf" />
      </g>
      <text x={-24} y={top + 512} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={40} fill={C.ink}>Glow Skin Co.</text>
      {t >= vAt && (
        <g transform={`translate(${156} ${top + 498})`}>
          <g transform={`scale(${vb * 0.56})`}><Verified s={1} /></g>
          <Rings x={0} y={0} t={t} a={vAt} bg="lav" n={2} max={90} />
        </g>
      )}
      <text x={0} y={top + 556} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={25} fill="#7A7F7D">Skincare brand</text>
      <rect x={L + 40} y={top + 590} width={(sw - 100) / 2} height={62} rx={14} fill={C.blue} />
      <text x={L + 40 + (sw - 100) / 4} y={top + 630} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={25} fill="#fff">Follow</text>
      <rect x={20} y={top + 590} width={(sw - 100) / 2} height={62} rx={14} fill="#EFEFEF" />
      <text x={20 + (sw - 100) / 4} y={top + 630} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={25} fill={C.ink}>Message</text>
      {tiles.map((c, k) => {
        const tw = (sw - 4) / 3;
        const x = L + (k % 3) * (tw + 2);
        const y = top + 680 + Math.floor(k / 3) * (tw + 2);
        return (
          <g key={k}>
            <rect x={x} y={y} width={tw} height={tw} fill={c} />
            <g transform={`translate(${x + tw / 2} ${y + tw * 0.62})`}><RealBottle s={0.62 + (k % 2) * 0.1} id={`pf-t${k}`} /></g>
          </g>
        );
      })}
    </g>
  );
};

/** A reel playing: the product on a warm set, reel buttons on the right, a progress bar. */
const ReelScreen: React.FC<{ t: number; sw: number; sh: number; start: number }> = ({ t, sw, sh, start }) => {
  const L = -sw / 2;
  const top = -sh / 2;
  const prog = clamp((t - start) / 4);
  const zoom = 1 + clamp((t - start) / 4) * 0.08;
  return (
    <g>
      <defs>
        <radialGradient id="rl-set" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor="#FBE3CF" /><stop offset="0.6" stopColor="#E9B99A" /><stop offset="1" stopColor="#B9806A" /></radialGradient>
        <linearGradient id="rl-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.55" /></linearGradient>
      </defs>
      <rect x={L} y={top} width={sw} height={sh} fill="url(#rl-set)" />
      <ellipse cx={0} cy={110} rx={150} ry={34} fill="#C98F72" />
      <ellipse cx={0} cy={104} rx={90} ry={14} fill="rgba(80,40,20,0.35)" />
      <g transform={`translate(0 ${-14 + bob(t, 0, 4)}) scale(${zoom})`}><RealBottle s={1.05} id="rl-b" /></g>
      <circle cx={-110} cy={-150} r={26} fill="#fff" opacity={0.18} />
      <circle cx={95} cy={-90} r={14} fill="#fff" opacity={0.22} />
      <rect x={L} y={top} width={sw} height={sh} fill="url(#rl-fade)" />
      {/* right rail */}
      {[0, 1, 2].map((k) => (
        <g key={k} transform={`translate(${sw / 2 - 30} ${70 + k * 62})`} fill="#fff">
          {k === 0 && <path d="M0 8 C-14 -2 -14 -14 -6 -16 C-2 -17 0 -14 0 -12 C0 -14 2 -17 6 -16 C14 -14 14 -2 0 8Z" transform="scale(1.4)" />}
          {k === 1 && <path d="M-15 -12 h30 a5 5 0 0 1 5 5 v14 a5 5 0 0 1 -5 5 h-18 l-9 7 v-7 h-3 a5 5 0 0 1 -5 -5 v-14 a5 5 0 0 1 5 -5Z" />}
          {k === 2 && <path d="M-14 4 L14 -12 L6 16 L1 5Z" />}
        </g>
      ))}
      <g transform={`translate(${L + 34} ${sh / 2 - 84})`}>
        <BrandAvatar r={17} id="rl" />
        <text x={28} y={6} fontFamily={SANS} fontWeight={700} fontSize={15} fill="#fff">yourhandle</text>
        <text x={28} y={30} fontFamily={SANS} fontWeight={500} fontSize={12} fill="#fff" opacity={0.85}>Paid partnership with Glow Skin Co.</text>
      </g>
      <rect x={L} y={sh / 2 - 6} width={sw} height={4} fill="rgba(255,255,255,0.35)" />
      <rect x={L} y={sh / 2 - 6} width={sw * prog} height={4} fill="#fff" />
    </g>
  );
};

/* ------------------------------------------------------------------ scenes */
const ORBIT_ITEMS = [0, 1, 2, 3, 4, 5, 6];
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const rise = easeOut(t / 0.8);
  const leave = ease((t - (T.say - 0.1)) / 0.45);
  const net = easeOut((t - 0.9) / 0.9);
  const ex = t - T.say;
  const bottleIn = pop(t, T.say + 0.25, 0.5);
  const phoneIn = pop(t, T.skincare + 0.15, 0.5);
  const fly = ease((t - T.messages) / 0.6);
  const flyPt = arcPt(330, 880, 760, 760, 280, fly);
  const ping = t >= T.messages + 0.55;
  const titleOut = 1 - ease((t - (T.say - 0.15)) / 0.3);
  return (
    <>
      <div style={{ opacity: titleOut }}>
        <Label t={t} bg="purple" l1={[["How", 0], ["does", 0.34], ["a", 0.52]]} top={300} />
        <div style={{ position: "absolute", top: 368, left: 0, right: 0, textAlign: "center", fontFamily: DISPLAY, fontWeight: 900, fontSize: 132, lineHeight: 1.1, letterSpacing: 1 }}>
          <Word t={t} a={T.brandDeal} color={C.white}>BRAND</Word> <Word t={t} a={0.88} color={C.white}>DEAL</Word>
        </div>
        <div style={{ position: "absolute", top: 530, left: 0, right: 0, fontFamily: SANS, fontWeight: 700, fontSize: 64, display: "flex", gap: 18, justifyContent: "center" }}>
          <Word t={t} a={1.18} color={C.ink}>actually</Word><Word t={t} a={T.work} color={C.ink}>work?</Word>
        </div>
      </div>
      {ex > 0 && <Label t={t} bg="purple" l1={[["A", T.say + 0.05], ["skincare", T.skincare], ["brand", T.skincare + 0.24]]} l2={[["messages", T.messages], ["you", T.messages + 0.4]]} />}
      <Stage>
        {/* hero: a big DM bubble with orbits and deal objects riding them */}
        <g opacity={1 - leave} transform={`translate(540 ${1080 + (1 - rise) * 600}) scale(${lerp(1, 0.4, leave)})`}>
          {[300, 420, 540].map((r, k) => (
            <ellipse key={k} cx={0} cy={0} rx={r * net} ry={r * 0.42 * net} fill="none" stroke={BG.purple.line} strokeWidth={3} transform={`rotate(${-14 + k * 9})`} />
          ))}
          <Shadow x={0} y={260} w={360} bg="purple" />
          <g transform={`translate(0 ${bob(t, 0, 12)}) scale(${lerp(0.6, 1, rise)})`}>
            <Bubble w={380} h={270} depth={30}>
              <circle cx={0} cy={0} r={86} fill="none" stroke={C.purple} strokeWidth={5} />
              <text x={0} y={30} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={92} fill={C.purple}>DM</text>
            </Bubble>
          </g>
          {ORBIT_ITEMS.map((k) => {
            const r = [300, 420, 540][k % 3];
            const ang = t * (0.5 + (k % 3) * 0.12) + k * 0.9;
            const x = Math.cos(ang) * r * net;
            const y = Math.sin(ang) * r * 0.42 * net;
            const front = Math.sin(ang) > 0;
            return (
              <g key={k} transform={`rotate(${-14 + (k % 3) * 9}) translate(${x} ${y}) rotate(${14 - (k % 3) * 9}) scale(${(front ? 1 : 0.75) * net})`} opacity={front ? 1 : 0.7}>
                <Mini k={k} s={0.8} />
              </g>
            );
          })}
        </g>
        {/* example: brand bottle and phone, a DM flies across on a dashed arc */}
        {ex > 0 && (
          <g>
            <Shadow x={330} y={1170} w={220} bg="purple" />
            <g transform={`translate(330 ${1030 + bob(t, 1, 8)}) scale(${bottleIn})`}><RealBottle s={1.25} id="hk-b" /></g>
            <Shadow x={760} y={1245} w={250} bg="purple" />
            <g transform={`translate(760 ${960 + bob(t, 2, 8) + (1 - clamp(phoneIn)) * 200}) scale(${clamp(phoneIn * 1.2)})`}>
              <RealPhone w={260} h={530} id="hk-p"><Inbox t={t} at={T.messages + 0.55} sw={236.6} sh={506.6} /></RealPhone>
            </g>
            {t >= T.messages - 0.1 && <path d="M330 860 Q545 560 760 740" stroke={BG.purple.line} strokeWidth={4} fill="none" strokeDasharray="14 12" opacity={1 - ease((t - T.messages - 0.9) / 0.3)} />}
            {on(t, T.messages, T.messages + 0.62) && <g transform={`translate(${flyPt.x} ${flyPt.y - 40}) rotate(${lerp(-15, 15, fly)})`}><Mini k={0} s={0.9} /></g>}
            {ping && <Rings x={760} y={760} t={t} a={T.messages + 0.55} bg="purple" n={3} max={230} arc />}
          </g>
        )}
      </Stage>
    </>
  );
};

/** Step 1: a huge phone rises from the bottom, the profile gets verified, the email pins on. */
const S1: React.FC<{ t: number; s: Sec }> = ({ t, s }) => {
  // v4 object carry (kit T05): the hook's inbox phone (x 760, 260 px wide) grows into this profile phone, and the
  // lavender floods out of it over the purple. The inbox fades into the profile as if the DM was tapped.
  const c = expoOut((t - s.at) / 0.75);
  const px = lerp(760, 540, c);
  const py = lerp(960 + bob(s.at, 2, 8), 1300, c);
  const ps = lerp(260 / 640, 1, c);
  const inboxO = 1 - expoOut((t - s.at - 0.15) / 0.45);
  const flood = expoOut((t - s.at) / 0.6);
  const ring = (t - s.at) * 40;
  const env = easeOut((t - T.email) / 0.45);
  const envPt = arcPt(-80, 700, 170, 720, 120, env);
  return (
    <>
      {flood < 1 && (
        <Stage>
          <defs><mask id="s1-flood"><rect width={W} height={H} fill="#fff" /><circle cx={px} cy={py} r={flood * 1600} fill="#000" /></mask></defs>
          <rect width={W} height={H} fill={C.purple} mask="url(#s1-flood)" />
        </Stage>
      )}
      <Label t={t} bg="lav" l1={[["1.", s.at], ["The", T.dm - 0.06], ["DM", T.dm]]} l2={[["Check", T.check], ["it's", T.check + 0.22], ["real", T.check + 0.46]]} />
      <Stage>
        <g transform={`translate(${px} ${py}) scale(${ps})`}>
          <RealPhone w={640} h={1300} id="s1-p">
            <Profile t={t} vAt={T.verified} sw={582.4} sh={1242.4} ring={ring} />
            {inboxO > 0.002 && (
              <g transform={`translate(${-(1 - inboxO) * 600} 0) scale(${582.4 / 236.6})`}>
                <rect x={-118.3} y={-253.3} width={236.6} height={506.6} fill={C.white} />
                <Inbox t={t} at={T.messages + 0.55} sw={236.6} sh={506.6} />
              </g>
            )}
          </RealPhone>
        </g>
        {t >= T.email && <g transform={`translate(${env < 1 ? envPt.x : 170} ${env < 1 ? envPt.y : 720}) rotate(${lerp(-25, -8, env)})`}><Envelope /></g>}
        <Pin x1={240} y1={680} x2={540} y2={560} t={t} a={T.email + 0.3} bg="lav" label="collabs@brand.com" dark fs={40} />
      </Stage>
    </>
  );
};

/** Step 2: a clipboard drops in, three callouts pin out on dashed lines. */
const S2: React.FC<{ t: number; s: Sec }> = ({ t, s }) => {
  const drop = clamp((t - s.at) / 0.5);
  const y = drop < 1 ? lerp(-500, 0, easeIn(drop)) : 0;
  const squash = on(t, s.at + 0.5, s.at + 0.62) ? 0.9 : 1;
  const ticks = [T.what, T.howMany, T.byWhen].map((a) => clamp((t - a - 0.1) / 0.3));
  return (
    <>
      <Label t={t} bg="yellow" l1={[["2.", s.at], ["The", T.brief - 0.06], ["brief", T.brief]]} l2={[["What,", T.what], ["how", T.howMany], ["many,", T.howMany + 0.16], ["when", T.byWhen + 0.2]]} />
      <Stage>
        <Shadow x={540} y={1300} w={420} bg="yellow" lift={-y} />
        <g transform={`translate(540 ${980 + y + bob(t, 0, 6)}) scale(${1 / squash} ${squash})`}><Clipboard ticks={ticks} /></g>
        <Pin x1={400} y1={860} x2={240} y2={640} t={t} a={T.what} bg="yellow" label="Reel idea" />
        <Pin x1={700} y1={980} x2={790} y2={1180} t={t} a={T.howMany} bg="yellow" label="1 Reel + 2 Stories" dark fs={34} />
        <Pin x1={400} y1={1100} x2={250} y2={1240} t={t} a={T.byWhen} bg="yellow" label="By 12 Dec" />
      </Stage>
    </>
  );
};

/** Step 3: rate card and brand face each other. The card flies over, a budget question comes back. */
const S3: React.FC<{ t: number; s: Sec }> = ({ t, s }) => {
  const inL = expoOut((t - s.at - 0.05) / 0.6);
  const inR = expoOut((t - s.at - 0.2) / 0.6);
  const wu = windUp(t, T.sendCard);
  const st = settle(t, T.sendCard + 0.7);
  const fly = ease((t - T.sendCard) / 0.7);
  const tagPt = arcPt(300, 980, 760, 760, 260, fly);
  const q = ease((t - T.budget) / 0.7);
  const qPt = arcPt(760, 860, 320, 1000, 200, q);
  return (
    <>
      <Label t={t} bg="ink" l1={[["3.", s.at], ["Your", T.rate - 0.12], ["rate", T.rate]]} l2={[["Rate", T.sendCard + 0.3], ["card", T.sendCard + 0.46], ["or", T.or], ["budget?", T.budget + 0.66]]} />
      <Stage>
        <Shadow x={300 - (1 - inL) * 700} y={1180} w={300} bg="ink" />
        <Shadow x={780 + (1 - inR) * 600} y={1180} w={220} bg="ink" />
        <g transform={`translate(${780 + (1 - inR) * 600} ${1030 + bob(t, 2, 8)})`}><RealBottle s={1.15} id="s3-b" /></g>
        {t >= T.sendCard - 0.1 && <path d="M300 900 Q530 520 760 700" stroke={BG.ink.line} strokeWidth={4} fill="none" strokeDasharray="14 12" opacity={0.8} />}
        <g transform={`translate(${tagPt.x - (1 - inL) * 700 - wu * 30} ${tagPt.y + bob(t, 0, 8) + wu * 18}) rotate(${lerp(-6, 354, fly) - wu * 8}) scale(${lerp(1, 0.55, fly) * (1 - wu * 0.08) * (1 + st)} ${lerp(1, 0.55, fly) * (1 - wu * 0.08) * (1 - st)})`}><PriceTag /></g>
        {t >= T.budget && (
          <g transform={`translate(${q < 1 ? qPt.x : 320} ${q < 1 ? qPt.y : 1000}) scale(${pop(t, T.budget, 0.4)})`}>
            <Bubble w={300} h={130} fill={C.white} depth={12}>
              <text x={0} y={16} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={44} fill={C.ink}>Budget?</text>
            </Bubble>
          </g>
        )}
        {t >= T.budget + 0.7 && <Rings x={320} y={1000} t={t} a={T.budget + 0.7} bg="ink" n={2} max={200} />}
      </Stage>
    </>
  );
};

/** Step 4: the contract unfolds, usage rights get highlighted, lines shoot out to where and how long. */
const S4: React.FC<{ t: number; s: Sec }> = ({ t, s }) => {
  const unfold = clamp((t - T.contract + 0.3) / 0.7);
  const hl = easeOut((t - T.usage) / 0.5);
  const mag = easeOut((t - T.usage + 0.25) / 0.5);
  const clockA = (t - T.howLong) * 360;
  const wIn = pop(t, T.where, 0.45);
  const hIn = pop(t, T.howLong, 0.45);
  // v4 surprise (Huashu focus pull): the rest of the contract blurs and dims, the usage line stays sharp and flashes once
  const focus = ease((t - T.usage + 0.1) / 0.3) * (1 - ease((t - T.usage - 1.15) / 0.4));
  const flash = t >= T.usage + 0.2 && t < T.usage + 0.45 ? 1 - (t - T.usage - 0.2) / 0.25 : 0;
  return (
    <>
      <Label t={t} bg="purple" l1={[["4.", s.at], ["The", T.contract - 0.06], ["contract", T.contract]]} l2={[["Read", T.read], ["the", T.read + 0.24], ["usage", T.usage], ["rights", T.usage + 0.3]]} />
      <Stage>
        <defs>
          <filter id="s4-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={focus * 6} /></filter>
          <clipPath id="s4-band"><rect x={-260} y={-16} width={520} height={64} /></clipPath>
        </defs>
        <Shadow x={540} y={1300} w={460} bg="purple" />
        <g transform={`translate(540 ${960 + bob(t, 0, 6)}) rotate(-3) scale(${pop(t, s.at, 0.45)})`}>
          <g filter={focus > 0.01 ? "url(#s4-blur)" : undefined} opacity={1 - focus * 0.5}><Doc unfold={unfold} hl={hl} /></g>
          {focus > 0.01 && <g clipPath="url(#s4-band)"><Doc unfold={unfold} hl={hl} /></g>}
          {flash > 0 && <rect x={-212} y={-10} width={420} height={52} rx={10} fill="#fff" opacity={flash * 0.6} />}
        </g>
        {t >= T.usage - 0.25 && (
          <g transform={`translate(${lerp(1200, 690, mag)} ${lerp(1100, 950, mag)}) rotate(-30)`}>
            <circle r={70} fill="rgba(255,255,255,0.25)" stroke={C.white} strokeWidth={12} />
            <rect x={-12} y={70} width={24} height={120} rx={12} fill={C.ink} stroke={C.white} strokeWidth={4} />
          </g>
        )}
        {t >= T.where && (
          <g>
            <line x1={330} y1={760} x2={lerp(330, 190, wIn)} y2={lerp(760, 660, wIn)} stroke={BG.purple.line} strokeWidth={4} strokeDasharray="12 10" />
            <g transform={`translate(170 640) scale(${wIn})`}>
              <circle r={92} fill={C.lav} stroke={OUT} strokeWidth={SW} />
              {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-45 + c * 32} y={-50 + r * 32} width={26} height={26} rx={5} fill={C.purple} />))}
              <text y={-120} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={38} fill={C.white}>Where</text>
            </g>
          </g>
        )}
        {t >= T.howLong && (
          <g>
            <line x1={700} y1={1140} x2={lerp(700, 880, hIn)} y2={lerp(1140, 1190, hIn)} stroke={BG.purple.line} strokeWidth={4} strokeDasharray="12 10" />
            <g transform={`translate(900 1180) scale(${hIn})`}>
              <circle r={92} fill={C.yellow} stroke={OUT} strokeWidth={SW} />
              <circle r={62} fill={C.white} stroke={OUT} strokeWidth={4} />
              <line x1={0} y1={0} x2={0} y2={-46} stroke={C.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${clockA})`} />
              <line x1={0} y1={0} x2={30} y2={0} stroke={C.ink} strokeWidth={7} strokeLinecap="round" transform={`rotate(${clockA / 12})`} />
              <text y={140} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={38} fill={C.white}>How long</text>
            </g>
          </g>
        )}
      </Stage>
    </>
  );
};

/** Step 5: the draft flies to the brand with a flip, comes back approved, two edit rounds pin on. */
const S5: React.FC<{ t: number; s: Sec }> = ({ t, s }) => {
  const go = ease((t - T.send) / 0.6);
  const back = ease((t - T.approve - 0.25) / 0.6);
  const p1 = arcPt(300, 980, 700, 820, 240, go);
  const p2 = arcPt(700, 820, 330, 980, 160, back);
  const first = t < T.approve + 0.25;
  const pos = first ? p1 : p2;
  const flip = first ? Math.cos(Math.PI * 2 * go) : Math.cos(Math.PI * 2 * back);
  const check = pop(t, T.approve, 0.35);
  const sIn = expoOut((t - s.at) / 0.6);
  const wu = windUp(t, T.send);
  const st = settle(t, T.send + 0.6) + settle(t, T.approve + 0.85);
  return (
    <>
      <Label t={t} bg="lav" l1={[["5.", s.at], ["The", T.draft - 0.06], ["draft", T.draft]]} l2={[["Agree", T.edits], ["the", T.edits + 0.6], ["edits", T.editsWord]]} />
      <Stage>
        <Shadow x={330 - (1 - sIn) * 700} y={1180} w={300} bg="lav" />
        <Shadow x={800} y={1180} w={220} bg="lav" />
        <g transform={`translate(800 ${1030 + bob(t, 2, 8)}) scale(${pop(t, s.at + 0.2, 0.5)})`}><RealBottle s={1.15} id="s5-b" /></g>
        {on(t, T.send - 0.1, T.approve + 1) && <path d="M300 900 Q500 560 700 760" stroke={BG.lav.line} strokeWidth={4} fill="none" strokeDasharray="14 12" />}
        <g transform={`translate(${pos.x - (1 - sIn) * 700 - wu * 28} ${pos.y + bob(t, 0, 8) + wu * 16}) scale(${Math.max(0.15, Math.abs(flip)) * (1 - wu * 0.08) * (1 + st)} ${(1 - wu * 0.08) * (1 - st)})`}><Clapper check={check} /></g>
        {on(t, T.approve, T.approve + 1.2) && <Rings x={700} y={820} t={t} a={T.approve} bg="lav" n={2} max={240} />}
        {[0, 1].map((k) => {
          const a = T.editsWord - 0.3 + k * 0.25;
          if (t < a) return null;
          const sp = pop(t, a, 0.4);
          return (
            <g key={k} transform={`translate(${650 + k * 150} 1270) scale(${sp}) rotate(${(t - a) * 120})`}>
              <circle r={56} fill={C.white} stroke={OUT} strokeWidth={4} />
              <path d="M-26 -8 A28 28 0 1 1 -8 26" stroke={C.purple} strokeWidth={9} fill="none" strokeLinecap="round" />
              <path d="M-40 -14 L-24 -2 L-14 -22Z" fill={C.purple} />
            </g>
          );
        })}
      </Stage>
    </>
  );
};

/** Step 6: the post goes live with signal rings, a shutter iris snaps, the calendar flips to day 7. */
const S6: React.FC<{ t: number; s: Sec }> = ({ t, s }) => {
  const rise = expoOut((t - s.at) / 0.7);
  const shot = t - T.screenshot;
  const iris = shot > 0 && shot < 0.5 ? Math.sin((shot / 0.5) * Math.PI) : 0;
  const day = Math.min(7, Math.max(1, 1 + Math.floor(((t - T.seven + 0.4) / 0.6) * 6)));
  const cal = pop(t, T.seven - 0.4, 0.4);
  return (
    <>
      <Label t={t} bg="ink" l1={[["6.", s.at], ["It", T.live - 0.24], ["goes", T.live - 0.2], ["live", T.live]]} l2={[["Screenshot", T.screenshot], ["on", T.seven - 0.3], ["day", T.seven], ["7", T.seven + 0.3]]} />
      <Stage>
        {t >= T.live && <Rings x={540} y={960} t={t} a={T.live} bg="ink" n={4} max={480} />}
        <Shadow x={540} y={1335} w={340} bg="ink" />
        <g transform={`translate(540 ${960 + bob(t, 0, 7) + (1 - rise) * 900})`}>
          <RealPhone w={360} h={700} id="s6-p" dark screen="#000">
            <ReelScreen t={t} sw={327.6} sh={667.6} start={T.live} />
            {t >= T.live && (
              <g transform={`translate(0 -250) scale(${pop(t, T.live, 0.35)})`}>
                <rect x={-85} y={-30} width={170} height={60} rx={30} fill={C.red} stroke={OUT} strokeWidth={4} />
                <circle cx={-48} cy={0} r={11} fill="#fff" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 5))} />
                <text x={12} y={13} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={34} fill="#fff">LIVE</text>
              </g>
            )}
            {iris > 0 && (
              <g>
                {Array.from({ length: 6 }, (_, k) => (
                  <path key={k} d="M0 0 L460 -130 L460 175Z" fill={C.ink2} stroke={C.yellow} strokeWidth={3} transform={`rotate(${k * 60 + iris * 40}) translate(${lerp(380, 0, iris)} 0)`} />
                ))}
              </g>
            )}
          </RealPhone>
        </g>
        {t >= T.seven - 0.4 && (
          <g>
            <Shadow x={860} y={820} w={150} bg="ink" />
            <g transform={`translate(860 ${690 + bob(t, 3, 6)}) rotate(8) scale(${cal * 0.95})`}><CalendarObj n={day} /></g>
          </g>
        )}
      </Stage>
    </>
  );
};

/** Step 7: an invoice prints out of a printer, rows tick on the words, a signature writes itself. */
const S7: React.FC<{ t: number; s: Sec }> = ({ t, s }) => {
  const pr = easeOut((t - s.at - 0.3) / 1.1);
  const sig = clamp((t - T.writing + 0.1) / 0.7);
  const rows: [string, string, number][] = [["Deal name", "Glow Skin Co. x You", T.dealName], ["Deliverables", "1 Reel + 2 Stories", T.deliverables], ["Payment date", "Pay by 15 Jan", T.paymentDate]];
  const paperH = 600 * pr;
  return (
    <>
      <Label t={t} bg="yellow" l1={[["7.", s.at], ["The", T.invoice - 0.06], ["invoice", T.invoice]]} l2={[["Get", T.writing - 0.25], ["it", T.writing - 0.1], ["in", T.writing - 0.05], ["writing", T.writing]]} />
      <Stage>
        <defs><clipPath id="paper"><rect x={-260} y={0} width={520} height={paperH + 30} /></clipPath></defs>
        <g transform={`translate(540 ${640 + bob(t, 0, 3)})`}>
          <g clipPath="url(#paper)" transform="translate(0 30)">
            <g transform={`translate(0 ${paperH - 600})`}>
              <path d="M-210 0 H210 V580 l-21 20 l-21 -20 l-21 20 l-21 -20 l-21 20 l-21 -20 l-21 20 l-21 -20 l-21 20 l-21 -20 l-21 20 l-21 -20 l-21 20 l-21 -20 l-21 20 l-21 -20 l-21 20 l-21 -20 l-21 20 l-21 -20 V0Z" fill={C.white} stroke={OUT} strokeWidth={SW} />
              <text x={-170} y={80} fontFamily={SANS} fontWeight={900} fontSize={44} fill={C.ink} letterSpacing={2}>INVOICE</text>
              {rows.map(([l, v, a], k) => {
                const on1 = clamp((t - a) / 0.3);
                return (
                  <g key={k} transform={`translate(-170 ${150 + k * 120})`}>
                    <rect x={-8} y={30} width={lerp(0, 330, on1)} height={44} rx={8} fill={C.yellow} />
                    <text x={0} y={18} fontFamily={SANS} fontWeight={700} fontSize={24} fill={C.grey} letterSpacing={1.5}>{l.toUpperCase()}</text>
                    <text x={0} y={64} fontFamily={SANS} fontWeight={800} fontSize={30} fill={C.ink}>{v}</text>
                    <g transform={`translate(345 50) scale(${pop(t, a + 0.1, 0.35)})`}>
                      <circle r={22} fill={C.green} stroke={OUT} strokeWidth={3} />
                      <path d="M-10 0 L-3 8 L11 -7" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
                    </g>
                  </g>
                );
              })}
              <path d="M-150 545 C-125 505 -110 512 -116 535 C-120 552 -96 545 -82 525 C-72 510 -64 518 -68 535 C-70 548 -52 542 -38 530 C-24 518 -16 526 -6 538 C10 552 34 526 58 530 C80 534 100 542 136 524" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - sig)} />
            </g>
          </g>
          <g transform={`scale(${pop(t, s.at, 0.45)})`}><Printer /></g>
        </g>
        <Shadow x={540} y={1340} w={420} bg="yellow" o={pr} />
      </Stage>
    </>
  );
};

/** Recap: every scene as a tilted strip, each one sliding in on its word. */
const STRIPS: { w: string; bg: string; fg: string }[] = [
  { w: "DM", bg: C.lav, fg: C.ink }, { w: "BRIEF", bg: C.yellow, fg: C.ink }, { w: "RATE", bg: C.ink, fg: C.yellow },
  { w: "CONTRACT", bg: C.purple2, fg: C.white }, { w: "DRAFT", bg: C.lav, fg: C.ink }, { w: "LIVE", bg: C.ink, fg: C.yellow },
  { w: "INVOICE", bg: C.yellow, fg: C.ink },
];
const Recap: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.recap;
  return (
    <>
      <Stage>
        {STRIPS.map((st, k) => {
          const a = T.recapWords[k];
          if (t < a - 0.05) return null;
          const p = easeOut((t - a) / 0.4);
          const dir = k % 2 ? 1 : -1;
          const y = 560 + k * 112;
          const drift = (lt - (a - T.recap)) * 14 * dir;
          const next = k + 1 < STRIPS.length ? T.recapWords[k + 1] : T.thatsBrandDeal;
          const lit = t >= a && t < next;
          return (
            <g key={k} transform={`translate(${540 + (1 - p) * dir * 1300 + drift} ${y}) rotate(-8)`}>
              <rect x={-760} y={-58} width={1520} height={116} fill={st.bg} stroke={OUT} strokeWidth={SW} />
              <g transform="translate(-230 0)"><Mini k={k} s={0.85} /></g>
              <text x={-140} y={24} fontFamily={DISPLAY} fontWeight={900} fontSize={66} fill={st.fg} letterSpacing={2}>{st.w}</text>
              {lit && <rect x={-760} y={-58} width={1520} height={116} fill="none" stroke={C.white} strokeWidth={8} />}
            </g>
          );
        })}
      </Stage>
      <Label t={t} bg="purple" l1={[["That's", T.thatsBrandDeal], ["a", T.thatsBrandDeal + 0.38]]} l2={[["brand", T.brandDealWord], ["deal", T.brandDealWord + 0.18]]} top={280} />
    </>
  );
};

/** DealDock: the seven steps orbit a phone and dock into its list. */
const DealDock: React.FC<{ t: number }> = ({ t }) => {
  const rise = pop(t, T.dd, 0.55);
  const out = ease((t - T.sting) / 0.35);
  const lt = t - T.dd;
  const tick = (k: number) => lerp(T.dd + 0.9, T.finalRecord, k / 6);
  return (
    <>
      <div style={{ position: "absolute", top: 280, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, opacity: inn(t, T.ddName, 0.35) * (1 - out) }}>
        <svg width={96} height={96} viewBox="56 53 192 192">
          <rect x="74" y="71" width="145" height="145" rx="40" fill={C.ink} />
          <path fill={C.yellow} fillRule="evenodd" d="M163.5 90h23.5v96h-23v-10.5c-5.3 8.1-12.2 12.2-21.9 12.2-18.9 0-29.8-14.3-29.8-37.8 0-23.7 11-38.3 30.1-38.3 8.7 0 15.8 3.8 21.1 11.6V90Zm-13.2 38.8c-8.9 0-14 7.6-14 21.1 0 13.4 5.1 20.5 14 20.5 8.9 0 14-7.5 14-20.8 0-13.2-5.1-20.8-14-20.8Z" />
        </svg>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 88, color: C.ink, letterSpacing: -2 }}>DealDock</span>
      </div>
      <Label t={t} bg="yellow" out={T.sting} top={400} l1={[["Every", T.dd + 0.8], ["deal", T.dd + 0.95], ["in", T.inView - 0.1], ["view", T.inView]]} l2={[["first", T.firstDm], ["DM", T.firstDm + 0.24], ["to", T.finalRecord - 0.4], ["final", T.finalRecord - 0.2], ["record", T.finalRecord]]} />
      <Stage>
        <g opacity={1 - out} transform={`translate(540 1030) scale(${lerp(1, 0.2, out)})`}>
          {[260, 380].map((r, k) => <ellipse key={k} rx={r} ry={r * 0.45} fill="none" stroke={BG.yellow.line} strokeWidth={3} transform={`rotate(${-12 + k * 10})`} opacity={0.6} />)}
          <g transform={`translate(0 ${bob(t, 0, 6)}) scale(${rise})`}>
            <PhoneObj w={300} h={560} screen={C.cream}>
              <rect x={-132} y={-262} width={264} height={70} rx={20} fill={C.ink} />
              <text x={0} y={-216} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={28} fill={C.yellow}>Deals</text>
              {STRIPS.map((st, k) => {
                const a = tick(k);
                const done = t >= a;
                return (
                  <g key={k} transform={`translate(-100 ${-150 + k * 52})`}>
                    {k < 6 && <line x1={0} y1={0} x2={0} y2={52} stroke={t >= tick(k + 1) ? C.ink : "#D8D0C2"} strokeWidth={5} />}
                    <circle r={15} fill={done ? C.ink : C.cream} stroke={done ? C.ink : "#D8D0C2"} strokeWidth={4} transform={`scale(${done ? pop(t, a, 0.3) : 1})`} />
                    {done && <circle r={6} fill={C.yellow} />}
                    <text x={30} y={10} fontFamily={SANS} fontWeight={700} fontSize={26} fill={done ? C.ink : C.grey}>{st.w.charAt(0) + st.w.slice(1).toLowerCase()}</text>
                  </g>
                );
              })}
              {t >= T.finalRecord && (
                <g transform={`translate(60 230) scale(${pop(t, T.finalRecord, 0.35)})`}>
                  <rect x={-70} y={-24} width={140} height={48} rx={24} fill={C.green} />
                  <text y={9} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={24} fill="#fff">Recorded</text>
                </g>
              )}
            </PhoneObj>
          </g>
          {STRIPS.map((_, k) => {
            const a = tick(k);
            if (t >= a) return null;
            const r = [260, 380][k % 2];
            const ang = lt * 0.9 + k * 0.9;
            const dock = easeIn((t - a + 0.5) / 0.5);
            const x = lerp(Math.cos(ang) * r, -100, dock);
            const y = lerp(Math.sin(ang) * r * 0.45, -150 + k * 52, dock);
            return <g key={k} transform={`rotate(${-12 + (k % 2) * 10}) translate(${x} ${y}) rotate(${12 - (k % 2) * 10}) scale(${lerp(0.75, 0.2, dock) * rise})`}><Mini k={k} /></g>;
          })}
        </g>
      </Stage>
      <div style={{ position: "absolute", top: 1360, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "rgba(25,29,27,0.55)", opacity: rise * (1 - out) }}>Product preview, sample data</div>
    </>
  );
};

/** R3 style sting: a dot bounces, each bounce flips the colour and adds a word, then it becomes the logo. */
const Sting: React.FC<{ t: number }> = ({ t }) => {
  const lt = t - T.sting;
  const b1 = 0.45;
  const b2 = 0.9;
  const grow = 1.35;
  const bg = lt < b1 ? C.ink : lt < b2 ? C.yellow : lt < grow ? C.purple : C.yellow;
  let y = 960;
  if (lt < b1) y = lerp(300, 960, Math.pow(clamp(lt / b1), 2));
  else if (lt < b2) y = 960 - 260 * (1 - Math.pow((lt - b1) / ((b2 - b1) / 2) - 1, 2));
  else if (lt < grow) y = 960 - 160 * (1 - Math.pow((lt - b2) / ((grow - b2) / 2) - 1, 2));
  const squash = (lt > b1 - 0.04 && lt < b1 + 0.06) || (lt > b2 - 0.04 && lt < b2 + 0.06) ? 1.35 : 1;
  const g = pop(t, T.sting + grow, 0.5);
  const word = pop(t, T.sting + grow + 0.25, 0.4);
  const wipe = easeOut((lt - grow) / 0.45);
  return (
    <AbsoluteFill style={{ background: bg }}>
      {lt >= grow && <div style={{ position: "absolute", left: 540 - 1400 * wipe, top: 960 - 1400 * wipe, width: 2800 * wipe, height: 2800 * wipe, borderRadius: "50%", background: C.cream }} />}
      {lt < grow && <div style={{ position: "absolute", left: 540 - 46 * squash, top: y - 46 / squash - 46, width: 92 * squash, height: 92 / squash, borderRadius: 46, background: lt < b1 ? C.yellow : lt < b2 ? C.ink : C.yellow }} />}
      {lt >= b1 && lt < grow && (
        <div style={{ position: "absolute", top: 1010, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 96, color: lt < b2 ? C.ink : C.yellow, letterSpacing: -2 }}>{lt < b2 ? "Every deal." : "In view."}</div>
      )}
      {lt >= grow && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <svg width={300} height={300} viewBox="56 53 192 192" style={{ transform: `scale(${g})` }}>
            <rect x="74" y="71" width="145" height="145" rx="40" fill={C.ink} />
            <circle cx="211.5" cy="208.5" r="17.5" fill={C.ink} />
            <circle cx="211.5" cy="208.5" r="7.5" fill={C.cream} />
            <path fill={C.yellow} fillRule="evenodd" d="M163.5 90h23.5v96h-23v-10.5c-5.3 8.1-12.2 12.2-21.9 12.2-18.9 0-29.8-14.3-29.8-37.8 0-23.7 11-38.3 30.1-38.3 8.7 0 15.8 3.8 21.1 11.6V90Zm-13.2 38.8c-8.9 0-14 7.6-14 21.1 0 13.4 5.1 20.5 14 20.5 8.9 0 14-7.5 14-20.8 0-13.2-5.1-20.8-14-20.8Z" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 112, color: C.ink, letterSpacing: -3, opacity: clamp(word * 2), transform: `translateY(${(1 - word) * 30}px)` }}>DealDock</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** v4 atmosphere layer (Huashu: fill empty space quietly): a big outlined step number low in the frame, drifting up slowly. */
const StepMark: React.FC<{ t: number; s: Sec; n: number }> = ({ t, s, n }) => {
  const p = expoOut((t - s.at) / 0.8);
  const y = 1880 + (1 - p) * 120 - (t - s.at) * 8;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <text x={540} y={y} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={560} fill="none" stroke={BG[s.bg].line} strokeWidth={3} opacity={0.22 * p}>{`0${n}`}</text>
    </svg>
  );
};

/** Paper grain over everything, like the reference. */
const Grain: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.22 }}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 12) % 8} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={W} height={H} filter="url(#grain)" />
  </svg>
);

/* ------------------------------------------------------------------ audio */
const speaking = (t: number) => SPEECH.some(([a, b]) => t >= a - 0.05 && t <= b + 0.1);
type Fx = [number, string, number];
/*
 * v2 mix (user: "sound effects is louder than audio"). Each file's gain is set from its measured mean level
 * (volumedetect) so every effect sits about 12 dB under the voice (voice mean -24 dB). The third value is a
 * per-cue trim on top of that.
 */
/** v6: all effects about 9 dB quieter than v5, so they sit well under the voice. */
const SFX_MASTER = 0.35;
const SFX_GAIN: Record<string, number> = {
  "sfx/chime.wav": 0.047, "sfx/whoosh.wav": 0.056, "sfx/swoosh-quick.mp3": 0.1, "sfx/impact-cine.mp3": 0.12,
  "sfx/transition-soft.mp3": 0.16, "sfx/whoosh-fast.mp3": 0.25, "sfx/transition-snap.mp3": 0.23,
  "sfx/click.wav": 0.45, "sfx/click-camera.mp3": 0.68,
};
const SFX: Fx[] = [
  [0.05, "sfx/swoosh-quick.mp3", 1],
  [T.messages + 0.55, "sfx/chime.wav", 1],
  [T.verified, "sfx/click.wav", 1],
  // v6 (user: effects too loud and irritating): harsh impact and the second fast whoosh removed, camera and snap softened.
  [T.sendCard, "sfx/whoosh.wav", 1],
  [T.usage, "sfx/swoosh-quick.mp3", 0.9],
  [T.approve, "sfx/click.wav", 1],
  [T.screenshot, "sfx/click-camera.mp3", 0.6],
  [T.s7 + 0.3, "sfx/transition-soft.mp3", 1],
  [T.recap, "sfx/whoosh.wav", 1],
  [T.finalRecord, "sfx/chime.wav", 1],
  [T.sting, "sfx/transition-soft.mp3", 1],
  [T.sting + 1.35, "sfx/chime.wav", 1],
];
const SequenceAudio: React.FC<{ at: number; src: string; vol: number }> = ({ at, src, vol }) => (
  <Sequence from={Math.round(at * FPS)} durationInFrames={FPS * 4} layout="none"><Audio src={src} volume={vol} /></Sequence>
);

/* ------------------------------------------------------------------ main */
const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  // v6: wait for the bottle photo so no frame renders without it.
  const [bottleWait] = React.useState(() => delayRender("serum image"));
  React.useEffect(() => { const i = new Image(); i.onload = i.onerror = () => continueRender(bottleWait); i.src = A("serum-plain.png"); }, [bottleWait]);
  const t = frame / FPS;
  const i = secAt(t);
  const s = SECS[i];
  const th = BG[s.bg];
  // each new colour block lands slightly zoomed and settles, then drifts in slowly (motif:cut).
  // Step 1 starts at the hook's end zoom (1.03) so the carried phone doesn't jump.
  const settleZ = easeOut((t - s.at) / 0.5);
  const drift = ease((t - s.at) / (secEnd(i) - s.at));
  const cam = lerp(s.id === "s1" ? 1.03 : 1.06, 1, settleZ) + drift * 0.03;
  const stepN = /^s[1-7]$/.test(s.id) ? Number(s.id.slice(1)) : 0;
  // v4 transitions from the kit's atlas, drawn over the new scene for their first moments:
  // focal iris (T15) out of step 5's approval tick, and a time-lapse clock sweep (T23) from step 6's day 7 calendar.
  const VIG = "radial-gradient(circle at 50% 45%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.18) 100%)";
  const irisR = Math.pow(clamp((t - T.s6 - 0.05) / 0.75), 1.8) * 2300;
  const sweep = ease((t - T.s7) / 0.7) * 360;
  return (
    <AbsoluteFill style={{ background: th.bg, fontFamily: SANS }}>
      <Audio src={A("voice.mp3")} />
      {/* v3 music: the file is hot (mean -7.7 dB), so it sits about 18 dB under the voice while she speaks and a little higher in gaps. */}
      <Audio src={A("music-tonight.mp3")} volume={(f) => { const tt = f / FPS; const base = speaking(tt) ? 0.019 : 0.032; return base * (1 - ease((tt - (T.end - 0.8)) / 0.8)) * ease(tt / 0.4 + 0.3); }} />
      {SFX.map(([at, f, v], k) => <SequenceAudio key={k} at={at} src={A(f)} vol={v * SFX_MASTER * (SFX_GAIN[f] ?? 0.1)} />)}
      {s.id !== "sting" && (
        <AbsoluteFill style={{ transform: `scale(${cam})`, background: VIG }}>
          {stepN > 0 && <StepMark t={t} s={s} n={stepN} />}
          {s.id === "hook" && <Hook t={t} />}
          {s.id === "s1" && <S1 t={t} s={s} />}
          {s.id === "s2" && <S2 t={t} s={s} />}
          {s.id === "s3" && <S3 t={t} s={s} />}
          {s.id === "s4" && <S4 t={t} s={s} />}
          {s.id === "s5" && <S5 t={t} s={s} />}
          {s.id === "s6" && <S6 t={t} s={s} />}
          {s.id === "s7" && <S7 t={t} s={s} />}
          {s.id === "recap" && <Recap t={t} />}
          {s.id === "dd" && <DealDock t={t} />}
        </AbsoluteFill>
      )}
      {s.id === "s6" && irisR < 2300 && (
        <>
          <AbsoluteFill style={{ background: `${VIG}, ${BG.lav.bg}`, transform: "scale(1.03)", WebkitMaskImage: `radial-gradient(circle at 440px 870px, transparent ${irisR}px, #000 ${irisR + 1}px)`, maskImage: `radial-gradient(circle at 440px 870px, transparent ${irisR}px, #000 ${irisR + 1}px)` }}>
            <S5 t={t} s={SECS[5]} />
          </AbsoluteFill>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><circle cx={437} cy={867} r={irisR * 1.03} fill="none" stroke={C.yellow} strokeWidth={6} opacity={1 - irisR / 2300} /></svg>
        </>
      )}
      {s.id === "s7" && sweep < 360 && (
        <>
          <AbsoluteFill style={{ background: `${VIG}, ${BG.ink.bg}`, transform: "scale(1.03)", WebkitMaskImage: `conic-gradient(from 0deg at 860px 690px, transparent ${sweep}deg, #000 ${sweep}deg)`, maskImage: `conic-gradient(from 0deg at 860px 690px, transparent ${sweep}deg, #000 ${sweep}deg)` }}>
            <S6 t={t} s={SECS[6]} />
          </AbsoluteFill>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <line x1={870} y1={682} x2={870 + Math.sin((sweep * Math.PI) / 180) * 2600} y2={682 - Math.cos((sweep * Math.PI) / 180) * 2600} stroke={C.yellow} strokeWidth={6} />
            <circle cx={870} cy={682} r={12} fill={C.yellow} />
          </svg>
        </>
      )}
      {s.id === "sting" && <Sting t={t} />}
      <Grain t={t} />
    </AbsoluteFill>
  );
};

export const HowABrandDealWorksComposition: React.FC = () => (
  <Composition id="DealDockHowABrandDealWorks" component={Reel} durationInFrames={Math.round(T.end * FPS)} fps={FPS} width={W} height={H} />
);
