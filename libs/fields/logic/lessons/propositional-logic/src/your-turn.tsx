import { useId, useMemo, useState } from "react";
import { Button, Segmented } from "@cs/design-system";
import { treeFrame, TreeViewStatic, Stage, type VizMark } from "@cs/visualization";
import { evaluate, formulaTree, FormulaError, MAX_VARIABLES, parseFormula, show, tf, variablesOf, type Formula } from "@cs/logic-shared";
import { SUGGESTIONS } from "./lesson-data";

const VALUES = [
  { value: "T", label: "T" },
  { value: "F", label: "F" },
] as const;

/** Parses the reader's formula: the formula, or the reason it does not parse. */
function useFormula(input: string) {
  return useMemo(() => {
    try {
      const formula = parseFormula(input);
      const names = variablesOf(formula);
      if (names.length > MAX_VARIABLES) return { ok: false as const, error: `Use at most ${MAX_VARIABLES} variables, so the formula stays small enough to draw.` };
      const { shape, ids } = formulaTree(formula);
      if (shape.nodes.length > 15) return { ok: false as const, error: "That formula is too big to draw: keep it under 16 symbols." };
      return { ok: true as const, formula, names, shape, ids };
    } catch (error) {
      if (error instanceof FormulaError) return { ok: false as const, error: error.message };
      throw error;
    }
  }, [input]);
}

/** Every node's value under `env`, as T or F badges. */
function badgesFor(formula: Formula, ids: Map<Formula, string>, env: Record<string, boolean>) {
  const badges: Record<string, string> = {};
  evaluate(formula, env, (event) => {
    if (event.kind === "value") badges[ids.get(event.node)!] = tf(event.value);
  });
  return badges;
}

/** The reader types a formula and flips its variables: every node of the tree shows its value. */
export function YourTurn() {
  const [input, setInput] = useState<string>(SUGGESTIONS[0]);
  const [values, setValues] = useState<Record<string, boolean>>({ admin: false, owner: true, locked: false });
  const parsed = useFormula(input);
  const inputId = useId();
  const hintId = useId();

  const env = parsed.ok ? Object.fromEntries(parsed.names.map((name) => [name, values[name] ?? false])) : {};
  const result = parsed.ok ? evaluate(parsed.formula, env) : false;
  const frame = parsed.ok
    ? treeFrame({ badges: badgesFor(parsed.formula, parsed.ids, env), marks: { [parsed.ids.get(parsed.formula)!]: (result ? "settled" : "change") as VizMark } })
    : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-stage bg-surface-sunken p-5 sm:px-8">
        <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
          <label htmlFor={inputId}>Formula</label>
          <input
            id={inputId}
            value={input}
            onChange={(event) => setInput(event.target.value.slice(0, 48))}
            autoComplete="off"
            spellCheck={false}
            aria-describedby={hintId}
            className="h-8 w-full max-w-md rounded-control bg-surface px-2.5 text-sm text-ink ring-1 ring-line-strong ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
        </div>
        <p id={hintId} className="text-sm text-ink-soft">
          Short names for variables, and ¬ ∧ ∨ → ↔ or their ASCII forms ! &amp; | -&gt; &lt;-&gt;. Up to {MAX_VARIABLES} variables.
        </p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Examples">
          <span className="text-xs font-semibold text-ink-soft">Try</span>
          {SUGGESTIONS.map((example) => (
            <Button key={example} size="sm" intent="ghost" onClick={() => setInput(example)}>
              {example}
            </Button>
          ))}
        </div>
        {parsed.ok && (
          <div className="flex flex-wrap gap-x-6 gap-y-3" role="group" aria-label="Variables">
            {parsed.names.map((name) => (
              <div key={name} className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
                <span aria-hidden className="text-sm text-ink">
                  {name}
                </span>
                <Segmented
                  aria-label={name}
                  options={VALUES}
                  value={env[name] ? "T" : "F"}
                  onValueChange={(value) => setValues((old) => ({ ...old, [name]: value === "T" }))}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <p aria-live="polite" className="text-sm text-ink">
        {parsed.ok ? (
          <>
            <span className="font-semibold">{show(parsed.formula)}</span> is <strong>{result ? "true" : "false"}</strong>
          </>
        ) : (
          <span className="text-ink-soft">{parsed.error}</span>
        )}
      </p>

      {parsed.ok && frame && (
        <Stage className="flex items-center">
          <TreeViewStatic shape={parsed.shape} frame={frame} className="mx-auto max-w-2xl" />
        </Stage>
      )}
    </div>
  );
}
