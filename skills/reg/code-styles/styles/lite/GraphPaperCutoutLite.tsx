import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadArchivo } from "@remotion/google-fonts/Archivo";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { FitText } from "../../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../../types";
import { Icon, pickIcon } from "../../icons";

/*
 * Lite code version of Codex style #41 "Graph paper cutout"
 * (reference: assets/design-references/09_graph-paper-cutout.jpg). Not the ImageGen original.
 * Full-page graph lines, bold sans headline, a contrasting serif line, hand-drawn white arrow and
 * burst marks, and a large white-rimmed "cutout" object drawn as a line icon split into two parts.
 * The reference's yellow field is replaced (DealDock never uses yellow).
 */
const sans = loadArchivo("normal", { weights: ["800"], subsets: ["latin"] });
const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] });
const ready = Promise.all([sans.waitUntilDone(), serif.waitUntilDone()]);

const Burst: React.FC<{ x: number; y: number; color: string; flip?: boolean }> = ({ x, y, color, flip }) => (
  <svg width="140" height="120" viewBox="0 0 140 120" style={{ position: "absolute", left: x, top: y, transform: flip ? "scaleX(-1)" : undefined }}>
    <path d="M20 90L46 60M64 86L72 40M104 92L130 20" stroke={color} strokeWidth="7" strokeLinecap="round" />
  </svg>
);

const CurlyArrow: React.FC<{ color: string }> = ({ color }) => (
  <svg width="200" height="320" viewBox="0 0 200 320" style={{ position: "absolute", left: 70, top: "62%" }}>
    <circle cx="70" cy="20" r="9" fill={color} />
    <path d="M70 20 C 0 80, 10 200, 80 220 C 130 235, 120 180, 95 190 C 70 200, 90 260, 160 270" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />
    <path d="M140 250 L162 271 L136 286" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const GraphPaperCutoutLite: React.FC<RegSlideProps> = ({ width, height, slide, index }) => {
  const ink = inkFor(slide.background);
  const pad = Math.round(width * 0.08);
  const inner = width - pad * 2;
  const icon = pickIcon(`${slide.headline} ${slide.body}`, index);
  const lineColor = ink === "#111111" ? "rgba(0,0,0,.10)" : "rgba(255,255,255,.12)";
  const grid = `linear-gradient(${lineColor} 2px, transparent 2px), linear-gradient(90deg, ${lineColor} 2px, transparent 2px)`;
  const iconSize = width * 0.34;

  return (
    <AbsoluteFill style={{ background: slide.background, backgroundImage: grid, backgroundSize: "60px 60px", padding: pad, overflow: "hidden" }}>
      <Burst x={width * 0.72} y={height * 0.1} color={ink} />
      <div style={{ marginTop: height * 0.12, display: "flex", flexDirection: "column", gap: 40 }}>
        <FitText max={108} min={50} width={inner} height={height * 0.24} ready={ready} style={{ fontFamily: sans.fontFamily, fontWeight: 800, lineHeight: 1.04, letterSpacing: "-0.02em", color: ink }}>
          {slide.headline}
        </FitText>
        {slide.body ? (
          <div style={{ width: inner * 0.92, fontFamily: serif.fontFamily, fontWeight: 400, fontSize: 40, lineHeight: 1.38, color: ink }}>
            {splitPlaceholders(slide.body).map((p, i) => (
              <span key={i} style={p.slot ? { fontWeight: 600, background: "rgba(255,255,255,.75)", padding: "0 6px" } : undefined}>{p.text}</span>
            ))}
          </div>
        ) : null}
      </div>
      <CurlyArrow color="#FFFFFF" />
      <div style={{ position: "absolute", right: pad * 0.6, bottom: pad * 0.4, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ clipPath: "inset(0 0 52% 0)", transform: "translate(-12px, -26px) rotate(-6deg)", filter: "drop-shadow(0 0 0 #fff) drop-shadow(0 6px 10px rgba(0,0,0,.25))" }}>
          <div style={{ background: "#FFFFFF", borderRadius: 28, padding: 18 }}>
            <Icon name={icon} size={iconSize} stroke="#111111" fill="#F2F2F2" weight={4} />
          </div>
        </div>
        <div style={{ clipPath: "inset(48% 0 0 0)", marginTop: -iconSize - 36, filter: "drop-shadow(0 6px 10px rgba(0,0,0,.25))" }}>
          <div style={{ background: "#FFFFFF", borderRadius: 28, padding: 18 }}>
            <Icon name={icon} size={iconSize} stroke="#111111" fill="#F2F2F2" weight={4} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
