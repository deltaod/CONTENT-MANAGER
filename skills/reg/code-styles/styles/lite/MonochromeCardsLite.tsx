import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { FitText } from "../../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../../types";
import { Icon, pickIcon } from "../../icons";

/*
 * Lite code version of Codex style #48 "Monochrome illustrated cards"
 * (reference: assets/design-references/carousel/02_monochrome-illustrated-cards-board.jpg).
 * Not the ImageGen original. One flat field, small light top-left type with a bold sub-line,
 * a large black-and-white contour object in the lower field (consistent stroke weight across the
 * series). The reference's full orange field is replaced: DealDock uses orange only as an accent.
 */
const pop = loadPoppins("normal", { weights: ["300", "600", "800"], subsets: ["latin"] });
const ready = pop.waitUntilDone();

export const MonochromeCardsLite: React.FC<RegSlideProps> = ({ width, height, slide, index }) => {
  const ink = inkFor(slide.background);
  const pad = Math.round(width * 0.09);
  const inner = width - pad * 2;
  const icon = pickIcon(`${slide.headline} ${slide.body}`, index);
  const isCover = slide.role === "cover";
  const iconSize = width * (isCover ? 0.62 : 0.5);

  return (
    <AbsoluteFill style={{ background: slide.background, padding: pad }}>
      <FitText
        max={isCover ? 120 : 84}
        min={44}
        width={inner}
        height={height * (isCover ? 0.32 : 0.22)}
        ready={ready}
        style={{ fontFamily: pop.fontFamily, fontWeight: isCover ? 800 : 300, lineHeight: 1.12, letterSpacing: isCover ? "-0.03em" : "0", color: ink }}
      >
        {slide.headline}
      </FitText>
      {slide.body ? (
        <div style={{ marginTop: 28, width: inner * 0.9, fontFamily: pop.fontFamily, fontWeight: 600, fontSize: 36, lineHeight: 1.45, color: ink }}>
          {splitPlaceholders(slide.body).map((p, i) => (
            <span key={i} style={p.slot ? { background: ink, color: slide.background, padding: "0 8px", borderRadius: 6 } : undefined}>{p.text}</span>
          ))}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: "50%", bottom: -iconSize * 0.08, transform: "translateX(-50%)" }}>
        <div style={{ background: "#FFFFFF", borderRadius: "50% 50% 0 0", padding: iconSize * 0.12, paddingBottom: iconSize * 0.18, border: "6px solid #111" }}>
          <Icon name={icon} size={iconSize} stroke="#111111" fill="#FFFFFF" weight={5} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
