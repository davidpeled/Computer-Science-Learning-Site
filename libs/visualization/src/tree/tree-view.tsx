import { useMemo } from "react";
import { cn } from "@cs/design-system";
import { vizMarkFill, vizMarkText, type VizMark } from "../engine/marks";
import { useCurrentStep, useStepTransitionMs } from "../react/context";
import { describeTree, shownLabel, type TreeFrame, type TreeShape } from "./tree-frame";
import { treeEdgeMark, treeLayout } from "./tree-layout";

/** Stroke classes per mark. Tailwind needs literal class names here. */
const EDGE_STROKE: Record<VizMark | "idle", string> = {
  idle: "stroke-ink-muted/50",
  focus: "stroke-viz-focus",
  change: "stroke-viz-change",
  settled: "stroke-viz-settled",
  accent: "stroke-viz-accent",
  dim: "stroke-ink-muted/20",
};

export interface TreeViewProps {
  shape: TreeShape;
  /** Title of the strip of visited nodes under the tree ("Visited", "Path"). Leave out for no strip. */
  strip?: string;
  className?: string;
}

/** Renders the current step's TreeFrame as a tree of nodes joined by lines. */
export function TreeView({ shape, strip, className }: TreeViewProps) {
  const { frame } = useCurrentStep<TreeFrame>();
  return <TreeViewStatic shape={shape} frame={frame} strip={strip} className={className} />;
}

/**
 * Stateless view. Nodes never move: they sit where the whole shape puts them, and a step only changes
 * color, opacity and the small notes under them. Pass `onSelect` to make every node a button.
 */
export function TreeViewStatic({
  shape,
  frame,
  strip,
  onSelect,
  className,
}: TreeViewProps & { frame: TreeFrame; onSelect?: (id: string) => void }) {
  const ms = useStepTransitionMs();
  const layout = useMemo(() => treeLayout(shape.nodes, shape.kind === "binary-tree"), [shape]);
  const hidden = new Set(frame.hidden);
  const fade = { transition: `opacity ${ms}ms var(--ease-out)` };
  const color = { transition: `background-color ${ms}ms ease, color ${ms}ms ease` };

  return (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      <div
        className="relative w-full"
        style={{ aspectRatio: layout.ratio }}
        role={onSelect ? "group" : "img"}
        aria-label={describeTree(shape, frame.hidden, frame.labels)}
      >
        <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {layout.edges.map((edge) => {
            // tree-layout.ts has no imports, so it returns a plain string; it only ever returns a mark name.
            const mark = treeEdgeMark(frame.marks[edge.from], frame.marks[edge.to]) as VizMark | null;
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                className={EDGE_STROKE[mark ?? "idle"]}
                strokeWidth={mark && mark !== "dim" ? 3 : 2}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={{ ...fade, opacity: hidden.has(edge.from) || hidden.has(edge.to) ? 0 : 1 }}
              />
            );
          })}
        </svg>

        {shape.nodes.map((node) => {
          const spot = layout.spots[node.id]!;
          const mark = frame.marks[node.id];
          const badge = frame.badges[node.id];
          const gone = hidden.has(node.id);
          const text = shownLabel(shape, frame, node.id);
          const body = cn(
            "tabular flex size-full items-center justify-center text-xs font-semibold sm:text-sm",
            layout.round ? "rounded-full" : "rounded-control",
            mark ? vizMarkText[mark] : "text-ink",
            vizMarkFill[mark ?? "idle"],
            onSelect && "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          );
          return (
            <div key={node.id}>
              <div
                className="absolute"
                style={{
                  left: `${spot.x - layout.nodeW / 2}%`,
                  top: `${spot.y - layout.nodeH / 2}%`,
                  width: `${layout.nodeW}%`,
                  height: `${layout.nodeH}%`,
                  opacity: gone ? 0 : 1,
                  pointerEvents: gone ? "none" : undefined,
                  ...fade,
                }}
              >
                {onSelect ? (
                  <button type="button" className={body} style={color} onClick={() => onSelect(node.id)} aria-pressed={mark === "focus"} aria-label={text}>
                    {text}
                  </button>
                ) : (
                  <span aria-hidden className={body} style={color}>
                    {text}
                  </span>
                )}
              </div>
              {badge !== undefined && (
                <span
                  aria-hidden
                  className="tabular absolute flex justify-center text-[0.625rem] font-semibold text-ink-soft sm:text-xs"
                  style={{
                    left: `${spot.x - layout.nodeW}%`,
                    top: `${spot.y + layout.nodeH / 2}%`,
                    width: `${layout.nodeW * 2}%`,
                    opacity: gone ? 0 : 1,
                    ...fade,
                  }}
                >
                  <span className="rounded-full bg-surface-sunken px-1.5">{badge}</span>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {strip !== undefined && (
        <div className="flex min-h-8 flex-wrap items-center gap-2" aria-label={`${strip}: ${frame.visited.map((id) => shownLabel(shape, frame, id)).join(", ") || "nothing yet"}`} role="group">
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
                  {shownLabel(shape, frame, id)}
                </span>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
