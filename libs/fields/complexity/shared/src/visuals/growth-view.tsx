import type { CodeLanguage } from "@cs/design-system";
import { cn } from "@cs/design-system";
import {
  CodeTrace,
  PlaybackControls,
  Stage,
  StepCaption,
  VisualizerRoot,
  VizLegend,
  useCurrentStep,
  useStepTransitionMs,
  vizMarkFill,
  vizMarkText,
  type Timeline,
} from "@cs/visualization";
import { describeGrowth, type GrowthChart, type GrowthFrame, type GrowthGrid } from "../domain/growth-frame";
import { GrowthChartView } from "./growth-chart";
import { growthGridCols } from "./growth-layout";

/** The cells of one run, row by row. A cell without a mark is work not done yet (or memory not used). */
export function WorkGrid({ grid, className }: { grid: GrowthGrid | undefined; className?: string }) {
  const ms = useStepTransitionMs();
  const cols = grid ? growthGridCols(grid.cells.length, grid.cols) : 1;
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <p aria-hidden className="min-h-5 text-sm font-semibold text-ink-soft">
        {grid?.title ?? " "}
      </p>
      {grid && (
        <div
          aria-hidden
          className="grid gap-1 sm:gap-1.5"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, maxWidth: `${cols * 2.5}rem` }}
        >
          {grid.cells.map((cell, index) => (
            <span
              key={index}
              className={cn(
                "tabular flex aspect-square items-center justify-center rounded-[5px] font-mono text-[0.625rem] font-semibold sm:text-xs",
                cell.mark ? vizMarkText[cell.mark] : "text-ink-soft",
                cell.mark ? vizMarkFill[cell.mark] : "bg-surface shadow-hairline",
              )}
              style={{ transition: `background-color ${ms}ms ease, color ${ms}ms ease` }}
            >
              {cell.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Stateless view, usable outside a <VisualizerRoot> (a static figure). */
export function GrowthViewStatic({
  chart,
  frame,
  withGrid,
  className,
}: {
  chart: GrowthChart;
  frame: GrowthFrame;
  /** Keep room for the grid even in steps without one, so the chart does not jump. */
  withGrid?: boolean;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={describeGrowth(chart, frame)}
      className={cn("grid w-full items-center gap-6", withGrid && "sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]", className)}
    >
      {withGrid && <WorkGrid grid={frame.grid} />}
      <GrowthChartView chart={chart} frame={frame} />
    </div>
  );
}

export interface GrowthVisualizerProps {
  chart: GrowthChart;
  timeline: Timeline<GrowthFrame>;
  label: string;
  code?: { source: string; lang?: CodeLanguage; label?: string };
}

/** The standard visualization of the Complexity field: grid and chart, narration, controls and synced code. */
export function GrowthVisualizer({ chart, timeline, label, code }: GrowthVisualizerProps) {
  const withGrid = timeline.some((step) => step.frame.grid !== undefined);
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <Stage className="flex items-center">
        <GrowthView chart={chart} withGrid={withGrid} />
      </Stage>
      {/* The chart needs the full width, so the code sits under it, beside the caption it explains. */}
      <div className={code ? "grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]" : undefined}>
        <StepCaption />
        {code && <CodeTrace code={code.source} lang={code.lang} label={code.label} />}
      </div>
      <PlaybackControls />
      <VizLegend />
    </VisualizerRoot>
  );
}

/** The current step's grid and chart. */
export function GrowthView({ chart, withGrid = true, className }: { chart: GrowthChart; withGrid?: boolean; className?: string }) {
  const { frame } = useCurrentStep<GrowthFrame>();
  return <GrowthViewStatic chart={chart} frame={frame} withGrid={withGrid} className={className} />;
}
