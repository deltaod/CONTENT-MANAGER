import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { blinkAmount, bodyMotion, talkAmount } from "./rig";
import type { Action, DockProps, Expression, Fx, Look, Pose } from "./types";

/**
 * Dock made from the approved artwork itself (public/characters/dock/, built by scripts/build-dock-puppet.mjs).
 * The body and wings are the real image; only the eyes and mouth are drawn on top, matched to the original,
 * so Dock can blink, talk and change expression. Canvas = the artwork's 1254 x 940 pixel space.
 */
export const PUPPET = {
  width: 1254,
  height: 940,
  feetY: 882,
  topY: 85,
  centerX: 627,
  eyeLeft: { x: 518, y: 420, rx: 37, ry: 52 },
  eyeRight: { x: 786, y: 420, rx: 37, ry: 52 },
  mouth: { x: 652, y: 447, w: 102 },
  colors: { eye: "#2D161B", mouth: "#58181E", tongue: "#F27E7A", blush: "#FF8A9A" },
} as const;

const P = PUPPET;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/**
 * Gestures from the whole body, so the artwork is never cut apart:
 * wave = side-to-side rock, cheer = joyful wing-spread pulses, point = lean, think = head tilt,
 * shrug = brief widen, hug = hold in. Glide adds a gentle wing-spread flutter.
 */
const poseMotion = (pose: Pose, action: Action, t: number, facing: 1 | -1) => {
  let rotate = 0;
  let sx = 1;
  let sy = 1;
  switch (pose) {
    case "wave": rotate = Math.sin(t * Math.PI * 2 * 1.4) * 4 * facing; break;
    case "cheer": { const p = Math.abs(Math.sin(t * Math.PI * 2 * 1.6)); sx = 1 + p * 0.045; sy = 1 - p * 0.02; break; }
    case "point": rotate = 4 * facing; break;
    case "think": rotate = -3.5 * facing + Math.sin(t * Math.PI * 2 * 0.5) * 0.6; break;
    case "shrug": sx = 1.035; sy = 0.975; break;
    case "hug": sx = 0.97; sy = 1.01; break;
    case "idle": break;
  }
  if (action === "glide") {
    const flap = Math.sin(t * Math.PI * 2 * 1.3);
    sx *= 1 + flap * 0.03;
    sy *= 1 - flap * 0.012;
  }
  return { rotate, sx, sy };
};

type EyeKind = "open" | "big" | "arc" | "closed" | "narrow" | "lidded" | "fierce" | "teary";
type MouthKind = "open" | "smile" | "o" | "flat" | "frown" | "wavy" | "smirk";

const FACES: Record<Expression, { l: EyeKind; r: EyeKind; mouth: MouthKind; blush: number }> = {
  neutral: { l: "open", r: "open", mouth: "smile", blush: 0 },
  happy: { l: "open", r: "open", mouth: "open", blush: 0 },
  wink: { l: "open", r: "arc", mouth: "open", blush: 0 },
  excited: { l: "big", r: "big", mouth: "open", blush: 0.25 },
  surprised: { l: "big", r: "big", mouth: "o", blush: 0.05 },
  worried: { l: "open", r: "open", mouth: "wavy", blush: 0 },
  thinking: { l: "open", r: "open", mouth: "smirk", blush: 0.05 },
  sleepy: { l: "closed", r: "closed", mouth: "o", blush: 0.1 },
  proud: { l: "arc", r: "arc", mouth: "open", blush: 0.25 },
  angry: { l: "narrow", r: "narrow", mouth: "frown", blush: 0 },
  deadpan: { l: "lidded", r: "lidded", mouth: "flat", blush: 0 },
  determined: { l: "fierce", r: "fierce", mouth: "smirk", blush: 0 },
  teary: { l: "teary", r: "teary", mouth: "wavy", blush: 0.35 },
};

// Exact shapes traced from the original artwork (reference/dock-traced.svg, same 1254 x 940 space).
const TRACE = {
  eye: "M 515,367 C 488,364 479,388 478,414 C 477,451 489,472 511,473 C 535,475 554,451 554,418 C 553,389 540,368 515,367Z",
  eyeCenter: { x: 516, y: 420 },
  wink: "M 735,419 C 746,388 775,377 794,385 C 809,389 821,400 821,408 C 821,417 813,414 805,406 C 783,390 759,407 744,426 C 736,432 730,429 735,419 Z",
  smile: "M 602,448 C 612,438 624,443 640,444 C 665,446 678,439 694,443 C 706,450 697,471 690,485 C 682,508 659,517 646,514 C 624,509 606,483 601,460 C 598,454 598,451 602,448Z",
  tongue: "M 609,476 C 625,463 641,465 654,469 C 669,473 681,472 690,466 C 690,485 678,505 660,512 C 644,519 623,502 609,476Z",
  lip: "M 605,446 C 624,449 641,450 657,447 C 670,444 686,441 695,447",
};
/** Offset from the traced left eye to the right eye's position. */
const RIGHT_EYE_DX = 270;
/** Mirror around this x turns the right-side wink into a left-side one. */
const MIRROR_X = 651;

const Eye = ({ side, kind, blink, look }: { side: "left" | "right"; kind: EyeKind; blink: number; look: Look }) => {
  const c = P.colors.eye;
  const dx = side === "right" ? RIGHT_EYE_DX : 0;
  if (kind === "arc") {
    // The original wink, as drawn. The left eye uses its mirror image.
    return side === "right" ? <path d={TRACE.wink} fill={c} /> : <path d={TRACE.wink} fill={c} transform={`translate(${MIRROR_X * 2} 0) scale(-1 1)`} />;
  }
  const { x: ex, y: ey } = TRACE.eyeCenter;
  if (kind === "closed" || blink > 0.85) {
    const x = ex + dx;
    return <path d={`M ${x - 34} ${ey} Q ${x} ${ey + 20} ${x + 34} ${ey}`} stroke={c} strokeWidth={15} fill="none" strokeLinecap="round" />;
  }
  const scale = kind === "big" || kind === "teary" ? 1.16 : 1;
  const sy = scale * (1 - blink) * (kind === "narrow" ? 0.6 : 1);
  const ty = look.y * 10;
  // Lids hide the top of the eye with a clip, so the real cream face shows through, then draw the lid edge.
  // lidded = flat half-closed (unimpressed); fierce = slanted down toward the nose (determined).
  const inner = side === "left" ? 1 : -1;
  const lidY = kind === "lidded" ? ey - 2 : kind === "fierce" ? ey - 30 : null;
  const slant = kind === "fierce" ? 22 : 0;
  const lx = ex + dx;
  const lidPath = lidY === null ? null : `M ${lx - 60} ${lidY - slant * inner} L ${lx + 60} ${lidY + slant * inner}`;
  const clipId = `dock-lid-${side}`;
  return (
    <g transform={`translate(${look.x * 12} ${ty})`}>
      {lidPath ? (
        <clipPath id={clipId}>
          <path d={`${lidPath} L ${lx + 60} ${ey + 120} L ${lx - 60} ${ey + 120} Z`} />
        </clipPath>
      ) : null}
      <g clipPath={lidPath ? `url(#${clipId})` : undefined}>
        <g transform={`translate(${ex + dx} ${ey}) scale(${scale} ${Math.max(0.08, sy)}) translate(${-ex} ${-ey})`}>
          <path d={TRACE.eye} fill={c} stroke="#160f15" strokeWidth={2} />
          {sy > 0.45 ? (
            <>
              <ellipse cx={524} cy={393} rx={13} ry={15} fill="#fffdfa" />
              <ellipse cx={518} cy={385} rx={4} ry={5} fill="#ffffff" opacity={0.65} />
              {kind === "teary" ? (
                <>
                  <ellipse cx={504} cy={446} rx={9} ry={7} fill="#ffffff" opacity={0.9} />
                  <path d="M 488 452 Q 516 474 545 452" stroke="#bfe6ff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />
                </>
              ) : null}
            </>
          ) : null}
        </g>
      </g>
      {lidPath ? <path d={lidPath} stroke={c} strokeWidth={9} strokeLinecap="round" /> : null}
    </g>
  );
};

/** Emotion effects. t is seconds; positions are in the artwork's 1254 x 940 space. */
const Effects = ({ fx, t }: { fx: Fx[]; t: number }) => {
  const has = (k: Fx) => fx.includes(k);
  const loop = (period: number, offset = 0) => ((((t + offset) % period) + period) % period) / period;
  const star = (x: number, y: number, r: number, o = 1) => (
    <path d={`M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`} fill="#fff" opacity={o} />
  );
  const tear = (x: number, y: number, p: number) => {
    const ty = y + p * 170;
    return (
      <path transform={`translate(${x} ${ty}) scale(1.7) translate(${-x} ${-ty})`} d={`M ${x} ${ty - 26} C ${x + 4} ${ty - 12}, ${x + 15} ${ty}, ${x + 15} ${ty + 10} C ${x + 15} ${ty + 22}, ${x - 15} ${ty + 22}, ${x - 15} ${ty + 10} C ${x - 15} ${ty}, ${x - 4} ${ty - 12}, ${x} ${ty - 26} Z`}
        fill="#8fd3ff" stroke="#4f9ed6" strokeWidth={3} opacity={Math.min(1, (1 - p) * 3)} />
    );
  };
  const heart = (x: number, y: number, r: number, o: number) => (
    <path d={`M ${x} ${y + r * 0.9} C ${x - r * 1.4} ${y - r * 0.1}, ${x - r * 0.7} ${y - r * 1.2}, ${x} ${y - r * 0.4} C ${x + r * 0.7} ${y - r * 1.2}, ${x + r * 1.4} ${y - r * 0.1}, ${x} ${y + r * 0.9} Z`} fill="#ff5f7e" opacity={o} />
  );
  return (
    <g>
      {has("blush") ? (
        <g opacity={0.85}>
          <ellipse cx={P.eyeLeft.x - 22} cy={P.eyeLeft.y + 82} rx={46} ry={22} fill="#ff7c96" opacity={0.55} filter="url(#dock-puppet-blush)" />
          <ellipse cx={P.eyeRight.x + 22} cy={P.eyeRight.y + 82} rx={46} ry={22} fill="#ff7c96" opacity={0.55} filter="url(#dock-puppet-blush)" />
          {[-18, 0, 18].map((o) => (
            <g key={o}>
              <path d={`M ${P.eyeLeft.x - 32 + o} ${P.eyeLeft.y + 94} l 12 -22`} stroke="#ff5f7e" strokeWidth={5} strokeLinecap="round" />
              <path d={`M ${P.eyeRight.x + 12 + o} ${P.eyeRight.y + 94} l 12 -22`} stroke="#ff5f7e" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </g>
      ) : null}
      {has("sparkle") ? (
        <g>
          {star(530, 392, 16 + Math.sin(t * 9) * 3)}
          {star(530 + RIGHT_EYE_DX, 392, 16 + Math.sin(t * 9 + 1) * 3)}
          {star(372, 150, 22 * (0.6 + 0.4 * Math.abs(Math.sin(t * 4))), 0.95)}
          {star(925, 120, 18 * (0.6 + 0.4 * Math.abs(Math.sin(t * 4 + 1.5))), 0.95)}
          {star(980, 260, 13 * (0.6 + 0.4 * Math.abs(Math.sin(t * 4 + 3))), 0.95)}
        </g>
      ) : null}
      {has("tear") ? <g>{tear(500, 480, loop(1.5))}</g> : null}
      {has("sweat") ? (
        <path d={`M 392 ${262 + loop(1.4) * 50} c 0 0 -22 30 -22 46 a 22 22 0 0 0 44 0 c 0 -16 -22 -46 -22 -46 z`} fill="#9fdcff" stroke="#5aa9e0" strokeWidth={4} opacity={0.95} />
      ) : null}
      {has("vein") ? (
        <g transform={`translate(905 210) scale(${1 + Math.abs(Math.sin(t * 7)) * 0.18})`} stroke="#e8364f" strokeWidth={11} fill="none" strokeLinecap="round">
          <path d="M -34 -10 Q -12 -10 -10 -34" />
          <path d="M 10 -34 Q 12 -10 34 -10" />
          <path d="M 34 10 Q 12 10 10 34" />
          <path d="M -10 34 Q -12 10 -34 10" />
        </g>
      ) : null}
      {has("hearts") ? (
        <g>
          {[0, 0.45, 0.9].map((o, i) => {
            const p = loop(1.4, o);
            return <g key={i}>{heart(420 + i * 210, 160 - p * 140, 26 + i * 4, Math.min(1, (1 - p) * 2))}</g>;
          })}
        </g>
      ) : null}
      {has("zzz") ? (
        <g fontFamily="'Arial Rounded MT Bold', Arial, sans-serif" fontWeight={900} fill="#5b3a9e">
          {[0, 0.5, 1].map((o, i) => {
            const p = loop(1.6, o);
            return <text key={i} x={900 + p * 60} y={210 - p * 120} fontSize={40 + i * 14} opacity={Math.min(1, (1 - p) * 2)}>z</text>;
          })}
        </g>
      ) : null}
    </g>
  );
};

const Mouth = ({ kind, open }: { kind: MouthKind; open: number }) => {
  const { x, y } = P.mouth;
  if (open > 0.04 || kind === "open") {
    // The traced open smile; talking stretches it from its top edge (about y = 444).
    const sy = open > 0.04 ? 0.45 + open * 0.75 : 1;
    return (
      <g transform={`translate(0 444) scale(1 ${sy}) translate(0 -444)`}>
        <defs>
          <linearGradient id="dock-puppet-mouth-fill" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#3c121d" />
            <stop offset=".43" stopColor="#67202d" />
            <stop offset="1" stopColor="#bc394b" />
          </linearGradient>
          <linearGradient id="dock-puppet-tongue" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#d84e60" />
            <stop offset="1" stopColor="#ff8178" />
          </linearGradient>
        </defs>
        <path d={TRACE.smile} fill="url(#dock-puppet-mouth-fill)" />
        <path d={TRACE.tongue} fill="url(#dock-puppet-tongue)" />
        <path d={TRACE.lip} fill="none" stroke="#4a1722" strokeWidth={4} strokeLinecap="round" opacity={0.48} />
      </g>
    );
  }
  const s = { stroke: P.colors.mouth, strokeWidth: 14, fill: "none", strokeLinecap: "round" as const };
  switch (kind) {
    case "smile":
      return <path d={`M ${x - 34} ${y + 8} Q ${x} ${y + 40} ${x + 34} ${y + 8}`} {...s} />;
    case "o":
      return <ellipse cx={x} cy={y + 22} rx={17} ry={21} fill={P.colors.mouth} />;
    case "flat":
      return <path d={`M ${x - 26} ${y + 18} L ${x + 26} ${y + 18}`} {...s} />;
    case "frown":
      return <path d={`M ${x - 30} ${y + 34} Q ${x} ${y + 6} ${x + 30} ${y + 34}`} {...s} />;
    case "wavy":
      return <path d={`M ${x - 34} ${y + 20} q 17 -16 34 0 t 34 0`} {...s} />;
    case "smirk":
      return <path d={`M ${x - 26} ${y + 20} Q ${x + 8} ${y + 32} ${x + 34} ${y + 4}`} {...s} />;
  }
};

/** Dock from the real artwork. Feet sit at the bottom centre of the box; width = `size`, height = size * 0.75. */
export const DockPuppet = ({ size = 600, expression = "wink", pose = "idle", action = "none", talk, look = { x: 0, y: 0 }, facing = 1, fx = [], seed = 1 }: DockProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const s = seed * 97 + 13;
  const face = FACES[expression];
  const blink = face.l === "open" || face.l === "big" || face.l === "teary" || face.l === "fierce" ? blinkAmount(frame, fps, s) : 0;
  const mouth = talkAmount(frame, fps, talk, s);
  const m = bodyMotion(frame, fps, action === "glide" ? "none" : action, s);
  if (action === "glide") {
    m.dy = Math.sin(t * Math.PI * 2 * 0.6) * 10 - 22;
    m.rotate = Math.sin(t * Math.PI * 2 * 0.35) * 2.5;
  }
  const pm = poseMotion(pose, action, t, facing);
  const unit = P.width / 400; // bodyMotion works in a 400-wide space
  const air = Math.min(1, Math.max(0, -m.dy / 80));
  const lookF = { x: look.x * facing, y: look.y };
  const h = (size * P.height) / P.width;
  const origin = `${pct(P.centerX, P.width)} ${pct(P.feetY, P.height)}`;
  const layer = { position: "absolute" as const, left: 0, top: 0, width: "100%", height: "100%" };

  return (
    <div style={{ position: "relative", width: size, height: h }}>
      <svg viewBox={`0 0 ${P.width} ${P.height}`} style={{ ...layer, overflow: "visible" }}>
        <defs>
          <filter id="dock-puppet-shadow" x="-50%" y="-300%" width="200%" height="700%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        <ellipse cx={P.centerX} cy={P.feetY + 4} rx={300 * (1 - air * 0.35)} ry={30 * (1 - air * 0.3)} fill="#2A1A40" opacity={0.2 * (1 - air * 0.5)} filter="url(#dock-puppet-shadow)" />
      </svg>
      <div style={{ ...layer, transformOrigin: origin, transform: `translate(${(m.dx * unit * size) / P.width}px, ${(m.dy * unit * size) / P.width}px) rotate(${m.rotate + pm.rotate}deg) scale(${m.scaleX * pm.sx}, ${m.scaleY * pm.sy})` }}>
        <Img src={staticFile("characters/dock/dock-clean.png")} style={layer} />
        <svg viewBox={`0 0 ${P.width} ${P.height}`} style={layer}>
          <defs>
            <filter id="dock-puppet-blush" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="12" />
            </filter>
          </defs>
          <ellipse cx={P.eyeLeft.x - 30} cy={P.eyeLeft.y + 78} rx={42} ry={22} fill={P.colors.blush} opacity={face.blush} filter="url(#dock-puppet-blush)" />
          <ellipse cx={P.eyeRight.x + 30} cy={P.eyeRight.y + 78} rx={42} ry={22} fill={P.colors.blush} opacity={face.blush} filter="url(#dock-puppet-blush)" />
          <Eye side="left" kind={face.l} blink={blink} look={lookF} />
          <Eye side="right" kind={face.r} blink={blink} look={lookF} />
          <Mouth kind={face.mouth} open={mouth} />
          <Effects fx={fx} t={t} />
        </svg>
      </div>
    </div>
  );
};
