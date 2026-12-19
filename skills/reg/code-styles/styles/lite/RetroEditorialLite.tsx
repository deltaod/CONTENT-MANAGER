import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadBodoni } from "@remotion/google-fonts/BodoniModa";
import { FitText } from "../../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../../types";

/*
 * Lite code version of Codex style #36 "Retro editorial"
 * (reference: assets/design-references/04_retro-editorial.png). Not the ImageGen original.
 * Off-white print field, oversized very heavy grotesk for the first part of the headline paired
 * tightly with a thin narrow italic serif for the rest, small secondary datum, and a pale grey
 * geometric field in the lower half where the original has archival photo cutouts.
 */
const inter = loadInter("normal", { weights: ["500", "900"], subsets: ["latin"] });
const bodoni = loadBodoni("italic", { weights: ["400"], subsets: ["latin"] });
const ready = Promise.all([inter.waitUntilDone(), bodoni.waitUntilDone()]);

export const RetroEditorialLite: React.FC<RegSlideProps> = ({ width, height, slide }) => {
  const ink = inkFor(slide.background);
  const pad = Math.round(width * 0.08);
  const inner = width - pad * 2;
  const words = slide.headline.split(" ");
  const cut = Math.max(1, Math.ceil(words.length * 0.45));
  const heavy = words.slice(0, cut).join(" ");
  const italic = words.slice(cut).join(" ");

  return (
    <AbsoluteFill style={{ background: slide.background, padding: pad, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: height * 0.24, background: "linear-gradient(180deg, #C9CED4 0%, #E4E6E8 100%)", clipPath: "polygon(0 22%, 38% 22%, 38% 0, 70% 0, 70% 30%, 100% 30%, 100% 100%, 0 100%)", opacity: ink === "#111111" ? 0.9 : 0.25 }} />
      <FitText max={190} min={60} width={inner} height={height * 0.44} ready={ready} style={{ lineHeight: 0.96, color: ink }}>
        <span style={{ fontFamily: inter.fontFamily, fontWeight: 900, letterSpacing: "-0.055em" }}>{heavy}</span>
        {italic ? (
          <>
            {" "}
            <span style={{ fontFamily: bodoni.fontFamily, fontStyle: "italic", fontWeight: 400, letterSpacing: "-0.02em" }}>{italic}</span>
          </>
        ) : null}
      </FitText>
      {slide.body ? (
        <div style={{ position: "relative", marginTop: 48, width: inner * 0.82, fontFamily: inter.fontFamily, fontWeight: 500, fontSize: 38, lineHeight: 1.45, color: ink }}>
          {splitPlaceholders(slide.body).map((p, i) => (
            <span key={i} style={p.slot ? { fontFamily: bodoni.fontFamily, fontStyle: "italic", fontSize: 44 } : undefined}>{p.text}</span>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
