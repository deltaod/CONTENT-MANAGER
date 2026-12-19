/*
 * ENGLISH VERSION (Jessica). EDIT THIS FILE to change the English reel. Remotion Studio reloads on save.
 * Composition: DealDockBrandDealReplyEN. The Hinglish version is content.ts (DealDockBrandDealReply).
 * Voice: assets/voiceover/jessica-brand-deal-en-v1.mp3 (62.4 s). Timings measured with Whisper word timestamps
 * (notes/voice-timing-en.json).
 *   - TX: every word shown on screen and in the sample chat
 *   - T: when each section starts, in seconds of the voiceover (names follow the Hinglish script)
 *   - M: smaller moments inside a section
 *   - Backgrounds, transitions, shakes and sound effects come from cues.ts. Edit SCENES or SFX below to change this version only.
 * Canvas is 1080 x 1920. Rules: no money amounts, no em or en dashes.
 */
import env from "./notes/voice-env-en.json";
import { buildCues, Content, Moments, Sections, Texts } from "./cues";

export const TX: Texts = {
  reelViews: "Reel views",
  brandQ: "But how do you get a brand deal?",
  refresh: "Refreshing your inbox won't do it",
  noMessages: "No new messages",
  inboxTitle: "Messages",
  brandName: "GlowCo Brand",
  notif: "sent you a message",
  brandDM: "Hi! We loved your reels. Want to collab with us?",
  typedReply: "I'M INTERESTED!!!",
  stop: "WAIT!",
  ask3: "Ask these 3 questions first",
  tiles: ["Deliverables", "Timeline", "Budget"],
  q1: "What are the deliverables?",
  q1More: "How much content do they need?",
  items: ["Reels", "Stories", "Posts"],
  q2: "What's the timeline?",
  q2More: "When to create, when to post?",
  create: "Create",
  post: "Post",
  q3: "What's the budget?",
  q3More: "When will you get paid?",
  budgetCard: "Budget",
  dateCard: "Payment date",
  awkward: "Asking about money... awkward?",
  meterLow: "Awkward",
  meterHigh: "Normal",
  normal: "TOTALLY NORMAL",
  replyTitle: "Reply like this",
  brandShort: "Want to collab with us?",
  template1: "Hi, thanks for reaching out. Could you please share the deliverables, timeline, and budget for this collaboration?",
  chips1: ["deliverables", "timeline", "budget"],
  sentShort: "Could you please share the deliverables, timeline, and budget?",
  noReply: "No reply?",
  days: "Polite follow-up",
  followUp: "after 3 or 4 days",
  aurHaan: "Don't just say...",
  badMsg: "just checking in 👀",
  dont: "Don't send this!",
  followTitle: "Try this instead",
  daysLater: "3 days later",
  template2: "Hi, just following up on the collaboration. Let me know if you'd like to discuss the details.",
  chips2: ["following", "details"],
  step1: "Views = Attention",
  step2: "Clear conversations",
  step3: "Closer to a deal",
  save: "Save this reel",
  saveSub: "for your next brand inquiry",
  brandSign: "DealDock",
  sample: "Sample chat",
};

// measured phrase starts (s)
export const T: Sections = {
  hook: 0, brandQ: 1.94, refresh: 4.86, msg: 7.94, ask3: 9.42, n1: 13.96, deliv: 14.98, matlab: 16.52,
  n2: 19.86, timeline: 20.9, kab: 22.28, n3: 25.0, budget: 26.5, payment: 27.5, awk: 28.7, normal: 32.1,
  aise: 33.62, tpl1: 35.38, tpl1End: 41.3, noReply: 41.74, days: 43.36, aurHaan: 46.38, basChecking: 47.3,
  aiseLikho: 48.66, tpl2: 50.1, tpl2End: 54.6, views: 55.06, clear: 56.72, save: 60.04, end: 64.4,
};

// smaller moments inside sections (s)
export const M: Moments = {
  viewsWord: 1.02, graph: 1.5, qmark: 4.04,
  refreshPulses: [5.4, 6.04, 6.4], crickets: 6.9,
  dmOpen: 8.38, stop: 11.15, three: 11.62, tiles: [12.26, 12.52, 12.8],
  items: [16.8, 17.56, 18.24], itemsDone: 19.0,
  create: 23.26, post: 24.04, budgetCheck: 27.9, dateCircle: 28.3, awkWord: 30.82,
  chips1At: [38.35, 39.25, 39.98],
  seenDots: [42.1, 42.7], flipStart: 44.56, dayFlip: 0.25, followUp: 44.56,
  cross: [47.6, 47.8], dont: 47.85,
  chips2At: [50.98, 54.22],
  deal: 59.3, saveTap: 60.56, saveSub: 61.0, endCard: 61.9,
};

const cues = buildCues(T, M);
export const SCENES = cues.SCENES;
export const SFX = cues.SFX;

export const EN: Content = { id: "DealDockBrandDealReplyEN", voice: "voice-en.mp3", env: env as number[], TX, T, M, SCENES, IMPACTS: cues.IMPACTS, SFX,
  // Jessica measures -23.6 LUFS (4 dB quieter than Priya), so music and effects are scaled down to keep the same distance
  mix: { music: 0.075, sfx: 0.65 },
};
