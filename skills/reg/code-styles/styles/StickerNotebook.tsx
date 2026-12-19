import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadFigtree } from "@remotion/google-fonts/Figtree";
import { FitText } from "../FitText";
import { RegSlideProps, inkFor, splitPlaceholders, sentences } from "../types";

/*
 * Code copy of sheet style #4 "Sticker notebook"
 * (reference: references/huashu/xhs/02-sticker-notebook.jpg, MIT).
 * Dotted notebook paper, very heavy rounded sans, white rounded "sticker" cards with soft shadows,
 * a strip of tape on the cover card, black check boxes for steps. The source's yellow is replaced
 * by a soft orange tint (DealDock never uses yellow).
 */
const fig = loadFigtree("normal", { weights: ["500", "700", "900"], subsets: ["latin"] });
const ready = fig.waitUntilDone();
const TAPE = "#FFD2AE";
const ORANGE = "#FF7A1A";

const Card: React.FC<{ children: React.ReactNode; rotate?: number; style?: React.CSSProperties }> = ({ children, rotate = 0, style }) => (
  <div style={{ background: "#FFFFFF", borderRadius: 32, boxShadow: "0 10px 28px rgba(40,30,10,.12)", padding: 56, transform: `rotate(${rotate}deg)`, ...style }}>
    {children}
  </div>
);

export const StickerNotebook: React.FC<RegSlideProps> = ({ width, height, slide }) => {
  const ink = inkFor(slide.background);
  const pad = Math.round(width * 0.08);
  const inner = width - pad * 2;
  const dots = `radial-gradient(${ink === "#111111" ? "rgba(0,0,0,.13)" : "rgba(255,255,255,.16)"} 1.6px, transparent 1.7px)`;
  const head: React.CSSProperties = { fontFamily: fig.fontFamily, fontWeight: 900, lineHeight: 1.04, letterSpacing: "-0.03em", color: "#111111" };
  const template = /\[[^\]]+\]/.test(slide.body);
  const steps = !template && slide.role === "utility" ? sentences(slide.body) : [];

  const base: React.CSSProperties = { background: slide.background, backgroundImage: dots, backgroundSize: "34px 34px", padding: pad };

  if (slide.role === "cover" || slide.role === "close") {
    return (
      <AbsoluteFill style={{ ...base, justifyContent: "center" }}>
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", top: -34, left: "38%", width: 230, height: 64, background: TAPE, opacity: 0.92, transform: "rotate(-4deg)", zIndex: 2 }} />
          <Card rotate={-2}>
            <FitText max={128} min={56} width={inner - 112} height={height * 0.42} ready={ready} style={head}>
              {slide.headline}
            </FitText>
            {slide.body ? (
              <div style={{ marginTop: 36, fontFamily: fig.fontFamily, fontWeight: 500, fontSize: 40, lineHeight: 1.4, color: "#3A3A3A" }}>{slide.body}</div>
            ) : null}
          </Card>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ ...base, justifyContent: "center", gap: 48 }}>
      <FitText max={112} min={52} width={inner} height={height * 0.3} ready={ready} style={{ ...head, color: ink }}>
        {slide.headline}
      </FitText>
      {template ? (
        <Card>
          <div style={{ fontFamily: fig.fontFamily, fontWeight: 700, fontSize: 46, lineHeight: 1.5, color: "#111111" }}>
            {splitPlaceholders(slide.body).map((p, i) =>
              p.slot ? (
                <span key={i} style={{ background: TAPE, borderRadius: 8, padding: "0 8px" }}>{p.text}</span>
              ) : (
                <span key={i}>{p.text}</span>
              ),
            )}
          </div>
        </Card>
      ) : steps.length > 1 ? (
        <Card>
          {steps.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, padding: "22px 0", borderTop: i ? "2px dashed #E3DED2" : "none" }}>
              <div style={{ width: 52, height: 52, borderRadius: 12, background: i === steps.length - 1 ? ORANGE : "#111111", color: "#FFF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fig.fontFamily, fontWeight: 900, fontSize: 30, flexShrink: 0 }}>
                {i + 1}
              </div>
              <div style={{ fontFamily: fig.fontFamily, fontWeight: 700, fontSize: 46, color: "#111111", lineHeight: 1.25 }}>{s}</div>
            </div>
          ))}
        </Card>
      ) : slide.body ? (
        <Card rotate={1}>
          <div style={{ fontFamily: fig.fontFamily, fontWeight: 500, fontSize: 44, lineHeight: 1.45, color: "#2A2A2A" }}>{slide.body}</div>
        </Card>
      ) : null}
    </AbsoluteFill>
  );
};
