import React from "react";
/*
 * Registers DealDock's videos only. Each video folder in ../../video-code/videos/<slug>/ exports one
 * `<Name>Composition` component that renders its <Composition> elements.
 * To add a video: build it in video-code/videos/<slug>/, import its Composition export here and list it below.
 */
import { BrandDealReplyComposition } from "../../video-code/videos/brand-deal-reply/BrandDealReply";
import { HowABrandDealWorksComposition } from "../../video-code/videos/how-a-brand-deal-works/HowABrandDealWorks";
import { DetectiveBoardV5Composition } from "../../video-code/videos/detective-board-v5/DetectiveBoardV5";
import { DetectiveBoardTestComposition } from "../../video-code/videos/detective-board-test/DetectiveBoardTest";
import { DetectiveBoardTypeComposition } from "../../video-code/videos/detective-board-type/DetectiveBoardType";
import { DetectiveBoardSafeComposition } from "../../video-code/videos/detective-board-safe/DetectiveBoardSafe";
import { DetectiveBoardVOComposition } from "../../video-code/videos/detective-board-vo/DetectiveBoardVO";
// REG code route: still slides for carousels and single images (Claude's design library).
import { RegSlideComposition } from "../../skills/reg/code-styles/RegSlide";

export const RemotionRoot: React.FC = () => (
  <>
    <BrandDealReplyComposition />
    <HowABrandDealWorksComposition />
    <DetectiveBoardV5Composition />
    <DetectiveBoardTestComposition />
    <DetectiveBoardTypeComposition />
    <DetectiveBoardSafeComposition />
    <DetectiveBoardVOComposition />
    <RegSlideComposition />
  </>
);
