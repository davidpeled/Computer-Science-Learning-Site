import { useMemo } from "react";
import { cn } from "@cs/design-system";
import { vizMarkFill, vizMarkText, type VizMark } from "../engine/marks";
import { useCurrentStep, useStepTransitionMs } from "../react/context";
import { describeGraph, edgeKey, type GraphFrame, type GraphShape } from "./graph-frame";
import { graphLayout } from "./graph-layout";

/** Stroke classes per mark. Tailwind needs literal class names here. */
const EDGE_STROKE: Record<VizMark | "idle", string> = {
  idle: "stroke-ink-muted/50",
  focus: "stroke-viz-focus",
  change: "stroke-viz-change",
  settled: "stroke-viz-settled",
  accent: "stroke-viz-accent",
  dim: "stroke-ink-muted/20",
};

export interface GraphViewProps {
  shape: GraphShape;
  /** Title of the strip of finished nodes under the graph ("Settled"). Leave out for no strip. */
  strip?: string;
  className?: string;
}

/** Renders the current step's GraphFrame as nodes joined by weighted lines. */
export function GraphView({ shape, strip, className }: GraphViewProps) {
  const { frame } = useCurrentStep<GraphFrame>();
  return <GraphViewStatic shape={shape} frame={frame} strip={strip} className={className} />;
}

/** Stateless view. Nodes never move: a step only changes colors and the small notes under nodes. */
export function GraphViewStatic({ shape, frame, strip, className }: GraphViewProps & { frame: GraphFrame }) {
  const ms = useStepTransitionMs();
  const layout = useMemo(() => graphLayout(shape.nodes, shape.edges), [shape]);
  const color = { transition: `background-color ${ms}ms ease, color ${ms}ms ease` };
  const labels = new Map(shape.nodes.map((node) => [node.id, node.label]));

  return (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      <div className="relative w-full" style={{ aspectRatio: layout.ratio }} role="img" aria-label={describeGraph(shape)}>
        <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {layout.edges.map((edge) => {
            const mark = frame.edgeMarks[edge.id];
            return (
              <line
                key={edge.id}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                className={EDGE_STROKE[mark ?? "idle"]}
                strokeWidth={mark && mark !== "dim" ? 3 : 2}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>

        {shape.edges.map((edge, index) => {
          if (edge.weight === undefined) return null;
          const line = layout.edges[index]!;
          const mark = frame.edgeMarks[edgeKey(edge.from, edge.to)];
          return (
            <span
              key={line.id}
              aria-hidden
              className={cn(
                "tabular absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-1.5 text-[0.625rem] font-semibold sm:text-xs",
                mark && mark !== "dim" ? cn(vizMarkText[mark], vizMarkFill[mark]) : "bg-surface-sunken text-ink-soft",
              )}
              style={{ left: `${line.mx}%`, top: `${line.my}%`, ...color }}
            >
              {edge.weight}
            </span>
          );
        })}

        {shape.nodes.map((node) => {
          const mark = frame.marks[node.id];
          const badge = frame.badges[node.id];
          return (
            <div key={node.id}>
              <span
                aria-hidden
                className={cn(
                  "tabular absolute flex items-center justify-center rounded-full text-xs font-semibold sm:text-sm",
                  mark ? vizMarkText[mark] : "text-ink",
                  vizMarkFill[mark ?? "idle"],
                )}
                style={{
                  left: `${node.x - layout.nodeW / 2}%`,
                  top: `${node.y - layout.nodeH / 2}%`,
                  width: `${layout.nodeW}%`,
                  height: `${layout.nodeH}%`,
                  ...color,
                }}
              >
                {node.label}
              </span>
              {badge !== undefined && (
                <span
                  aria-hidden
                  className="tabular absolute flex justify-center text-[0.625rem] font-semibold text-ink-soft sm:text-xs"
                  style={{ left: `${node.x - layout.nodeW}%`, top: `${node.y + layout.nodeH / 2}%`, width: `${layout.nodeW * 2}%` }}
                >
                  <span className="rounded-full bg-surface-sunken px-1.5">{badge}</span>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {strip !== undefined && (
        <div
          className="flex min-h-8 flex-wrap items-center gap-2"
          aria-label={`${strip}: ${frame.visited.map((id) => labels.get(id)).join(", ") || "nothing yet"}`}
          role="group"
        >
          <span aria-hidden className="text-xs font-semibold text-ink-soft">
            {strip}
          </span>
          {frame.visited.length === 0 ? (
            <span aria-hidden className="text-xs text-ink-muted">
              nothing yet
            </span>
          ) : (
            frame.visited.map((id) => {
              const mark = frame.marks[id];
              return (
                <span
                  key={id}
                  aria-hidden
                  className={cn(
                    "tabular inline-flex h-7 min-w-7 items-center justify-center rounded-control px-2 text-sm font-semibold",
                    mark ? vizMarkText[mark] : "text-ink",
                    vizMarkFill[mark ?? "idle"],
                  )}
                  style={color}
                >
                  {labels.get(id)}
                </span>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
