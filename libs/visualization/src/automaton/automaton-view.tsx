import { useMemo } from "react";
import { Check, X } from "lucide-react";
import { cn, type CodeLanguage } from "@cs/design-system";
import type { VizMark } from "../engine/marks";
import type { Timeline } from "../engine/timeline";
import { VisualizerRoot, useCurrentStep, useStepTransitionMs } from "../react/context";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VizLegend } from "../react/parts";
import {
  chartCellText,
  chartKey,
  describeAutomaton,
  resultText,
  transitionKey,
  type AutomatonFrame,
  type AutomatonResult,
  type AutomatonShape,
  type ChartFrame,
  type StackFrame,
  type TapeFrame,
} from "./automaton-frame";
import { AUTOMATON_RING_GAP, automatonChartSpot, automatonLayout } from "./automaton-layout";

/** Tailwind needs literal class names, so every mark's classes are spelled out. */
const STATE: Record<VizMark | "idle", string> = {
  idle: "fill-surface stroke-line-strong",
  focus: "fill-viz-focus stroke-viz-focus",
  change: "fill-viz-change stroke-viz-change",
  settled: "fill-viz-settled stroke-viz-settled",
  accent: "fill-viz-accent stroke-viz-accent",
  dim: "fill-surface stroke-line",
};
const RING: Record<VizMark | "idle", string> = {
  idle: "stroke-line-strong",
  focus: "stroke-on-viz/60",
  change: "stroke-on-viz/60",
  settled: "stroke-on-viz/60",
  accent: "stroke-accent-ink/70",
  dim: "stroke-line",
};
const STATE_TEXT: Record<VizMark | "idle", string> = {
  idle: "fill-ink",
  focus: "fill-on-viz",
  change: "fill-on-viz",
  settled: "fill-on-viz",
  accent: "fill-accent-ink",
  dim: "fill-ink-muted",
};
const ARROW: Record<VizMark | "idle", string> = {
  idle: "stroke-ink-soft fill-ink-soft",
  focus: "stroke-viz-focus fill-viz-focus",
  change: "stroke-viz-change fill-viz-change",
  settled: "stroke-viz-settled fill-viz-settled",
  accent: "stroke-viz-accent fill-viz-accent",
  dim: "stroke-ink-muted/30 fill-ink-muted/30",
};
const PILL: Record<VizMark | "idle", string> = {
  idle: "fill-surface stroke-line",
  focus: "fill-viz-focus stroke-viz-focus",
  change: "fill-viz-change stroke-viz-change",
  settled: "fill-viz-settled stroke-viz-settled",
  accent: "fill-viz-accent stroke-viz-accent",
  dim: "fill-surface stroke-line",
};
const PILL_TEXT: Record<VizMark | "idle", string> = {
  idle: "fill-ink",
  focus: "fill-on-viz",
  change: "fill-on-viz",
  settled: "fill-on-viz",
  accent: "fill-accent-ink",
  dim: "fill-ink-muted",
};
const CELL: Record<VizMark | "idle", string> = {
  idle: "bg-surface text-ink ring-line-strong",
  focus: "bg-viz-focus text-on-viz ring-viz-focus",
  change: "bg-viz-change text-on-viz ring-viz-change",
  settled: "bg-viz-settled text-on-viz ring-viz-settled",
  accent: "bg-viz-accent text-accent-ink ring-viz-accent",
  dim: "bg-surface-sunken text-ink-muted ring-line",
};
const GROUP: Record<VizMark | "idle", string> = {
  idle: "border-ink-soft text-ink-soft",
  focus: "border-viz-focus text-ink",
  change: "border-viz-change text-ink",
  settled: "border-viz-settled text-ink",
  accent: "border-viz-accent text-accent",
  dim: "border-line text-ink-muted",
};

export interface AutomatonViewProps {
  shape: AutomatonShape;
  className?: string;
}

/** Renders the current step's AutomatonFrame: the machine, then the tape and the verdict. */
export function AutomatonView({ shape, className }: AutomatonViewProps) {
  const { frame } = useCurrentStep<AutomatonFrame>();
  return <AutomatonViewStatic shape={shape} frame={frame} className={className} />;
}

/** Stateless view, usable outside a <VisualizerRoot> (a static figure). States never move: a step only fades and colors. */
export function AutomatonViewStatic({ shape, frame, className }: AutomatonViewProps & { frame: AutomatonFrame }) {
  const ms = useStepTransitionMs();
  const layout = useMemo(() => automatonLayout(shape.states, shape.transitions), [shape]);
  const fade = { transition: `opacity ${ms}ms ease, fill ${ms}ms ease, stroke ${ms}ms ease` };
  const hidden = new Set(frame.hidden);

  return (
    <div className={cn("flex w-full flex-col gap-5", className)}>
      {(shape.states.length > 0 || frame.stack) && (
        <div className="flex w-full items-end gap-5">
          {shape.states.length > 0 && (
            // The machine scales with the stage, so it never needs a scrollbar (a scrollable region would need a tab stop).
            <div className="min-w-0 flex-1">
              <svg
                role="img"
                aria-label={describeAutomaton(shape, frame)}
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                className="mx-auto h-auto w-full max-w-3xl"
              >
                {layout.starts.map((start) => (
                  <g key={start.id} className={ARROW.idle} style={{ ...fade, opacity: hidden.has(start.id) ? 0 : 1 }}>
                    <path d={start.path} fill="none" strokeWidth={2} strokeLinecap="round" />
                    <polygon points={start.head} strokeWidth={1} strokeLinejoin="round" />
                  </g>
                ))}

                {layout.edges.map((edge) => {
                  const mark = frame.edgeMarks[edge.id];
                  const gone = hidden.has(edge.id) || hidden.has(edge.from) || hidden.has(edge.to);
                  return (
                    <g key={edge.id} className={ARROW[mark ?? "idle"]} style={{ ...fade, opacity: gone ? 0 : 1 }}>
                      <path d={edge.path} fill="none" strokeWidth={mark && mark !== "dim" ? 3 : 1.75} strokeLinecap="round" style={fade} />
                      <polygon points={edge.head} strokeWidth={1} strokeLinejoin="round" style={fade} />
                    </g>
                  );
                })}

                {/* Labels after every arrow, so no line crosses a label. */}
                {shape.transitions.map((t, index) => {
                  const edge = layout.edges[index]!;
                  const mark = frame.edgeMarks[transitionKey(t.from, t.to)];
                  const gone = hidden.has(edge.id) || hidden.has(edge.from) || hidden.has(edge.to);
                  return (
                    <g key={edge.id} aria-hidden style={{ ...fade, opacity: gone ? 0 : 1 }}>
                      <rect
                        x={edge.lx - edge.lw / 2}
                        y={edge.ly - 9}
                        width={edge.lw}
                        height={18}
                        rx={9}
                        className={PILL[mark ?? "idle"]}
                        strokeWidth={1}
                        style={fade}
                      />
                      <text x={edge.lx} y={edge.ly + 4.5} textAnchor="middle" className={cn("text-[13px] font-semibold", PILL_TEXT[mark ?? "idle"])} style={fade}>
                        {t.label}
                      </text>
                    </g>
                  );
                })}

                {shape.states.map((state, index) => {
                  const spot = layout.states[index]!;
                  const mark = frame.marks[state.id];
                  const badge = frame.badges[state.id];
                  return (
                    <g key={state.id} aria-hidden style={{ ...fade, opacity: hidden.has(state.id) ? 0 : mark === "dim" ? 0.55 : 1 }}>
                      <circle cx={spot.cx} cy={spot.cy} r={layout.r} className={STATE[mark ?? "idle"]} strokeWidth={mark && mark !== "dim" ? 2.5 : 1.75} style={fade} />
                      {state.accept && (
                        <circle cx={spot.cx} cy={spot.cy} r={layout.r - AUTOMATON_RING_GAP} fill="none" className={RING[mark ?? "idle"]} strokeWidth={1.5} style={fade} />
                      )}
                      <text x={spot.cx} y={spot.cy + 5} textAnchor="middle" className={cn(state.label.length > 3 ? "text-[12px]" : "text-[14px]", "font-semibold", STATE_TEXT[mark ?? "idle"])} style={fade}>
                        {state.label}
                      </text>
                      {badge !== undefined && (
                        <g>
                          <rect
                            x={spot.bx - (spot.anchor === "start" ? 0 : spot.anchor === "end" ? 1 : 0.5) * (8 + badge.length * 6.6)}
                            y={spot.by - 8.5}
                            width={8 + badge.length * 6.6}
                            height={17}
                            rx={8.5}
                            className="fill-surface-sunken stroke-line"
                            strokeWidth={1}
                          />
                          <text
                            x={spot.bx + (spot.anchor === "start" ? 4 : spot.anchor === "end" ? -4 : 0)}
                            y={spot.by + 4}
                            textAnchor={spot.anchor}
                            className="fill-ink-soft text-[11.5px] font-semibold"
                          >
                            {badge}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
          {frame.stack && <Stack stack={frame.stack} ms={ms} />}
        </div>
      )}

      {(frame.tape || (frame.result && !frame.chart)) && (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          {frame.tape ? <Tape tape={frame.tape} ms={ms} /> : <span />}
          {frame.result && <Verdict result={frame.result} />}
        </div>
      )}

      {frame.chart && (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <Chart chart={frame.chart} ms={ms} />
          {frame.result && !frame.tape && <Verdict result={frame.result} />}
        </div>
      )}
    </div>
  );
}

/** The machine's answer, in words and with an icon: color alone never says accept or reject. */
function Verdict({ result }: { result: AutomatonResult }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1",
        result.accepted ? "bg-viz-settled text-on-viz ring-viz-settled" : "bg-surface text-ink ring-line-strong",
      )}
    >
      {result.accepted ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
      {resultText(result)}
    </span>
  );
}

/** A pushdown automaton's stack: a column of cells, the top at the top, and a floor under the bottom one. */
function Stack({ stack, ms }: { stack: StackFrame; ms: number }) {
  const color = { transition: `background-color ${ms}ms ease, color ${ms}ms ease, box-shadow ${ms}ms ease` };
  const top = stack.cells.length - 1;
  return (
    <div className="flex shrink-0 flex-col items-center gap-1.5" role="group" aria-label={stack.label ?? "Stack"}>
      <span className="text-xs font-semibold text-ink-soft">{stack.label ?? "Stack"}</span>
      <div className="flex w-12 flex-col-reverse gap-1 border-b-2 border-ink-soft pb-1">
        {stack.cells.length === 0 && (
          <span className="flex h-8 items-center justify-center rounded-control text-sm text-ink-muted ring-1 ring-line ring-inset">empty</span>
        )}
        {stack.cells.map((cell, index) => {
          const mark = stack.marks?.[index];
          return (
            <span
              key={index}
              className={cn("tabular flex h-8 items-center justify-center rounded-control text-sm font-semibold ring-1 ring-inset", CELL[mark ?? "idle"])}
              style={color}
            >
              {cell}
              {index === top && <span className="sr-only"> (top)</span>}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** The CYK table as a pyramid over the word: each cell sits over the symbols it covers. */
function Chart({ chart, ms }: { chart: ChartFrame; ms: number }) {
  const color = { transition: `background-color ${ms}ms ease, color ${ms}ms ease, box-shadow ${ms}ms ease` };
  const n = chart.word.length;
  return (
    <div className="flex min-w-0 items-start gap-3" role="group" aria-label={chart.label ?? "Table"}>
      {chart.label && <span className="mt-2 shrink-0 text-xs font-semibold text-ink-soft">{chart.label}</span>}
      <div className="overflow-x-auto pb-1">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${2 * n}, 1.75rem)` }}>
          {chart.rows.flatMap((row, index) =>
            row.map((cell, start) => {
              const len = index + 1;
              const spot = automatonChartSpot(n, len, start);
              const mark = chart.marks?.[chartKey(len, start)];
              return (
                <span
                  key={chartKey(len, start)}
                  className={cn(
                    "tabular flex h-8 items-center justify-center rounded-control px-1 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
                    cell === null ? "bg-surface-sunken ring-line" : CELL[mark ?? "idle"],
                    cell === "" && !mark && "font-normal text-ink-muted",
                  )}
                  style={{ ...color, gridColumn: `${spot.column} / span ${spot.span}`, gridRow: spot.row }}
                >
                  {cell === null ? <span className="sr-only">{chartCellText(cell)}</span> : chartCellText(cell)}
                </span>
              );
            }),
          )}
          {chart.word.map((symbol, start) => {
            const spot = automatonChartSpot(n, 0, start);
            return (
              <span
                key={`word-${start}`}
                className="flex h-6 items-center justify-center text-sm font-semibold text-ink-soft"
                style={{ gridColumn: `${spot.column} / span ${spot.span}`, gridRow: spot.row }}
              >
                {symbol}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** The input as a row of cells, the head under the next one to read, and brackets under named runs of cells. */
function Tape({ tape, ms }: { tape: TapeFrame; ms: number }) {
  const color = { transition: `background-color ${ms}ms ease, color ${ms}ms ease, box-shadow ${ms}ms ease` };
  const columns = tape.cells.length + 1;
  const done = tape.head !== undefined && tape.head >= tape.cells.length;
  return (
    <div className="flex min-w-0 items-start gap-3" role="group" aria-label={tape.label ?? "Tape"}>
      {tape.label && <span className="mt-2 shrink-0 text-xs font-semibold text-ink-soft">{tape.label}</span>}
      <div className="overflow-x-auto pb-1">
        <div className="grid gap-x-1 gap-y-1" style={{ gridTemplateColumns: `repeat(${columns}, 2rem)` }}>
          {tape.cells.length === 0 && (
            <span className="tabular col-span-1 flex h-8 items-center justify-center rounded-control text-sm text-ink-muted ring-1 ring-line ring-inset">
              ε
            </span>
          )}
          {tape.cells.map((cell, index) => {
            const mark = tape.marks?.[index];
            return (
              <span
                key={index}
                className={cn("tabular flex h-8 items-center justify-center rounded-control text-sm font-semibold ring-1 ring-inset", CELL[mark ?? "idle"])}
                style={{ ...color, gridColumn: index + 1, gridRow: 1 }}
              >
                {cell}
              </span>
            );
          })}
          {tape.head !== undefined && (
            <span
              aria-hidden
              className="flex h-4 items-start justify-center text-[0.625rem] leading-none font-semibold text-ink-soft"
              style={{ gridColumn: (done ? tape.cells.length : tape.head) + 1, gridRow: 2 }}
            >
              {done ? "end" : "▲"}
            </span>
          )}
          {(tape.groups ?? []).map((group) => (
            <span
              key={`${group.label}-${group.from}`}
              className={cn("mx-0.5 flex justify-center border-t-2 pt-0.5 text-xs font-semibold", GROUP[group.mark ?? "idle"])}
              style={{ gridColumn: `${group.from + 1} / ${group.to + 2}`, gridRow: 3 }}
            >
              {group.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface AutomatonVisualizerProps {
  shape: AutomatonShape;
  timeline: Timeline<AutomatonFrame>;
  label: string;
  code?: { source: string; lang?: CodeLanguage; label?: string };
  /**
   * Put the code beside the machine on wide screens. By default it goes under it: machines are wide and their
   * labels small, so they need the full width of the stage to stay legible.
   */
  codeBeside?: boolean;
}

/** A state machine and its tape, with narration, controls and (optionally) synced code. */
export function AutomatonVisualizer({ shape, timeline, label, code, codeBeside = false }: AutomatonVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <div className={code ? cn("grid gap-4", codeBeside && "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]") : undefined}>
        <div className="flex flex-col gap-4">
          <Stage className="flex items-center">
            <AutomatonView shape={shape} />
          </Stage>
          <StepCaption />
        </div>
        {code && <CodeTrace code={code.source} lang={code.lang} label={code.label} className="self-start" />}
      </div>
      <PlaybackControls />
      <VizLegend />
    </VisualizerRoot>
  );
}
