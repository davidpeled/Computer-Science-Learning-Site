/**
 * Concurrency — shared code of the field: what its lessons import (@cs/concurrency-shared).
 * The pictures are the shared trace, diagram and automaton renderers, imported from @cs/visualization.
 */
export { concurrencyCategories, type ConcurrencyCategory } from "./categories";
export { defineTopic } from "./define";
export * from "./domain/turns";
export * from "./domain/jobs";
export * from "./domain/time-table";
export { lineOf } from "./domain/source-lines";
export { FactTable, type FactTableProps } from "./components/fact-table";
