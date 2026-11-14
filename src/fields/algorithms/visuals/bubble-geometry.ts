/**
 * Pure geometry for the bubble view of an array. Single source of truth, like bucket-layout.ts:
 * the site's ArrayBarsView imports it and the visualizer kit build inlines it
 * (scripts/build-visualizer-kit.mjs), so both draw the same bubbles.
 *
 * Keep it dependency-free: no imports, only `export` declarations.
 */

const BUBBLE_MIN = 40;
const BUBBLE_MAX = 100;

/** How far a carried (focus or change) bubble floats above the others. */
export const BUBBLE_LIFT_REM = 3.5;

/** Diameter as a percent of the item's column: the smallest value gets 40%, the largest 100%. */
export function bubbleWidthPercent(value: number, max: number): number {
  return BUBBLE_MIN + (BUBBLE_MAX - BUBBLE_MIN) * (value / Math.max(max, 1));
}

/** Whether a mark lifts the bubble off the floor. */
export function bubbleIsLifted(mark: string | null | undefined): boolean {
  return mark === "focus" || mark === "change";
}
