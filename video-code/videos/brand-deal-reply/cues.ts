/*
 * Shared structure for both voice versions of the reel (Hinglish Priya: content.ts, English Jessica: content-en.ts).
 * buildCues() turns a version's timings into backgrounds, transitions, screen shakes and sound effects,
 * so both versions follow the same design and each lands on its own voice.
 * v3 rules (research/instagram-2026-11/reel-craft-rules.md): backgrounds change only at section boundaries,
 * the camera moves once per background, about one quiet effect per section, music is a soft bed under the voice.
 * To change one version only, edit the SCENES / SFX arrays after buildCues() in that version's content file.
 */

export type Bg = "ink" | "yellow" | "purple" | "white" | "red" | "green" | "pink" | "grey" | "sky";
export type Wipe = "circle" | "slide" | "bars" | "glitch" | "zoom" | "cut";
export type FloatKind = "heart" | "play" | "eye" | "question" | "dot" | "ring" | "bell" | "chat" | "star" | "x" | "check"
  | "box" | "calendar" | "clock" | "wallet" | "sweat" | "plane" | "cloud" | "bookmark" | "plus" | "spark";
export type Scene = { at: number; bg: Bg; wipe: Wipe; float: FloatKind[]; x?: number; y?: number };
export type Sfx = [number, string, number];

export type Texts = {
  reelViews: string; brandQ: string; refresh: string; noMessages: string; inboxTitle: string; brandName: string; notif: string;
  brandDM: string; typedReply: string; stop: string; ask3: string; tiles: string[]; q1: string; q1More: string; items: string[];
  q2: string; q2More: string; create: string; post: string; q3: string; q3More: string; budgetCard: string; dateCard: string;
  awkward: string; meterLow: string; meterHigh: string; normal: string; replyTitle: string; brandShort: string; template1: string;
  chips1: string[]; sentShort: string; noReply: string; days: string; followUp: string; aurHaan: string; badMsg: string; dont: string;
  followTitle: string; daysLater: string; template2: string; chips2: string[]; step1: string; step2: string; step3: string;
  save: string; saveSub: string; brandSign: string; sample: string;
};

/** Section starts, seconds in the voiceover. Names come from the Hinglish script. */
export type Sections = {
  hook: number; brandQ: number; refresh: number; msg: number; ask3: number; n1: number; deliv: number; matlab: number;
  n2: number; timeline: number; kab: number; n3: number; budget: number; payment: number; awk: number; normal: number;
  aise: number; tpl1: number; tpl1End: number; noReply: number; days: number; aurHaan: number; basChecking: number;
  aiseLikho: number; tpl2: number; tpl2End: number; views: number; clear: number; save: number; end: number;
};

/** Smaller moments inside sections. */
export type Moments = {
  viewsWord: number; graph: number; qmark: number; refreshPulses: number[]; crickets: number; dmOpen: number; stop: number;
  three: number; tiles: number[]; items: number[]; itemsDone: number; create: number; post: number; budgetCheck: number;
  dateCircle: number; awkWord: number; chips1At: number[]; seenDots: number[]; flipStart: number; dayFlip: number; followUp: number;
  cross: number[]; dont: number; chips2At: number[]; deal: number; saveTap: number; saveSub: number; endCard: number;
};

export type Content = {
  id: string; voice: string; env: number[]; TX: Texts; T: Sections; M: Moments;
  SCENES: Scene[]; IMPACTS: number[]; SFX: Sfx[];
  /** Mix levels for this voice: music bed volume and a scale for every effect. Both are ducked further while the voice speaks. */
  mix: { music: number; sfx: number };
};

/** Time a keyword is typed, from its position in the template, if it is not measured from the voice. */
export const typedAt = (text: string, word: string, a: number, b: number) => a + ((b - a) * text.toLowerCase().indexOf(word)) / text.length + 0.25;

export function buildCues(T: Sections, M: Moments) {
  const SCENES: Scene[] = [
    { at: 0, bg: "ink", wipe: "cut", float: ["heart", "play", "eye", "spark"] },
    { at: T.brandQ - 0.05, bg: "grey", wipe: "glitch", float: ["question", "dot"] },
    { at: T.refresh, bg: "white", wipe: "bars", float: ["ring", "dot", "chat"] },
    { at: T.msg - 0.07, bg: "purple", wipe: "circle", float: ["bell", "heart", "star", "chat"], x: 540, y: 260 },
    { at: M.stop, bg: "red", wipe: "cut", float: ["x", "plus"] },
    { at: M.three, bg: "ink", wipe: "zoom", float: ["box", "calendar", "wallet", "spark"] },
    { at: T.n1 - 0.05, bg: "yellow", wipe: "circle", float: ["box", "check", "plus"] },
    { at: T.matlab, bg: "white", wipe: "slide", float: ["play", "heart", "box"] },
    { at: T.n2 - 0.03, bg: "purple", wipe: "circle", float: ["clock", "calendar", "spark"] },
    { at: T.kab, bg: "ink", wipe: "bars", float: ["clock", "calendar", "dot"] },
    { at: T.n3 - 0.03, bg: "yellow", wipe: "circle", float: ["wallet", "check", "plus"] },
    { at: T.payment, bg: "white", wipe: "slide", float: ["calendar", "check", "wallet"] },
    { at: T.awk, bg: "pink", wipe: "bars", float: ["sweat", "question", "dot"] },
    { at: T.normal, bg: "green", wipe: "circle", float: ["check", "star", "spark"], y: 420 },
    { at: T.aise, bg: "ink", wipe: "slide", float: ["chat", "dot", "spark"] },
    { at: T.noReply, bg: "grey", wipe: "slide", float: ["clock", "dot", "question"] },
    { at: T.days, bg: "sky", wipe: "zoom", float: ["cloud", "star"] },
    { at: T.aurHaan, bg: "ink", wipe: "bars", float: ["dot", "ring"] },
    { at: M.dont, bg: "red", wipe: "glitch", float: ["x", "plus"] },
    { at: T.aiseLikho, bg: "white", wipe: "circle", float: ["chat", "dot", "check"] },
    { at: T.views, bg: "ink", wipe: "zoom", float: ["eye", "play", "heart"] },
    { at: T.clear, bg: "purple", wipe: "bars", float: ["chat", "check", "dot"] },
    { at: M.deal, bg: "yellow", wipe: "circle", float: ["star", "spark", "check"], y: 1280 },
    { at: T.save, bg: "ink", wipe: "slide", float: ["bookmark", "spark", "plus"] },
    { at: M.endCard, bg: "yellow", wipe: "circle", float: ["bookmark", "star", "spark"] },
  ];

  // small screen shake only on the three biggest moments
  const IMPACTS = [M.stop, T.normal, M.dont];

  // About one quiet effect per section, only on a meaningful visual event. Volumes are before voice ducking
  // (the composer lowers every effect while the voice is speaking).
  const SFX: Sfx[] = [
    [0.05, "sfx/swoosh-up.wav", 0.18], [M.viewsWord, "sfx/sparkle.wav", 0.16],
    [T.brandQ - 0.05, "sfx/scratch.wav", 0.3], [M.qmark, "sfx/thud.wav", 0.25],
    [M.crickets, "sfx/cricket.wav", 0.22],
    [T.msg - 0.02, "sfx/ding.wav", 0.3],
    [M.stop, "sfx/stamp.wav", 0.35],
    [M.tiles[0], "sfx/pop.wav", 0.16], [M.tiles[1], "sfx/pop.wav", 0.16], [M.tiles[2], "sfx/pop.wav", 0.16],
    [T.n1 + 0.05, "sfx/impact.mp3", 0.24], [M.itemsDone, "sfx/sparkle.wav", 0.16],
    [T.n2 + 0.07, "sfx/impact.mp3", 0.24], [M.post, "sfx/pop.wav", 0.18],
    [T.n3 + 0.07, "sfx/impact.mp3", 0.24], [M.dateCircle, "sfx/pop.wav", 0.16],
    [M.awkWord, "sfx/boing.wav", 0.2],
    [T.normal - 0.05, "sfx/stamp.wav", 0.35], [T.normal + 0.05, "sfx/chime.wav", 0.22],
    [T.tpl1End, "sfx/plane.wav", 0.26],
    [M.seenDots[0] + 0.3, "sfx/sad-wah.wav", 0.24],
    [M.flipStart, "sfx/shutter.wav", 0.14], [M.flipStart + 2 * M.dayFlip, "sfx/shutter.wav", 0.14],
    [M.cross[0], "sfx/buzzer.wav", 0.22], [M.dont, "sfx/stamp.wav", 0.32],
    [T.tpl2End, "sfx/plane.wav", 0.26],
    [M.deal, "sfx/chime.wav", 0.26],
    [M.saveTap, "sfx/tap.wav", 0.3], [M.saveTap + 0.05, "sfx/sparkle.wav", 0.18],
    [M.endCard, "sfx/chime.wav", 0.26],
  ];
  // keyword chips: a very soft pop each
  for (const x of [...M.chips1At, ...M.chips2At]) SFX.push([x, "sfx/pop.wav", 0.1]);

  return { SCENES, IMPACTS, SFX };
}
