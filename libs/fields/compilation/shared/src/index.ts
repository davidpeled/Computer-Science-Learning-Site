/**
 * Compilation — shared code of the field: what its lessons import (@cs/compilation-shared).
 */
export { compilationCategories, type CompilationCategory } from "./categories";
export { defineTopic } from "./define";
export * from "./domain/grammar";
export * from "./domain/grammars";
export * from "./domain/expr";
export * from "./domain/flow";
export { lineOf } from "./domain/source-lines";
export { FactTable, type FactTableProps } from "./components/fact-table";
/** The trace renderer lives in @cs/visualization, because formal verification draws with it too. */
export {
  TRACE_ACTION_MAX,
  TRACE_CELL_MAX,
  TRACE_GROUP_MAX,
  TRACE_HEAD_MAX,
  TRACE_LABEL_MAX,
  TRACE_LINE_MAX,
  TRACE_MAX_COLUMNS,
  TRACE_MAX_ROWS,
  TRACE_NOTE_MAX,
  TRACE_OUTPUT_MAX,
  TRACE_STACK_MAX,
  TRACE_SYMBOL_MAX,
  TRACE_TAPE_MAX,
  traceCellSpoken,
  type TraceAction,
  type TraceFrame,
  type TraceGroup,
  type TraceHeader,
  type TraceInputFrame,
  type TraceOutputFrame,
  type TraceShape,
  type TraceStackCell,
  type TraceStackFrame,
  type TraceTableFrame,
  type TraceTableShape,
  type TraceVerdict,
  checkTraceFrame,
  defineTrace,
  describeTrace,
  emptyTable,
  readInput,
  traceCell,
  traceCellKey,
  TraceView,
  TraceViewStatic,
  TraceVisualizer,
  type TraceViewProps,
  type TraceVisualizerProps,
} from "@cs/visualization";
