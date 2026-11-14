/**
 * Motion tokens for JS-driven animation (Motion / WAAPI).
 * Mirrors the CSS custom properties in tokens/tokens.css — keep them in sync.
 *
 * Decision guide (Emil Kowalski's rules, see .claude/skills/animate):
 *  - entering / exiting           → ease.out
 *  - moving on screen             → ease.inOut
 *  - hover / color                → CSS `ease`
 *  - UI stays under 300ms; explanatory visualizations may be longer.
 *  - keyboard-triggered actions   → no animation.
 */

export const ease = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.77, 0, 0.175, 1],
  drawer: [0.32, 0.72, 0, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export const cssEase = {
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
} as const;

/** Seconds — Motion's unit. */
export const duration = {
  press: 0.16,
  tooltip: 0.125,
  popover: 0.2,
  modal: 0.28,
  viz: 0.42,
} as const;

export const spring = {
  /** Default UI spring: no visible bounce. */
  snappy: { type: "spring", duration: 0.35, bounce: 0 },
  /** For things that should feel alive (indicators, drag release). */
  lively: { type: "spring", duration: 0.5, bounce: 0.2 },
} as const;
