import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { DockPuppet, PUPPET } from "./DockPuppet";
import { DOCK, INK } from "./registry";
import { CREW_FONT } from "./SpeechBubble";
import type { Expression, Pose } from "./types";

/** Dock glides in, lands, waves and winks. 1920 x 1080, 6 s. */
export const DockIntro = () => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();
  const t = frame / fps;
  const land = spring({ frame: frame - Math.round(fps * 0.2), fps, config: { damping: 14, stiffness: 90 } });
  const gliding = t < 1.4;
  const pose: Pose = t < 1.4 ? "idle" : t < 3.6 ? "wave" : "cheer";
  const expression: Expression = t < 1.4 ? "excited" : t < 3.6 ? "happy" : "wink";
  const titleIn = interpolate(t, [2.2, 2.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const size = 860;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #FFFFFF, #F3EEFA 70%)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: height * 0.2, background: "#2A1A400A" }} />
      <div style={{ position: "absolute", left: 960 - size / 2 + (1 - land) * 900, top: height * 0.84 - size * (PUPPET.feetY / PUPPET.width) - (1 - land) * 260, width: size }}>
        <DockPuppet size={size} pose={pose} expression={expression} action={gliding ? "glide" : t < 3.6 ? "none" : "bounce"} talk={[[2.3, 3.4]]} look={{ x: gliding ? -0.6 : 0, y: 0 }} />
      </div>
      <div style={{ position: "absolute", top: 70, width: "100%", textAlign: "center", fontFamily: CREW_FONT, color: INK, opacity: titleIn, transform: `translateY(${(1 - titleIn) * 24}px)` }}>
        <div style={{ fontSize: 34, fontWeight: 700, marginTop: 10, opacity: 0.75 }}>{DOCK.catchphrase}</div>
      </div>
    </AbsoluteFill>
  );
};

const EXPRESSIONS: Expression[] = ["neutral", "happy", "wink", "excited", "surprised", "worried", "thinking", "sleepy", "proud", "angry"];
const POSES: Pose[] = ["idle", "wave", "cheer", "point", "shrug", "think", "hug"];

/** Model sheet: hero view, palette, all expressions and poses, goggles modes. Still 1920 x 1080. */
export const DockSheet = () => {
  const cell = (label: string, node: React.ReactNode, w: number) => (
    <div key={label} style={{ width: w, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {node}
      <div style={{ marginTop: 2, fontFamily: CREW_FONT, fontWeight: 700, fontSize: 19, color: INK, opacity: 0.7 }}>{label}</div>
    </div>
  );
  const swatches = [DOCK.colors.purple, DOCK.colors.purpleLight, DOCK.colors.purpleDark, DOCK.colors.cream, DOCK.colors.creamShade, DOCK.colors.goggleLens];
  return (
    <AbsoluteFill style={{ background: "#FBF9FC", fontFamily: CREW_FONT, color: INK }}>
      <div style={{ position: "absolute", left: 40, top: 36, width: 560 }}>
        <div style={{ fontSize: 96, fontWeight: 900, color: DOCK.colors.purple, lineHeight: 1 }}>Dock</div>
        <div style={{ fontSize: 23, fontWeight: 700, marginTop: 10, lineHeight: 1.3 }}>{DOCK.role}</div>
        <div style={{ marginTop: 14 }}>
          <DockPuppet size={560} expression="wink" pose="idle" />
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
          {swatches.map((v) => (
            <div key={v} style={{ textAlign: "center", fontSize: 14, fontWeight: 700 }}>
              <div style={{ width: 76, height: 40, borderRadius: 10, background: v, border: `3px solid ${INK}` }} />
              <div style={{ marginTop: 3 }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 20, fontWeight: 700, marginTop: 12, opacity: 0.8 }}>{DOCK.personality.join(" · ")}</div>
      </div>
      <div style={{ position: "absolute", left: 640, top: 30, right: 24, display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontSize: 28, fontWeight: 900 }}>Expressions</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>{EXPRESSIONS.map((e) => cell(e, <DockPuppet size={240} expression={e} />, 245))}</div>
        <div style={{ fontSize: 28, fontWeight: 900, marginTop: 4 }}>Poses</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {POSES.map((p) => cell(p, <DockPuppet size={176} pose={p} expression="happy" />, 178))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
