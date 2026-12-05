import { curve, type GrowthCurve } from "./growth-frame";

/**
 * The common complexity classes as chart curves, slowest-growing first. Lessons draw their own class
 * in `accent` and a neighbor or two for contrast. Ids are stable, so a lesson can mark them by id.
 */
export const CLASS_CURVES = {
  constant: curve("constant", "1", "1"),
  logarithmic: curve("logarithmic", "log n", "log n"),
  linear: curve("linear", "n", "n"),
  linearithmic: curve("linearithmic", "n log n", "n log n"),
  quadratic: curve("quadratic", "n²", "n^2"),
  cubic: curve("cubic", "n³", "n^3"),
  exponential: curve("exponential", "2ⁿ", "2^n"),
  factorial: curve("factorial", "n!", "n!"),
} satisfies Record<string, GrowthCurve>;

export type ComplexityClass = keyof typeof CLASS_CURVES;

/** Every class, in order, for tables and the overview chart. */
export const ALL_CLASSES: GrowthCurve[] = Object.values(CLASS_CURVES);
