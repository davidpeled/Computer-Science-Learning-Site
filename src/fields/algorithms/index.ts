/**
 * Algorithms field — public API.
 * Other modules import only from here (or from the manifest via "@/fields").
 */
export { algorithms } from "./field";
export { algorithmCategories, type AlgorithmCategory } from "./categories";
export * from "./domain/array-frame";
export type { BigO, Complexity } from "./domain/complexity";
export { ArrayBars, ArrayBarsView } from "./visuals/array-bars";
export { ArrayVisualizer, type ArrayVisualizerProps } from "./visuals/array-visualizer";
export { ComplexityTable } from "./components/complexity-table";
