import { useId, useMemo, useState } from "react";
import { Button } from "@cs/design-system";
import { TRACE_TAPE_MAX, TraceVisualizer } from "@cs/compilation-shared";
import { recordLexing, SHAPE } from "./timeline";

export const SUGGESTIONS = ["x1 <= y2", "while w=0", "if>=10", "then x=5"] as const;

/** The reader types a line and watches the lexer split it, or stop at a character no token starts with. */
export function YourTurn() {
  const [input, setInput] = useState<string>(SUGGESTIONS[0]);
  const timeline = useMemo(() => recordLexing(input), [input]);
  const inputId = useId();
  const hintId = useId();
  const last = timeline.at(-1)!.frame.verdict;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-stage bg-surface-sunken p-5 sm:px-8">
        <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
          <label htmlFor={inputId}>Text</label>
          <input
            id={inputId}
            value={input}
            onChange={(event) => setInput(event.target.value.slice(0, TRACE_TAPE_MAX))}
            autoComplete="off"
            spellCheck={false}
            aria-describedby={hintId}
            className="h-8 w-full max-w-md rounded-control bg-surface px-2.5 font-mono text-sm text-ink ring-1 ring-line-strong ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
        </div>
        <p id={hintId} className="text-sm text-ink-soft">
          Names, numbers, &lt; &gt; &lt;= &gt;= =, spaces, and the keywords if, then, else and while. Up to {TRACE_TAPE_MAX} characters.
        </p>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Examples">
          <span className="text-xs font-semibold text-ink-soft">Try</span>
          {SUGGESTIONS.map((example) => (
            <Button key={example} size="sm" intent="ghost" onClick={() => setInput(example)}>
              <span className="font-mono">{example}</span>
            </Button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-ink">
        {input.length === 0 ? <span className="text-ink-soft">Type some text to split.</span> : last?.text}
      </p>
      {input.length > 0 && <TraceVisualizer key={input} label="Your text through the lexer, step by step" shape={SHAPE} timeline={timeline} />}
    </div>
  );
}
