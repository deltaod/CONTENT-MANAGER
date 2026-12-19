import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { FitText } from "../../FitText";
import { RegSlideProps, splitPlaceholders } from "../../types";
import { Icon, pickIcon } from "../../icons";

/*
 * Lite code version of Codex style #35 "Newsprint collage"
 * (reference: assets/design-references/03_newsprint-cutout.png). Not the ImageGen original.
 * Black and white: faint newsprint texture made only from this slide's own words (never copied
 * text), oversized heavy headline, one red circle with a roughly torn white paper rim holding a
 * bold black-and-white object (line icon), small spaced caps support line.
 */
const inter = loadInter("normal", { weights: ["500", "800", "900"], subsets: ["latin"] });
const anton = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const ready = Promise.all([inter.waitUntilDone(), anton.waitUntilDone()]);
const RED = "#E3322B";

const Texture: React.FC<{ words: string[]; w: number; h: number }> = ({ words, w, h }) => {
  const items = Array.from({ length: 26 }, (_, i) => ({
    t: words[i % words.length] ?? "",
    x: (i * 173) % w,
    y: (i * 97) % h,
    s: 60 + ((i * 37) % 120),
    r: ((i * 23) % 14) - 7,
  }));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: 0.045 }}>
      {items.map((it, i) => (
        <div key={i} style={{ position: "absolute", left: it.x - 80, top: it.y - 40, fontFamily: anton.fontFamily, fontSize: it.s, color: "#000", transform: `rotate(${it.r}deg)`, whiteSpace: "nowrap" }}>
          {it.t}
        </div>
      ))}
    </div>
  );
};

const TornRim: React.FC<{ size: number }> = ({ size }) => {
  const pts = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2;
    const r = 0.47 + (((i * 7) % 5) - 2) * 0.006;
    return `${50 + Math.cos(a) * r * 100},${50 + Math.sin(a) * r * 100}`;
  }).join(" ");
  return (
    <svg width={size * 1.06} height={size * 1.06} viewBox="-3 -3 106 106" style={{ position: "absolute", left: -size * 0.03, top: -size * 0.03 }}>
      <polygon points={pts} fill="#FFFFFF" />
    </svg>
  );
};

export const NewsprintCollageLite: React.FC<RegSlideProps> = ({ width, height, slide, index }) => {
  const pad = Math.round(width * 0.08);
  const inner = width - pad * 2;
  const words = slide.headline.replace(/[^\w\s]/g, "").split(/\s+/).filter((w) => w.length > 2);
  const circle = width * (slide.body ? 0.5 : 0.62);
  const icon = pickIcon(`${slide.headline} ${slide.body}`, index);

  return (
    <AbsoluteFill style={{ background: slide.background, padding: pad, alignItems: "center", gap: 44 }}>
      <Texture words={words} w={width} h={height} />
      <FitText max={150} min={56} width={inner} height={height * 0.3} ready={ready} style={{ fontFamily: inter.fontFamily, fontWeight: 900, lineHeight: 1.0, letterSpacing: "-0.04em", color: "#0B0B0B", textAlign: "center" }}>
        {slide.headline}
      </FitText>
      <div style={{ position: "relative", width: circle, height: circle, flexShrink: 0 }}>
        <TornRim size={circle} />
        <div style={{ position: "absolute", inset: circle * 0.05, borderRadius: "50%", background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#FFFFFF", borderRadius: 24, padding: 14, transform: "rotate(-4deg)" }}>
            <div style={{ background: "#111", borderRadius: 16, padding: 10 }}>
              <Icon name={icon} size={circle * 0.42} stroke="#FFFFFF" weight={5} />
            </div>
          </div>
        </div>
      </div>
      {slide.body ? (
        <div style={{ position: "relative", textAlign: "center", fontFamily: inter.fontFamily, fontWeight: 500, fontSize: 36, lineHeight: 1.45, letterSpacing: "0.02em", color: "#111" }}>
          {splitPlaceholders(slide.body).map((p, i) => (
            <span key={i} style={p.slot ? { fontWeight: 800, textDecoration: `underline ${RED}`, textDecorationThickness: 4, textUnderlineOffset: 6 } : undefined}>{p.text}</span>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
