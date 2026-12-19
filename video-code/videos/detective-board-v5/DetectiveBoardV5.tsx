// DealDock - late payments reel, Style 2 "Detective board", v5: v4 played 15% faster (SPEED), plus a 4th board with a text-only follow-up tip.
// All times below are 'story time' (the original VO timeline); t = real seconds * SPEED.
// v4 layout: v3 (VO-timed typewriter captions) re-laid inside the Instagram safe zone
// (captions under the top 14%, everything above the bottom 35%, clear of the right button rail).
// Copy of detective-board-safe (v4 kept untouched). Beats follow vo/words.json.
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
const SPEED = 1.15; // VO is sped up by the same factor (atempo) in the mix
const DUR = 29.8; // real seconds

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
const BOARD_W = PANEL * 4;

// Camera: panel index over time (with eased moves), plus slow push-in and drift.
const camX = (t: number) => {
  const m1 = easeInOut((t - 6.6) / 0.8);
  const m2 = easeInOut((t - 19.05) / 0.8);
  const m3 = easeInOut((t - 26.5) / 0.8);
  return -(m1 + m2 + m3) * PANEL;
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

// ---------- Headline (typewriter, synced to the VO) ----------
// Each word types out across the time it is spoken (word times from vo/words.json).
// The untyped rest is laid out invisibly so centred lines never jump.
type W = [number, number]; // [start, end] seconds of each spoken word
const typedCount = (txt: string, times: W[], t: number) => {
  const words = txt.split(" ");
  let n = 0;
  for (let i = 0; i < words.length; i++) {
    const [s0, e0] = times[i];
    const d = Math.max(0.16, (e0 - s0) * 0.9);
    const k = Math.floor(clamp((t - s0) / d) * words[i].length + 1e-6);
    if (k <= 0) return n;
    n += k;
    if (k < words[i].length) return n;
    if (i < words.length - 1) n += 1; // the space
  }
  return txt.length;
};
// Even word times for captions with no voice under them (story seconds).
const evenWords = (txt: string, at: number, cps = 20): W[] => {
  let c = at;
  return txt.split(" ").map((w) => { const s0 = c; c += (w.length + 1) / cps; return [s0, c] as W; });
};

// ---------- Follow-up message card (text only) ----------
const MsgCard: React.FC<{ x: number; y: number; at: number; t: number }> = ({ x, y, at, t }) => {
  const p = pop(t, at, 0.5);
  const sway = Math.sin((t - at) * 2.1) * 0.5 * clamp((t - at - 0.4) * 2);
  const W_ = 780;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W_, transformOrigin: "50% 0%", transform: `rotate(${-1.5 + sway}deg) scale(${0.6 + 0.4 * p})`, opacity: clamp((t - at) * 8), zIndex: 3 }}>
      <div style={{ position: "relative", background: `linear-gradient(175deg, ${PAPER} 0%, #F7F1DF 100%)`, padding: "50px 44px 40px", boxShadow: "0 12px 26px rgba(0,0,0,0.38), 0 2px 3px rgba(0,0,0,0.25)", borderRadius: 3 }}>
        <div style={{ fontFamily: caveat, fontWeight: 700, fontSize: 58, color: RED, lineHeight: 1 }}>Send this:</div>
        <div style={{ marginTop: 22, background: "#E9F1FF", borderRadius: "28px 28px 28px 8px", padding: "26px 30px", fontFamily: inter, fontWeight: 600, fontSize: 36, lineHeight: 1.32, color: INK }}>
          Hi! Quick reminder: my invoice for the reel that went live on 1 Dec was due today. Could you share when the payment will go out? Thanks!
        </div>
        <div style={{ position: "absolute", right: 0, bottom: 0, width: 60, height: 60, background: "linear-gradient(135deg, transparent 50%, rgba(0,0,0,0.08) 50%)" }} />
      </div>
      <Pin x={W_ / 2} y={18} color={RED} t={t} at={at + 0.22} />
    </div>
  );
};

const Head: React.FC<{ l1: string; l2: string; w1: W[]; w2: W[]; out?: number; t: number; x: number; top: number; accent?: string }> = ({ l1, l2, w1, w2, out = 99, t, x, top, accent = "#FFD9D4" }) => {
  const at = w1[0][0];
  if (t < at) return null;
  const s1 = typedCount(l1, w1, t);
  const s2 = typedCount(l2, w2, t);
  const done = Math.max(w2[w2.length - 1][1], w2[w2.length - 1][0] + 0.16);
  const o = 1 - clamp((t - out) / 0.3);
  const cursorOn = t < done + 0.9 && (t < done || Math.floor((t - done) * 3.2) % 2 === 0);
  const onLine2 = t >= w2[0][0];
  const Cursor = () => (
    // zero net width (4 + 9 - 13) so the centred line never shifts
    <span style={{ display: "inline-block", width: 9, height: "0.82em", marginLeft: 4, marginRight: -13, verticalAlign: "-0.06em", background: "#FFFFFF", borderRadius: 2, boxShadow: "0 4px 14px rgba(0,0,0,0.4)" }} />
  );
  const line = (txt: string, shown: number, col: string, cursorHere: boolean) => (
    <div style={{ color: col, whiteSpace: "pre" }}>
      <span>{txt.slice(0, shown)}</span>
      {cursorHere && cursorOn && <Cursor />}
      <span style={{ opacity: 0 }}>{txt.slice(shown)}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: x, top, width: PANEL - 150, textAlign: "center", fontFamily: inter, fontWeight: 900, fontSize: 96, lineHeight: 1.04, letterSpacing: -3, textShadow: "0 6px 24px rgba(0,0,0,0.45)", zIndex: 6, opacity: o }}>
      {line(l1, s1, "#FFFFFF", !onLine2)}
      {line(l2, s2, accent, onLine2)}
    </div>
  );
};

// ---------- Stamp ----------
const Stamp: React.FC<{ x: number; y: number; at: number; t: number }> = ({ x, y, at, t }) => {
  const p = clamp((t - at) / 0.22);
  const sc = 2.4 - 1.4 * easeOut(p);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(-8deg) scale(${sc})`, opacity: p > 0 ? Math.min(1, p * 3) : 0, zIndex: 7 }}>
      <div style={{ border: `12px solid ${GREEN}`, color: GREEN, fontFamily: inter, fontWeight: 900, fontSize: 88, letterSpacing: 4, padding: "10px 40px", background: "rgba(255,253,244,0.9)", borderRadius: 10, boxShadow: "0 18px 30px rgba(0,0,0,0.3)" }}>
        CASE CLOSED
      </div>
    </div>
  );
};

export const DetectiveBoardV5: React.FC = () => {
  const f = useCurrentFrame();
  const t = (f / FPS) * SPEED;

  // stamp shake
  const st = t - 22.95;
  const shake = st > 0 && st < 0.35 ? Math.sin(st * 90) * 14 * (1 - st / 0.35) : 0;
  const push = interpolate(t, [0, DUR * SPEED], [1.06, 1.0], { easing: Easing.inOut(Easing.quad) });
  const driftY = Math.sin(t * 0.6) * 10;

  const P2 = PANEL, P3 = PANEL * 2, P4 = PANEL * 3;

  return (
    <AbsoluteFill style={{ background: "#7A5530", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: BOARD_W, height: H, transformOrigin: `${-camX(t) + W / 2}px ${H / 2}px`, transform: `translate(${camX(t) + shake}px, ${driftY + shake * 0.4}px) scale(${push})` }}>
        <Cork />

        {/* ---- Panel 1: where's your money ---- */}
        <Str t={t} at={3.15} pts={[[270, 620], [730, 820]]} />
        <Str t={t} at={4.85} pts={[[730, 820], [450, 1050]]} />
        <Note t={t} at={0.15} x={90} y={580} w={360} rot={-4} title="Posted the reel" sub="Day 1" size={66} />
        <Note t={t} at={3.0} x={560} y={780} w={340} rot={3} title="Day 94" sub="today" size={84} />
        <Note t={t} at={4.7} x={190} y={1010} w={520} rot={-2} title="MONEY??" size={104} color={RED} />
        <Head t={t} x={0} top={300} l1="Where's your" l2="money?" w1={[[5.5, 6.02], [6.02, 6.12]]} w2={[[6.12, 6.44]]} />

        {/* ---- Panel 2: connect the dots ---- */}
        <Str t={t} at={11.85} pts={[[P2 + 270, 620], [P2 + 750, 680]]} />
        <Str t={t} at={13.85} pts={[[P2 + 750, 680], [P2 + 280, 900]]} />
        <Str t={t} at={16.25} pts={[[P2 + 280, 900], [P2 + 750, 1000]]} />
        <Note t={t} at={9.15} x={P2 + 80} y={580} w={380} rot={-3} title="Terms in writing" sub="fee + due date" size={64} />
        <Note t={t} at={11.45} x={P2 + 580} y={640} w={340} rot={3} title="50% upfront" sub="before you post" size={64} />
        <Note t={t} at={13.45} x={P2 + 100} y={860} w={360} rot={-2} title="Invoice day 0" sub="go-live day" size={64} />
        <Note t={t} at={15.85} x={P2 + 580} y={960} w={340} rot={2} title="One deal list" sub="nothing slips" size={64} />
        <Head t={t} x={P2} top={300} l1="Connect the dots" l2="before you post." w1={[[7.12, 7.2], [7.2, 7.48], [7.48, 7.68]]} w2={[[7.68, 8.12], [8.12, 8.42], [8.42, 8.6]]} />

        {/* ---- Panel 3: case closed ---- */}
        <Str t={t} at={21.55} d={0.5} color={GREEN} pts={[[P3 + 250, 640], [P3 + 770, 640]]} />
        <Note t={t} at={19.8} x={P3 + 80} y={600} w={340} rot={-3} title="Posted" sub="Day 1" size={78} pin={GREEN} />
        <Note t={t} at={21.15} x={P3 + 620} y={600} w={300} rot={3} title="Paid" sub="Day 31" size={78} pin={GREEN} />
        <Stamp t={t} at={22.95} x={P3 + 100} y={900} />
        <Head t={t} x={P3} top={300} l1="Save this." l2="Get paid on time." w1={[[24.3, 24.4], [24.4, 24.58]]} w2={[[25.0, 25.18], [25.18, 25.44], [25.44, 25.64], [25.64, 25.96]]} />
        {/* ---- Panel 4: follow up (text only, no VO) ---- */}
        <Head t={t} x={P4} top={300} l1="Payment late?" l2="Follow up that day." w1={evenWords("Payment late?", 27.4)} w2={evenWords("Follow up that day.", 28.15)} />
        <MsgCard t={t} at={29.2} x={P4 + 70} y={600} />
        <div style={{ position: "absolute", left: P4, width: PANEL - 150, top: 1130, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: easeOut((t - 32.0) / 0.4), zIndex: 6 }}>
          <Img src={staticFile("clients/dealdock/character/dealdock-logo.svg")} style={{ width: 74, height: 74, background: "#fff", borderRadius: 16, padding: 9 }} />
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff", textShadow: "0 4px 14px rgba(0,0,0,0.4)" }}>DealDock</div>
        </div>
      </div>

      {/* lighting: warm top light + vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 30%, rgba(255,230,180,0.18), transparent 70%), radial-gradient(ellipse at center, transparent 55%, rgba(30,15,5,0.55) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

export const DetectiveBoardV5Composition = () => (
  <Composition id="DealDock-DetectiveBoardV5" component={DetectiveBoardV5} durationInFrames={Math.round(DUR * FPS)} fps={FPS} width={W} height={H} />
);
