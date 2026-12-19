import { Fragment } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { AudioMix } from "../engine/AudioMix";
import { profiles, type AudioCue, type OutputProfile } from "../engine/types";
import { DockPuppet, PUPPET } from "./DockPuppet";
import { DOCK, INK } from "./registry";
import { CREW_FONT, SpeechBubble } from "./SpeechBubble";
import type { Action, Expression, Fx, Look, Pose, TalkSegment } from "./types";
import { PropsLayer, type StoryProp } from "./Props";

type Goggles = "up" | "down" | "off";

/** A change to Dock partway through a scene. `at` is seconds from the scene start. */
export type CastChange = { at: number; expression?: Expression; pose?: Pose; action?: Action; look?: Look; facing?: 1 | -1; goggles?: Goggles; fx?: Fx[] };

export type CastMember = {
  /** Always "dock" for now; kept so other characters can join later. */
  id?: "dock";
  /** Horizontal centre, 0..1 of frame width. */
  x: number;
  /** Ground line (feet), 0..1 of frame height. */
  y: number;
  /** Dock's width, 0..1 of frame width. */
  size: number;
  expression?: Expression;
  pose?: Pose;
  action?: Action;
  look?: Look;
  facing?: 1 | -1;
  goggles?: Goggles;
  /** Emotion effects (sparkle, tear, vein, sweat, blush, hearts, zzz). */
  fx?: Fx[];
  enter?: "pop" | "left" | "right" | "drop" | "none";
  /** Seconds after the scene start that Dock enters. */
  enterAt?: number;
  /** Extra mouth movement windows (seconds from the scene start). */
  talk?: TalkSegment[];
  /** Set false when `talk` follows real speech timing, so bubbles don't add their own mouth movement. */
  autoTalk?: boolean;
  changes?: CastChange[];
};

/** One spoken line: a bubble over the speaker, who talks while it shows. */
export type StoryLine = { speaker: number; text: string; start: number; end: number; width?: number };

export type StoryScene = {
  id: string;
  duration: number;
  /** A colour, or two colours for a vertical gradient. */
  background: string | [string, string];
  cast: CastMember[];
  lines?: StoryLine[];
  /** Big title text at the top of the scene. */
  title?: string;
  /** DM cards, gift boxes, tip banners. */
  props?: StoryProp[];
};

export type CharacterStoryProps = {
  profile: OutputProfile;
  fps: number;
  transitionSeconds: number;
  /** Shown as a small chip in the corner, e.g. "Sample story". Leave empty to hide. */
  label?: string;
  scenes: StoryScene[];
  /** Voice, music and SFX on the whole video's timeline (seconds). Files are paths under public/. */
  audio?: AudioCue[];
};

const sceneFrames = (s: StoryScene, fps: number) => Math.max(1, Math.round(s.duration * fps));
const overlap = (p: CharacterStoryProps) =>
  p.scenes.length < 2 ? 0 : Math.max(0, Math.min(Math.round(p.transitionSeconds * p.fps), ...p.scenes.map((s) => sceneFrames(s, p.fps) - 1)));

export const storyFrames = (p: CharacterStoryProps) =>
  Math.max(1, p.scenes.reduce((sum, s) => sum + sceneFrames(s, p.fps), 0) - overlap(p) * Math.max(0, p.scenes.length - 1));

export const storyMetadata = ({ props }: { props: CharacterStoryProps }) => ({
  ...profiles[props.profile],
  fps: props.fps,
  durationInFrames: storyFrames(props),
});

type State = { expression: Expression; pose: Pose; action: Action; look: Look; facing: 1 | -1; goggles: Goggles; fx: Fx[] };

const resolve = (m: CastMember, t: number): State => {
  let state: State = { expression: m.expression ?? "neutral", pose: m.pose ?? "idle", action: m.action ?? "none", look: m.look ?? { x: 0, y: 0 }, facing: m.facing ?? 1, goggles: m.goggles ?? "up", fx: m.fx ?? [] };
  for (const c of [...(m.changes ?? [])].sort((a, b) => a.at - b.at)) {
    if (t >= c.at) state = { ...state, ...(Object.fromEntries(Object.entries(c).filter(([k, v]) => k !== "at" && v !== undefined)) as Partial<State>) };
  }
  return state;
};

const Member = ({ m, index, lines }: { m: CastMember; index: number; lines: StoryLine[] }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const state = resolve(m, frame / fps);
  const enterFrame = Math.round((m.enterAt ?? 0) * fps);
  if (frame < enterFrame && m.enter && m.enter !== "none") return null;
  const p = m.enter && m.enter !== "none" ? spring({ frame: frame - enterFrame, fps, config: { damping: 13, stiffness: 140 } }) : 1;
  const w = m.size * width;
  const h = (w * PUPPET.height) / PUPPET.width;
  let dx = 0;
  let dy = 0;
  let scale = 1;
  if (m.enter === "pop") scale = p;
  if (m.enter === "left") dx = (1 - p) * -(m.x * width + w);
  if (m.enter === "right") dx = (1 - p) * ((1 - m.x) * width + w);
  if (m.enter === "drop") dy = (1 - p) * -height;
  const talk: TalkSegment[] = [...(m.talk ?? []), ...(m.autoTalk === false ? [] : lines).filter((l) => l.speaker === index).map((l) => [l.start + 0.1, l.end - 0.15] as TalkSegment)];
  return (
    <div style={{ position: "absolute", left: m.x * width - w / 2 + dx, top: m.y * height - h * (PUPPET.feetY / PUPPET.height) + dy, width: w, transform: `scale(${scale})`, transformOrigin: "50% 100%" }}>
      <DockPuppet size={w} expression={state.expression} pose={state.pose} action={state.action} look={state.look} facing={state.facing} fx={state.fx} talk={talk} seed={index + 1} />
    </div>
  );
};

const Scene = ({ scene, label }: { scene: StoryScene; label?: string }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const lines = scene.lines ?? [];
  const bg = Array.isArray(scene.background) ? `linear-gradient(180deg, ${scene.background[0]}, ${scene.background[1]})` : scene.background;
  const titleIn = interpolate(frame, [0, Math.round(fps * 0.4)], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: height * 0.18, background: "#2A1A400D" }} />
      {scene.title ? (
        <div style={{ position: "absolute", top: height * 0.07, width: "100%", textAlign: "center", fontFamily: CREW_FONT, fontWeight: 900, fontSize: Math.min(width, 1400) * 0.075, color: INK, opacity: titleIn, transform: `translateY(${(1 - titleIn) * 30}px)`, padding: "0 6%", boxSizing: "border-box", lineHeight: 1.05 }}>
          {scene.title}
        </div>
      ) : null}
      <PropsLayer props={scene.props ?? []} />
      {scene.cast.map((m, i) => (
        <Member key={i} m={m} index={i} lines={lines} />
      ))}
      {lines.map((l, i) => {
        const m = scene.cast[l.speaker];
        if (!m) return null;
        const w = m.size * width;
        const unit = w / PUPPET.width;
        const lift = m.action === "hop" ? 40 : m.action === "glide" ? 32 : m.action === "bounce" ? 18 : 6;
        const headY = m.y * height - (PUPPET.feetY - PUPPET.topY) * unit - lift * (w / 400);
        return <SpeechBubble key={i} text={l.text} x={m.x * width} y={headY} startFrame={Math.round(l.start * fps)} endFrame={Math.round(l.end * fps)} accent={DOCK.colors.purple} width={l.width ? l.width * width : undefined} />;
      })}
      {label ? (
        <div style={{ position: "absolute", top: 28, left: 28, padding: "8px 16px", borderRadius: 999, background: "#ffffffcc", border: `3px solid ${INK}`, fontFamily: CREW_FONT, fontWeight: 800, fontSize: Math.min(width, 1400) * 0.02, color: INK }}>
          {label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Plays a Dock story written as data: scenes, positions, expressions, poses and lines. */
export const CharacterStory = (props: CharacterStoryProps) => {
  const o = overlap(props);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <TransitionSeries>
        {props.scenes.map((scene, i) => (
          <Fragment key={scene.id}>
            {i > 0 && o > 0 ? <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: o })} /> : null}
            <TransitionSeries.Sequence name={scene.id} durationInFrames={sceneFrames(scene, props.fps)}>
              <Scene scene={scene} label={props.label} />
            </TransitionSeries.Sequence>
          </Fragment>
        ))}
      </TransitionSeries>
      <AudioMix cues={props.audio ?? []} />
    </AbsoluteFill>
  );
};
