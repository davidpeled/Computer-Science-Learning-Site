/**
 * Design Patterns field — public API.
 * Other modules import only from here (or from the manifest via "@/fields").
 */
export { designPatterns } from "./field";
export { patternCategories, type PatternCategory } from "./categories";
export type { PatternProfile } from "./domain/pattern";
export { PatternProfileCard } from "./components/pattern-profile";
