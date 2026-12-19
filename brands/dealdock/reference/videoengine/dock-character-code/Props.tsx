import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INK } from "./registry";
import { CREW_FONT } from "./SpeechBubble";

/** Scene props for character stories. Times are seconds from the scene start; x/y are 0..1 of the frame. */
export type StoryProp =
  | { type: "dm"; text: string; from?: string; start: number; end: number; y: number }
  | { type: "giftbox"; start: number; land: number; openAt: number; end: number; x: number; y: number; size: number; sticker?: string }
  | { type: "tip"; text: string; label?: string; start: number; end: number; y: number };

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, t: frame / fps };
};

/** An incoming direct message, as a phone-style card. */
const DmCard = ({ p }: { p: Extract<StoryProp, { type: "dm" }> }) => {
  const { frame, fps, t } = useT();
  const { width, height } = useVideoConfig();
  if (t < p.start || t >= p.end) return null;
  const s = spring({ frame: frame - Math.round(p.start * fps), fps, config: { damping: 12, stiffness: 170 } });
  const out = Math.min(1, (p.end - t) / 0.2);
  const w = width * 0.82;
  const fs = Math.round(width * 0.04);
  return (
    <div style={{ position: "absolute", left: (width - w) / 2, top: p.y * height, width: w, transform: `translateY(${(1 - s) * -60}px) scale(${0.85 + 0.15 * s})`, opacity: Math.min(s * 1.4, out), transformOrigin: "50% 0%" }}>
      <div style={{ background: "#fff", borderRadius: 34, padding: `${fs * 0.7}px ${fs * 0.8}px`, boxShadow: "0 18px 40px #2a1a4022, 0 2px 0 #2a1a400d", display: "flex", gap: fs * 0.6, alignItems: "flex-start", fontFamily: CREW_FONT }}>
        <div style={{ width: fs * 2.1, height: fs * 2.1, borderRadius: "50%", flex: "none", background: "linear-gradient(135deg,#ffb36b,#ff6f91)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: fs * 0.9 }}>B</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: fs * 0.62, fontWeight: 800, color: "#8b8398" }}>{p.from ?? "brand.official"} · now</div>
          <div style={{ fontSize: fs, fontWeight: 800, color: INK, lineHeight: 1.22, marginTop: 4 }}>{p.text}</div>
        </div>
      </div>
    </div>
  );
};

/** A gift box that drops in, wiggles, then pops open to reveal a sticker. */
const GiftBox = ({ p }: { p: Extract<StoryProp, { type: "giftbox" }> }) => {
  const { frame, fps, t } = useT();
  const { width, height } = useVideoConfig();
  if (t < p.start || t >= p.end) return null;
  const size = p.size * width;
  const drop = spring({ frame: frame - Math.round(p.start * fps), fps, config: { damping: 9, stiffness: 120 }, durationInFrames: Math.round((p.land - p.start) * fps) + 12 });
  const y = interpolate(drop, [0, 1], [-size * 1.6, p.y * height - size / 2]);
  const wiggle = t > p.openAt - 0.55 && t < p.openAt ? Math.sin(t * 60) * 7 : Math.sin(t * 3) * 2;
  const opened = t >= p.openAt;
  const o = opened ? Math.min(1, (t - p.openAt) / 0.35) : 0;
  const lidUp = opened ? spring({ frame: frame - Math.round(p.openAt * fps), fps, config: { damping: 10, stiffness: 160 } }) : 0;
  const stickerRise = opened ? spring({ frame: frame - Math.round((p.openAt + 0.08) * fps), fps, config: { damping: 11, stiffness: 120 } }) : 0;
  return (
    <div style={{ position: "absolute", left: p.x * width - size / 2, top: y, width: size, height: size, transform: `rotate(${wiggle}deg)` }}>
      <svg viewBox="0 0 200 200" width={size} height={size} style={{ overflow: "visible" }}>
        {/* sticker (behind the front of the box) */}
        <g transform={`translate(100 ${110 - stickerRise * 170}) scale(${0.4 + stickerRise * 1.35}) rotate(${-8 + stickerRise * 8 + Math.sin(t * 5) * 4 * stickerRise})`} opacity={o}>
          <path d="M 0 -42 L 12 -14 L 42 -12 L 19 8 L 26 38 L 0 22 L -26 38 L -19 8 L -42 -12 L -12 -14 Z" fill="#FFD84D" stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
          <path d="M 0 -42 L 12 -14 L 42 -12 L 19 8 L 26 38 L 0 22 L -26 38 L -19 8 L -42 -12 L -12 -14 Z" fill="none" stroke="#e0a81a" strokeWidth={3} strokeLinejoin="round" />
          <circle cx={-8} cy={-2} r={4} fill={INK} />
          <circle cx={8} cy={-2} r={4} fill={INK} />
          <path d="M -7 9 Q 0 15 7 9" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
        {/* box */}
        <rect x={38} y={92} width={124} height={92} rx={12} fill="#ff6f91" />
        <rect x={38} y={92} width={124} height={92} rx={12} fill="none" stroke="#e24f74" strokeWidth={4} />
        <rect x={90} y={92} width={20} height={92} fill="#ffd84d" />
        {/* lid + bow */}
        <g transform={`translate(${lidUp * 30} ${-lidUp * 120}) rotate(${lidUp * 28} 100 86)`} opacity={Math.max(0, 1 - lidUp * 1.3)}>
          <rect x={30} y={70} width={140} height={30} rx={10} fill="#ff8aa6" stroke="#e24f74" strokeWidth={4} />
          <rect x={90} y={70} width={20} height={30} fill="#ffd84d" />
          <path d="M 100 70 C 70 40, 58 66, 100 70 C 142 66, 130 40, 100 70 Z" fill="#ffd84d" stroke="#e0a81a" strokeWidth={3} />
        </g>
        {opened && o < 1 ? (
          <g opacity={1 - o} stroke="#ffd84d" strokeWidth={6} strokeLinecap="round">
            <path d={`M 60 ${70 - o * 40} l -16 -16`} />
            <path d={`M 140 ${70 - o * 40} l 16 -16`} />
            <path d={`M 100 ${54 - o * 50} l 0 -20`} />
          </g>
        ) : null}
      </svg>
      {p.sticker && opened ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: -size * 0.95 + (1 - stickerRise) * size * 0.4, textAlign: "center", fontFamily: CREW_FONT, fontWeight: 900, fontSize: size * 0.11, color: INK, opacity: o }}>{p.sticker}</div>
      ) : null}
    </div>
  );
};

/** A bold tip banner. */
const Tip = ({ p }: { p: Extract<StoryProp, { type: "tip" }> }) => {
  const { frame, fps, t } = useT();
  const { width, height } = useVideoConfig();
  if (t < p.start || t >= p.end) return null;
  const s = spring({ frame: frame - Math.round(p.start * fps), fps, config: { damping: 14, stiffness: 160 } });
  const fs = Math.round(width * 0.05);
  return (
    <div style={{ position: "absolute", left: width * 0.07, right: width * 0.07, top: p.y * height, transform: `translateX(${(1 - s) * -width}px) rotate(-1.5deg)`, fontFamily: CREW_FONT }}>
      <div style={{ background: "#FFE45C", border: `6px solid ${INK}`, borderRadius: 26, padding: `${fs * 0.5}px ${fs * 0.7}px`, boxShadow: `0 10px 0 ${INK}`, textAlign: "center" }}>
        <div style={{ fontSize: fs * 0.62, fontWeight: 900, color: "#7a4cc2", letterSpacing: 2 }}>{(p.label ?? "Tip").toUpperCase()}</div>
        <div style={{ fontSize: fs, fontWeight: 900, color: INK, lineHeight: 1.18, marginTop: 4 }}>{p.text}</div>
      </div>
    </div>
  );
};

export const PropsLayer = ({ props }: { props: StoryProp[] }) => (
  <>
    {props.map((p, i) => {
      switch (p.type) {
        case "dm": return <DmCard key={i} p={p} />;
        case "giftbox": return <GiftBox key={i} p={p} />;
        case "tip": return <Tip key={i} p={p} />;
      }
    })}
  </>
);
