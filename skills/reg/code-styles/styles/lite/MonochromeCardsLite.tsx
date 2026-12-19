import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";
import { FitText } from "../../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../../types";
import { Person } from "./kit";

/*
 * Lite code version of Codex style #48 "Monochrome illustrated cards"
 * (reference: assets/design-references/carousel/02_monochrome-illustrated-cards-board.jpg).
 * Not the ImageGen original. Each slide is one card: a flat field, a light-weight line at the
 * top left with a small bold line under it, a faceless black-and-white contour person cropped by
 * the bottom edge (same stroke weight across the set, four poses), and a small vertical line of
 * text up the right edge. The cover uses a chunky rounded white wordmark-style headline with a
 * black outline. The reference's full orange field is replaced: DealDock uses orange only as an
 * accent, so pass any light background.
 */
const pop = loadPoppins("normal", { weights: ["300", "400", "700"], subsets: ["latin"] });
const fred = loadFredoka("normal", { weights: ["700"], subsets: ["latin"] });
const ready = Promise.all([pop.waitUntilDone(), fred.waitUntilDone()]);

export const MonochromeCardsLite: React.FC<RegSlideProps> = ({ width, height, slide, index, total, cutout, noPicture }) => {
  const ink = inkFor(slide.background);
  const pad = Math.round(width * 0.09);
  const inner = width - pad * 2;
  const isCover = slide.role === "cover";
  const bodyWords = slide.body ? slide.body.split(" ").length : 0;
  const personW = width * (bodyWords > 22 ? 0.48 : 0.6);

  if (isCover) {
    return (
      <AbsoluteFill style={{ background: slide.background, alignItems: "center", justifyContent: "center", padding: pad }}>
        <FitText max={170} min={60} width={inner} height={height * 0.5} ready={ready} style={{ fontFamily: fred.fontFamily, fontWeight: 700, lineHeight: 1.0, letterSpacing: "0.01em", textAlign: "center", color: "#FFFFFF", WebkitTextStroke: "10px #111", paintOrder: "stroke fill", textTransform: "uppercase" }}>
          {slide.headline}
        </FitText>
        <div style={{ position: "absolute", left: "50%", bottom: -personW * 0.55, transform: "translateX(-50%)" }}>
          {noPicture ? null : cutout ? <img src={cutout} style={{ width: personW * 0.8, filter: "grayscale(1) contrast(1.3)" }} /> : <Person variant={index} size={personW * 0.8} />}
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: slide.background, padding: pad }}>
      <FitText max={74} min={40} width={inner * 0.86} height={height * 0.2} ready={ready} style={{ fontFamily: pop.fontFamily, fontWeight: 300, lineHeight: 1.16, letterSpacing: "0.01em", color: ink }}>
        {slide.headline}
      </FitText>
      {slide.body ? (
        <div style={{ marginTop: 22, width: inner * 0.8, fontFamily: pop.fontFamily, fontWeight: 700, fontSize: bodyWords > 22 ? 28 : 32, lineHeight: 1.4, color: ink }}>
          {splitPlaceholders(slide.body).map((p, i) => (
            <span key={i} style={p.slot ? { background: ink, color: slide.background, padding: "0 8px", borderRadius: 6 } : undefined}>{p.text}</span>
          ))}
        </div>
      ) : null}
      <div style={{ position: "absolute", right: pad * 0.55, bottom: pad * 1.2, transform: "rotate(-90deg)", transformOrigin: "right bottom", fontFamily: pop.fontFamily, fontWeight: 400, fontSize: 26, letterSpacing: "0.06em", color: ink, whiteSpace: "nowrap" }}>
        {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
      <div style={{ position: "absolute", left: width * 0.47 - personW / 2, bottom: -personW * 0.05 }}>
        {noPicture ? null : cutout ? <img src={cutout} style={{ width: personW, filter: "grayscale(1) contrast(1.3)" }} /> : <Person variant={index} size={personW} />}
      </div>
    </AbsoluteFill>
  );
};
