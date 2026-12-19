import { Composition, Folder, Still } from "remotion";
import { CharacterStory, storyMetadata } from "./CharacterStory";
import { sampleStory } from "./sample-story";
import { DockIntro, DockSheet } from "./showcase";

/** Dock character kit: intro, model sheet and the data-driven story player. */
export const CharacterCompositions: React.FC = () => (
  <Folder name="Dock">
    <Composition id="DockIntro" component={DockIntro} durationInFrames={180} fps={30} width={1920} height={1080} />
    <Still id="DockSheet" component={DockSheet} width={1920} height={1080} />
    <Composition id="DockStory" component={CharacterStory} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={sampleStory} calculateMetadata={storyMetadata} />
  </Folder>
);
