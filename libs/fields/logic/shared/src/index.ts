/**
 * Logic — shared code of the field: what its lessons import (@cs/logic-shared).
 */
export { logicCategories, type LogicCategory } from "./categories";
export { defineTopic } from "./define";
export * from "./domain/formula";
export * from "./domain/clauses";
export * from "./domain/truth-table-frame";
export { lineOf } from "./domain/source-lines";
export { TruthTableView, TruthTableViewStatic, TruthTableVisualizer, type TruthTableViewProps, type TruthTableVisualizerProps } from "./visuals/truth-table-view";
export { TRUTH_CELL_MAX, TRUTH_LABEL_MAX, TRUTH_MAX_COLUMNS, TRUTH_MAX_ROWS, TRUTH_NOTE_MAX, truthCellSpoken, truthCellText } from "./visuals/truth-table-layout";
export { FactTable, type FactTableProps } from "./components/fact-table";
