import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { FitText } from "../../FitText";
import { RegSlideProps, splitPlaceholders } from "../../types";

/*
 * Lite code version of Codex style #44 "Clipped paper editorial"
 * (reference: assets/design-references/12_clipped-paper-editorial.jpg). Not the ImageGen original.
 * Deep green graph-paper field, a slightly rotated stack of pale sheets, a paper clip and a binder
 * clip drawn in code, tall serif headline with pastel highlight bands on the first and last word.
 */
const serif = loadPlayfair("normal", { weights: ["600", "800"], subsets: ["latin"] });
const sans = loadInter("normal", { weights: ["400", "500"], subsets: ["latin"] });
const ready = Promise.all([serif.waitUntilDone(), sans.waitUntilDone()]);
const LAV = "#CFC6F0";
const MINT = "#A8D8C4";

const PaperClip: React.FC = () => (
  <svg width="70" height="170" viewBox="0 0 70 170" style={{ position: "absolute", left: 70, top: -60, zIndex: 3 }}>
    <path d="M20 150V40a15 15 0 0 1 30 0v100a24 24 0 0 1-48 0V52" fill="none" stroke="#9AA0A6" strokeWidth="7" strokeLinecap="round" />
  </svg>
);

const BinderClip: React.FC = () => (
  <svg width="120" height="150" viewBox="0 0 120 150" style={{ position: "absolute", right: -64, top: "46%", zIndex: 3 }}>
    <rect x="8" y="40" width="64" height="90" rx="6" fill="#B8BDC3" stroke="#7D8389" strokeWidth="4" />
    <path d="M72 60h34a10 10 0 0 1 0 20H72M72 92h34a10 10 0 0 1 0 20H72" fill="none" stroke="#8D9399" strokeWidth="6" />
  </svg>
);

export const ClippedPaperLite: React.FC<RegSlideProps> = ({ width, height, slide }) => {
  const sheetW = width * 0.8;
  const sheetH = height * 0.78;
  const inner = sheetW - 140;
  const words = slide.headline.split(" ");
  const first = words.shift() ?? "";
  const last = words.length ? words.pop()! : "";
  const mid = words.join(" ");
  const grid = "linear-gradient(rgba(255,255,255,.09) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.09) 2px, transparent 2px)";
  const sheet: React.CSSProperties = { position: "absolute", width: sheetW, height: sheetH, background: "#EEEDE6", borderRadius: 18, boxShadow: "0 18px 40px rgba(0,0,0,.28)" };

  return (
    <AbsoluteFill style={{ background: slide.background, backgroundImage: grid, backgroundSize: "54px 54px", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: sheetW, height: sheetH }}>
        <div style={{ ...sheet, background: "#DDDBD2", transform: "rotate(-6deg) translate(-24px, 14px)" }} />
        <div style={{ ...sheet, background: "#E6E4DC", transform: "rotate(4deg) translate(18px, 6px)" }} />
        <div style={{ ...sheet, transform: "rotate(-1.5deg)", padding: 70, display: "flex", flexDirection: "column", justifyContent: "center", gap: 40 }}>
          <PaperClip />
          <BinderClip />
          <FitText max={130} min={54} width={inner} height={sheetH * (slide.body ? 0.52 : 0.75)} ready={ready} style={{ fontFamily: serif.fontFamily, fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.03em", color: "#1E1414", textAlign: "center" }}>
            <span style={{ background: `linear-gradient(transparent 42%, ${LAV} 42%, ${LAV} 92%, transparent 92%)`, padding: "0 8px" }}>{first}</span>
            {mid ? ` ${mid} ` : " "}
            {last ? <span style={{ background: `linear-gradient(transparent 42%, ${MINT} 42%, ${MINT} 92%, transparent 92%)`, padding: "0 8px" }}>{last}</span> : null}
          </FitText>
          {slide.body ? (
            <div style={{ alignSelf: "center", maxWidth: inner, background: "#D8D2C4", padding: "22px 30px", transform: "rotate(-1deg)", fontFamily: sans.fontFamily, fontWeight: 500, fontSize: 36, lineHeight: 1.45, color: "#2A2320" }}>
              {splitPlaceholders(slide.body).map((p, i) => (
                <span key={i} style={p.slot ? { background: MINT, padding: "0 6px" } : undefined}>{p.text}</span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
