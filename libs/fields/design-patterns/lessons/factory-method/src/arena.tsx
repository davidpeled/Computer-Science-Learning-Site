import { useState } from "react";
import { Panel, ToggleChip } from "@cs/design-system";
import { DEALERSHIPS, dealershipName, placeOrder, type DealershipId } from "./car-order";

/**
 * The lesson's showroom: pick a dealership, and order() hands back its car.
 * Uses the real classes from cars.ts. Nothing here animates: taps are high-frequency.
 */
export function Showroom() {
  const [choice, setChoice] = useState<DealershipId>("sedan");
  const sale = placeOrder(choice);

  return (
    <Panel className="p-5 sm:p-6">
      <p className="mb-2 text-sm font-semibold text-ink">Pick a dealership</p>
      <div className="flex flex-wrap gap-2">
        {DEALERSHIPS.map((id) => (
          <ToggleChip key={id} pressed={id === choice} onClick={() => setChoice(id)}>
            {dealershipName(id)}
          </ToggleChip>
        ))}
      </div>

      <div aria-live="polite" className="mt-6 grid gap-3">
        <pre className="overflow-x-auto rounded-control bg-surface-sunken px-4 py-2.5 font-mono text-xs whitespace-pre-wrap text-ink-soft">
          {sale.expression}
        </pre>
        <div className="rounded-control bg-surface-sunken px-4 py-2.5">
          <p className="text-xs text-ink-muted">dealership.order()</p>
          <p className="mt-1 font-mono text-xs font-semibold text-ink">{sale.receipt}</p>
        </div>
        <p className="text-xs text-ink-muted">The line that is different between the choices is the first one. The call below it never changes.</p>
      </div>
    </Panel>
  );
}
