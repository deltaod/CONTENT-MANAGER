import React from "react";

/*
 * Simple line icons for the lite styles (code stand-ins for ImageGen objects). Faceless, no logos.
 * pickIcon() chooses one from the slide's words so each slide gets a relevant object.
 */
export type IconName = "clock" | "calendar" | "bubble" | "stack" | "checklist" | "envelope";
export const ICON_NAMES: IconName[] = ["clock", "calendar", "bubble", "stack", "checklist", "envelope"];

/** The brief's chosen icon when valid, else a guess from the slide words (the brief should choose). */
export const iconFor = (chosen: string | undefined, text: string, index: number): IconName =>
  chosen && (ICON_NAMES as string[]).includes(chosen) ? (chosen as IconName) : pickIcon(text, index);

const RULES: [RegExp, IconName][] = [
  [/\b(copy|message|reply|dm|text|send this)\b/i, "bubble"],
  [/\b(steps?|lines|list|check|what slipped)\b/i, "checklist"],
  [/\b(date|calendar|day|week|deadline|due)\b/i, "calendar"],
  [/\b(late|time|hour|minute|waiting|early)\b/i, "clock"],
  [/\b(creators|people|many|\d{2,})\b/i, "stack"],
  [/\b(email|inbox|send)\b/i, "envelope"],
];

export const pickIcon = (text: string, fallbackIndex = 0): IconName => {
  for (const [re, name] of RULES) if (re.test(text)) return name;
  const all: IconName[] = ["bubble", "clock", "calendar", "stack", "checklist", "envelope"];
  return all[fallbackIndex % all.length];
};

export const Icon: React.FC<{ name: IconName; size: number; stroke: string; fill?: string; accent?: string; weight?: number }> = ({
  name,
  size,
  stroke,
  fill = "none",
  accent,
  weight = 5,
}) => {
  const a = accent ?? stroke;
  const common = { fill: "none", stroke, strokeWidth: weight, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      {name === "clock" && (
        <>
          <circle cx="60" cy="64" r="42" {...common} fill={fill} />
          <path d="M60 40v26l16 10" {...common} stroke={a} />
          <path d="M48 14h24M60 14v8" {...common} />
        </>
      )}
      {name === "calendar" && (
        <>
          <rect x="16" y="24" width="88" height="80" rx="10" {...common} fill={fill} />
          <path d="M16 46h88M40 14v20M80 14v20" {...common} />
          <path d="M34 62l14 14M48 62L34 76" {...common} />
          <circle cx="78" cy="80" r="12" {...common} stroke={a} />
        </>
      )}
      {name === "bubble" && (
        <>
          <path d="M18 30a12 12 0 0 1 12-12h60a12 12 0 0 1 12 12v40a12 12 0 0 1-12 12H52L30 100V82h0a12 12 0 0 1-12-12z" {...common} fill={fill} />
          <path d="M36 40h48M36 56h32" {...common} stroke={a} />
        </>
      )}
      {name === "stack" && (
        <>
          <rect x="22" y="58" width="76" height="44" rx="8" {...common} fill={fill} />
          <path d="M30 48h60M38 38h44M46 28h28" {...common} />
          <path d="M36 74h30M36 86h20" {...common} stroke={a} />
        </>
      )}
      {name === "checklist" && (
        <>
          <rect x="20" y="14" width="80" height="94" rx="10" {...common} fill={fill} />
          <path d="M34 40l6 6 12-12M34 64l6 6 12-12M34 88l6 6 12-12" {...common} stroke={a} />
          <path d="M62 42h24M62 66h24M62 90h18" {...common} />
        </>
      )}
      {name === "envelope" && (
        <>
          <rect x="14" y="30" width="92" height="64" rx="8" {...common} fill={fill} />
          <path d="M16 34l44 32 44-32" {...common} stroke={a} />
        </>
      )}
    </svg>
  );
};
