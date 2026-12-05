import type { Timeline } from "@cs/visualization";
import { PROBLEMS, defineClassMap, recordClassMap, type ClassMapFrame } from "@cs/__FIELD__-shared";

/** The problems this lesson places on the map, in the order they fill their regions. */
export const MAP = defineClassMap([PROBLEMS.primes, PROBLEMS.sat]);

/**
 * Record the lesson as a story on the class map: each beat shows classes or problems, marks them, and may draw
 * reductions as arrows. A lesson usually adds a second visualizer that runs real code (GraphVisualizer from
 * @cs/visualization, or GrowthVisualizer) to show the algorithm, the checker or the reduction itself.
 *
 * Marks: "accent" = the class the lesson is about, "focus" = a known problem, "change" = what is new in this step,
 * "settled" = proven.
 */
export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["pspace", "np", "p"], [
    { show: ["primes"], marks: { p: "accent", primes: "focus" }, caption: "TODO: what this class is, in one plain sentence." },
    { show: ["sat"], marks: { np: "accent", sat: "change" }, caption: "TODO: the payoff, naming the class." },
  ]);
}
