export const TEXT_REVEAL_DURATION = 0.85;
export const TEXT_REVEAL_EASE = "power3.out";
export const TEXT_REVEAL_STAGGER = 0.12;
export const TEXT_REVEAL_CHAR_STAGGER = 0.018;
export const TEXT_REVEAL_LINE_GAP = 0.08;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
