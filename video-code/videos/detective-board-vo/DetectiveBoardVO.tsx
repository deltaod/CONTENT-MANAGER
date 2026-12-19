// DealDock - late payments reel, Style 2 "Detective board", v2 retimed to the ElevenLabs VO (28 s).
// Copy of detective-board-test (v1 kept untouched). Beats follow vo/words.json.
// Motion 2 (medium), graphics only. Built by Claude in code, no stock or AI images.
import React from "react";
import { AbsoluteFill, Composition, Img, staticFile, useCurrentFrame, interpolate, Easing } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";

const { fontFamily: inter } = loadInter("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });
const { fontFamily: caveat } = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] });

const FPS = 30;
const W = 1080;
const H = 1920;
const DUR = 28;

const RED = "#C8231B";
const GREEN = "#1E9E5A";
const PAPER = "#FFFDF4";
const INK = "#1C1A17";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = (x: number) => { const c = clamp(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
// overshoot pop 0 -> 1
const pop = (t: number, at: number, d = 0.45) => {
  const x = clamp((t - at) / d);
  const c1 = 1.7, c3 = c1 + 1;
  return x === 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

// The board is one long cork wall, 3 panels side by side; the camera pans across it.
const PANEL = W;
const BOARD_W = PANEL * 3;

// Camera: panel index over time (with eased moves), plus slow push-in and drift.
const camX = (t: number) => {
  const m1 = easeInOut((t - 6.6) / 0.8);
  const m2 = easeInOut((t - 19.05) / 0.8);
  return -(m1 + m2) * PANEL;
};

// ---------- Cork texture ----------
const Cork: React.FC = () => (
  <svg width={BOARD_W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
    <defs>
      <filter id="cork" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.14  0 0 0 0 0.05  0 0 0 2.4 -0.85" result="dark" />
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="big" />
        <feColorMatrix in="big" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.15  0 0 0 0.55 -0.15" result="blot" />
        <feMerge><feMergeNode in="blot" /><feMergeNode in="dark" /></feMerge>
      </filter>
      <filter id="flecks">
        <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="11" result="f" />
        <feColorMatrix in="f" type="matrix" values="0 0 0 0 0.93  0 0 0 0 0.8  0 0 0 0 0.6  0 0 0 2.2 -1.55" />
      </filter>
    </defs>
    <rect width={BOARD_W} height={H} fill="#B9884F" />
    <rect width={BOARD_W} height={H} filter="url(#cork)" />
    <rect width={BOARD_W} height={H} filter="url(#flecks)" opacity={0.85} />
  </svg>
);

// ---------- Pin ----------
const Pin: React.FC<{ x: number; y: number; color: string; t: number; at: number }> = ({ x, y, color, t, at }) => {
  const p = clamp((t - at) / 0.18);
  const drop = (1 - easeOut(p)) * -60;
  const sc = 1 + (1 - p) * 0.6;
  return (
    <div style={{ position: "absolute", left: x - 22, top: y - 22 + drop, width: 44, height: 44, opacity: p > 0 ? 1 : 0, transform: `scale(${sc})`, zIndex: 5 }}>
      {/* shadow of needle */}
      <div style={{ position: "absolute", left: 22, top: 26, width: 30, height: 8, borderRadius: 4, background: "rgba(0,0,0,0.35)", transform: "rotate(35deg)", transformOrigin: "0 50%", filter: "blur(2px)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.75) 0 10%, ${color} 34%, ${shade(color)} 100%)`, boxShadow: "0 6px 10px rgba(0,0,0,0.45)" }} />
    </div>
  );
};
const shade = (c: string) => (c === GREEN ? "#0E5E33" : "#7A120D");

// ---------- Note ----------
type NoteP = { x: number; y: number; w: number; rot: number; title: string; sub?: string; at: number; t: number; color?: string; size?: number; pin?: string };
const Note: React.FC<NoteP> = ({ x, y, w, rot, title, sub, at, t, color = INK, size = 72, pin = RED }) => {
  const p = pop(t, at, 0.5);
  const land = clamp((t - at) / 0.35);
  const lift = (1 - easeOut(land)) * 1;
  const sway = Math.sin((t - at) * 2.1) * 0.6 * clamp((t - at - 0.4) * 2);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transformOrigin: "50% 0%", transform: `rotate(${rot + sway}deg) scale(${0.6 + 0.4 * p + lift * 0.15})`, opacity: clamp((t - at) * 8), zIndex: 3 }}>
      <div style={{
        position: "relative", background: `linear-gradient(175deg, ${PAPER} 0%, #F7F1DF 100%)`,
        padding: "44px 30px 34px", textAlign: "center",
        boxShadow: `0 ${10 + lift * 40}px ${22 + lift * 40}px rgba(0,0,0,${0.38 - lift * 0.1}), 0 2px 3px rgba(0,0,0,0.25)`,
        borderRadius: 3,
      }}>
        {/* subtle paper curl at bottom-right */}
        <div style={{ position: "absolute", right: 0, bottom: 0, width: 60, height: 60, background: "linear-gradient(135deg, transparent 50%, rgba(0,0,0,0.08) 50%)" }} />
        <div style={{ fontFamily: caveat, fontWeight: 700, fontSize: size, lineHeight: 1, color }}>{title}</div>
        {sub && <div style={{ fontFamily: inter, fontWeight: 600, fontSize: 30, color: "#6B655A", marginTop: 12 }}>{sub}</div>}
      </div>
      <Pin x={w / 2} y={18} color={pin} t={t} at={at + 0.22} />
    </div>
  );
};

// ---------- String (draws on, with slight sag) ----------
const Str: React.FC<{ pts: [number, number][]; at: number; d?: number; t: number; color?: string }> = ({ pts, at, d = 0.6, t, color = RED }) => {
  const p = easeOut((t - at) / d);
  if (p <= 0) return null;
  let path = `M${pts[0][0]} ${pts[0][1]}`;
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + Math.hypot(x1 - x0, y1 - y0) * 0.06;
    path += ` Q${mx} ${my} ${x1} ${y1}`;
    len += Math.hypot(x1 - x0, y1 - y0) * 1.03;
  }
  return (
    <svg width={BOARD_W} height={H} style={{ position: "absolute", left: 0, top: 0, zIndex: 2, overflow: "visible" }}>
      <path d={path} stroke="rgba(0,0,0,0.3)" strokeWidth={8} fill="none" strokeLinecap="round" transform="translate(6,10)" strokeDasharray={len} strokeDashoffset={len * (1 - p)} style={{ filter: "blur(3px)" }} />
      <path d={path} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
    </svg>
  );
};

// ---------- Headline ----------
const Head: React.FC<{ l1: string; l2: string; at: number; out?: number; t: number; x: number; top: number; accent?: string }> = ({ l1, l2, at, out = 99, t, x, top, accent = "#FFD9D4" }) => {
  const a = easeOut((t - at) / 0.45), b = easeOut((t - at - 0.18) / 0.45);
  const o = 1 - clamp((t - out) / 0.3);
  const line = (txt: string, p: number, col: string) => (
    <div style={{ transform: `translateY(${(1 - p) * 60}px)`, opacity: p * o, color: col }}>{txt}</div>
  );
  return (
    <div style={{ position: "absolute", left: x, top, width: PANEL, textAlign: "center", fontFamily: inter, fontWeight: 900, fontSize: 104, lineHeight: 1.04, letterSpacing: -3, textShadow: "0 6px 24px rgba(0,0,0,0.45)", zIndex: 6 }}>
      {line(l1, a, "#FFFFFF")}
      {line(l2, b, accent)}
    </div>
  );
};

// ---------- Stamp ----------
const Stamp: React.FC<{ x: number; y: number; at: number; t: number }> = ({ x, y, at, t }) => {
  const p = clamp((t - at) / 0.22);
  const sc = 2.4 - 1.4 * easeOut(p);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(-8deg) scale(${sc})`, opacity: p > 0 ? Math.min(1, p * 3) : 0, zIndex: 7 }}>
      <div style={{ border: `12px solid ${GREEN}`, color: GREEN, fontFamily: inter, fontWeight: 900, fontSize: 104, letterSpacing: 4, padding: "10px 40px", background: "rgba(255,253,244,0.9)", borderRadius: 10, boxShadow: "0 18px 30px rgba(0,0,0,0.3)" }}>
        CASE CLOSED
      </div>
    </div>
  );
};

export const DetectiveBoardVO: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;

  // stamp shake
  const st = t - 22.95;
  const shake = st > 0 && st < 0.35 ? Math.sin(st * 90) * 14 * (1 - st / 0.35) : 0;
  const push = interpolate(t, [0, DUR], [1.06, 1.0], { easing: Easing.inOut(Easing.quad) });
  const driftY = Math.sin(t * 0.6) * 10;

  const P2 = PANEL, P3 = PANEL * 2;

  return (
    <AbsoluteFill style={{ background: "#7A5530", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: BOARD_W, height: H, transformOrigin: `${-camX(t) + W / 2}px ${H / 2}px`, transform: `translate(${camX(t) + shake}px, ${driftY + shake * 0.4}px) scale(${push})` }}>
        <Cork />

        {/* ---- Panel 1: where's your money ---- */}
        <Str t={t} at={3.15} pts={[[270, 560], [790, 850]]} />
        <Str t={t} at={4.85} pts={[[790, 850], [450, 1110]]} />
        <Note t={t} at={0.15} x={90} y={520} w={360} rot={-4} title="Posted the reel" sub="Day 1" size={66} />
        <Note t={t} at={3.0} x={610} y={810} w={360} rot={3} title="Day 94" sub="today" size={84} />
        <Note t={t} at={4.7} x={190} y={1090} w={520} rot={-2} title="MONEY??" size={104} color={RED} />
        <Head t={t} at={5.3} out={6.45} x={0} top={1430} l1="Where's your" l2="money?" />

        {/* ---- Panel 2: connect the dots ---- */}
        <Str t={t} at={11.85} pts={[[P2 + 270, 420], [P2 + 780, 520]]} />
        <Str t={t} at={13.85} pts={[[P2 + 780, 520], [P2 + 280, 830]]} />
        <Str t={t} at={16.25} pts={[[P2 + 280, 830], [P2 + 790, 960]]} />
        <Note t={t} at={9.15} x={P2 + 80} y={380} w={380} rot={-3} title="Terms in writing" sub="fee + due date" size={64} />
        <Note t={t} at={11.45} x={P2 + 600} y={480} w={360} rot={3} title="50% upfront" sub="before you post" size={64} />
        <Note t={t} at={13.45} x={P2 + 100} y={790} w={360} rot={-2} title="Invoice day 0" sub="go-live day" size={64} />
        <Note t={t} at={15.85} x={P2 + 610} y={920} w={360} rot={2} title="One deal list" sub="nothing slips" size={64} />
        <Head t={t} at={7.25} x={P2} top={1380} l1="Connect the dots" l2="before you post." />

        {/* ---- Panel 3: case closed ---- */}
        <Str t={t} at={21.55} d={0.5} color={GREEN} pts={[[P3 + 250, 520], [P3 + 820, 520]]} />
        <Note t={t} at={19.8} x={P3 + 80} y={480} w={340} rot={-3} title="Posted" sub="Day 1" size={78} pin={GREEN} />
        <Note t={t} at={21.15} x={P3 + 650} y={480} w={340} rot={3} title="Paid" sub="Day 31" size={78} pin={GREEN} />
        <Stamp t={t} at={22.95} x={P3 + 150} y={860} />
        <Head t={t} at={24.2} x={P3} top={1250} l1="Save this." l2="Get paid on time." />
        <div style={{ position: "absolute", left: P3, width: PANEL, top: 1560, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: easeOut((t - 25.6) / 0.4), zIndex: 6 }}>
          <Img src={staticFile("clients/dealdock/character/dealdock-logo.svg")} style={{ width: 74, height: 74, background: "#fff", borderRadius: 16, padding: 9 }} />
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff", textShadow: "0 4px 14px rgba(0,0,0,0.4)" }}>DealDock</div>
        </div>
      </div>

      {/* lighting: warm top light + vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 30%, rgba(255,230,180,0.18), transparent 70%), radial-gradient(ellipse at center, transparent 55%, rgba(30,15,5,0.55) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const DetectiveBoardVOComposition = () => (
  <Composition id="DealDock-DetectiveBoardVO" component={DetectiveBoardVO} durationInFrames={DUR * FPS} fps={FPS} width={W} height={H} />
);
