/*
 * HINGLISH VERSION (Priya). EDIT THIS FILE to change the Hinglish reel. Remotion Studio reloads on save.
 * Composition: DealDockBrandDealReply. The English version is content-en.ts (DealDockBrandDealReplyEN).
 *   - TX: every word shown on screen and in the sample chat
 *   - T: when each section starts, in seconds of the voiceover (keep them in order)
 *   - M: smaller moments inside a section (a card landing, a stamp, a chip popping)
 *   - Backgrounds, transitions, shakes and sound effects are built from T and M in cues.ts (shared by both versions).
 *     Change them for this version only by editing SCENES or SFX at the bottom of this file.
 * Backgrounds: ink yellow purple white red green pink grey sky. Transitions: circle slide bars glitch zoom cut.
 * Canvas is 1080 x 1920. Rules: no money amounts, no em or en dashes.
 */
import env from "./notes/voice-env.json";
import { buildCues, Content, Moments, Sections, Texts, typedAt } from "./cues";

export const TX: Texts = {
  reelViews: "Reel views",
  brandQ: "Par brand deal kaise aayegi?",
  refresh: "Inbox refresh... refresh... refresh",
  noMessages: "No new messages",
  inboxTitle: "Messages",
  brandName: "GlowCo Brand",
  notif: "sent you a message",
  brandDM: "Hi! We loved your reels. Want to collab with us?",
  typedReply: "INTERESTED!!!",
  stop: "RUKO!",
  ask3: "Pehle yeh 3 cheezein poochho",
  tiles: ["Deliverables", "Timeline", "Budget"],
  q1: "Deliverables kya hain?",
  q1More: "Kitna content chahiye?",
  items: ["Reels", "Stories", "Posts"],
  q2: "Timeline kya hai?",
  q2More: "Kab tak banana, kab post karna?",
  create: "Create",
  post: "Post",
  q3: "Budget kitna hai?",
  q3More: "Payment kab milegi?",
  budgetCard: "Budget",
  dateCard: "Payment date",
  awkward: "Budget poochhna... awkward?",
  meterLow: "Awkward",
  meterHigh: "Normal",
  normal: "BILKUL NORMAL",
  replyTitle: "Aise reply karo",
  brandShort: "Want to collab with us?",
  template1: "Hi! Thanks for reaching out. Could you please share the deliverables, timeline, and budget for this collaboration?",
  chips1: ["deliverables", "timeline", "budget"],
  sentShort: "Could you please share the deliverables, timeline, and budget?",
  noReply: "Reply nahi aaya?",
  days: "3 se 4 din baad",
  followUp: "Polite follow-up bhejo",
  aurHaan: "Aur haan...",
  badMsg: "bas checking 👀",
  dont: "Mat bhejna!",
  followTitle: "Aise likho",
  daysLater: "3 days later",
  template2: "Hi! Just following up on the collaboration. Let me know if you'd like to discuss the details.",
  chips2: ["following", "details"],
  step1: "Views = Attention",
  step2: "Clear conversations",
  step3: "Deal ke kareeb",
  save: "Save kar lo",
  saveSub: "agli brand enquiry ke liye",
  brandSign: "DealDock",
  sample: "Sample chat",
};

// measured phrase starts (s)
export const T: Sections = {
  hook: 0, brandQ: 2.5, refresh: 4.65, msg: 7.52, ask3: 9.31, n1: 13.25, deliv: 14.31, matlab: 15.86,
  n2: 19.58, timeline: 20.64, kab: 21.99, n3: 24.78, budget: 25.88, payment: 27.04, awk: 28.86, normal: 31.25,
  aise: 32.81, tpl1: 34.79, tpl1End: 40.4, noReply: 41.15, days: 43.03, aurHaan: 46.38, basChecking: 47.25,
  aiseLikho: 49.49, tpl2: 50.56, tpl2End: 55.0, views: 55.69, clear: 57.66, save: 61.29, end: 65.5,
};

// smaller moments inside sections (s)
export const M: Moments = {
  viewsWord: 0.74, graph: 1.4, qmark: 3.5,
  refreshPulses: [4.9, 5.35, 5.8], crickets: 6.3,
  dmOpen: 8.3, stop: 10.55, three: 11.2, tiles: [11.6, 11.85, 12.1],
  items: [16.6, 17.5, 18.2], itemsDone: 18.9,
  create: 22.8, post: 23.5, budgetCheck: 27.5, dateCircle: 27.8, awkWord: 29.7,
  chips1At: TX.chips1.map((w) => typedAt(TX.template1, w, T.tpl1, T.tpl1End)),
  seenDots: [41.6, 42.3], flipStart: T.days, dayFlip: 0.45, followUp: 44.6,
  cross: [48.1, 48.35], dont: 48.3,
  chips2At: TX.chips2.map((w) => typedAt(TX.template2, w, T.tpl2, T.tpl2End)),
  deal: 59.3, saveTap: 61.8, saveSub: 62.6, endCard: 63.4,
};

const cues = buildCues(T, M);
export const SCENES = cues.SCENES;
export const SFX = cues.SFX;

export const HI: Content = { id: "DealDockBrandDealReply", voice: "voice.mp3", env: env as number[], TX, T, M, SCENES, IMPACTS: cues.IMPACTS, SFX,
  // Priya measures -19.5 LUFS: music bed about 16 dB under her in the gaps, about 22 dB under while she speaks
  mix: { music: 0.12, sfx: 1 },
};
