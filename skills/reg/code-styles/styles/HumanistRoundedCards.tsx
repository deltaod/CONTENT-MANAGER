import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadSourceSerif } from "@remotion/google-fonts/SourceSerif4";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { FitText } from "../FitText";
import { RegSlideProps, inkFor, splitPlaceholders, sentences } from "../types";

/*
 * Code copy of sheet style #24 "Humanist rounded cards"
 * (reference: references/huashu/ppt/18-humanist-rounded-cards.jpg, MIT).
 * Warm cream page, deep green serif headline, white rounded cards with a soft shadow, a pastel
 * art panel of simple circles at the top of each card, rounded pill chips. Yellow from the source
 * is replaced by a warm orange tint. Each slide index gets its own pastel panel colours.
 */
const serif = loadSourceSerif("normal", { weights: ["600", "700"], subsets: ["latin"] });
const sans = loadInter("normal", { weights: ["400", "500", "700"], subsets: ["latin"] });
const ready = Promise.all([serif.waitUntilDone(), sans.waitUntilDone()]);

const GREEN = "#0A3D32";
const PANELS = [
  { field: "#D9F2EA", a: "#14C394", b: "#EE9B5B" },
  { field: "#F9DDBB", a: "#EE9B5B", b: "#0A5C4B" },
  { field: "#D5E3F6", a: "#5B8BD9", b: "#EE9B5B" },
];

const Panel: React.FC<{ i: number; h: number }> = ({ i, h }) => {
  const p = PANELS[i % PANELS.length];
  return (
    <div style={{ position: "relative", height: h, borderRadius: 24, background: p.field, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: h * 0.95, height: h * 0.95, borderRadius: "50%", background: p.a, right: -h * 0.18, top: -h * 0.4 }} />
      <div style={{ position: "absolute", width: h * 0.45, height: h * 0.45, borderRadius: "50%", background: p.b, left: h * 0.25, bottom: h * 0.12 }} />
    </div>
  );
};

export const HumanistRoundedCards: React.FC<RegSlideProps> = ({ width, height, slide, index }) => {
  const ink = inkFor(slide.background, GREEN, "#FBF6EC");
  const pad = Math.round(width * 0.075);
  const inner = width - pad * 2;
  const template = /\[[^\]]+\]/.test(slide.body);
  const steps = !template && slide.role === "utility" ? sentences(slide.body) : [];
  const head: React.CSSProperties = { fontFamily: serif.fontFamily, fontWeight: 700, lineHeight: 1.12, letterSpacing: "-0.01em", color: ink };
  const isEnd = slide.role === "cover" || slide.role === "close";

  return (
    <AbsoluteFill style={{ background: slide.background, padding: pad, justifyContent: "center", gap: 52 }}>
      <FitText max={isEnd ? 120 : 96} min={50} width={inner} height={height * (isEnd ? 0.4 : 0.26)} ready={ready} style={head}>
        {slide.headline}
      </FitText>
      {slide.body ? (
        <div style={{ background: "#FFFFFF", borderRadius: 40, padding: 22, boxShadow: "0 12px 40px rgba(10,61,50,.12)" }}>
          {isEnd ? null : <Panel i={index} h={height * 0.16} />}
          <div style={{ padding: "36px 30px 30px" }}>
            {steps.length > 1 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
                {steps.map((s, i) => (
                  <div key={i} style={{ fontFamily: sans.fontFamily, fontWeight: 700, fontSize: 40, color: GREEN, background: i % 2 ? "#F1ECDF" : "#D9F2EA", borderRadius: 999, padding: "16px 32px" }}>
                    {s}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontFamily: sans.fontFamily, fontWeight: template ? 500 : 400, fontSize: template ? 44 : 42, lineHeight: 1.5, color: "#33413C" }}>
                {splitPlaceholders(slide.body).map((p, i) => (
                  <span key={i} style={p.slot ? { background: "#FFE6CF", borderRadius: 10, padding: "0 8px", color: GREEN, fontWeight: 700 } : undefined}>
                    {p.text}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
