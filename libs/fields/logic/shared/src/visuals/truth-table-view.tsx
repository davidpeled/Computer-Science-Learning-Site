import { Fragment } from "react";
import { Check, X } from "lucide-react";
import { cn, type CodeLanguage } from "@cs/design-system";
import { CodeTrace, PlaybackControls, Stage, StepCaption, VisualizerRoot, VizLegend, useCurrentStep, useStepTransitionMs, type Timeline, type VizMark } from "@cs/visualization";
import { type TruthTableFrame, type TruthTableShape, type TruthVerdict } from "../domain/truth-table-frame";
import { truthCellKey, truthCellSpoken, truthCellText } from "./truth-table-layout";

/** Tailwind needs literal class names, so every mark's classes are spelled out. */
const CELL: Record<VizMark | "idle", string> = {
  idle: "bg-surface text-ink ring-line",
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

export interface TruthTableViewProps {
  shape: TruthTableShape;
  className?: string;
}

/** Renders the current step's TruthTableFrame. */
export function TruthTableView({ shape, className }: TruthTableViewProps) {
  const { frame } = useCurrentStep<TruthTableFrame>();
  return <TruthTableViewStatic shape={shape} frame={frame} className={className} />;
}

/**
 * Stateless view: a real table, so a screen reader can move through it cell by cell. Cells never move: a
 * hidden row or column keeps its place, and a step only fills cells and changes their colors. Truth values
 * are written T and F (and read as true and false), so color is never the only signal.
 */
export function TruthTableViewStatic({ shape, frame, className }: TruthTableViewProps & { frame: TruthTableFrame }) {
  const ms = useStepTransitionMs();
  const color = { transition: `background-color ${ms}ms ease, color ${ms}ms ease, opacity ${ms}ms var(--ease-out)` };
  const hiddenColumns = new Set(frame.hiddenColumns);
  const hiddenRows = new Set(frame.hiddenRows);
  const lastInput = shape.columns.findLastIndex((column) => column.input);

  return (
    <div className={cn("flex w-full flex-col items-center gap-4", className)}>
      <div className="max-w-full overflow-x-auto">
        <table className="border-separate border-spacing-1 text-sm" aria-label={`Table with ${shape.rows} ${shape.rows === 1 ? "row" : "rows"}`}>
          <thead>
            <tr>
              {shape.columns.map((column, index) => {
                const mark = frame.columnMarks[column.id];
                return (
                  <Fragment key={column.id}>
                  <th
                    scope="col"
                    className={cn(
                      "rounded-control px-2.5 py-1.5 text-center text-xs font-semibold whitespace-nowrap sm:text-sm",
                      HEAD[mark ?? "idle"],
                      hiddenColumns.has(column.id) && "opacity-0",
                    )}
                    style={color}
                  >
                    {column.label}
                  </th>
                  {index === lastInput && <Rule head />}
                  </Fragment>
                );
              })}
              {shape.noteLabel && (
                <th scope="col" className="px-2.5 py-1.5 text-left text-xs font-semibold text-ink-soft">
                  {shape.noteLabel}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {frame.values.map((row, r) => {
              const rowHidden = hiddenRows.has(r);
              return (
                <tr key={r} className={cn(rowHidden && "opacity-0")} style={color} aria-hidden={rowHidden || undefined}>
                  {shape.columns.map((column, c) => {
                    const value = row[c];
                    const blank = value === null || value === undefined;
                    // A row's mark colors the cells that hold something: a blank cell stays blank.
                    const mark = frame.cellMarks[truthCellKey(r, column.id)] ?? (blank ? undefined : frame.rowMarks[r]);
                    const gone = hiddenColumns.has(column.id);
                    return (
                      <Fragment key={column.id}>
                      <td
                        className={cn(
                          "tabular h-8 min-w-9 rounded-control px-2 text-center font-semibold ring-1 ring-inset",
                          CELL[mark ?? "idle"],
                          value === false && !mark && "text-ink-soft",
                          gone && "opacity-0",
                        )}
                        style={color}
                        aria-hidden={gone || undefined}
                      >
                        <span aria-hidden>{truthCellText(value)}</span>
                        <span className="sr-only">{blank ? "blank" : truthCellSpoken(value)}</span>
                      </td>
                      {c === lastInput && <Rule />}
                      </Fragment>
                    );
                  })}
                  {shape.noteLabel && (
                    <td className="px-2.5 text-xs whitespace-nowrap text-ink-soft sm:text-sm">{frame.notes[r] ?? ""}</td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {frame.verdict && <Verdict verdict={frame.verdict} />}
    </div>
  );
}

/** The rule between the input columns and the computed ones: a cell of its own, hidden from screen readers. */
function Rule({ head = false }: { head?: boolean }) {
  const Cell = head ? "th" : "td";
  return <Cell aria-hidden role="presentation" className="w-0.5 bg-line-strong p-0" />;
}

/** The answer, in words and with an icon: color alone never says yes or no. */
function Verdict({ verdict }: { verdict: TruthVerdict }) {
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

export interface TruthTableVisualizerProps {
  shape: TruthTableShape;
  timeline: Timeline<TruthTableFrame>;
  label: string;
  code?: { source: string; lang?: CodeLanguage; label?: string };
  /** Put the code beside the table on wide screens. By default it goes under it, so a wide table keeps the full width. */
  codeBeside?: boolean;
}

/** A table of truth values, with narration, controls and (optionally) synced code. */
export function TruthTableVisualizer({ shape, timeline, label, code, codeBeside = false }: TruthTableVisualizerProps) {
  return (
    <VisualizerRoot timeline={timeline} label={label}>
      <div className={code ? cn("grid gap-4", codeBeside && "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]") : undefined}>
        <div className="flex flex-col gap-4">
          <Stage className="flex items-center justify-center">
            <TruthTableView shape={shape} />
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
