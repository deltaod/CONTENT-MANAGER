import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";

/*
 * Manta Scout rig for DealDock videos. Never name the character on screen or in voiceover.
 * Body = the supplied artwork with its face painted out (brand/characters/manta-scout/make_faceless.py).
 * Face = drawn here in the same colours as the original art, so it can act any emotion.
 * All coordinates are in the artwork's own 1155 x 855 space.
 */

export type Expression =
  | "happy" | "wink" | "laugh" | "excited" | "starry" | "love"
  | "shocked" | "confused" | "sad" | "crying" | "angry" | "determined"
  | "smug" | "nervous" | "awkward" | "proud" | "thinking" | "bored" | "sleepy";

export type ScoutProps = {
  expression: Expression;
  /** 0..1 mouth opening for talking */
  talk?: number;
  /** pupil direction, -1..1 */
  lookX?: number;
  lookY?: number;
  /** 0..1 eyelid closing */
  blink?: number;
  /** display width in px */
  width?: number;
  style?: React.CSSProperties;
};

const INK = "#2b1518";
const MOUTH = "#5a1b20";
const TONGUE = "#ef7d7b";
const CREAM = "#f6e7de";
const BLUSH = "#ff8f9c";
const L = { x: 474, y: 352 };
const R = { x: 740, y: 352 };
const M = { x: 607, y: 420 };

const star = (r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${Math.cos(rad) * rr},${Math.sin(rad) * rr}`);
  }
  return pts.join(" ");
};
const heart = "M0 18 C -40 -8 -30 -46 0 -26 C 30 -46 40 -8 0 18 Z";

function Eye({ kind, side, lookX, lookY, blink, f }: { kind: Expression; side: "L" | "R"; lookX: number; lookY: number; blink: number; f: number }) {
  const p = side === "L" ? L : R;
  const mirror = side === "L" ? 1 : -1;
  const px = lookX * 10;
  const py = lookY * 10;
  const lid = Math.max(0, Math.min(1, blink));
  const openEye = (rx: number, ry: number, hl = 13) => (
    <g transform={`scale(1 ${Math.max(0.08, 1 - lid)})`}>
      <ellipse rx={rx} ry={ry} fill={INK} />
      <circle cx={-10 + px * 0.6} cy={-ry * 0.42 + py * 0.6} r={hl} fill="#fff" />
      <circle cx={10 + px * 0.6} cy={ry * 0.25 + py * 0.6} r={hl * 0.4} fill="#fff" opacity={0.7} />
    </g>
  );
  // lid: keep only the part of the eye below a line from (outer x, a) to (inner x, b); mirrored per side
  const lidded = (eye: React.ReactNode, a: number, b: number, tear: number) => {
    const id = `lid-${side}-${kind}`;
    const pts = `${-70 * mirror},${a} ${70 * mirror},${b} ${70 * mirror},90 ${-70 * mirror},90`;
    return (
      <g>
        <clipPath id={id}><polygon points={pts} /></clipPath>
        <g clipPath={`url(#${id})`}>{eye}</g>
        <line x1={-46 * mirror} y1={a + (b - a) * (24 / 140)} x2={46 * mirror} y2={a + (b - a) * (116 / 140)} stroke={INK} strokeWidth={9} strokeLinecap="round" />
        {kind === "sad" || kind === "crying" ? <ellipse cx={0} cy={48} rx={30} ry={8} fill="#7ec8ff" opacity={tear} /> : null}
      </g>
    );
  };
  const arcUp = <path d="M -36 10 Q 0 -32 36 10" stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" />;
  const arcDown = <path d="M -36 -6 Q 0 26 36 -6" stroke={INK} strokeWidth={15} fill="none" strokeLinecap="round" />;
  let body: React.ReactNode;
  switch (kind) {
    case "laugh":
    case "proud":
      body = arcUp;
      break;
    case "wink":
      body = side === "R" ? arcUp : openEye(38, 52);
      break;
    case "sleepy":
    case "bored":
      body = (
        <g>
          <ellipse rx={36} ry={kind === "bored" ? 22 : 10} cy={12} fill={INK} />
          <path d="M -44 0 L 44 0" stroke={CREAM} strokeWidth={4} />
        </g>
      );
      break;
    case "starry":
      body = (
        <g transform={`rotate(${f * 4 * mirror}) scale(${1 + Math.sin(f / 3) * 0.08})`}>
          <polygon points={star(56)} fill="#F9D84A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </g>
      );
      break;
    case "love":
      body = (
        <g transform={`scale(${1.5 + Math.sin(f / 2.5) * 0.15})`}>
          <path d={heart} fill="#ff4d6d" stroke={INK} strokeWidth={4} />
        </g>
      );
      break;
    case "shocked":
      body = (
        <g transform={`scale(${1 + Math.sin(f * 1.7) * 0.03})`}>
          <ellipse rx={50} ry={62} fill="#fff" stroke={INK} strokeWidth={8} />
          <circle cx={px} cy={py} r={13} fill={INK} />
        </g>
      );
      break;
    case "crying":
    case "sad":
      body = lidded(openEye(38, 50, 17), -58, -14, 0.85);
      break;
    case "angry":
      body = lidded(openEye(38, 50), -40, 6, 1);
      break;
    case "determined":
      body = lidded(openEye(38, 50), -30, -12, 1);
      break;
    case "smug":
      body = lidded(openEye(38, 50), -6, -6, 1);
      break;
    case "nervous":
    case "awkward":
      body = openEye(34, 40, 12);
      break;
    case "thinking":
    case "confused":
      body = side === "L" ? openEye(36, 48) : openEye(30, 38, 11);
      break;
    case "excited":
      body = openEye(44, 58, 17);
      break;
    default:
      body = openEye(38, 52);
  }
  void arcDown;
  return <g transform={`translate(${p.x} ${p.y})`}>{body}</g>;
}

function Brow({ kind, side, f }: { kind: Expression; side: "L" | "R"; f: number }) {
  const p = side === "L" ? L : R;
  const m = side === "L" ? 1 : -1;
  const map: Partial<Record<Expression, [number, number]>> = {
    angry: [24, 10],
    determined: [16, 4],
    sad: [-22, 0],
    crying: [-26, 0],
    shocked: [0, -30],
    confused: side === "L" ? [0, -16] : [14, 8],
    thinking: side === "L" ? [-6, -14] : [12, 4],
    nervous: [-14, -6],
    awkward: [-12, -6],
    smug: side === "L" ? [6, 2] : [-10, -10],
    excited: [-4, -24],
  };
  const v = map[kind];
  if (!v) return null;
  const [rot, dy] = v;
  const wob = kind === "nervous" || kind === "crying" ? Math.sin(f * 1.3) * 2 : 0;
  return (
    <g transform={`translate(${p.x} ${p.y - 74 + dy + wob}) rotate(${rot * m})`}>
      <path d="M -42 0 Q 0 -15 42 0" stroke="#fff4ec" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M -42 0 Q 0 -15 42 0" stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Mouth({ kind, talk, f }: { kind: Expression; talk: number; f: number }) {
  const t = Math.max(0, Math.min(1, talk));
  const open = (w: number, h: number) => (
    <g>
      <path d={`M ${-w} ${-h * 0.35} Q 0 ${-h * 0.2} ${w} ${-h * 0.35} Q ${w * 0.85} ${h} 0 ${h} Q ${-w * 0.85} ${h} ${-w} ${-h * 0.35} Z`} fill={MOUTH} />
      <ellipse cx={0} cy={h * 0.72} rx={w * 0.55} ry={h * 0.32} fill={TONGUE} />
    </g>
  );
  let body: React.ReactNode;
  switch (kind) {
    case "laugh":
    case "excited":
    case "starry":
      body = open(64, 58 + t * 14);
      break;
    case "happy":
    case "wink":
    case "love":
    case "proud":
      body = open(50, 30 + t * 26);
      break;
    case "shocked":
      body = (
        <g transform={`scale(1 ${1 + Math.sin(f * 1.7) * 0.05})`}>
          <ellipse rx={34 + t * 8} ry={46 + t * 12} fill={MOUTH} />
          <ellipse cy={26} rx={22} ry={13} fill={TONGUE} />
        </g>
      );
      break;
    case "sad":
      body = t > 0.15 ? <g transform="scale(1 -1) translate(0 -10)">{open(36, 14 + t * 18)}</g> : <path d="M -36 18 Q 0 -16 36 18" stroke={MOUTH} strokeWidth={12} fill="none" strokeLinecap="round" />;
      break;
    case "crying": {
      const w = Math.sin(f * 1.4) * 6;
      body = (
        <g>
          <path d={`M -62 26 Q -26 ${-30 + w} 0 -12 Q 26 ${-30 - w} 62 26 Q 0 ${48 + t * 24} -62 26 Z`} fill={MOUTH} />
        </g>
      );
      break;
    }
    case "angry":
      body = (
        <g>
          <rect x={-46} y={-16} width={92} height={34 + t * 10} rx={12} fill="#fff" stroke={MOUTH} strokeWidth={8} />
          {[-23, 0, 23].map((x) => <line key={x} x1={x} y1={-16} x2={x} y2={18 + t * 10} stroke={MOUTH} strokeWidth={4} />)}
          <line x1={-46} y1={1 + t * 5} x2={46} y2={1 + t * 5} stroke={MOUTH} strokeWidth={4} />
        </g>
      );
      break;
    case "determined":
      body = t > 0.15 ? open(40, 16 + t * 24) : <path d="M -34 4 Q 0 -2 34 4" stroke={MOUTH} strokeWidth={12} fill="none" strokeLinecap="round" />;
      break;
    case "smug":
      body = <path d="M -40 6 Q 10 14 44 -16" stroke={MOUTH} strokeWidth={12} fill="none" strokeLinecap="round" />;
      break;
    case "nervous":
    case "awkward": {
      const w = f * 0.6;
      const pts = Array.from({ length: 9 }, (_, i) => `${-48 + i * 12},${Math.sin(i * 1.6 + w) * 7}`).join(" L ");
      body = t > 0.2 ? open(38, 18 + t * 22) : <path d={`M ${pts}`} stroke={MOUTH} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
      break;
    }
    case "confused":
    case "thinking":
      body = <path d="M -36 6 Q -14 -10 4 4 Q 22 18 38 -4" stroke={MOUTH} strokeWidth={11} fill="none" strokeLinecap="round" />;
      break;
    case "bored":
    case "sleepy":
      body = <path d="M -28 4 L 28 4" stroke={MOUTH} strokeWidth={11} strokeLinecap="round" />;
      break;
    default:
      body = open(50, 30 + t * 26);
  }
  if (t > 0.15 && ["confused", "thinking", "smug", "bored"].includes(kind)) body = open(36, 14 + t * 26);
  return <g transform={`translate(${M.x} ${M.y})`}>{body}</g>;
}

function Extras({ kind, f }: { kind: Expression; f: number }) {
  const items: React.ReactNode[] = [];
  if (["love", "awkward", "nervous", "proud", "laugh", "happy", "wink", "excited"].includes(kind)) {
    const o = kind === "awkward" || kind === "love" ? 0.75 : 0.4;
    items.push(<ellipse key="bl" cx={L.x - 46} cy={L.y + 78} rx={42} ry={20} fill={BLUSH} opacity={o} />);
    items.push(<ellipse key="br" cx={R.x + 46} cy={R.y + 78} rx={42} ry={20} fill={BLUSH} opacity={o} />);
  }
  if (kind === "crying") {
    for (const p of [L, R]) {
      for (let k = 0; k < 3; k++) {
        const ph = ((f + k * 9) % 27) / 27;
        items.push(
          <path key={`t${p.x}${k}`} d="M0 -14 C 10 2 12 12 0 16 C -12 12 -10 2 0 -14 Z" fill="#6fc3ff" opacity={1 - ph}
            transform={`translate(${p.x + (p === L ? -28 : 28)} ${p.y + 40 + ph * 260}) scale(${1.4 - ph * 0.4})`} />,
        );
      }
    }
  }
  if (kind === "nervous" || kind === "awkward") {
    const d = (f % 40) / 40;
    items.push(
      <path key="sw" d="M0 -26 C 16 0 18 16 0 22 C -18 16 -16 0 0 -26 Z" fill="#8fd3ff" stroke="#fff" strokeWidth={4}
        transform={`translate(${R.x + 120} ${R.y - 120 + d * 60}) scale(1.6)`} opacity={1 - d * 0.6} />,
    );
  }
  if (kind === "angry") {
    const s = 1 + Math.abs(Math.sin(f * 0.8)) * 0.25;
    items.push(
      <g key="vein" transform={`translate(${R.x + 120} ${R.y - 150}) scale(${s})`}>
        {[0, 90, 180, 270].map((a) => <path key={a} d="M 6 6 Q 22 4 26 22" stroke="#e8283c" strokeWidth={9} fill="none" strokeLinecap="round" transform={`rotate(${a})`} />)}
      </g>,
    );
  }
  if (kind === "confused" || kind === "thinking") {
    items.push(
      <text key="q" x={R.x + 120} y={R.y - 140 + Math.sin(f / 6) * 10} fontSize={150} fontWeight={900} fill="#F9D84A" stroke={INK} strokeWidth={6}
        fontFamily="Arial Black, Arial" transform={`rotate(${Math.sin(f / 8) * 10} ${R.x + 160} ${R.y - 190})`}>?</text>,
    );
  }
  if (kind === "shocked") {
    items.push(
      <text key="ex" x={R.x + 130} y={R.y - 130} fontSize={170} fontWeight={900} fill="#ff4d4d" stroke={INK} strokeWidth={6}
        fontFamily="Arial Black, Arial" transform={`scale(1) rotate(${Math.sin(f) * 6} ${R.x + 160} ${R.y - 190})`}>!</text>,
    );
  }
  if (kind === "starry" || kind === "excited" || kind === "proud") {
    [[-260, -220], [300, -250], [-330, 40], [360, 20]].forEach(([dx, dy], i) => {
      const s = 0.6 + Math.abs(Math.sin(f / 5 + i)) * 0.7;
      items.push(<polygon key={`sp${i}`} points={star(26)} fill="#F9D84A" stroke={INK} strokeWidth={4} transform={`translate(${M.x + dx} ${M.y + dy}) scale(${s}) rotate(${f * 3})`} />);
    });
  }
  if (kind === "sleepy" || kind === "bored") {
    items.push(<text key="z" x={R.x + 120} y={R.y - 120 - (f % 45) * 2} fontSize={90} fontWeight={900} fill="#c9b8ff" opacity={1 - (f % 45) / 45} fontFamily="Arial Black, Arial">z</text>);
  }
  return <>{items}</>;
}

export const MantaScout: React.FC<ScoutProps> = ({ expression, talk = 0, lookX = 0, lookY = 0, blink, width = 700, style }) => {
  const f = useCurrentFrame();
  const autoBlink = blink ?? (f % 97 < 4 ? [0.5, 1, 1, 0.5][f % 97] : 0);
  return (
    <div style={{ position: "relative", width, height: (width * 855) / 1155, ...style }}>
      <Img src={staticFile("clients/dealdock/character/manta_scout_faceless.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <svg viewBox="0 0 1155 855" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        <Brow kind={expression} side="L" f={f} />
        <Brow kind={expression} side="R" f={f} />
        <Eye kind={expression} side="L" lookX={lookX} lookY={lookY} blink={autoBlink} f={f} />
        <Eye kind={expression} side="R" lookX={lookX} lookY={lookY} blink={autoBlink} f={f} />
        <Mouth kind={expression} talk={talk} f={f} />
        <Extras kind={expression} f={f} />
      </svg>
    </div>
  );
};
