import type { CSSProperties } from "react";

/** How pancakes, people and their tags move: transform only, over the step's transition time. */
export function moveStyle(ms: number): CSSProperties {
  return { transition: `transform ${ms}ms var(--ease-in-out)` };
}
