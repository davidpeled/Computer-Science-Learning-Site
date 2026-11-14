/**
 * The site-wide visual vocabulary. Every renderer in every field maps its
 * elements onto these meanings, so a reader learns the colors once.
 *
 *   focus    → what the idea is looking at right now     (amber)
 *   change   → what is being modified                    (coral)
 *   settled  → final / proven / found                    (teal)
 *   accent   → the field's own emphasis (e.g. a pivot)   (field hue)
 *   dim      → out of play                               (faded)
 *   (none)   → idle
 */
export const VIZ_MARKS = ["focus", "change", "settled", "accent", "dim"] as const;
export type VizMark = (typeof VIZ_MARKS)[number];

/** Background classes per mark. Tailwind needs literal class names here. */
export const vizMarkFill: Record<VizMark | "idle", string> = {
  idle: "bg-viz-idle",
  focus: "bg-viz-focus",
  change: "bg-viz-change",
  settled: "bg-viz-settled",
  accent: "bg-viz-accent",
  dim: "bg-viz-dim",
};

/** Ring/outline classes per mark, for outlined shapes such as diagram nodes. */
export const vizMarkRing: Record<VizMark | "idle", string> = {
  idle: "ring-line-strong",
  focus: "ring-viz-focus",
  change: "ring-viz-change",
  settled: "ring-viz-settled",
  accent: "ring-viz-accent",
  dim: "ring-line opacity-50",
};
