import { useId, useMemo, useState } from "react";
import { Button } from "@cs/design-system";
import { equivalent, FormulaError, parseFormula, show, TruthTableVisualizer } from "@cs/logic-shared";
import { SUGGESTIONS } from "./lesson-data";
import { comparison, recordEquivalence } from "./timeline";

/** Parses both formulas and records their comparison, or says why it cannot. */
function useComparison(left: string, right: string) {
  return useMemo(() => {
    try {
      const a = parseFormula(left);
      const b = parseFormula(right);
      return { ok: true as const, a, b, same: equivalent(a, b), shape: comparison(a, b).shape, timeline: recordEquivalence(a, b) };
    } catch (error) {
      if (error instanceof FormulaError) return { ok: false as const, error: error.message };
      if (error instanceof Error && /room for|column title/.test(error.message)) return { ok: false as const, error: "Those formulas are too big for one table: use at most 6 variables and shorter formulas." };
      throw error;
    }
  }, [left, right]);
}

const FIELD =
  "h-8 w-full rounded-control bg-surface px-2.5 text-sm text-ink ring-1 ring-line-strong ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** The reader types two formulas and checks whether they are equivalent, row by row. */
export function YourTurn() {
  const [[left, right], setPair] = useState<readonly [string, string]>(SUGGESTIONS[0]!);
  const result = useComparison(left, right);
  const leftId = useId();
  const rightId = useId();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-stage bg-surface-sunken p-5 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
            <label htmlFor={leftId}>First formula</label>
            <input id={leftId} value={left} onChange={(event) => setPair([event.target.value.slice(0, 32), right])} autoComplete="off" spellCheck={false} className={FIELD} />
          </div>
          <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
            <label htmlFor={rightId}>Second formula</label>
            <input id={rightId} value={right} onChange={(event) => setPair([left, event.target.value.slice(0, 32)])} autoComplete="off" spellCheck={false} className={FIELD} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Examples">
          <span className="text-xs font-semibold text-ink-soft">Try</span>
          {SUGGESTIONS.map((pair) => (
            <Button key={pair.join(" ≡ ")} size="sm" intent="ghost" onClick={() => setPair(pair)}>
              {pair.join(" ≡ ")}?
            </Button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="text-sm text-ink">
        {result.ok ? (
          <>
            <span className="font-semibold">{show(result.a)}</span> and <span className="font-semibold">{show(result.b)}</span> are{" "}
            <strong>{result.same ? "equivalent" : "not equivalent"}</strong>
          </>
        ) : (
          <span className="text-ink-soft">{result.error}</span>
        )}
      </p>

      {result.ok && <TruthTableVisualizer key={`${show(result.a)}≡${show(result.b)}`} label="Your two formulas, compared row by row" shape={result.shape} timeline={result.timeline} />}
    </div>
  );
}
