import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { FitText } from "../../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../../types";
import { iconFor } from "../../icons";
import { GrainOverlay, KitDefs, KitObject } from "./kit";

/*
 * Lite code version of Codex style #54 "Multicolor object explainer"
 * (reference: assets/design-references/carousel/08_multicolor-object-explainer-board.jpg).
 * Not the ImageGen original. A rounded panel whose field colour changes per slide (set each
 * slide's background), a fine diagonal line texture, pill progress marks with the current one in
 * pink, a light large sans title upper left with short support lines under it, and one large
 * shaded, grainy, colour-illustrated object rising from the bottom and cropped by the panel edge.
 * No yellow fields.
 */
const inter = loadInter("normal", { weights: ["400", "500"], subsets: ["latin"] });
const ready = inter.waitUntilDone();
const PINK = "#F27BC0";

export const MulticolorExplainerLite: React.FC<RegSlideProps> = ({ width, height, slide, index, total, icon: chosenIcon, cutout, noPicture }) => {
  const ink = inkFor(slide.background);
  const light = ink !== "#111111";
  const pad = Math.round(width * 0.075);
  const inner = width - pad * 2;
  const icon = iconFor(chosenIcon, `${slide.headline} ${slide.body}`, index);
  const bodyWords = slide.body ? slide.body.split(" ").length : 0;
  const obj = width * (bodyWords > 22 ? 0.66 : 0.82);
  const uid = `mc${index}`;
  const lines = `repeating-linear-gradient(135deg, ${light ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.045)"} 0 2px, transparent 2px 7px)`;

  return (
    <AbsoluteFill style={{ background: "#141217", padding: 20 }}>
      <KitDefs uid={uid} />
      <div style={{ position: "relative", flex: 1, borderRadius: 64, background: slide.background, backgroundImage: lines, padding: pad, overflow: "hidden" }}>
        {slide.role === "cover" ? (
          <div style={{ height: 30 }} />
        ) : (
          <div style={{ display: "flex", gap: 12, marginBottom: 46 }}>
            {Array.from({ length: Math.max(total - 1, 1) }, (_, i) => (
              <div key={i} style={{ width: 70, height: 22, borderRadius: 11, background: i === index - 2 ? PINK : light ? "rgba(255,255,255,.26)" : "rgba(242,123,192,.25)" }} />
            ))}
          </div>
        )}
        <FitText max={slide.role === "cover" ? 108 : 96} min={48} width={inner * 0.94} height={height * 0.24} ready={ready} style={{ fontFamily: inter.fontFamily, fontWeight: 400, lineHeight: 1.06, letterSpacing: "-0.045em", color: ink }}>
          {slide.headline}
        </FitText>
        {slide.body ? (
          <div style={{ marginTop: 24, width: inner * 0.78, fontFamily: inter.fontFamily, fontWeight: 400, fontSize: 34, lineHeight: 1.4, letterSpacing: "-0.015em", color: ink }}>
            {splitPlaceholders(slide.body).map((p, i) => (
              <span key={i} style={p.slot ? { fontWeight: 500, background: light ? "rgba(255,255,255,.18)" : "rgba(0,0,0,.08)", padding: "0 6px", borderRadius: 6 } : undefined}>{p.text}</span>
            ))}
          </div>
        ) : null}
        {noPicture ? null : (<div style={{ position: "absolute", right: -obj * 0.14, bottom: -obj * 0.2, transform: "rotate(-8deg)" }}>
          <KitObject name={icon} finish="color" size={obj} uid={uid} variant={index} src={cutout} />
        </div>)}
        <GrainOverlay opacity={0.16} />
      </div>
    </AbsoluteFill>
  );
};
