import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/NotoSerif";
import { loadFont as loadBodoni } from "@remotion/google-fonts/BodoniModa";
import { FitText } from "../FitText";
import { RegSlideProps, inkFor, splitPlaceholders } from "../types";

/*
 * Code copy of sheet style #10 "Daily paper"
 * (reference: references/huashu/xhs/05-daily-paper.jpg, MIT).
 * Newsprint page: warm paper, double rules top and bottom, heavy serif headline, body set as a
 * news column with a drop cap, boxed side note for templates. Monochrome; the source's yellow
 * marker is left out. No invented masthead name, date or page numbers.
 */
const serif = loadSerif("normal", { weights: ["400", "700", "900"], subsets: ["latin"] });
const bodoni = loadBodoni("normal", { weights: ["700", "900"], subsets: ["latin"] });
const ready = Promise.all([serif.waitUntilDone(), bodoni.waitUntilDone()]);

const Rules: React.FC<{ ink: string }> = ({ ink }) => (
  <div>
    <div style={{ height: 4, background: ink }} />
    <div style={{ height: 1.5, background: ink, marginTop: 6 }} />
  </div>
);

export const DailyPaper: React.FC<RegSlideProps> = ({ width, height, slide }) => {
  const ink = inkFor(slide.background, "#1D1B18", "#F2EDE1");
  const pad = Math.round(width * 0.075);
  const inner = width - pad * 2;
  const isCover = slide.role === "cover";
  const template = /\[[^\]]+\]/.test(slide.body);
  const head: React.CSSProperties = { fontFamily: isCover ? bodoni.fontFamily : serif.fontFamily, fontWeight: 900, lineHeight: 1.08, letterSpacing: "-0.01em", color: ink };
  const body = slide.body;
  const first = body.slice(0, 1);
  const rest = body.slice(1);

  return (
    <AbsoluteFill style={{ background: slide.background, padding: pad, justifyContent: "space-between" }}>
      <Rules ink={ink} />
      <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
        <FitText max={isCover ? 150 : 108} min={56} width={inner} height={height * (body ? 0.4 : 0.62)} ready={ready} style={head}>
          {slide.headline}
        </FitText>
        {body ? <div style={{ height: 2, background: ink, opacity: 0.85 }} /> : null}
        {body && template ? (
          <div style={{ border: `2px solid ${ink}`, padding: "40px 44px", fontFamily: serif.fontFamily, fontSize: 44, lineHeight: 1.55, color: ink }}>
            {splitPlaceholders(body).map((p, i) => (
              <span key={i} style={p.slot ? { fontWeight: 700, borderBottom: `3px solid ${ink}` } : undefined}>
                {p.text}
              </span>
            ))}
          </div>
        ) : body ? (
          <div style={{ fontFamily: serif.fontFamily, fontSize: 42, lineHeight: 1.6, color: ink, textAlign: "left" }}>
            <span style={{ float: "left", fontFamily: serif.fontFamily, fontWeight: 900, fontSize: 150, lineHeight: 0.86, marginRight: 18, marginTop: 10 }}>{first}</span>
            {rest}
          </div>
        ) : null}
      </div>
      <Rules ink={ink} />
    </AbsoluteFill>
  );
};
