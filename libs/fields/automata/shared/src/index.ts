/**
 * Automata and Formal Languages — shared code of the field: what its lessons import (@cs/automata-shared).
 */
export { automataCategories, type AutomataCategory } from "./categories";
export { defineTopic } from "./define";
export * from "./domain/automaton-frame";
export * from "./domain/machines";
export * from "./domain/turing";
export { lineOf } from "./domain/source-lines";
export { AutomatonView, AutomatonViewStatic, AutomatonVisualizer, type AutomatonViewProps, type AutomatonVisualizerProps } from "./visuals/automaton-view";
export {
  AUTOMATON_MAX_STATES,
  AUTOMATON_MAX_TRANSITIONS,
  AUTOMATON_TAPE_MAX,
  AUTOMATON_STACK_MAX,
  AUTOMATON_CHART_MAX,
  AUTOMATON_CHART_CELL_MAX,
  automatonLayout,
} from "./visuals/automaton-layout";
export { FactTable, type FactTableProps } from "./components/fact-table";
export { PumpingGame, type PumpingGameProps } from "./components/pumping-game";
export * from "./domain/pumping";
