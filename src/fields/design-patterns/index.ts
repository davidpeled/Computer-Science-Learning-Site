/**
 * Design Patterns field — public API.
 * Other modules import only from here (or from the manifest via "@/fields").
 */
export { designPatterns } from "./field";
export { patternCategories, type PatternCategory } from "./categories";
export * from "./domain/diagram-frame";
export type { PatternProfile } from "./domain/pattern";
export { ParticipantDiagram } from "./visuals/participant-diagram";
export { PatternVisualizer, type PatternVisualizerProps } from "./visuals/pattern-visualizer";
export { PatternProfileCard } from "./components/pattern-profile";
