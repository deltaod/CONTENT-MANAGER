import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4";
import { FitText } from "../../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../../types";
import { iconFor } from "../../icons";
import { GrainOverlay, KitDefs, KitObject } from "./kit";

/*
 * Lite code version of Codex style #41 "Graph paper cutout"
 * (reference: assets/design-references/09_graph-paper-cutout.jpg). Not the ImageGen original.
 * Flat field with graph lines; bold all-caps sans headline; a contrasting serif line; white
 * hand-drawn loop arrow, black burst marks and a white crosshatch in the corner; a large
 * black-and-white "photo" object with a white sticker edge, split in two with the top piece
 * lifted (the reference's open-head cutout, as an object). Yellow field replaced (DealDock never
 * uses yellow): pass any light background.
 */
const sans = loadPoppins("normal", { weights: ["800"], subsets: ["latin"] });
const serif = loadSerif("normal", { weights: ["400", "600"], subsets: ["latin"] });
const ready = Promise.all([sans.waitUntilDone(), serif.waitUntilDone()]);

const Burst: React.FC<{ x: number; y: number; color: string; s?: number; rot?: number }> = ({ x, y, color, s = 1, rot = 0 }) => (
  <svg width={150 * s} height={130 * s} viewBox="0 0 150 130" style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)` }}>
    <path d="M18 100L52 70M78 96L84 30M118 100L140 12" stroke={color} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

const LoopArrow: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width="190" height="330" viewBox="0 0 190 330" style={{ position: "absolute", left: x, top: y }}>
    <circle cx="66" cy="14" r="10" fill="#fff" />
    <path d="M66 14 C 0 70, -6 200, 70 230 C 120 250, 116 190, 92 196 C 62 204, 84 280, 160 288" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    <path d="M138 266 L162 289 L136 306" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Hatch: React.FC = () => (
  <svg width="230" height="150" viewBox="0 0 230 150" style={{ position: "absolute", right: -10, top: -10 }}>
    {[0, 1, 2, 3].map((i) => (
      <path key={`a${i}`} d={`M${40 + i * 50} 0L${i * 50} 140`} stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    ))}
    {[0, 1, 2].map((i) => (
      <path key={`b${i}`} d={`M20 ${10 + i * 40}L230 ${70 + i * 40}`} stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    ))}
  </svg>
);

export const GraphPaperCutoutLite: React.FC<RegSlideProps> = ({ width, height, slide, index, icon: chosenIcon, cutout, noPicture }) => {
  const ink = inkFor(slide.background);
  const pad = Math.round(width * 0.08);
  const inner = width - pad * 2;
  const icon = iconFor(chosenIcon, `${slide.headline} ${slide.body}`, index);
  const lineColor = ink === "#111111" ? "rgba(0,0,0,.09)" : "rgba(255,255,255,.12)";
  const grid = `linear-gradient(${lineColor} 2px, transparent 2px), linear-gradient(90deg, ${lineColor} 2px, transparent 2px)`;
  const bodyWords = slide.body ? slide.body.split(" ").length : 0;
  const long = bodyWords > 18;
  const obj = width * (long ? 0.56 : 0.72);
  const uid = `gp${index}`;

  return (
    <AbsoluteFill style={{ background: slide.background, backgroundImage: grid, backgroundSize: "56px 56px", overflow: "hidden" }}>
      <KitDefs uid={uid} />
      <Hatch />
      <div style={{ position: "absolute", left: pad, top: height * 0.17, width: inner }}>
        <FitText max={92} min={46} width={inner} height={height * 0.2} ready={ready} style={{ fontFamily: sans.fontFamily, fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.01em", textTransform: "uppercase", color: ink }}>
          {slide.headline}
        </FitText>
      </div>
      <Burst x={width * 0.76} y={height * 0.05} color={ink} />
      {slide.body ? (
        <div style={{ position: "absolute", left: long ? pad : width * 0.3, right: pad, top: height * 0.42, fontFamily: serif.fontFamily, fontWeight: 400, fontSize: long ? 38 : 50, lineHeight: 1.3, letterSpacing: "-0.01em", color: ink, zIndex: 2 }}>
          {splitPlaceholders(slide.body).map((p, i) => (
            <span key={i} style={p.slot ? { fontWeight: 600, background: "rgba(255,255,255,.7)", padding: "0 6px" } : undefined}>{p.text}</span>
          ))}
        </div>
      ) : null}
      {slide.body && !long ? <Burst x={width * 0.18} y={height * 0.36} color={ink} s={0.8} rot={-20} /> : null}
      <LoopArrow x={pad * 0.7} y={height * (long ? 0.64 : 0.36)} />
      {noPicture ? null : (<>
      <div style={{ position: "absolute", right: -obj * 0.08, bottom: -obj * 0.12 }}>
        <KitObject name={icon} finish="photo" size={obj} src={cutout} uid={uid} rim clip="bottom" />
      </div>
      <div style={{ position: "absolute", right: -obj * 0.02, bottom: -obj * 0.12 + obj * 0.16 }}>
        <KitObject name={icon} finish="photo" size={obj} src={cutout} uid={uid} rim clip="top" style={{ transform: "rotate(-5deg)" }} />
      </div>
      </>)}
      <GrainOverlay opacity={0.1} />
    </AbsoluteFill>
  );
};
