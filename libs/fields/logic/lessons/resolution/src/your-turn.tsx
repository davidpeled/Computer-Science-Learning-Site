import { useState } from "react";
import { Button, ToggleChip } from "@cs/design-system";
import { showClause, type Clause } from "@cs/logic-shared";
import { PUZZLE } from "./lesson-data";
import { resolve, sameClause, whyNot } from "./resolve";

interface Entry {
  clause: Clause;
  /** How the clause got here: "given", "goal", or the two clauses it came from. */
  from: string;
}

const START: Entry[] = PUZZLE.map((clause, index) => ({ clause, from: index === PUZZLE.length - 1 ? "negated goal" : "given" }));

/** The reader picks two clauses at a time and resolves them, until the empty clause appears. */
export function YourTurn() {
  const [entries, setEntries] = useState<Entry[]>(START);
  const [picked, setPicked] = useState<number[]>([]);
  const [message, setMessage] = useState("Pick two clauses that clash.");
  const done = entries.some((entry) => entry.clause.length === 0);

  const pick = (index: number) => {
    if (done) return;
    if (picked.includes(index)) return setPicked(picked.filter((other) => other !== index));
    const next = [...picked, index];
    if (next.length < 2) return setPicked(next);
    setPicked([]);
    const [a, b] = next.map((i) => entries[i]!.clause) as [Clause, Clause];
    const reason = whyNot(a, b);
    if (reason) return setMessage(reason);
    const result = resolve(a, b)!;
    if (entries.some((entry) => sameClause(entry.clause, result.clause))) return setMessage(`They give ${showClause(result.clause)}, which is already in the list. Try another pair.`);
    setEntries([...entries, { clause: result.clause, from: `${next[0]! + 1} and ${next[1]! + 1}, on ${result.on.name}` }]);
    setMessage(
      result.clause.length === 0
        ? `□, the empty clause: the clauses contradict each other, so s follows from p ∨ q, p → s and q → s. Proved in ${entries.length - START.length + 1} steps.`
        : `Resolving on ${result.on.name} gives ${showClause(result.clause)}. Added as clause ${entries.length + 1}.`,
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-stage bg-surface-sunken p-5 sm:px-8">
        <p className="text-sm text-ink-soft">Prove s from p ∨ q, p → s and q → s. The last clause is the negated goal.</p>
        <ol className="flex flex-col gap-2" aria-label="Clauses">
          {entries.map((entry, index) => (
            <li key={index} className="flex flex-wrap items-center gap-3">
              <span className="tabular w-5 text-right text-xs font-semibold text-ink-soft">{index + 1}</span>
              <ToggleChip pressed={picked.includes(index)} onClick={() => pick(index)} disabled={done} className="min-w-20">
                {showClause(entry.clause)}
              </ToggleChip>
              <span className="text-xs text-ink-soft">{entry.from === "given" || entry.from === "negated goal" ? entry.from : `from ${entry.from}`}</span>
            </li>
          ))}
        </ol>
        <div>
          <Button size="sm" intent="ghost" onClick={() => (setEntries(START), setPicked([]), setMessage("Pick two clauses that clash."))}>
            Start over
          </Button>
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-ink">
        {message}
      </p>
    </div>
  );
}
