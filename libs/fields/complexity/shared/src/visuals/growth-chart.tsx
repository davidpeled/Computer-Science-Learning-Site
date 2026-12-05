import { useMemo } from "react";
import { cn } from "@cs/design-system";
import { useStepTransitionMs, type VizMark } from "@cs/visualization";
import type { GrowthChart, GrowthFrame } from "../domain/growth-frame";
import { growthLayout, growthTickText, growthX, growthY, type GrowthTerm } from "./growth-layout";

/** Stroke classes per curve mark. Tailwind needs literal class names here. */
const CURVE_STROKE: Record<VizMark | "idle", string> = {
  idle: "stroke-ink-muted",
  focus: "stroke-viz-focus",
  change: "stroke-viz-change",
  settled: "stroke-viz-settled",
  accent: "stroke-viz-accent",
  dim: "stroke-ink-muted/25",
};

/** Dot fills per point mark. A dot without a mark is a finished run, drawn in ink. */
const POINT_FILL: Record<VizMark | "idle", string> = {
  idle: "fill-ink",
  focus: "fill-viz-focus",
  change: "fill-viz-change",
  settled: "fill-viz-settled",
  accent: "fill-viz-accent",
  dim: "fill-ink-muted/40",
};

export interface GrowthChartViewProps {
  chart: GrowthChart;
  frame: GrowthFrame;
  className?: string;
}

/**
 * Cost against input size, as an SVG in a fixed view box so labels keep their shape at any width.
 * Curves fade in and out and change color; dots appear where runs finish. Nothing moves sideways.
 */
export function GrowthChartView({ chart, frame, className }: GrowthChartViewProps) {
  const ms = useStepTransitionMs();
  const layout = useMemo(
    () => growthLayout({ ...chart, curves: chart.curves.map((c) => ({ ...c, terms: c.terms as GrowthTerm[] })) }),
    [chart],
  );
  const fade = { transition: `opacity ${ms}ms ease, stroke ${ms}ms ease, fill ${ms}ms ease` };
  const hidden = new Set(frame.hidden);

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className={cn("mx-auto h-auto w-full max-w-xl overflow-visible", className)}
    >
      {/* Grid lines and tick labels. */}
      {layout.yTicks.map((tick) => (
        <g key={`y${tick.value}`}>
          <line x1={layout.left} x2={layout.right} y1={tick.at} y2={tick.at} className="stroke-line" strokeWidth={1} />
          <text x={layout.left - 5} y={tick.at + 3} textAnchor="end" className="tabular fill-ink-muted text-[9px]">
            {growthTickText(tick.value)}
          </text>
        </g>
      ))}
      {layout.xTicks.map((tick) => (
        <text key={`x${tick.value}`} x={tick.at} y={layout.bottom + 12} textAnchor="middle" className="tabular fill-ink-muted text-[9px]">
          {growthTickText(tick.value)}
        </text>
      ))}
      <line x1={layout.left} x2={layout.right} y1={layout.bottom} y2={layout.bottom} className="stroke-line-strong" strokeWidth={1} />
      <line x1={layout.left} x2={layout.left} y1={layout.top} y2={layout.bottom} className="stroke-line-strong" strokeWidth={1} />
      <text x={(layout.left + layout.right) / 2} y={layout.height - 3} textAnchor="middle" className="fill-ink-soft text-[10px] font-semibold">
        {chart.xLabel}
      </text>
      <text x={4} y={layout.top - 6} className="fill-ink-soft text-[10px] font-semibold">
        {chart.yLabel}
      </text>

      {/* The threshold, such as n₀. */}
      {frame.threshold && (
        <g>
          <line
            x1={growthX(chart, frame.threshold.n)}
            x2={growthX(chart, frame.threshold.n)}
            y1={layout.top}
            y2={layout.bottom}
            className="stroke-ink-soft"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
          <text x={growthX(chart, frame.threshold.n) + 3} y={layout.bottom - 4} className="fill-ink-soft text-[10px] font-semibold">
            {frame.threshold.label}
          </text>
        </g>
      )}

      {layout.curves.map((c) => {
        const mark = frame.marks[c.id];
        const strong = mark !== undefined && mark !== "dim";
        return (
          <g key={c.id} style={{ ...fade, opacity: hidden.has(c.id) ? 0 : 1 }}>
            <path
              d={c.d}
              fill="none"
              className={CURVE_STROKE[mark ?? "idle"]}
              strokeWidth={strong ? 2.75 : 1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={fade}
            />
            <text
              x={c.labelX}
              y={c.labelY}
              textAnchor={c.anchor}
              className={cn("text-[10px]", strong ? "fill-ink font-bold" : mark === "dim" ? "fill-ink-muted" : "fill-ink-soft font-semibold")}
              style={fade}
            >
              {c.label}
            </text>
          </g>
        );
      })}

      {frame.points.map((point) => {
        const mark = frame.marks[point.id];
        return (
          <circle
            key={point.id}
            cx={growthX(chart, point.n)}
            cy={growthY(chart, point.cost)}
            r={mark && mark !== "dim" ? 4.5 : 3.5}
            className={cn(POINT_FILL[mark ?? "idle"], "stroke-surface-sunken")}
            strokeWidth={1.5}
            style={{ ...fade, opacity: hidden.has(point.id) ? 0 : 1 }}
          />
        );
      })}
    </svg>
  );
}
