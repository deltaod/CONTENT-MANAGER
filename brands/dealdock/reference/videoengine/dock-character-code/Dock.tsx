import { useCurrentFrame, useVideoConfig } from "remotion";
import { DOCK } from "./registry";
import { blinkAmount, bodyMotion, talkAmount } from "./rig";
import type { Action, DockProps, Expression, Look, Pose } from "./types";

const C = DOCK.colors;
const VIEW_W = 400;
const VIEW_H = 420;
const GROUND = 392;
const EYE_L: [number, number] = [158, 242];
const EYE_R: [number, number] = [242, 242];
const MOUTH: [number, number] = [200, 270];
const WING_PIVOT: [number, number] = [126, 236];

/** Highest point of the drawing; used to place speech bubbles above the head. */
export const DOCK_HEAD_TOP = 128;

/** Wing raise in degrees (positive = tip up). The leading wing does one-winged gestures. */
const wingAngles = (pose: Pose, action: Action, t: number, facing: 1 | -1) => {
  const idle = Math.sin(t * Math.PI * 2 * 0.5) * 3;
  let lead = idle;
  let other = idle;
  switch (pose) {
    case "wave": lead = 22 + Math.sin(t * Math.PI * 2 * 2.4) * 12; break;
    case "cheer": lead = 24 + Math.sin(t * Math.PI * 2 * 3) * 8; other = 24 - Math.sin(t * Math.PI * 2 * 3) * 8; break;
    case "point": lead = 14; break;
    case "shrug": lead = 18; other = 18; break;
    case "think": lead = 34 + Math.sin(t * Math.PI * 2 * 0.6) * 2; break;
    case "hug": lead = -14; other = -14; break;
    case "idle": break;
  }
  if (action === "glide") {
    const flap = Math.sin(t * Math.PI * 2 * 1.2) * 16 + 8;
    lead += flap;
    other += flap;
  }
  return facing === 1 ? { left: other, right: lead } : { left: lead, right: other };
};

type EyeKind = "open" | "big" | "arc" | "closed" | "line";
type MouthKind = "smile" | "open" | "o" | "flat" | "frown" | "wavy" | "smirk";
type BrowKind = "none" | "worried" | "angry" | "quirk";

const FACES: Record<Expression, { l: EyeKind; r: EyeKind; mouth: MouthKind; brow: BrowKind; blush: number }> = {
  neutral: { l: "open", r: "open", mouth: "smile", brow: "none", blush: 0.18 },
  happy: { l: "open", r: "open", mouth: "open", brow: "none", blush: 0.35 },
  wink: { l: "open", r: "arc", mouth: "open", brow: "none", blush: 0.35 },
  excited: { l: "big", r: "big", mouth: "open", brow: "none", blush: 0.4 },
  surprised: { l: "big", r: "big", mouth: "o", brow: "none", blush: 0.12 },
  worried: { l: "open", r: "open", mouth: "wavy", brow: "worried", blush: 0.1 },
  thinking: { l: "open", r: "open", mouth: "smirk", brow: "quirk", blush: 0.15 },
  sleepy: { l: "closed", r: "closed", mouth: "o", brow: "none", blush: 0.2 },
  proud: { l: "arc", r: "arc", mouth: "open", brow: "none", blush: 0.4 },
  angry: { l: "open", r: "open", mouth: "frown", brow: "angry", blush: 0 },
  deadpan: { l: "closed", r: "closed", mouth: "flat", brow: "none", blush: 0 },
  determined: { l: "open", r: "open", mouth: "smirk", brow: "angry", blush: 0 },
  teary: { l: "big", r: "big", mouth: "wavy", brow: "worried", blush: 0.35 },
};

const Eye = ({ cx, cy, kind, blink, look }: { cx: number; cy: number; kind: EyeKind; blink: number; look: Look }) => {
  if (kind === "arc") {
    return <path d={`M ${cx - 14} ${cy + 4} Q ${cx} ${cy - 14} ${cx + 14} ${cy + 4}`} stroke={C.eye} strokeWidth={6} fill="none" strokeLinecap="round" />;
  }
  if (kind === "closed" || blink > 0.85) {
    return <path d={`M ${cx - 13} ${cy} Q ${cx} ${cy + 8} ${cx + 13} ${cy}`} stroke={C.eye} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  }
  const big = kind === "big";
  const rx = big ? 14 : 12;
  const ry = (big ? 19.5 : 17.5) * (1 - blink);
  const x = cx + look.x * 5;
  const y = cy + look.y * 4;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={Math.max(2, ry)} fill={C.eye} />
      {ry > 8 ? (
        <>
          <ellipse cx={x + rx * 0.32} cy={y - ry * 0.42} rx={rx * 0.42} ry={rx * 0.46} fill="#fff" />
          <circle cx={x - rx * 0.35} cy={y + ry * 0.45} r={rx * 0.16} fill="#fff" opacity={0.75} />
        </>
      ) : null}
    </g>
  );
};

const Brows = ({ kind }: { kind: BrowKind }) => {
  if (kind === "none") return null;
  const b = (x: number, side: -1 | 1) => {
    let inner = 0;
    let outer = 0;
    if (kind === "worried") { inner = -6; outer = 3; }
    if (kind === "angry") { inner = 5; outer = -5; }
    if (kind === "quirk") { inner = side === 1 ? -6 : 0; outer = side === 1 ? -9 : 1; }
    const y = 218;
    return <path key={side} d={`M ${x - side * 10} ${y + inner} L ${x + side * 10} ${y + outer}`} stroke={C.purpleDark} strokeWidth={5} strokeLinecap="round" />;
  };
  return <g>{b(EYE_L[0], -1)}{b(EYE_R[0], 1)}</g>;
};

const Mouth = ({ kind, open, id }: { kind: MouthKind; open: number; id: string }) => {
  const [x, y] = MOUTH;
  const h = 17;
  const showOpen = open > 0.04 || kind === "open";
  if (showOpen) {
    const d = open > 0.04 ? 9 + open * 16 : 17;
    const path = `M ${x - h} ${y - 2} Q ${x} ${y + 2} ${x + h} ${y - 2} C ${x + h} ${y + d * 0.9}, ${x + h * 0.4} ${y + d}, ${x} ${y + d} C ${x - h * 0.4} ${y + d}, ${x - h} ${y + d * 0.9}, ${x - h} ${y - 2} Z`;
    return (
      <g>
        <clipPath id={`${id}-mouth`}>
          <path d={path} />
        </clipPath>
        <path d={path} fill={C.mouth} stroke={C.mouth} strokeWidth={3} strokeLinejoin="round" />
        <ellipse cx={x + 2} cy={y + d + 1} rx={h * 0.72} ry={d * 0.48} fill={C.tongue} clipPath={`url(#${id}-mouth)`} />
      </g>
    );
  }
  const stroke = { stroke: C.eye, strokeWidth: 5.5, fill: "none", strokeLinecap: "round" as const };
  switch (kind) {
    case "smile":
      return <path d={`M ${x - 12} ${y} Q ${x} ${y + 11} ${x + 12} ${y}`} {...stroke} />;
    case "o":
      return <ellipse cx={x} cy={y + 5} rx={6} ry={7.5} fill={C.mouth} />;
    case "flat":
      return <path d={`M ${x - 9} ${y + 4} L ${x + 9} ${y + 4}`} {...stroke} />;
    case "frown":
      return <path d={`M ${x - 11} ${y + 9} Q ${x} ${y - 2} ${x + 11} ${y + 9}`} {...stroke} />;
    case "wavy":
      return <path d={`M ${x - 12} ${y + 5} q 6 -6 12 0 t 12 0`} {...stroke} />;
    case "smirk":
      return <path d={`M ${x - 9} ${y + 5} Q ${x + 3} ${y + 9} ${x + 12} ${y - 1}`} {...stroke} />;
  }
};

/** Left wing in the left-hand coordinate space; the right wing is this, mirrored. */
const Wing = ({ angle, id, gid }: { angle: number; id: string; gid: string }) => {
  const path = "M 136 210 C 104 212, 56 228, 24 254 C 6 268, 10 292, 34 294 C 66 292, 100 298, 128 312 Z";
  return (
    <g transform={`rotate(${angle} ${WING_PIVOT[0]} ${WING_PIVOT[1]})`}>
      <clipPath id={`${id}-wingclip`}>
        <path d={path} />
      </clipPath>
      <path d={path} fill={`url(#${gid}-purple)`} />
      <g clipPath={`url(#${id}-wingclip)`}>
        <path d="M 0 300 C 34 280, 84 262, 140 252 L 140 340 L 0 340 Z" fill={`url(#${gid}-under)`} />
        <path d="M 30 288 C 62 278, 98 272, 132 272" stroke={C.creamShade} strokeWidth={10} fill="none" opacity={0.7} filter={`url(#${gid}-soft)`} />
      </g>
    </g>
  );
};

/** Dock, the DealDock mascot, drawn in SVG and animated from the current frame. Feet sit at the bottom centre of the box. */
export const Dock = ({ size = 400, expression = "neutral", pose = "idle", action = "none", talk, look = { x: 0, y: 0 }, facing = 1, goggles = "up", seed = 1 }: DockProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const s = seed * 97 + 13;
  const id = `dock-${seed}`;
  const face = FACES[expression];
  const blink = face.l === "open" || face.l === "big" ? blinkAmount(frame, fps, s) : 0;
  const mouth = talkAmount(frame, fps, talk, s);
  const m = bodyMotion(frame, fps, action === "glide" ? "none" : action, s);
  if (action === "glide") {
    m.dy = Math.sin(t * Math.PI * 2 * 0.6) * 10 - 22;
    m.rotate = Math.sin(t * Math.PI * 2 * 0.35) * 3;
  }
  const wings = wingAngles(pose, action, t, facing);
  const air = Math.min(1, Math.max(0, -m.dy / 80));
  const gx = VIEW_W / 2;
  const lookF = { x: look.x * facing, y: look.y };

  return (
    <svg width={size} height={(size * VIEW_H) / VIEW_W} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} style={{ overflow: "visible", display: "block" }}>
      <defs>
        <radialGradient id={`${id}-purple`} gradientUnits="userSpaceOnUse" cx={165} cy={150} r={270}>
          <stop offset="0" stopColor={C.purpleLight} />
          <stop offset="0.45" stopColor={C.purple} />
          <stop offset="1" stopColor={C.purpleDark} />
        </radialGradient>
        <radialGradient id={`${id}-cream`} gradientUnits="userSpaceOnUse" cx={190} cy={250} r={150}>
          <stop offset="0" stopColor="#FFF9F1" />
          <stop offset="0.55" stopColor={C.cream} />
          <stop offset="1" stopColor={C.creamShade} />
        </radialGradient>
        <radialGradient id={`${id}-under`} gradientUnits="userSpaceOnUse" cx={150} cy={250} r={150}>
          <stop offset="0" stopColor={C.cream} />
          <stop offset="0.7" stopColor={C.creamShade} />
          <stop offset="1" stopColor="#CBB29B" />
        </radialGradient>
        <radialGradient id={`${id}-lens`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#EDE4FF" />
          <stop offset="0.6" stopColor={C.goggleLens} />
          <stop offset="1" stopColor="#9C83D6" />
        </radialGradient>
        <filter id={`${id}-plush`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="fuzzy" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.45 0.27" result="grain" />
          <feComposite in="grain" in2="fuzzy" operator="in" result="grainIn" />
          <feMerge>
            <feMergeNode in="fuzzy" />
            <feMergeNode in="grainIn" />
          </feMerge>
        </filter>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={`${id}-shadow`} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <clipPath id={`${id}-coreclip`}>
          <path d={CORE} />
        </clipPath>
      </defs>

      <ellipse cx={gx} cy={GROUND + 4} rx={128 * (1 - air * 0.35)} ry={14 * (1 - air * 0.3)} fill="#2A1A40" opacity={0.22 * (1 - air * 0.5)} filter={`url(#${id}-shadow)`} />

      <g transform={`translate(${m.dx} ${m.dy}) translate(${gx} ${GROUND}) rotate(${m.rotate}) scale(${m.scaleX} ${m.scaleY}) translate(${-gx} ${-GROUND})`}>
        <g filter={`url(#${id}-plush)`}>
          <rect x={150} y={330} width={33} height={GROUND - 330 + (action === "glide" ? -18 : 0)} rx={16} fill={`url(#${id}-purple)`} />
          <rect x={217} y={330} width={33} height={GROUND - 330 + (action === "glide" ? -18 : 0)} rx={16} fill={`url(#${id}-purple)`} />
          <Wing angle={wings.left} id={`${id}-l`} gid={id} />
          <g transform={`translate(${VIEW_W} 0) scale(-1 1)`}>
            <Wing angle={wings.right} id={`${id}-r`} gid={id} />
          </g>
          <path d={CORE} fill={`url(#${id}-purple)`} />
          <g clipPath={`url(#${id}-coreclip)`}>
            <path d="M 80 420 L 80 232 C 108 222, 130 215, 152 215 C 175 215, 188 226, 200 233 C 212 226, 225 215, 248 215 C 270 215, 292 222, 320 232 L 320 420 Z" fill={`url(#${id}-cream)`} />
            <ellipse cx={120} cy={300} rx={18} ry={36} fill={C.creamShade} opacity={0.8} filter={`url(#${id}-soft)`} />
            <ellipse cx={280} cy={300} rx={18} ry={36} fill={C.creamShade} opacity={0.8} filter={`url(#${id}-soft)`} />
          </g>
        </g>
        <ellipse cx={172} cy={196} rx={34} ry={9} fill="#fff" opacity={0.22} filter={`url(#${id}-soft)`} />
        <ellipse cx={136} cy={152} rx={5} ry={10} fill="#fff" opacity={0.25} filter={`url(#${id}-soft)`} />

        {goggles === "up" ? <GogglesUp id={id} /> : null}

        <ellipse cx={EYE_L[0] - 16} cy={266} rx={15} ry={8} fill="#FF7C9C" opacity={face.blush} filter={`url(#${id}-soft)`} />
        <ellipse cx={EYE_R[0] + 16} cy={266} rx={15} ry={8} fill="#FF7C9C" opacity={face.blush} filter={`url(#${id}-soft)`} />
        <Brows kind={face.brow} />
        <Eye cx={EYE_L[0]} cy={EYE_L[1]} kind={face.l} blink={blink} look={lookF} />
        <Eye cx={EYE_R[0]} cy={EYE_R[1]} kind={face.r} blink={blink} look={lookF} />
        <Mouth kind={face.mouth} open={mouth} id={id} />

        {goggles === "down" ? <GogglesDown id={id} /> : null}
      </g>
    </svg>
  );
};

const CORE =
  "M 108 300 C 102 268, 106 236, 118 214 C 113 186, 115 154, 125 138 C 133 127, 148 129, 152 146 C 156 166, 160 184, 174 187 L 226 187 C 240 184, 244 166, 248 146 C 252 129, 267 127, 275 138 C 285 154, 287 186, 282 214 C 294 236, 298 268, 292 300 C 282 336, 250 360, 200 362 C 150 360, 118 336, 108 300 Z";

const GogglesUp = ({ id }: { id: string }) => (
  <g>
    <path d="M 117 215 C 150 202, 250 202, 283 215" stroke={C.purpleDark} strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.9} />
    <rect x={193} y={197} width={14} height={7} rx={3} fill={C.goggleFrame} />
    {[176, 224].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={200} rx={21} ry={15.5} fill={`url(#${id}-lens)`} stroke={C.goggleFrame} strokeWidth={9} />
        <path d={`M ${x - 9} ${196} Q ${x - 3} ${191} ${x + 4} ${193}`} stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.85} />
      </g>
    ))}
  </g>
);

const GogglesDown = ({ id }: { id: string }) => (
  <g>
    <path d="M 110 248 C 140 236, 260 236, 290 248" stroke={C.purpleDark} strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.9} />
    <rect x={190} y={236} width={20} height={9} rx={4} fill={C.goggleFrame} />
    {[EYE_L[0], EYE_R[0]].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={EYE_L[1]} rx={29} ry={26} fill={`url(#${id}-lens)`} opacity={0.55} stroke={C.goggleFrame} strokeWidth={9} />
        <path d={`M ${x - 15} ${EYE_L[1] - 10} Q ${x - 6} ${EYE_L[1] - 19} ${x + 6} ${EYE_L[1] - 16}`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
      </g>
    ))}
  </g>
);
