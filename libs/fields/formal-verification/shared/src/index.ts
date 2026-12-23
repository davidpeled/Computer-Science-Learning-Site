/**
 * Formal Verification — shared code of the field: what its lessons import (@cs/formal-verification-shared).
 * The pictures are the shared automaton, trace and tree renderers, imported from @cs/visualization.
 */
export { formalVerificationCategories, type FormalVerificationCategory } from "./categories";
export { defineTopic } from "./define";
export * from "./domain/transition-system";
export * from "./domain/mutex";
export * from "./domain/system-picture";
export * from "./domain/mutex-pictures";
export * from "./domain/expression";
export * from "./domain/program";
export * from "./domain/weakest-precondition";
export { lineOf } from "./domain/source-lines";
export { FactTable, type FactTableProps } from "./components/fact-table";
