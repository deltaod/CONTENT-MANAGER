import React from "react";
import { Composition } from "remotion";
import { RegSlideProps } from "./types";
import { MinimalCreatorEditorial } from "./styles/MinimalCreatorEditorial";
import { JumboType } from "./styles/JumboType";
import { StickerNotebook } from "./styles/StickerNotebook";
import { DailyPaper } from "./styles/DailyPaper";
import { BoldBigType } from "./styles/BoldBigType";
import { HumanistRoundedCards } from "./styles/HumanistRoundedCards";
import { RedWhiteExplainer } from "./styles/RedWhiteExplainer";
import { ClippedPaperLite } from "./styles/lite/ClippedPaperLite";
import { GraphPaperCutoutLite } from "./styles/lite/GraphPaperCutoutLite";
import { NewsprintCollageLite } from "./styles/lite/NewsprintCollageLite";
import { MonochromeCardsLite } from "./styles/lite/MonochromeCardsLite";
import { MulticolorExplainerLite } from "./styles/lite/MulticolorExplainerLite";
import { RetroEditorialLite } from "./styles/lite/RetroEditorialLite";

/*
 * Claude's code library (REG code route). One still composition renders any coded style.
 * To add a style: write styles/<Name>.tsx, add it to TEMPLATES and to registry.json.
 */
export const TEMPLATES: Record<string, React.FC<RegSlideProps>> = {
  "minimal-creator-editorial": MinimalCreatorEditorial,
  "jumbo-type": JumboType,
  "huashu-xhs-02-sticker-notebook": StickerNotebook,
  "huashu-xhs-05-daily-paper": DailyPaper,
  "huashu-web-06-bold-big-type": BoldBigType,
  "huashu-ppt-18-humanist-rounded-cards": HumanistRoundedCards,
  "red-white-explainer": RedWhiteExplainer,
  "clipped-paper-editorial-lite": ClippedPaperLite,
  "graph-paper-cutout-lite": GraphPaperCutoutLite,
  "newsprint-collage-lite": NewsprintCollageLite,
  "monochrome-illustrated-cards-lite": MonochromeCardsLite,
  "multicolor-object-explainer-lite": MulticolorExplainerLite,
  "retro-editorial-lite": RetroEditorialLite,
};

const RegSlide: React.FC<RegSlideProps> = (props) => {
  const Template = TEMPLATES[props.styleId];
  if (!Template) throw new Error(`No code template for style "${props.styleId}". See skills/reg/code-styles/registry.json.`);
  return <Template {...props} />;
};

const defaults: RegSlideProps = {
  styleId: "minimal-creator-editorial",
  width: 1080,
  height: 1350,
  index: 1,
  total: 1,
  slide: { role: "cover", headline: "Preview headline", body: "", background: "#FAF6EF" },
};

export const RegSlideComposition: React.FC = () => (
  <Composition
    id="RegSlide"
    component={RegSlide}
    durationInFrames={1}
    fps={30}
    width={1080}
    height={1350}
    defaultProps={defaults}
    calculateMetadata={({ props }) => ({ width: props.width, height: props.height })}
  />
);
