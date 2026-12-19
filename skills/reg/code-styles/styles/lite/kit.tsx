import React from "react";
import { IconName } from "../../icons";

/*
 * Shared drawing kit for the lite styles: the code stand-ins for photos and illustrations.
 * One set of objects (clock, calendar, phone with messages, paper stack, clipboard, envelope),
 * drawn with shading, in three finishes:
 *   photo     black-and-white print with grain (graph paper cutout, retro editorial)
 *   woodcut   hard black and white with streaky engraving lines (newsprint collage)
 *   color     flat two-tone illustration with grain (multicolor explainer)
 * Plus a white sticker rim, paper grain, and faceless line-drawn people (monochrome cards).
 * Everything is faceless and unbranded.
 */

export type Finish = "photo" | "woodcut" | "color";

type Pal = { body: string; light: string; dark: string; paper: string; ink: string; accent: string; accent2: string };

const PALS: Record<Finish, Pal[]> = {
  photo: [{ body: "#6E6E6E", light: "#B9B9B9", dark: "#2B2B2B", paper: "#EDEDED", ink: "#1A1A1A", accent: "#8E8E8E", accent2: "#545454" }],
  woodcut: [{ body: "#5A5A5A", light: "#C8C8C8", dark: "#151515", paper: "#F2F2F2", ink: "#0A0A0A", accent: "#7A7A7A", accent2: "#3A3A3A" }],
  color: [
    { body: "#E2552B", light: "#F7A27A", dark: "#A8341A", paper: "#FFFFFF", ink: "#2A2140", accent: "#F27BC0", accent2: "#5B8DEF" },
    { body: "#5B8DEF", light: "#A9C4FA", dark: "#2E5BBF", paper: "#FFFFFF", ink: "#232038", accent: "#F27BC0", accent2: "#F59E42" },
    { body: "#F27BC0", light: "#FBC2E2", dark: "#B9468A", paper: "#FFFFFF", ink: "#2A2140", accent: "#5B8DEF", accent2: "#F59E42" },
  ],
};

/* ---------- filters ---------- */

export const KitDefs: React.FC<{ uid: string }> = ({ uid }) => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      <filter id={`grain-${uid}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" stitchTiles="stitch" result="n" />
        <feColorMatrix in="n" type="saturate" values="0" result="g" />
        <feComponentTransfer in="g" result="ga">
          <feFuncA type="table" tableValues="0 0.55" />
        </feComponentTransfer>
        <feComposite in="ga" in2="SourceGraphic" operator="in" result="gi" />
        <feBlend in="SourceGraphic" in2="gi" mode="multiply" />
      </filter>
      <filter id={`photo-${uid}`} x="-5%" y="-5%" width="110%" height="110%">
        <feColorMatrix type="saturate" values="0" result="bw" />
        <feComponentTransfer in="bw" result="c">
          <feFuncR type="linear" slope="1.25" intercept="-0.1" />
          <feFuncG type="linear" slope="1.25" intercept="-0.1" />
          <feFuncB type="linear" slope="1.25" intercept="-0.1" />
        </feComponentTransfer>
        <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0.33 0.33 0.33 0 -0.2" result="nn" />
        <feComposite in="c" in2="nn" operator="arithmetic" k1="0" k2="1" k3="0.28" k4="-0.12" result="mix" />
        <feComposite in="mix" in2="SourceAlpha" operator="in" />
      </filter>
      <filter id={`woodcut-${uid}`} x="-5%" y="-5%" width="110%" height="110%">
        <feColorMatrix in="SourceGraphic" type="saturate" values="0" result="bw" />
        <feTurbulence type="turbulence" baseFrequency="0.003 0.16" numOctaves="1" seed="11" result="t" />
        <feColorMatrix in="t" type="saturate" values="0" result="tg" />
        <feComposite in="bw" in2="tg" operator="arithmetic" k1="0" k2="1.1" k3="0.55" k4="-0.3" result="mix" />
        <feComponentTransfer in="mix" result="th">
          <feFuncR type="discrete" tableValues="0 1" />
          <feFuncG type="discrete" tableValues="0 1" />
          <feFuncB type="discrete" tableValues="0 1" />
        </feComponentTransfer>
        <feComposite in="th" in2="SourceAlpha" operator="in" />
      </filter>
      <filter id={`rim-${uid}`} x="-15%" y="-15%" width="130%" height="130%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="9" result="d" />
        <feFlood floodColor="#FFFFFF" />
        <feComposite in2="d" operator="in" result="w" />
        <feGaussianBlur in="d" stdDeviation="6" result="sb" />
        <feOffset in="sb" dy="8" result="so" />
        <feFlood floodColor="#000" floodOpacity="0.28" />
        <feComposite in2="so" operator="in" result="s" />
        <feMerge>
          <feMergeNode in="s" />
          <feMergeNode in="w" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  </svg>
);

/** Full-bleed paper / film grain overlay (put it last inside a positioned box). */
export const GrainOverlay: React.FC<{ opacity?: number; freq?: number }> = ({ opacity = 0.18, freq = 0.8 }) => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "multiply", opacity }}>
    <filter id="go">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#go)" />
  </svg>
);

/* ---------- objects (viewBox 0 0 400 400) ---------- */

const Clock: React.FC<{ p: Pal; id: string }> = ({ p, id }) => (
  <g>
    <defs>
      <radialGradient id={`ck-${id}`} cx="40%" cy="35%" r="70%">
        <stop offset="0" stopColor={p.light} />
        <stop offset="0.6" stopColor={p.body} />
        <stop offset="1" stopColor={p.dark} />
      </radialGradient>
    </defs>
    <path d="M110 330l-30 50M290 330l30 50" stroke={p.dark} strokeWidth="18" strokeLinecap="round" />
    <circle cx="112" cy="92" r="50" fill={`url(#ck-${id})`} />
    <circle cx="288" cy="92" r="50" fill={`url(#ck-${id})`} />
    <rect x="186" y="44" width="28" height="40" rx="8" fill={p.dark} />
    <circle cx="200" cy="225" r="150" fill={`url(#ck-${id})`} />
    <circle cx="200" cy="225" r="118" fill={p.paper} />
    <circle cx="200" cy="225" r="118" fill="none" stroke={p.dark} strokeWidth="6" />
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const r1 = i % 3 === 0 ? 88 : 98;
      return <line key={i} x1={200 + Math.sin(a) * r1} y1={225 - Math.cos(a) * r1} x2={200 + Math.sin(a) * 108} y2={225 - Math.cos(a) * 108} stroke={p.ink} strokeWidth={i % 3 === 0 ? 8 : 4} strokeLinecap="round" />;
    })}
    <path d="M200 225L200 150" stroke={p.ink} strokeWidth="10" strokeLinecap="round" />
    <path d="M200 225L262 262" stroke={p.ink} strokeWidth="8" strokeLinecap="round" />
    <path d="M200 225L150 300" stroke={p.accent} strokeWidth="4" strokeLinecap="round" />
    <circle cx="200" cy="225" r="10" fill={p.ink} />
    <path d="M110 140a150 150 0 0 1 70-58" stroke="#fff" strokeOpacity="0.45" strokeWidth="10" fill="none" strokeLinecap="round" />
  </g>
);

const Calendar: React.FC<{ p: Pal; id: string }> = ({ p }) => (
  <g>
    <rect x="44" y="70" width="312" height="300" rx="26" fill={p.dark} transform="translate(10 12)" />
    <rect x="44" y="70" width="312" height="300" rx="26" fill={p.paper} />
    <path d="M44 96a26 26 0 0 1 26-26h260a26 26 0 0 1 26 26v52H44z" fill={p.body} />
    <path d="M44 148h312" stroke={p.dark} strokeWidth="4" />
    {[110, 170, 230, 290].map((x) => (
      <g key={x}>
        <rect x={x - 9} y="40" width="18" height="60" rx="9" fill={p.light} stroke={p.dark} strokeWidth="5" />
      </g>
    ))}
    {Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 5 }, (_, c) => (
        <rect key={`${r}-${c}`} x={70 + c * 56} y={172 + r * 46} width="38" height="28" rx="6" fill={r === 2 && c === 3 ? p.accent : p.light} opacity={r === 2 && c === 3 ? 1 : 0.7} />
      )),
    )}
    <path d="M246 252l30 30M276 252l-30 30" stroke={p.ink} strokeWidth="8" strokeLinecap="round" />
  </g>
);

const PhoneMsgs: React.FC<{ p: Pal; id: string }> = ({ p, id }) => (
  <g>
    <defs>
      <linearGradient id={`ph-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={p.light} />
        <stop offset="1" stopColor={p.dark} />
      </linearGradient>
    </defs>
    <rect x="110" y="20" width="200" height="380" rx="36" fill={`url(#ph-${id})`} />
    <rect x="124" y="36" width="172" height="348" rx="26" fill={p.paper} />
    <rect x="178" y="46" width="64" height="12" rx="6" fill={p.dark} />
    <rect x="140" y="84" width="112" height="44" rx="18" fill={p.light} />
    <rect x="168" y="142" width="112" height="56" rx="18" fill={p.body} />
    <rect x="140" y="212" width="96" height="40" rx="18" fill={p.light} />
    <path d="M152 106h80M152 118h50" stroke={p.ink} strokeWidth="6" strokeLinecap="round" opacity="0.6" />
    <path d="M182 162h84M182 178h56" stroke={p.paper} strokeWidth="6" strokeLinecap="round" />
    <g transform="translate(18 250)">
      <path d="M10 20a20 20 0 0 1 20-20h120a20 20 0 0 1 20 20v52a20 20 0 0 1-20 20H62l-34 26v-26h0a20 20 0 0 1-18-20z" fill={p.accent} stroke={p.dark} strokeWidth="5" />
      <circle cx="60" cy="46" r="8" fill={p.paper} />
      <circle cx="90" cy="46" r="8" fill={p.paper} />
      <circle cx="120" cy="46" r="8" fill={p.paper} />
    </g>
    <g transform="translate(238 20)">
      <path d="M0 22a20 20 0 0 1 20-20h100a20 20 0 0 1 20 20v44a20 20 0 0 1-20 20h-18l22 26-50-26H20a20 20 0 0 1-20-20z" fill={p.accent2} stroke={p.dark} strokeWidth="5" />
      <path d="M24 34h90M24 54h60" stroke={p.paper} strokeWidth="8" strokeLinecap="round" />
    </g>
  </g>
);

const Stack: React.FC<{ p: Pal; id: string }> = ({ p }) => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${30 + i * 8} ${250 - i * 52}) rotate(${(i % 2 ? 1 : -1) * (3 + i)} 170 60)`}>
        <rect x="0" y="0" width="330" height="120" rx="14" fill={p.dark} transform="translate(6 8)" />
        <path d="M0 24a14 14 0 0 1 14-14h90l20 18h192a14 14 0 0 1 14 14v64a14 14 0 0 1-14 14H14A14 14 0 0 1 0 106z" fill={i === 3 ? p.body : i === 1 ? p.light : p.paper} stroke={p.dark} strokeWidth="5" />
        <path d="M30 60h160M30 82h110" stroke={p.ink} strokeWidth="7" strokeLinecap="round" opacity="0.5" />
      </g>
    ))}
  </g>
);

const Clipboard: React.FC<{ p: Pal; id: string }> = ({ p, id }) => (
  <g>
    <defs>
      <linearGradient id={`cb-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={p.light} />
        <stop offset="1" stopColor={p.body} />
      </linearGradient>
    </defs>
    <rect x="62" y="40" width="276" height="350" rx="24" fill={`url(#cb-${id})`} stroke={p.dark} strokeWidth="6" />
    <rect x="88" y="76" width="224" height="290" rx="10" fill={p.paper} />
    <rect x="146" y="22" width="108" height="56" rx="14" fill={p.dark} />
    <circle cx="200" cy="40" r="10" fill={p.light} />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(110 ${120 + i * 80})`}>
        <rect x="0" y="0" width="44" height="44" rx="10" fill="none" stroke={p.ink} strokeWidth="6" />
        <path d="M8 22l12 12 24-30" stroke={i < 2 ? p.accent : p.light} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M64 14h110M64 34h70" stroke={p.ink} strokeWidth="7" strokeLinecap="round" opacity="0.55" />
      </g>
    ))}
  </g>
);

const Envelope: React.FC<{ p: Pal; id: string }> = ({ p }) => (
  <g>
    <rect x="40" y="130" width="320" height="220" rx="16" fill={p.dark} transform="translate(8 10)" />
    <rect x="40" y="130" width="320" height="220" rx="16" fill={p.body} />
    <rect x="80" y="60" width="240" height="190" rx="10" fill={p.paper} stroke={p.dark} strokeWidth="4" />
    <path d="M110 100h150M110 128h180M110 156h120" stroke={p.ink} strokeWidth="8" strokeLinecap="round" opacity="0.55" />
    <path d="M40 146l160 110 160-110v188a16 16 0 0 1-16 16H56a16 16 0 0 1-16-16z" fill={p.light} stroke={p.dark} strokeWidth="5" />
    <path d="M40 350l130-100M360 350L230 250" stroke={p.dark} strokeWidth="5" />
    <circle cx="300" cy="120" r="28" fill={p.accent} stroke={p.dark} strokeWidth="5" />
  </g>
);

const OBJECTS: Record<IconName, React.FC<{ p: Pal; id: string }>> = {
  clock: Clock,
  calendar: Calendar,
  bubble: PhoneMsgs,
  stack: Stack,
  checklist: Clipboard,
  envelope: Envelope,
};

/**
 * A drawn object in a finish. rim = white sticker edge + soft shadow (cutout look).
 * clip = "top" | "bottom" shows only that half (for the split cutout).
 */
export const KitObject: React.FC<{
  name: IconName;
  finish: Finish;
  size: number;
  uid: string;
  variant?: number;
  rim?: boolean;
  clip?: "top" | "bottom";
  style?: React.CSSProperties;
  /** A sourced or generated image (data URL) drawn in place of the object, with the same finish. */
  src?: string;
}> = ({ name, finish, size, uid, variant = 0, rim, clip, style, src }) => {
  const pals = PALS[finish];
  const p = pals[variant % pals.length];
  const O = OBJECTS[name];
  const id = `${uid}-${name}-${clip ?? "all"}`;
  const finishFilter = finish === "photo" ? `url(#photo-${uid})` : finish === "woodcut" ? `url(#woodcut-${uid})` : `url(#grain-${uid})`;
  const clipPath = clip === "top" ? "url(#ct-" + id + ")" : clip === "bottom" ? "url(#cbm-" + id + ")" : undefined;
  return (
    <svg width={size} height={size} viewBox="-30 -30 460 460" style={{ overflow: "visible", ...style }}>
      <defs>
        <clipPath id={`ct-${id}`}>
          <path d="M-40 -40H440V150L360 170 280 140 200 175 120 145 40 172 -40 150z" />
        </clipPath>
        <clipPath id={`cbm-${id}`}>
          <path d="M-40 440H440V150L360 170 280 140 200 175 120 145 40 172 -40 150z" />
        </clipPath>
      </defs>
      <g filter={rim ? `url(#rim-${uid})` : undefined}>
        <g clipPath={clipPath}>
          <g filter={finishFilter}>
            {src ? <image href={src} x="0" y="0" width="400" height="400" preserveAspectRatio="xMidYMid meet" /> : <O p={p} id={id} />}
          </g>
        </g>
      </g>
    </svg>
  );
};

/* ---------- faceless people (viewBox 0 0 400 560), black-and-white contour style ---------- */

export const Person: React.FC<{ variant: number; size: number; ink?: string; fillLight?: string }> = ({ variant, size, ink = "#111111", fillLight = "#FFFFFF" }) => {
  const v = variant % 4;
  const shirtDark = v === 1 || v === 3;
  const shirt = shirtDark ? ink : fillLight;
  const trousers = shirtDark ? fillLight : ink;
  const sw = 6;
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 400 560">
      {/* hair back */}
      {v === 0 && <path d="M120 120c0-70 50-100 90-100s92 30 92 100v150c0 20-30 24-44 10V130z" fill={ink} />}
      {v === 2 && <circle cx="205" cy="40" r="34" fill={ink} />}
      {/* neck */}
      <path d="M182 190v36h46v-36" fill={fillLight} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* head (faceless) */}
      <ellipse cx="205" cy="130" rx="62" ry="74" fill={fillLight} stroke={ink} strokeWidth={sw} />
      <path d="M146 140a10 14 0 0 0 0 28" fill={fillLight} stroke={ink} strokeWidth={sw} />
      {/* hair front */}
      {v === 0 && <path d="M142 118c10-46 44-64 70-64 34 0 58 22 64 58-36-6-80-20-96-46-8 26-22 44-38 52z" fill={ink} />}
      {v === 1 && <path d="M140 116c-4-56 40-82 74-80 40 2 62 30 58 76-14-20-36-30-62-30-28 0-50 12-70 34z" fill={ink} />}
      {v === 2 && <path d="M144 120c4-50 36-70 64-70 36 0 60 26 60 70-30-30-90-34-124 0z" fill={ink} />}
      {v === 3 && (
        <>
          <path d="M138 110c0-50 40-74 70-74s70 24 70 74c-40-24-100-24-140 0z" fill={ink} />
          <rect x="132" y="96" width="150" height="22" rx="11" fill={fillLight} stroke={ink} strokeWidth={sw} />
        </>
      )}
      {/* torso */}
      <path d="M100 300c0-50 30-80 82-82h46c54 2 84 34 84 82v120H100z" fill={shirt} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* sleeves + arms */}
      <path d="M108 280c-30 30-40 80-34 130l40 4c0-40 6-80 26-104" fill={shirt} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M304 280c30 30 40 80 34 130l-40 4c0-40-6-80-26-104" fill={shirt} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M76 410c-2 40 10 70 40 80l24-12c-18-18-24-40-24-64z" fill={fillLight} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M336 410c2 30-8 56-30 70" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
      {/* collar */}
      <path d="M182 220l23 26 23-26" fill="none" stroke={shirtDark ? fillLight : ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* strap */}
      {(v === 0 || v === 2) && <path d="M150 226l130 190" stroke={shirtDark ? fillLight : ink} strokeWidth="16" strokeLinecap="round" />}
      {/* trousers */}
      <path d="M110 420h196l6 140H104z" fill={trousers} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      <path d="M208 440v120" stroke={shirtDark ? ink : fillLight} strokeWidth="4" />
      {/* prop */}
      {v === 1 && (
        <g transform="rotate(-12 140 460)">
          <rect x="112" y="420" width="56" height="92" rx="10" fill={ink} stroke={ink} strokeWidth={sw} />
          <rect x="120" y="430" width="40" height="66" rx="4" fill={fillLight} />
        </g>
      )}
      {v === 3 && (
        <g>
          <path d="M70 448h170l-18 60H86z" fill={fillLight} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M96 470h120" stroke={ink} strokeWidth="5" />
        </g>
      )}
      {v === 2 && (
        <g>
          <path d="M252 400h70v86a14 14 0 0 1-14 14h-42a14 14 0 0 1-14-14z" fill={fillLight} stroke={ink} strokeWidth={sw} />
          <path d="M322 418h14a16 16 0 0 1 0 32h-14" fill="none" stroke={ink} strokeWidth={sw} />
        </g>
      )}
    </svg>
  );
};
