import { useMemo, useState } from "react";
import { Segmented } from "@cs/design-system";
import { showClauses } from "@cs/logic-shared";
import { DpllVisualizer } from "./dpll-view";
import { ORDERS, PUZZLE } from "./lesson-data";
import { recordDpll } from "./timeline";

type Order = (typeof ORDERS)[number]["value"];

/** The reader picks the order DPLL branches in, and sees how much searching each one takes. */
export function YourTurn() {
  const [order, setOrder] = useState<Order>(ORDERS[0].value);
  const run = useMemo(() => recordDpll(PUZZLE, order.split("")), [order]);
  const guesses = run.timeline.filter((step) => step.caption.startsWith("No clause forces") || step.caption.startsWith("Try the other")).length;
  const conflicts = run.timeline.filter((step) => step.caption.startsWith("Conflict")).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-stage bg-surface-sunken p-5 sm:px-8">
        <p className="text-sm text-ink">{showClauses(PUZZLE)}</p>
        <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
          <span aria-hidden>Branch on</span>
          <Segmented aria-label="Branch on" options={ORDERS} value={order} onValueChange={setOrder} />
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-ink">
        {guesses} {guesses === 1 ? "guess" : "guesses"}, {conflicts} {conflicts === 1 ? "conflict" : "conflicts"}, {run.timeline.length} steps
      </p>
      <DpllVisualizer key={order} run={run} label="DPLL on the puzzle, in the order you picked" />
    </div>
  );
}
