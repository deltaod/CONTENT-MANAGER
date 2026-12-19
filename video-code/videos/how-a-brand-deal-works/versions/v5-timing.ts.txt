/*
 * Timings for "How does a brand deal actually work?", in seconds, taken from the word timings of the
 * supplied Jessica take (assets/voiceover/jessica-brand-deal-works-v4.mp3, 50.83 s, media reader transcript).
 * The recording drives the edit. Change these numbers only if the voiceover changes.
 */
export const T = {
  hook: 0, brandDeal: 0.68, work: 1.84,
  say: 2.92, skincare: 3.36, messages: 4.0,
  s1: 5.18, dm: 5.86, check: 6.68, verified: 7.92, email: 9.16,
  s2: 10.24, brief: 10.94, what: 11.72, howMany: 12.6, byWhen: 13.74,
  s3: 14.68, rate: 15.48, sendCard: 16.28, or: 17.02, budget: 17.38,
  s4: 19.18, contract: 19.9, read: 20.94, usage: 21.38, where: 22.66, howLong: 23.22,
  s5: 25.18, draft: 25.84, send: 26.8, approve: 27.6, edits: 28.1, editsWord: 29.12,
  s6: 30.5, live: 31.22, screenshot: 32.14, seven: 33.4,
  s7: 34.6, invoice: 35.46, dealName: 36.4, deliverables: 37.16, paymentDate: 38.26, writing: 39.04,
  recap: 39.92, recapWords: [39.92, 40.62, 41.34, 42.0, 42.82, 43.5, 44.16],
  thatsBrandDeal: 44.96, brandDealWord: 45.4,
  dd: 46.32, ddName: 46.42, inView: 48.02, firstDm: 48.84, finalRecord: 49.88,
  voiceEnd: 50.6,
  sting: 50.75,
  end: 54.0,
};

/** Spoken stretches, for ducking music and effects under the voice. */
export const SPEECH: [number, number][] = [
  [0, 2.3], [2.92, 4.8], [5.18, 6.2], [6.68, 7.5], [7.78, 9.9], [10.24, 11.3], [11.72, 14.3], [14.68, 15.9],
  [16.28, 18.7], [19.18, 20.4], [20.94, 22.1], [22.42, 24.9], [25.18, 26.2], [26.6, 28.1], [28.1, 30.0],
  [30.5, 31.6], [32.14, 34.2], [34.6, 35.9], [36.4, 39.5], [39.92, 44.6], [44.96, 45.9], [46.32, 50.6],
];
