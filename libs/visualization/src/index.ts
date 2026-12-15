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
