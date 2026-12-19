import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { FitText } from "../../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../../types";
import { Icon, pickIcon } from "../../icons";

/*
 * Lite code version of Codex style #54 "Multicolor object explainer"
 * (reference: assets/design-references/carousel/08_multicolor-object-explainer-board.jpg).
 * Not the ImageGen original. A rounded panel whose field colour changes per slide (set it with
 * each slide's background), an upper-left title in a light large sans, short support lines,
 * discreet segmented progress marks for the carousel length, and one large lower object drawn as a
 * flat two-tone icon, cropped by the panel edge. No yellow fields.
 */
const inter = loadInter("normal", { weights: ["400", "500"], subsets: ["latin"] });
const ready = inter.waitUntilDone();
const PINK = "#F27BC0";

export const MulticolorExplainerLite: React.FC<RegSlideProps> = ({ width, height, slide, index, total }) => {
  const ink = inkFor(slide.background);
  const light = ink !== "#111111";
  const pad = Math.round(width * 0.075);
  const inner = width - pad * 2;
  const icon = pickIcon(`${slide.headline} ${slide.body}`, index);
  const iconSize = width * 0.62;

  return (
    <AbsoluteFill style={{ background: "#141217", padding: 22 }}>
      <div style={{ position: "relative", flex: 1, borderRadius: 56, background: slide.background, padding: pad, overflow: "hidden" }}>
        {slide.role === "cover" ? null : (
          <div style={{ display: "flex", gap: 10, marginBottom: 44 }}>
            {Array.from({ length: Math.max(total - 1, 1) }, (_, i) => (
              <div key={i} style={{ width: 62, height: 18, borderRadius: 9, background: i === index - 2 ? PINK : light ? "rgba(255,255,255,.28)" : "rgba(0,0,0,.14)" }} />
            ))}
          </div>
        )}
        <FitText max={slide.role === "cover" ? 104 : 92} min={48} width={inner} height={height * 0.26} ready={ready} style={{ fontFamily: inter.fontFamily, fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.035em", color: ink }}>
          {slide.headline}
        </FitText>
        {slide.body ? (
          <div style={{ marginTop: 26, width: inner * 0.86, fontFamily: inter.fontFamily, fontWeight: 400, fontSize: 36, lineHeight: 1.45, color: ink, opacity: 0.92 }}>
            {splitPlaceholders(slide.body).map((p, i) => (
              <span key={i} style={p.slot ? { fontWeight: 500, background: light ? "rgba(255,255,255,.18)" : "rgba(0,0,0,.08)", padding: "0 6px", borderRadius: 6 } : undefined}>{p.text}</span>
            ))}
          </div>
        ) : null}
        <div style={{ position: "absolute", right: -iconSize * 0.12, bottom: -iconSize * 0.16, transform: "rotate(-10deg)" }}>
          <Icon name={icon} size={iconSize} stroke={light ? "#FFFFFF" : "#1B1A22"} fill={light ? "rgba(255,255,255,.14)" : "#FFFFFF"} accent={PINK} weight={6} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
