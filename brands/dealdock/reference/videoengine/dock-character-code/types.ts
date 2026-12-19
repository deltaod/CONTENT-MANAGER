export type Expression =
  | "neutral"
  | "happy"
  | "wink"
  | "excited"
  | "surprised"
  | "worried"
  | "thinking"
  | "sleepy"
  | "proud"
  | "angry"
  | "deadpan"
  | "determined"
  | "teary";

/** Dock's wings work as its arms. */
export type Pose = "idle" | "wave" | "cheer" | "point" | "shrug" | "think" | "hug";

export type Action = "none" | "bounce" | "hop" | "shake" | "nod" | "glide";

/** Seconds, relative to the start of the scene or sequence Dock is in. */
export type TalkSegment = [start: number, end: number];

export type Look = { x: number; y: number };

/** Emotion effects that stack on any expression. */
export type Fx = "sparkle" | "tear" | "vein" | "sweat" | "blush" | "hearts" | "zzz";

export type DockProps = {
  /** Rendered width in px; height is size * 1.05. */
  size?: number;
  expression?: Expression;
  pose?: Pose;
  action?: Action;
  /** Mouth moves during these windows (seconds). */
  talk?: TalkSegment[];
  /** -1..1 on each axis; where the eyes point. */
  look?: Look;
  /** 1 = the right wing (viewer's right) leads one-winged gestures; -1 = the left wing. */
  facing?: 1 | -1;
  /** "up" on the forehead (default), "down" over the eyes (scout mode) or "off". */
  goggles?: "up" | "down" | "off";
  /** Emotion effects layered on the face and around the head. */
  fx?: Fx[];
  /** Changes blink timing and talk rhythm so two copies don't move in sync. */
  seed?: number;
};
