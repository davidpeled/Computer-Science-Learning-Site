import { useId, useMemo, useState } from "react";
import { Button, Segmented } from "@cs/design-system";
import { TreeVisualizer } from "@cs/visualization";
import { SUGGESTIONS } from "./lesson-data";
import { bracketed, evaluate, formatValue, MAX_NUMBERS, ParseError, parseWith, type Rules } from "./syntax";
import { astShape, recordEvaluate } from "./timeline";

const PRECEDENCE = [
  { value: "standard", label: "* / before + -" },
  { value: "flat", label: "All the same" },
] as const;

const GROUPING = [
  { value: "left", label: "Left to right" },
  { value: "right", label: "Right to left" },
] as const;

/** Parses with the reader's rules: the tree and its evaluation, or the reason it does not parse. */
function useParsed(input: string, rules: Rules) {
  return useMemo(() => {
    try {
      const root = parseWith(input, rules);
      return { ok: true as const, root, shape: astShape(root), timeline: recordEvaluate(root) };
    } catch (error) {
      if (error instanceof ParseError) return { ok: false as const, error: error.message };
      throw error;
    }
  }, [input, rules]);
}

/** The reader types an expression, changes how operators bind, and watches the tree change shape. */
export function YourTurn() {
  const [input, setInput] = useState<string>(SUGGESTIONS[0]);
  const [precedence, setPrecedence] = useState<Rules["precedence"]>("standard");
  const [grouping, setGrouping] = useState<Rules["grouping"]>("left");
  const rules = useMemo(() => ({ precedence, grouping }), [precedence, grouping]);
  const parsed = useParsed(input, rules);
  const inputId = useId();
  const hintId = useId();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-stage bg-surface-sunken p-5 sm:px-8">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
            <label htmlFor={inputId}>Expression</label>
            <input
              id={inputId}
              value={input}
              onChange={(event) => setInput(event.target.value.slice(0, 40))}
              autoComplete="off"
              spellCheck={false}
              aria-describedby={hintId}
              className="tabular h-8 w-60 rounded-control bg-surface px-2.5 font-mono text-sm text-ink ring-1 ring-line-strong ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            />
          </div>
          <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
            <span aria-hidden>Precedence</span>
            <Segmented aria-label="Precedence" options={PRECEDENCE} value={precedence} onValueChange={setPrecedence} />
          </div>
          <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
            <span aria-hidden>Same level groups</span>
            <Segmented aria-label="Same level groups" options={GROUPING} value={grouping} onValueChange={setGrouping} />
          </div>
        </div>
        <p id={hintId} className="text-sm text-ink-soft">
          Whole numbers, + - * / and brackets, up to {MAX_NUMBERS} numbers.
        </p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Examples">
          <span className="text-xs font-semibold text-ink-soft">Try</span>
          {SUGGESTIONS.map((example) => (
            <Button key={example} size="sm" intent="ghost" className="font-mono" onClick={() => setInput(example)}>
              {example}
            </Button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="text-sm text-ink">
        {parsed.ok ? (
          <>
            Reads as <span className="font-mono font-semibold">{bracketed(parsed.root)}</span> ={" "}
            <span className="font-mono font-semibold">{formatValue(evaluate(parsed.root))}</span>
          </>
        ) : (
          <span className="text-ink-soft">{parsed.error}</span>
        )}
      </p>

      {parsed.ok && (
        <TreeVisualizer
          key={`${bracketed(parsed.root)}:${precedence}:${grouping}`}
          label="Your expression, evaluated step by step"
          shape={parsed.shape}
          timeline={parsed.timeline}
          strip="Done"
        />
      )}
    </div>
  );
}
