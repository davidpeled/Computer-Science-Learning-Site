import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { Check, X } from "lucide-react";
import { cn, type CodeLanguage } from "@cs/design-system";
import type { VizMark } from "../engine/marks";
import type { Timeline } from "../engine/timeline";
import { VisualizerRoot, useCurrentStep, useStepTransitionMs } from "../react/context";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VizLegend } from "../react/parts";
import type { TraceAction, TraceFrame, TraceInputFrame, TraceOutputFrame, TraceShape, TraceStackFrame, TraceTableFrame, TraceTableShape, TraceVerdict } from "./trace-frame";
import { traceCellKey, traceCellSpoken, traceScrollLeft } from "./trace-layout";

/** Tailwind needs literal class names, so every mark's classes are spelled out. */
const CELL: Record<VizMark | "idle", string> = {
  idle: "bg-surface text-ink ring-line-strong",
  focus: "bg-viz-focus text-on-viz ring-viz-focus",
  change: "bg-viz-change text-on-viz ring-viz-change",
  settled: "bg-viz-settled text-on-viz ring-viz-settled",
  accent: "bg-viz-accent text-accent-ink ring-viz-accent",
  // Out of play: no fill, muted text. Not faded with opacity, so it still meets text contrast.
  dim: "bg-transparent text-ink-muted ring-line",
};
const HEAD: Record<VizMark | "idle", string> = {
  idle: "text-ink-soft",
  focus: "bg-viz-focus text-on-viz",
  change: "bg-viz-change text-on-viz",
  settled: "bg-viz-settled text-on-viz",
  accent: "bg-viz-accent text-accent-ink",
  dim: "text-ink-muted",
};
const GROUP: Record<VizMark | "idle", string> = {
  idle: "border-line-strong text-ink-soft",
  focus: "border-viz-focus text-ink",
  change: "border-viz-change text-ink",
  settled: "border-viz-settled text-ink",
  accent: "border-viz-accent text-ink",
  dim: "border-line text-ink-muted",
};
const LINE: Record<VizMark | "idle", string> = {
  idle: "text-ink",
  focus: "bg-viz-focus text-on-viz",
  change: "bg-viz-change text-on-viz",
  settled: "bg-viz-settled text-on-viz",
  accent: "bg-viz-accent text-accent-ink",
  dim: "text-ink-muted",
};

export interface TraceViewProps {
  shape: TraceShape;
  className?: string;
}

/** Renders the current step's TraceFrame. */
export function TraceView({ shape, className }: TraceViewProps) {
  const { frame } = useCurrentStep<TraceFrame>();
  return <TraceViewStatic shape={shape} frame={frame} className={className} />;
}

/**
 * Stateless view. The action on top, then the stack and the input in one band, then the table and the output side
 * by side, and the verdict underneath. Every part is real text (a table is a `<table>`, the output an ordered
 * list), so a screen reader reads it as it is, and marks only add color to what the words already say.
 */
export function TraceViewStatic({ shape, frame, className }: TraceViewProps & { frame: TraceFrame }) {
  const ms = useStepTransitionMs();
  const color: CSSProperties = { transition: `background-color ${ms}ms ease, color ${ms}ms ease, box-shadow ${ms}ms ease, border-color ${ms}ms ease` };
  const vertical = shape.stack?.vertical === true;
  const band = (shape.stack && !vertical) || shape.input;
  const lower = shape.table || shape.output || (shape.stack && vertical);
  return (
    // No ligatures: ">=" is two characters a lexer reads one by one, never one glyph.
    <div className={cn("flex w-full flex-col items-center gap-5 [font-variant-ligatures:none]", className)}>
      {frame.action && <Action action={frame.action} style={color} />}
      {band && (
        <div className="flex max-w-full flex-wrap items-start justify-center gap-x-10 gap-y-4">
          {shape.stack && !vertical && frame.stack && <StackRow label={shape.stack.label} stack={frame.stack} style={color} />}
          {shape.input && frame.input && <Input label={shape.input.label} input={frame.input} style={color} />}
        </div>
      )}
      {lower && (
        <div className="flex max-w-full flex-wrap items-start justify-center gap-x-8 gap-y-5">
          {shape.stack && vertical && frame.stack && <StackColumn label={shape.stack.label} stack={frame.stack} style={color} />}
          {shape.table && frame.table && <Table table={shape.table} frame={frame.table} style={color} />}
          {shape.output && frame.output && <Output label={shape.output.label} start={shape.output.start ?? 1} output={frame.output} style={color} />}
        </div>
      )}
      {frame.verdict && <Verdict verdict={frame.verdict} />}
    </div>
  );
}

/** What the pass does in this step, in words. */
function Action({ action, style }: { action: TraceAction; style: CSSProperties }) {
  return (
    <p className="flex items-center gap-2 text-sm">
      <span className="text-xs font-semibold text-ink-soft">Action</span>
      <span className={cn("rounded-control px-2.5 py-1 font-mono text-sm font-semibold ring-1 ring-inset", CELL[action.mark ?? "idle"])} style={style}>
        {action.text}
      </span>
    </p>
  );
}

/** A parser's stack, left to right with the top at the right, as in a textbook trace. */
function StackRow({ label, stack, style }: { label: string; stack: TraceStackFrame; style: CSSProperties }) {
  const top = stack.cells.length - 1;
  return (
    <div className="flex min-w-0 items-start gap-3" role="group" aria-label={label}>
      <span className="mt-2 shrink-0 text-xs font-semibold text-ink-soft">{label}</span>
      <ol className="flex max-w-full items-start gap-1 overflow-x-auto border-l-2 border-ink-soft pb-1 pl-1">
        {stack.cells.length === 0 && <li className="flex h-8 items-center px-2 text-sm text-ink-muted">empty</li>}
        {stack.cells.map((cell, index) => (
          <li
            key={index}
            className={cn(
              "tabular flex min-h-8 min-w-8 flex-col items-center justify-center rounded-control px-1.5 font-mono text-sm font-semibold whitespace-nowrap ring-1 ring-inset",
              CELL[stack.marks?.[index] ?? "idle"],
            )}
            style={style}
          >
            {cell.text}
            {cell.note && <span className="text-[0.6875rem] font-normal">{cell.note}</span>}
            {index === top && <span className="sr-only"> (top)</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A run-time stack of records, growing upwards. */
function StackColumn({ label, stack, style }: { label: string; stack: TraceStackFrame; style: CSSProperties }) {
  const top = stack.cells.length - 1;
  return (
    <div className="flex shrink-0 flex-col items-center gap-1.5" role="group" aria-label={label}>
      <span className="text-xs font-semibold text-ink-soft">{label}</span>
      <ol className="flex min-w-36 flex-col-reverse gap-1 border-b-2 border-ink-soft pb-1">
        {stack.cells.length === 0 && <li className="flex h-9 items-center justify-center text-sm text-ink-muted">empty</li>}
        {stack.cells.map((cell, index) => (
          <li
            key={index}
            className={cn("flex flex-col items-center justify-center rounded-control px-3 py-1 text-center ring-1 ring-inset", CELL[stack.marks?.[index] ?? "idle"])}
            style={style}
          >
            <span className="font-mono text-sm font-semibold">{cell.text}</span>
            {cell.note && <span className="text-xs whitespace-nowrap">{cell.note}</span>}
            {index === top && <span className="sr-only"> (top)</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The input, one symbol per cell, with the head under the next one and the lexemes bracketed underneath. */
function Input({ label, input, style }: { label: string; input: TraceInputFrame; style: CSSProperties }) {
  const done = input.head !== undefined && input.head >= input.cells.length;
  const columns = Math.max(input.cells.length, 1) + 1;
  return (
    <div className="flex min-w-0 items-start gap-3" role="group" aria-label={label}>
      <span className="mt-2 shrink-0 text-xs font-semibold text-ink-soft">{label}</span>
      <div className="max-w-full overflow-x-auto pb-1">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(2rem, auto))` }}>
          {input.cells.length === 0 && <span className="flex h-8 items-center justify-center rounded-control text-sm text-ink-muted ring-1 ring-line ring-inset">ε</span>}
          {input.cells.map((cell, index) => (
            <span
              key={index}
              className={cn(
                "tabular flex h-8 items-center justify-center rounded-control px-1.5 font-mono text-sm font-semibold whitespace-pre ring-1 ring-inset",
                CELL[input.marks?.[index] ?? "idle"],
              )}
              style={{ ...style, gridColumn: index + 1, gridRow: 1 }}
            >
              {cell === " " ? <span aria-label="space">␣</span> : cell}
            </span>
          ))}
          {input.head !== undefined && (
            <span
              aria-hidden
              className="flex h-4 items-start justify-center text-[0.625rem] leading-none font-semibold text-ink-soft"
              style={{ gridColumn: (done ? input.cells.length : input.head) + 1, gridRow: 2 }}
            >
              {done ? "end" : "▲"}
            </span>
          )}
          {(input.groups ?? []).map((group) => (
            <span
              key={`${group.from}-${group.label}`}
              className={cn("mx-0.5 flex justify-center border-t-2 pt-0.5 font-mono text-xs font-semibold", GROUP[group.mark ?? "idle"])}
              style={{ ...style, gridColumn: `${group.from + 1} / ${group.to + 2}`, gridRow: 3 }}
            >
              {group.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** A table with fixed titles: a parse table, sets per nonterminal, facts per block. */
function Table({ table, frame, style }: { table: TraceTableShape; frame: TraceTableFrame; style: CSSProperties }) {
  const scroller = useRef<HTMLDivElement>(null);
  // On a narrow screen the table scrolls. Follow the cells this step is about, sideways only, so the page stays put.
  useLayoutEffect(() => {
    const box = scroller.current;
    const rightmost = (selector: string) => [...(box?.querySelectorAll<HTMLElement>(selector) ?? [])].sort((a, b) => b.offsetLeft - a.offsetLeft)[0];
    const cell = rightmost("td[data-active='now']") ?? rightmost("td[data-active='done']");
    const title = cell?.parentElement?.querySelector<HTMLElement>("th");
    if (!box || !cell || !title) return;
    box.scrollLeft = traceScrollLeft(box.scrollLeft, box.clientWidth, title.offsetWidth, cell.offsetLeft, cell.offsetLeft + cell.offsetWidth);
  }, [frame]);
  return (
    <div className="flex max-w-full min-w-0 flex-col items-center gap-1.5">
      {table.label && <span className="text-xs font-semibold text-ink-soft">{table.label}</span>}
      <div ref={scroller} className="relative max-w-full overflow-x-auto pb-1">
        <table className="border-separate border-spacing-1 text-sm" aria-label={table.label ?? "Table"}>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-surface-sunken px-2 py-1 text-left text-xs font-semibold text-ink-soft">
                {table.corner ?? <span className="sr-only">Row</span>}
              </th>
              {table.columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className={cn("rounded-control px-2 py-1 text-center font-mono text-xs font-semibold whitespace-nowrap sm:text-sm", HEAD[frame.columnMarks?.[column.id] ?? "idle"])}
                  style={style}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => (
              <tr key={row.id}>
                <th
                  scope="row"
                  className={cn("sticky left-0 z-10 rounded-control bg-surface-sunken px-2 text-left font-mono text-xs font-semibold whitespace-nowrap sm:text-sm", HEAD[frame.rowMarks?.[row.id] ?? "idle"])}
                  style={style}
                >
                  {row.label}
                </th>
                {table.columns.map((column, c) => {
                  const value = frame.values[r]?.[c] ?? null;
                  const blank = value === null || value === "";
                  // A row's mark colors the cells that hold something: a blank cell stays blank.
                  const own = frame.cellMarks?.[traceCellKey(row.id, column.id)];
                  const mark = own ?? (blank ? undefined : frame.rowMarks?.[row.id]);
                  return (
                    <td
                      key={column.id}
                      data-active={own === "focus" || own === "change" ? "now" : own === "settled" ? "done" : undefined}
                      className={cn(
                        "tabular h-8 min-w-9 rounded-control px-2 text-center font-mono text-xs whitespace-nowrap ring-1 ring-inset sm:text-sm",
                        blank && !mark ? "bg-surface-sunken ring-line" : CELL[mark ?? "idle"],
                      )}
                      style={style}
                    >
                      {blank ? <span className="sr-only">{traceCellSpoken(value)}</span> : value}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** What the pass has produced so far, one numbered line each. */
function Output({ label, start, output, style }: { label: string; start: number; output: TraceOutputFrame; style: CSSProperties }) {
  return (
    <div className="flex min-w-48 flex-col gap-1.5" role="group" aria-label={label}>
      <span className="text-xs font-semibold text-ink-soft">{label}</span>
      <ol className="flex flex-col gap-0.5 rounded-panel bg-surface p-2 ring-1 ring-line ring-inset">
        {output.lines.length === 0 && <li className="px-1.5 py-0.5 text-sm text-ink-muted">nothing yet</li>}
        {output.lines.map((line, index) => (
          <li key={index} className={cn("flex gap-3 rounded-control px-1.5 py-0.5 font-mono text-sm whitespace-pre", LINE[output.marks?.[index] ?? "idle"])} style={style}>
            <span aria-hidden className={cn("tabular min-w-4 shrink-0 text-right", !output.marks?.[index] && "opacity-70")}>
              {index + start}
            </span>
            {line}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The answer, in words and with an icon: color alone never says yes or no. */
function Verdict({ verdict }: { verdict: TraceVerdict }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ring-1",
        verdict.holds ? "bg-viz-settled text-on-viz ring-viz-settled" : "bg-surface text-ink ring-line-strong",
      )}
    >
      {verdict.holds ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
      {verdict.text}
    </span>
  );
}

export interface TraceVisualizerProps {
  shape: TraceShape;
  timeline: Timeline<TraceFrame>;
  label: string;
  code?: { source: string; lang?: CodeLanguage; label?: string };
  /** Put the code beside the trace on wide screens. By default it goes under it, so a wide table keeps the full width. */
  codeBeside?: boolean;
}

/** A compiler pass, step by step: narration, controls and (optionally) synced code. */
export function TraceVisualizer({ shape, timeline, label, code, codeBeside = false }: TraceVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <div className={code ? cn("grid gap-4", codeBeside && "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]") : undefined}>
        <div className="flex min-w-0 flex-col gap-4">
          <Stage className="flex items-center justify-center">
            <TraceView shape={shape} />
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
