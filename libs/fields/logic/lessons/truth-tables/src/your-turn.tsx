import { useId, useMemo, useState } from "react";
import { Button } from "@cs/design-system";
import { FormulaError, MAX_VARIABLES, parseFormula, show, TruthTableVisualizer, variablesOf } from "@cs/logic-shared";
import { SUGGESTIONS } from "./lesson-data";
import { recordTable, tableShape, verdictOf } from "./timeline";

/** Parses the reader's formula and records its table, or says why it cannot. */
function useTable(input: string) {
  return useMemo(() => {
    try {
      const formula = parseFormula(input);
      if (variablesOf(formula).length > MAX_VARIABLES) return { ok: false as const, error: `Use at most ${MAX_VARIABLES} variables: ${MAX_VARIABLES + 1} would already need ${2 ** (MAX_VARIABLES + 1)} rows.` };
      return { ok: true as const, formula, shape: tableShape(formula), timeline: recordTable(formula), verdict: verdictOf(formula) };
    } catch (error) {
      if (error instanceof FormulaError) return { ok: false as const, error: error.message };
      if (error instanceof Error && /column title|room for/.test(error.message)) return { ok: false as const, error: "That formula is too long for a table that fits the page: try a shorter one." };
      throw error;
    }
  }, [input]);
}

/** The reader types a formula and watches its truth table fill in, ending on its verdict. */
export function YourTurn() {
  const [input, setInput] = useState<string>(SUGGESTIONS[0]);
  const parsed = useTable(input);
  const inputId = useId();
  const hintId = useId();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-stage bg-surface-sunken p-5 sm:px-8">
        <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
          <label htmlFor={inputId}>Formula</label>
          <input
            id={inputId}
            value={input}
            onChange={(event) => setInput(event.target.value.slice(0, 40))}
            autoComplete="off"
            spellCheck={false}
            aria-describedby={hintId}
            className="h-8 w-full max-w-md rounded-control bg-surface px-2.5 text-sm text-ink ring-1 ring-line-strong ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
        </div>
        <p id={hintId} className="text-sm text-ink-soft">
          Variables such as p, q, r, s, and ¬ ∧ ∨ → ↔ or ! &amp; | -&gt; &lt;-&gt;. Up to {MAX_VARIABLES} variables.
        </p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Examples">
          <span className="text-xs font-semibold text-ink-soft">Try</span>
          {SUGGESTIONS.map((example) => (
            <Button key={example} size="sm" intent="ghost" onClick={() => setInput(example)}>
              {example}
            </Button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="text-sm text-ink">
        {parsed.ok ? (
          <>
            <span className="font-semibold">{show(parsed.formula)}</span>: {parsed.verdict.text}
          </>
        ) : (
          <span className="text-ink-soft">{parsed.error}</span>
        )}
      </p>

      {parsed.ok && <TruthTableVisualizer key={show(parsed.formula)} label="The truth table of your formula, step by step" shape={parsed.shape} timeline={parsed.timeline} />}
    </div>
  );
}
