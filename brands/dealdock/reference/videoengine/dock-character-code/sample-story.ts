import type { CharacterStoryProps } from "./CharacterStory";

/** Technical sample that proves the kit end to end. Not a campaign script. */
export const sampleStory: CharacterStoryProps = {
  profile: "portrait",
  fps: 30,
  transitionSeconds: 0.3,
  label: "Sample story · character test",
  scenes: [
    {
      id: "monday",
      duration: 4,
      background: ["#F1ECFF", "#E2D8FB"],
      title: "Monday, 9:00 AM",
      cast: [{ x: 0.5, y: 0.84, size: 0.96, enter: "right", enterAt: 0.1, action: "glide", expression: "surprised", look: { x: 0, y: -0.4 }, changes: [{ at: 1.1, action: "shake" }, { at: 1.8, action: "none" }] }],
      lines: [{ speaker: 0, text: "Whoa… 99 new messages!", start: 1.0, end: 3.8 }],
    },
    {
      id: "scout-mode",
      duration: 4.6,
      background: ["#FFF6E9", "#FFE6C7"],
      cast: [
        {
          x: 0.5, y: 0.84, size: 0.96, expression: "thinking", pose: "think", look: { x: 0.6, y: -0.4 },
          changes: [{ at: 2.3, expression: "happy", pose: "point", look: { x: 0.4, y: 0 } }],
        },
      ],
      lines: [
        { speaker: 0, text: "Which ones actually matter?", start: 0.3, end: 2.2 },
        { speaker: 0, text: "Let's sort this out.", start: 2.4, end: 4.4 },
      ],
    },
    {
      id: "sorted",
      duration: 4.4,
      background: ["#EAFBF4", "#CFF3E3"],
      cast: [{ x: 0.5, y: 0.84, size: 0.96, expression: "proud", pose: "cheer", action: "hop" }],
      lines: [{ speaker: 0, text: "Important ones first. Spam can wait.", start: 0.4, end: 4.2 }],
    },
    {
      id: "meet-dock",
      duration: 3.4,
      background: ["#FFFFFF", "#F1ECFF"],
      title: "See you soon!",
      cast: [{ x: 0.5, y: 0.84, size: 0.96, enter: "drop", expression: "wink", pose: "wave", action: "bounce" }],
      lines: [{ speaker: 0, text: "See you in the next one!", start: 0.9, end: 3.3 }],
    },
  ],
};
