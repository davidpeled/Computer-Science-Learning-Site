/**
 * Visualization engine — field-agnostic.
 *
 * Fields provide frames + renderers; this package provides the timeline model,
 * playback, controls, narration and code tracing. Nothing here may know about
 * a specific field (enforced by ESLint, see eslint.config.mjs).
 */

export { createRecorder, lineRange, linesOf, type Recorder, type Step, type Timeline } from "./engine/timeline";
export { VIZ_MARKS, vizMarkFill, vizMarkRing, vizMarkText, type VizMark } from "./engine/marks";
export { SPEEDS, BASE_STEP_MS, stepDurationMs, type Speed } from "./engine/playback";
export {
  VisualizerRoot,
  useCurrentStep,
  usePlayback,
  useStepTransitionMs,
  type VisualizerRootProps,
} from "./react/context";
export { Stage, StepCaption, PlaybackControls, PauseToggle, CodeTrace, VizLegend, type CodeTraceProps } from "./react/parts";
export * from "./diagram/diagram-frame";
export { ParticipantDiagram } from "./diagram/participant-diagram";
export { DiagramVisualizer, type DiagramVisualizerProps } from "./diagram/diagram-visualizer";
export * from "./graph/graph-frame";
export { graphLayout } from "./graph/graph-layout";
export { GraphView, GraphViewStatic, type GraphViewProps } from "./graph/graph-view";
export { GraphVisualizer, type GraphVisualizerProps } from "./graph/graph-visualizer";
export * from "./tree/tree-frame";
export { TREE_BINARY_LABEL_MAX, TREE_BINARY_MAX_NODES, TREE_LABEL_MAX, TREE_MAX_LEAVES, TREE_MAX_NODES } from "./tree/tree-layout";
export { TreeView, TreeViewStatic, type TreeViewProps } from "./tree/tree-view";
export { TreeVisualizer, type TreeVisualizerProps } from "./tree/tree-visualizer";
export * from "./automaton/automaton-frame";
export {
  AUTOMATON_MAX_STATES,
  AUTOMATON_MAX_TRANSITIONS,
  AUTOMATON_TAPE_MAX,
  AUTOMATON_STACK_MAX,
  AUTOMATON_CHART_MAX,
  AUTOMATON_CHART_CELL_MAX,
  automatonLayout,
} from "./automaton/automaton-layout";
export {
  AutomatonView,
  AutomatonViewStatic,
  AutomatonVisualizer,
  type AutomatonViewProps,
  type AutomatonVisualizerProps,
} from "./automaton/automaton-view";
export * from "./trace/trace-frame";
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
} from "./trace/trace-layout";
export {
  TraceView,
  TraceViewStatic,
  TraceVisualizer,
  type TraceViewProps,
  type TraceVisualizerProps,
} from "./trace/trace-view";
