import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadArchivo } from "@remotion/google-fonts/Archivo";
import { FitText } from "../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../types";

/*
 * Code copy of sheet style #11 "Bold big type"
 * (reference: references/huashu/web/06-bold-big-type.jpg, MIT).
 * Black or white field, enormous condensed headline, the last word set in a heavy italic serif in
 * dusty pink, small support copy in a grotesk. One pink block as the only shape.
 * Alternate black and white slides through each slide's background.
 */
const anton = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const play = loadPlayfair("italic", { weights: ["700"], subsets: ["latin"] });
const archivo = loadArchivo("normal", { weights: ["500", "800"], subsets: ["latin"] });
const ready = Promise.all([anton.waitUntilDone(), play.waitUntilDone(), archivo.waitUntilDone()]);
const PINK = "#E8C4C0";

export const BoldBigType: React.FC<RegSlideProps> = ({ width, height, slide }) => {
  const ink = inkFor(slide.background, "#000000", "#FFFFFF");
  const pad = Math.round(width * 0.075);
  const inner = width - pad * 2;
  const words = slide.headline.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop()! : "";
  const template = /\[[^\]]+\]/.test(slide.body);

  return (
    <AbsoluteFill style={{ background: slide.background, padding: pad, justifyContent: "space-between" }}>
      <FitText
        max={230}
        min={70}
        width={inner}
        height={height * (slide.body ? 0.6 : 0.78)}
        ready={ready}
        style={{ fontFamily: anton.fontFamily, fontWeight: 400, lineHeight: 1.06, letterSpacing: "-0.005em", color: ink }}
      >
        {words.join(" ")}{" "}
        {last ? <span style={{ fontFamily: play.fontFamily, fontStyle: "italic", fontWeight: 700, color: PINK, letterSpacing: "-0.02em" }}>{last}</span> : null}
      </FitText>
      {slide.body ? (
        <div style={{ display: "flex", alignItems: "flex-end", gap: 48 }}>
          <div style={{ flex: 1, fontFamily: archivo.fontFamily, fontWeight: template ? 800 : 500, fontSize: template ? 44 : 40, lineHeight: 1.45, color: ink }}>
            {splitPlaceholders(slide.body).map((p, i) => (
              <span key={i} style={p.slot ? (ink === "#FFFFFF" ? { color: PINK } : { borderBottom: `5px solid ${PINK}` }) : undefined}>
                {p.text}
              </span>
            ))}
          </div>
          {slide.role === "cover" || template ? null : <div style={{ width: width * 0.2, height: width * 0.24, background: PINK, flexShrink: 0 }} />}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
