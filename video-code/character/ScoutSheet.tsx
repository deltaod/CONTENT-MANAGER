import { AbsoluteFill, Composition } from "remotion";
import { Expression, MantaScout } from "./MantaScout";

const ALL: Expression[] = ["happy", "wink", "laugh", "excited", "starry", "love", "shocked", "confused", "sad", "crying", "angry", "determined", "smug", "nervous", "awkward", "proud", "thinking", "bored"];

const Sheet = () => (
  <AbsoluteFill style={{ background: "#f4f1ea", flexDirection: "row", flexWrap: "wrap", padding: 20, gap: 10, fontFamily: "Arial" }}>
    {ALL.map((e) => (
      <div key={e} style={{ width: 470, textAlign: "center" }}>
        <MantaScout expression={e} width={430} blink={0} talk={e === "happy" ? 0.6 : 0} />
        <div style={{ fontSize: 30, fontWeight: 700 }}>{e}</div>
      </div>
    ))}
  </AbsoluteFill>
);

export const ScoutSheetComposition = () => (
  <Composition id="DealDockScoutSheet" component={Sheet} durationInFrames={30} fps={30} width={2960} height={1800} />
);
