import { random } from "remotion";
import type { Action, TalkSegment } from "./types";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** 0 = eyes open, 1 = fully shut. Blinks every 2.2–4.6 s on a schedule fixed by the seed. */
export const blinkAmount = (frame: number, fps: number, seed: number) => {
  const t = frame / fps;
  const closeS = 0.09;
  let at = 0.6 + random(`blink-${seed}-start`) * 1.5;
  for (let i = 0; at <= t + closeS * 2 && i < 2000; i++) {
    const d = t - at;
    if (d >= 0 && d < closeS * 2) {
      return 1 - Math.abs(d - closeS) / closeS;
    }
    at += 2.2 + random(`blink-${seed}-${i}`) * 2.4;
  }
  return 0;
};

/** 0..1 mouth opening while inside a talk window: ~7 syllables a second, each a different size. */
export const talkAmount = (frame: number, fps: number, segments: TalkSegment[] | undefined, seed: number) => {
  if (!segments?.length) return 0;
  const t = frame / fps;
  const seg = segments.find(([s, e]) => t >= s && t < e);
  if (!seg) return 0;
  const local = t - seg[0];
  const rate = 7;
  const syll = Math.floor(local * rate);
  const phase = (local * rate) % 1;
  const size = 0.35 + 0.65 * random(`talk-${seed}-${seg[0]}-${syll}`);
  const edge = clamp01(Math.min(local, seg[1] - t) / 0.08);
  return Math.sin(phase * Math.PI) * size * edge;
};

export type BodyMotion = { dx: number; dy: number; rotate: number; scaleX: number; scaleY: number };

/** Whole-body motion. Breathing always runs; the action adds on top. */
export const bodyMotion = (frame: number, fps: number, action: Action, seed: number): BodyMotion => {
  const t = frame / fps + random(`phase-${seed}`) * 3;
  const breath = Math.sin(t * Math.PI * 2 * 0.45) * 0.018;
  const m: BodyMotion = { dx: 0, dy: 0, rotate: 0, scaleX: 1 - breath * 0.5, scaleY: 1 + breath };
  switch (action) {
    case "bounce": {
      const p = Math.abs(Math.sin(t * Math.PI * 2.2));
      m.dy = -p * 22;
      m.scaleY += (1 - p) * -0.06 + p * 0.03;
      m.scaleX += (1 - p) * 0.05;
      break;
    }
    case "hop": {
      const cycle = (t % 1.1) / 1.1;
      const air = cycle < 0.45 ? Math.sin((cycle / 0.45) * Math.PI) : 0;
      const land = cycle >= 0.45 && cycle < 0.6 ? Math.sin(((cycle - 0.45) / 0.15) * Math.PI) : 0;
      m.dy = -air * 60;
      m.scaleY += air * 0.06 - land * 0.1;
      m.scaleX += -air * 0.03 + land * 0.08;
      break;
    }
    case "shake":
      m.dx = Math.sin(t * Math.PI * 2 * 9) * 7;
      m.rotate = Math.sin(t * Math.PI * 2 * 9) * 2;
      break;
    case "nod":
      m.rotate = Math.sin(t * Math.PI * 2 * 1.6) * 4;
      m.dy = -Math.abs(Math.sin(t * Math.PI * 2 * 1.6)) * 4;
      break;
    case "glide":
      m.dy = Math.sin(t * Math.PI * 2 * 0.6) * 12 - 12;
      m.rotate = Math.sin(t * Math.PI * 2 * 0.3) * 2;
      break;
    case "none":
      break;
  }
  return m;
};

