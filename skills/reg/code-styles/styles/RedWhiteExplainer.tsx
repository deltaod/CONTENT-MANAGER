import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadFigtree } from "@remotion/google-fonts/Figtree";
import { FitText } from "../FitText";
import { RegSlideProps, inkFor, splitPlaceholders, sentences } from "../types";

/*
 * Code copy of REG style #52 "Red and white explainer"
 * (reference: assets/design-references/carousel/06_red-white-explainer-board.jpg).
 * Alternating red graph-paper and white slides, bold rounded sans titles, black rounded teaching
 * blocks with white text, a circled arrow mark and a cream scribble loop. No photo windows
 * (those need ImageGen). Alternate red and white through each slide's background.
 */
const fig = loadFigtree("normal", { weights: ["500", "700", "900"], subsets: ["latin"] });
const ready = fig.waitUntilDone();
const CREAM = "#D9CBB0";

const Scribble: React.FC<{ w: number; color: string }> = ({ w, color }) => (
  <svg width={w} height={w} viewBox="0 0 200 200" style={{ position: "absolute", right: -w * 0.22, bottom: -w * 0.2, opacity: 0.85 }}>
    <path d="M30 170 C 10 90, 120 40, 150 90 S 80 160, 70 110 S 150 20, 190 30" fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
  </svg>
);

const Arrow: React.FC<{ color: string; ring: string }> = ({ color, ring }) => (
  <div style={{ width: 76, height: 76, borderRadius: "50%", background: ring, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg width="40" height="40" viewBox="0 0 24 24"><path d="M4 12h14M12 5l7 7-7 7" stroke={color} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

export const RedWhiteExplainer: React.FC<RegSlideProps> = ({ width, height, slide }) => {
  const ink = inkFor(slide.background, "#111111", "#FFFFFF");
  const onRed = ink === "#FFFFFF";
  const pad = Math.round(width * 0.08);
  const inner = width - pad * 2;
  const template = /\[[^\]]+\]/.test(slide.body);
  const steps = !template && slide.role === "utility" ? sentences(slide.body) : [];
  const grid = onRed
    ? "linear-gradient(rgba(255,255,255,.10) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.10) 2px, transparent 2px)"
    : "none";
  const head: React.CSSProperties = { fontFamily: fig.fontFamily, fontWeight: 900, lineHeight: 1.02, letterSpacing: "-0.03em", color: ink };

  return (
    <AbsoluteFill style={{ background: slide.background, backgroundImage: grid, backgroundSize: "90px 90px", padding: pad, justifyContent: "center", overflow: "hidden" }}>
      {onRed ? null : <Scribble w={width * 0.55} color={CREAM} />}
      <div style={{ display: "flex", flexDirection: "column", gap: 48, position: "relative" }}>
        <div style={{ display: "flex", gap: 28, alignItems: "flex-start" }}>
          {onRed ? null : <div style={{ marginTop: 14 }}><Arrow color="#FFFFFF" ring={slide.role === "cover" ? "#D7261E" : "#111111"} /></div>}
          <FitText max={slide.role === "cover" ? 136 : 108} min={54} width={inner - (onRed ? 0 : 104)} height={height * 0.36} ready={ready} style={head}>
            {slide.headline}
          </FitText>
        </div>
        {slide.body ? (
          <div style={{ background: "#111111", borderRadius: 36, padding: steps.length > 1 ? "18px 44px" : "44px 48px" }}>
            {steps.length > 1 ? (
              steps.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 26, alignItems: "baseline", padding: "24px 0", borderTop: i ? "2px solid rgba(255,255,255,.18)" : "none" }}>
                  <span style={{ fontFamily: fig.fontFamily, fontWeight: 900, fontSize: 44, color: "#FF6B5E" }}>{i + 1}</span>
                  <span style={{ fontFamily: fig.fontFamily, fontWeight: 700, fontSize: 46, color: "#FFFFFF", lineHeight: 1.25 }}>{s}</span>
                </div>
              ))
            ) : (
              <div style={{ fontFamily: fig.fontFamily, fontWeight: template ? 700 : 500, fontSize: 42, lineHeight: 1.5, color: "#FFFFFF" }}>
                {splitPlaceholders(slide.body).map((p, i) => (
                  <span key={i} style={p.slot ? { color: "#FF6B5E" } : undefined}>
                    {p.text}
                  </span>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
