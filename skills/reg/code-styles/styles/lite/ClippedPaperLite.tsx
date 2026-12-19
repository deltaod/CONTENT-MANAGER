import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadGloock } from "@remotion/google-fonts/Gloock";
import { loadFont as loadSerif } from "@remotion/google-fonts/YoungSerif";
import { FitText } from "../../FitText";
import { RegSlideProps, splitPlaceholders } from "../../types";
import { GrainOverlay } from "./kit";

/*
 * Lite code version of Codex style #44 "Clipped paper editorial"
 * (reference: assets/design-references/12_clipped-paper-editorial.jpg). Not the ImageGen original.
 * Deep green graph field; a stack of grainy off-white sheets (back sheets with faint ruled marks),
 * a steel paper clip top-left and a metal binder clip on the right edge; a tight, heavy,
 * high-contrast serif headline stacked large, two words wrapped in design-tool selection boxes
 * (lavender and mint, thin border, round corner handles); small orange folder, purple bookmark and
 * green curl as accents; a small serif support line and a torn masking-tape strip.
 */
const head = loadGloock("normal", { weights: ["400"], subsets: ["latin"] });
const serif = loadSerif("normal", { weights: ["400"], subsets: ["latin"] });
const ready = Promise.all([head.waitUntilDone(), serif.waitUntilDone()]);

const LAV = { fill: "#CDC4F2", line: "#8F7BE0" };
const MINT = { fill: "#A9D7C3", line: "#1E7A55" };

const Sel: React.FC<{ c: typeof LAV; children: React.ReactNode }> = ({ c, children }) => (
  <span style={{ position: "relative", background: c.fill, outline: `2px solid ${c.line}`, padding: "0 0.06em", margin: "0 0.02em" }}>
    <span style={{ position: "absolute", left: -7, top: -7, width: 14, height: 14, borderRadius: 7, background: c.line }} />
    <span style={{ position: "absolute", right: -7, bottom: -7, width: 14, height: 14, borderRadius: 7, background: c.line }} />
    {children}
  </span>
);

const PaperClip: React.FC = () => (
  <svg width="90" height="210" viewBox="0 0 90 210" style={{ position: "absolute", left: 66, top: -46, zIndex: 3, transform: "rotate(-14deg)" }}>
    <defs>
      <linearGradient id="steel" x1="0" x2="1">
        <stop offset="0" stopColor="#5E6368" />
        <stop offset="0.45" stopColor="#E9ECEF" />
        <stop offset="1" stopColor="#6F757A" />
      </linearGradient>
    </defs>
    <path d="M28 186V50a18 18 0 0 1 36 0v118a28 28 0 0 1-56 0V64" fill="none" stroke="#3A3F44" strokeWidth="9" strokeLinecap="round" opacity="0.35" transform="translate(3 4)" />
    <path d="M28 186V50a18 18 0 0 1 36 0v118a28 28 0 0 1-56 0V64" fill="none" stroke="url(#steel)" strokeWidth="7" strokeLinecap="round" />
  </svg>
);

const BinderClip: React.FC = () => (
  <svg width="190" height="200" viewBox="0 0 190 200" style={{ position: "absolute", right: -128, top: "50%", zIndex: 3 }}>
    <defs>
      <linearGradient id="metal" x1="0" x2="1">
        <stop offset="0" stopColor="#7C8287" />
        <stop offset="0.3" stopColor="#F1F3F5" />
        <stop offset="0.55" stopColor="#9DA3A8" />
        <stop offset="0.8" stopColor="#E3E6E8" />
        <stop offset="1" stopColor="#6D7378" />
      </linearGradient>
    </defs>
    <rect x="6" y="22" width="80" height="150" rx="4" fill="#000" opacity="0.3" transform="translate(4 6)" />
    <rect x="6" y="22" width="80" height="150" rx="4" fill="url(#metal)" stroke="#5A6064" strokeWidth="2" />
    <path d="M6 60h80M6 134h80" stroke="#5A6064" strokeWidth="3" />
    <path d="M86 60c50 -10 90 4 92 26s-30 30 -60 28M86 134c50 10 90 -4 92 -26" fill="none" stroke="#8A9095" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

const Folder: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s * 0.82} viewBox="0 0 100 82">
    <path d="M4 14a6 6 0 0 1 6-6h26l8 8h46a6 6 0 0 1 6 6v50a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#C95A12" />
    <path d="M4 26h92v46a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#F07A1E" />
  </svg>
);

const Bookmark: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s * 1.1} viewBox="0 0 100 110">
    <path d="M10 8l70 -4 10 98 -38 -26 -30 32z" fill="#8466E4" />
  </svg>
);

const Curl: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 60 60">
    <path d="M8 28c10-16 26-12 22 2s-18 6-6-6c10-10 24 4 22 22" fill="none" stroke="#1E6B4A" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M40 42l6 6 4-8" fill="none" stroke="#1E6B4A" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Sheet: React.FC<{ w: number; h: number; style: React.CSSProperties; lines?: boolean; children?: React.ReactNode }> = ({ w, h, style, lines, children }) => (
  <div style={{ position: "absolute", width: w, height: h, background: "#F1F0EA", borderRadius: "10px 34px 30px 10px", boxShadow: "0 14px 30px rgba(0,0,0,.35)", overflow: "visible", ...style }}>
    {lines ? (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "inherit" }}>
        {[0.2, 0.3, 0.62, 0.7, 0.85].map((t, i) => (
          <div key={i} style={{ position: "absolute", left: 18, top: h * t, width: 26, height: 3, background: "#9A9A94" }} />
        ))}
        {[0.25, 0.45, 0.66].map((t, i) => (
          <div key={i} style={{ position: "absolute", right: 16, top: h * t, width: 40, height: 2, background: "#9A9A94" }} />
        ))}
      </div>
    ) : null}
    <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", overflow: "hidden" }}>
      <GrainOverlay opacity={0.22} freq={0.9} />
    </div>
    {children}
  </div>
);

export const ClippedPaperLite: React.FC<RegSlideProps> = ({ width, height, slide }) => {
  const sheetW = width * 0.66;
  const sheetH = height * 0.74;
  const inner = sheetW - 170;
  const words = slide.headline.split(" ");
  const iA = words.length > 2 ? 1 : 0;
  const iB = words.length - 1;
  const grid = "linear-gradient(rgba(255,255,255,.10) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.10) 2px, transparent 2px)";
  const short = !slide.body || slide.body.split(" ").length <= 12;

  return (
    <AbsoluteFill style={{ background: slide.background, backgroundImage: grid, backgroundSize: "46px 46px", alignItems: "center", justifyContent: "center" }}>
      <GrainOverlay opacity={0.12} />
      <div style={{ position: "relative", width: sheetW, height: sheetH }}>
        <Sheet w={sheetW * 1.04} h={sheetH * 0.92} lines style={{ left: -sheetW * 0.12, top: sheetH * 0.08, transform: "rotate(-5deg)", background: "#FAFAF8" }} />
        <Sheet w={sheetW * 1.02} h={sheetH * 0.9} lines style={{ left: sheetW * 0.08, top: sheetH * 0.07, transform: "rotate(5deg)", background: "#F7F7F4" }} />
        <Sheet w={sheetW * 0.9} h={sheetH * 0.4} style={{ left: sheetW * 0.06, top: sheetH * 0.64, background: "#FBFBFA" }} />
        <Sheet w={sheetW} h={sheetH} style={{ left: 0, top: 0 }}>
          <PaperClip />
          <BinderClip />
          <div style={{ position: "absolute", right: 14, top: "21%", transform: "rotate(8deg)" }}>
            <Folder s={62} />
          </div>
          <div style={{ position: "absolute", left: 14, top: "40%", transform: "rotate(-10deg)" }}>
            <Bookmark s={48} />
          </div>
          <div style={{ position: "absolute", right: 22, top: "34%" }}>
            <Curl s={42} />
          </div>
          <div style={{ position: "absolute", inset: 0, padding: "0 85px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 30 }}>
            <div style={{ position: "relative" }}>
              <FitText max={150} min={56} width={inner} height={sheetH * (short ? 0.56 : 0.4)} ready={ready} style={{ fontFamily: head.fontFamily, lineHeight: 1.02, letterSpacing: "-0.045em", color: "#24161A", textAlign: "center" }}>
                {words.map((w, i) => (
                  <React.Fragment key={i}>
                    {i ? " " : ""}
                    {i === iA ? <Sel c={LAV}>{w}</Sel> : i === iB ? <Sel c={MINT}>{w}</Sel> : w}
                  </React.Fragment>
                ))}
              </FitText>
            </div>
            {slide.body ? (
              <div style={{ width: inner, fontFamily: serif.fontFamily, fontSize: short ? 34 : 28, lineHeight: 1.35, letterSpacing: "-0.02em", color: "#24161A", textAlign: "center" }}>
                {splitPlaceholders(slide.body).map((p, i) => (
                  <span key={i} style={p.slot ? { background: MINT.fill, outline: `1.5px solid ${MINT.line}`, padding: "0 4px" } : undefined}>{p.text}</span>
                ))}
              </div>
            ) : null}
            <div style={{ marginTop: 18, padding: "12px 34px", background: "rgba(200,192,176,.85)", clipPath: "polygon(2% 8%, 98% 0, 100% 50%, 97% 100%, 3% 92%, 0 45%)", fontFamily: serif.fontFamily, fontSize: 28, color: "#3A2E2A" }}>
              {"→"}
            </div>
          </div>
        </Sheet>
      </div>
    </AbsoluteFill>
  );
};
