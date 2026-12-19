import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadSerif } from "@remotion/google-fonts/NotoSerif";
import { FitText } from "../../FitText";
import { RegSlideProps, splitPlaceholders } from "../../types";
import { iconFor } from "../../icons";
import { GrainOverlay, KitDefs, KitObject } from "./kit";

/*
 * Lite code version of Codex style #35 "Newsprint collage"
 * (reference: assets/design-references/03_newsprint-cutout.png). Not the ImageGen original.
 * Black and white: a dense, pale newspaper-clipping texture built only from this slide's own words
 * (never copied text); a headline that pairs one heavy element (a number when there is one) with a
 * regular-weight remainder and an optional handwritten lead word; one red circle holding a
 * woodcut-finish object cut out with a white sticker edge that breaks out of the circle; a
 * small spaced-caps support line.
 */
const inter = loadInter("normal", { weights: ["400", "500", "800", "900"], subsets: ["latin"] });
const anton = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const caveat = loadCaveat("normal", { weights: ["500"], subsets: ["latin"] });
const serif = loadSerif("normal", { weights: ["400", "700"], subsets: ["latin"] });
const ready = Promise.all([inter.waitUntilDone(), anton.waitUntilDone(), caveat.waitUntilDone(), serif.waitUntilDone()]);
const RED = "#E8322A";

const Texture: React.FC<{ words: string[]; w: number; h: number }> = ({ words, w, h }) => {
  const W = words.length ? words : ["news"];
  const big = Array.from({ length: 34 }, (_, i) => ({
    t: W[i % W.length].toUpperCase(),
    x: ((i * 211) % (w + 200)) - 120,
    y: ((i * 127) % (h + 100)) - 60,
    s: 46 + ((i * 53) % 150),
    r: ((i * 29) % 10) - 5,
    o: 0.045 + ((i * 13) % 6) / 100,
    f: i % 3 === 0 ? serif.fontFamily : anton.fontFamily,
  }));
  const small = Array.from({ length: 18 }, (_, i) => ({
    t: Array.from({ length: 14 }, (_, k) => W[(i + k) % W.length]).join(" "),
    x: ((i * 157) % w) - 40,
    y: ((i * 83) % h),
    r: ((i * 17) % 8) - 4,
  }));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {big.map((it, i) => (
        <div key={`b${i}`} style={{ position: "absolute", left: it.x, top: it.y, fontFamily: it.f, fontWeight: 700, fontSize: it.s, color: "#000", opacity: it.o, transform: `rotate(${it.r}deg)`, whiteSpace: "nowrap", filter: i % 5 === 0 ? "blur(1.5px)" : undefined }}>
          {it.t}
        </div>
      ))}
      {small.map((it, i) => (
        <div key={`s${i}`} style={{ position: "absolute", left: it.x, top: it.y, width: 220, fontFamily: serif.fontFamily, fontSize: 15, lineHeight: 1.25, color: "#000", opacity: 0.07, transform: `rotate(${it.r}deg)` }}>
          {it.t} {it.t}
        </div>
      ))}
    </div>
  );
};

const TornRim: React.FC<{ size: number }> = ({ size }) => {
  const pts = Array.from({ length: 64 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    const r = 0.495 + (((i * 7) % 5) - 2) * 0.005;
    return `${50 + Math.cos(a) * r * 100},${50 + Math.sin(a) * r * 100}`;
  }).join(" ");
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
      <polygon points={pts} fill="#FFFFFF" />
      <circle cx="50" cy="50" r="46.5" fill={RED} />
    </svg>
  );
};

const splitHeadline = (h: string) => {
  const words = h.split(" ");
  const n = words.findIndex((w) => /\d/.test(w));
  if (n >= 0) return { lead: words.slice(0, n).join(" "), heavy: words[n], rest: words.slice(n + 1).join(" ") };
  const cut = Math.max(1, Math.min(3, Math.round(words.length * 0.35)));
  return { lead: "", heavy: words.slice(0, cut).join(" "), rest: words.slice(cut).join(" ") };
};

export const NewsprintCollageLite: React.FC<RegSlideProps> = ({ width, height, slide, index, icon: chosenIcon, cutout, noPicture }) => {
  const pad = Math.round(width * 0.08);
  const inner = width - pad * 2;
  const words = `${slide.headline} ${slide.body}`.replace(/[^\w\s]/g, "").split(/\s+/).filter((w) => w.length > 2);
  const bodyWords = slide.body ? slide.body.split(" ").length : 0;
  const capsLine = bodyWords > 0 && bodyWords <= 12;
  const circle = width * (bodyWords > 18 ? 0.44 : 0.56);
  const icon = iconFor(chosenIcon, `${slide.headline} ${slide.body}`, index);
  const { lead, heavy, rest } = splitHeadline(slide.headline);
  const isNumber = /\d/.test(heavy) && heavy.length <= 5;
  const uid = `np${index}`;

  return (
    <AbsoluteFill style={{ background: slide.background, padding: `${pad * 0.8}px ${pad}px`, alignItems: "center", justifyContent: "space-between" }}>
      <KitDefs uid={uid} />
      <Texture words={words} w={width} h={height} />
      <div style={{ position: "relative", width: inner, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {lead && lead.split(" ").length <= 2 ? <div style={{ fontFamily: caveat.fontFamily, fontSize: 80, lineHeight: 0.9, color: "#111", marginBottom: -6 }}>{lead}</div> : null}
        {lead && lead.split(" ").length > 2 ? <div style={{ fontFamily: inter.fontFamily, fontWeight: 400, fontSize: 52, lineHeight: 1.05, letterSpacing: "-0.03em", color: "#111", textAlign: "center", marginBottom: 4 }}>{lead}</div> : null}
        <FitText max={isNumber ? 260 : 150} min={56} width={inner} height={height * (isNumber ? 0.2 : 0.17)} ready={ready} style={{ fontFamily: inter.fontFamily, fontWeight: 900, lineHeight: 0.95, letterSpacing: "-0.045em", color: "#0B0B0B", textAlign: "center" }}>
          {heavy}
        </FitText>
        {rest ? (
          <FitText max={120} min={44} width={inner} height={height * 0.17} ready={ready} style={{ fontFamily: inter.fontFamily, fontWeight: 400, lineHeight: 1.02, letterSpacing: "-0.035em", color: "#0B0B0B", textAlign: "center" }}>
            {rest}
          </FitText>
        ) : null}
      </div>
      <div style={{ position: "relative", width: circle, height: circle, flexShrink: 0 }}>
        <TornRim size={circle} />
        {noPicture ? null : <div style={{ position: "absolute", left: circle * 0.12, top: -circle * 0.1 }}>
          <KitObject name={icon} finish="woodcut" size={circle * 0.82} uid={uid} rim src={cutout} />
        </div>}
      </div>
      {slide.body ? (
        <div style={{ position: "relative", width: inner, textAlign: "center", fontFamily: inter.fontFamily, fontWeight: 500, fontSize: capsLine ? 30 : 34, lineHeight: 1.45, letterSpacing: capsLine ? "0.14em" : "0.01em", textTransform: capsLine ? "uppercase" : "none", color: "#111" }}>
          {splitPlaceholders(slide.body).map((p, i) => (
            <span key={i} style={p.slot ? { fontWeight: 800, textDecoration: `underline ${RED}`, textDecorationThickness: 4, textUnderlineOffset: 6 } : undefined}>{p.text}</span>
          ))}
        </div>
      ) : (
        <div />
      )}
      <GrainOverlay opacity={0.14} />
    </AbsoluteFill>
  );
};
