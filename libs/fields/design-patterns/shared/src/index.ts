/**
 * Design Patterns field — public API.
 * Other modules import only from here.
 */
export { patternCategories, type PatternCategory } from "./categories";
export type { PatternProfile } from "./domain/pattern";
export { PatternProfileCard } from "./components/pattern-profile";
export { defineTopic } from "./define";
export * from "./domain/source-lines";
