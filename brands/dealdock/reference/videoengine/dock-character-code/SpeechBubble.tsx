import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INK } from "./registry";

export const CREW_FONT = "'Arial Rounded MT Bold', 'Segoe UI', Arial, sans-serif";

/**
 * A comic speech bubble. (x, y) is the point the tail aims at (just above the speaker's head), in px.
 * The bubble sits above that point and is kept inside the frame horizontally.
 */
export const SpeechBubble = ({ text, x, y, startFrame, endFrame, accent = INK, width: bubbleWidth }: { text: string; x: number; y: number; startFrame: number; endFrame: number; accent?: string; width?: number }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  if (frame < startFrame || frame >= endFrame) return null;
  const pop = spring({ frame: frame - startFrame, fps, config: { damping: 12, stiffness: 180 } });
  const out = Math.min(1, (endFrame - frame) / 5);
  const scale = (0.55 + 0.45 * pop) * (0.85 + 0.15 * out);
  const w = bubbleWidth ?? Math.min(width * 0.72, 820);
  const fontSize = Math.round(Math.min(width, 1400) * 0.042);
  const left = Math.max(width * 0.04, Math.min(width * 0.96 - w, x - w / 2));
  const tailX = Math.max(60, Math.min(w - 60, x - left));
  const tail = 34;
  return (
    <div style={{ position: "absolute", left, top: y - tail, width: w, transform: `translate(0, -100%) scale(${scale})`, transformOrigin: `${tailX}px 100%`, opacity: out }}>
      <div style={{ boxSizing: "border-box", width: "100%", background: "#fff", border: `6px solid ${INK}`, borderRadius: 36, padding: `${fontSize * 0.55}px ${fontSize * 0.75}px`, fontFamily: CREW_FONT, fontWeight: 800, fontSize, lineHeight: 1.22, color: INK, textAlign: "center", boxShadow: `0 10px 0 ${accent}44` }}>
        {text}
      </div>
      <svg width={60} height={tail + 6} viewBox={`0 0 60 ${tail + 6}`} style={{ position: "absolute", left: tailX - 30, top: "100%", marginTop: -6, overflow: "visible" }}>
        <path d={`M 12 0 L 30 ${tail} L 48 0`} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={6} y={-4} width={48} height={9} fill="#fff" />
      </svg>
    </div>
  );
};
