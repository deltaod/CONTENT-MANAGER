import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadInstrument } from "@remotion/google-fonts/InstrumentSerif";
import { FitText } from "../../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../../types";
import { iconFor } from "../../icons";
import { GrainOverlay, KitDefs, KitObject } from "./kit";

/*
 * Lite code version of Codex style #36 "Retro editorial"
 * (reference: assets/design-references/04_retro-editorial.png). Not the ImageGen original.
 * Off-white print field; an oversized, very heavy, tightly tracked grotesk for the first part of
 * the headline locked up with a thin, narrow italic serif for the rest (slightly overlapping);
 * a giant pale-grey gradient letterform in the lower half and, in front of it, a large
 * black-and-white "photo" object cropped by the bottom edge where the original has archival
 * cutouts of people (faceless rule).
 */
const inter = loadInter("normal", { weights: ["500", "900"], subsets: ["latin"] });
const inst = loadInstrument("italic", { weights: ["400"], subsets: ["latin"] });
const ready = Promise.all([inter.waitUntilDone(), inst.waitUntilDone()]);

export const RetroEditorialLite: React.FC<RegSlideProps> = ({ width, height, slide, index, icon: chosenIcon, cutout, noPicture }) => {
  const ink = inkFor(slide.background);
  const pad = Math.round(width * 0.075);
  const inner = width - pad * 2;
  const words = slide.headline.split(" ");
  const cut = words.length <= 3 ? 1 : 2;
  const heavy = words.slice(0, cut).join(" ");
  const italic = words.slice(cut).join(" ");
  const bodyWords = slide.body ? slide.body.split(" ").length : 0;
  const obj = width * (bodyWords > 18 ? 0.58 : bodyWords ? 0.7 : 0.84);
  const icon = iconFor(chosenIcon, `${slide.headline} ${slide.body}`, index);
  const letter = (words[0] ?? "A").replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase() || "A";
  const uid = `re${index}`;
  const dark = ink !== "#111111";

  return (
    <AbsoluteFill style={{ background: slide.background, overflow: "hidden" }}>
      <KitDefs uid={uid} />
      <div style={{ position: "absolute", left: width * 0.04, bottom: -height * 0.12, fontFamily: inter.fontFamily, fontWeight: 900, fontSize: height * 0.62, lineHeight: 1, letterSpacing: "-0.06em", background: dark ? "linear-gradient(180deg, #3A3D42, #1C1D20)" : "linear-gradient(180deg, #B9C0C8 0%, #DADDE0 70%, #ECECEA 100%)", WebkitBackgroundClip: "text", color: "transparent" }}>
        {letter}
      </div>
      <div style={{ position: "relative", padding: `${pad * 1.1}px ${pad}px 0` }}>
        <FitText max={210} min={64} width={inner} height={height * 0.24} ready={ready} style={{ fontFamily: inter.fontFamily, fontWeight: 900, lineHeight: 0.9, letterSpacing: "-0.065em", color: ink }}>
          {heavy}
        </FitText>
        {italic ? (
          <div style={{ marginTop: -height * 0.012 }}>
            <FitText max={190} min={60} width={inner} height={height * 0.24} ready={ready} style={{ fontFamily: inst.fontFamily, fontStyle: "italic", fontWeight: 400, lineHeight: 0.92, letterSpacing: "-0.035em", color: ink }}>
              {italic}
            </FitText>
          </div>
        ) : null}
        {slide.body ? (
          <div style={{ marginTop: 26, width: inner * 0.84, fontFamily: inter.fontFamily, fontWeight: 500, fontSize: bodyWords > 18 ? 32 : 36, lineHeight: 1.42, color: ink }}>
            {splitPlaceholders(slide.body).map((p, i) => (
              <span key={i} style={p.slot ? { fontFamily: inst.fontFamily, fontStyle: "italic", fontSize: "1.25em" } : undefined}>{p.text}</span>
            ))}
          </div>
        ) : null}
      </div>
      {noPicture ? null : (<div style={{ position: "absolute", right: width * 0.02, bottom: -obj * 0.2 }}>
        <KitObject name={icon} finish="photo" size={obj} uid={uid} src={cutout} />
      </div>)}
      <GrainOverlay opacity={0.12} />
    </AbsoluteFill>
  );
};
