export type SlideRole = "cover" | "second-cover" | "content" | "proof" | "utility" | "close";

export type RegSlideProps = {
  styleId: string;
  width: number;
  height: number;
  index: number;
  total: number;
  slide: {
    role: SlideRole;
    headline: string;
    body: string;
    background: string;
  };
  /** Optional transparent PNG cutout (data URL). Only present when someone with ImageGen made one. */
  cutout?: string;
};

/** Splits "[placeholder]" spans so templates can mark them. */
export const splitPlaceholders = (text: string): { text: string; slot: boolean }[] =>
  text
    .split(/(\[[^\]]+\])/g)
    .filter(Boolean)
    .map((part) => ({ text: part, slot: /^\[[^\]]+\]$/.test(part) }));
