/**
 * Automata and Formal Languages — shared code of the field: what its lessons import (@cs/automata-shared).
 */
export { automataCategories, type AutomataCategory } from "./categories";
export { defineTopic } from "./define";
export * from "./domain/machines";
export * from "./domain/turing";
export { lineOf } from "./domain/source-lines";
export { FactTable, type FactTableProps } from "./components/fact-table";
export { PumpingGame, type PumpingGameProps } from "./components/pumping-game";
export * from "./domain/pumping";
/** The automaton renderer lives in @cs/visualization, because formal verification draws with it too. */
export {
  AUTOMATON_MAX_STATES,
  AUTOMATON_MAX_TRANSITIONS,
  AUTOMATON_TAPE_MAX,
  AUTOMATON_STACK_MAX,
  AUTOMATON_CHART_MAX,
  AUTOMATON_CHART_CELL_MAX,
  automatonLayout,
  type AutomatonFrame,
  type AutomatonResult,
  type AutomatonShape,
  type AutomatonState,
  type AutomatonTransition,
  type ChartFrame,
  type StackFrame,
  type TapeFrame,
  type TapeGroup,
  automatonFrame,
  chartCellText,
  chartKey,
  checkAutomatonFrame,
  defineAutomaton,
  describeAutomaton,
  inputTape,
  resultText,
  transitionKey,
  AutomatonView,
  AutomatonViewStatic,
  AutomatonVisualizer,
  type AutomatonViewProps,
  type AutomatonVisualizerProps,
} from "@cs/visualization";
