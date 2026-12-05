/**
 * Complexity — shared code of the field: what its lessons import (@cs/complexity-shared).
 */
export { complexityCategories, type ComplexityCategory } from "./categories";
export { defineTopic } from "./define";
export * from "./domain/growth-frame";
export * from "./domain/classes";
export { GrowthChartView, type GrowthChartViewProps } from "./visuals/growth-chart";
export { GrowthView, GrowthViewStatic, GrowthVisualizer, WorkGrid, type GrowthVisualizerProps } from "./visuals/growth-view";
export { GROWTH_FNS, GROWTH_MAX_CELLS, GROWTH_MAX_COLS, growthCost, growthLayout, growthLog2 } from "./visuals/growth-layout";
export { GrowthTable, shortCount, type GrowthTableProps } from "./components/growth-table";
export { lineOf } from "./domain/source-lines";
