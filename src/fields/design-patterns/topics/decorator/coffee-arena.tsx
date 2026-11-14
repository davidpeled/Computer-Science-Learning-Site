import { useState } from "react";
import { Button, Panel, cn } from "@/design-system";
import { ADD_ONS, buildOrder, formatPrice, toggleAddOn, type AddOn } from "./coffee-order";

const NAME: Record<AddOn, string> = { milk: "Milk", sugar: "Sugar", whip: "Whip" };

/**
 * The lesson's coffee counter: tap add-ons to wrap the espresso, in the order you tap them.
 * Uses the real classes from coffee.ts. Nothing here animates: taps are high-frequency.
 */
export function CoffeeCounter() {
  // The order of this list is the order of wrapping: the first tapped is innermost.
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const order = buildOrder(addOns);

  const toggle = (addOn: AddOn) => setAddOns((current) => toggleAddOn(current, addOn));

  return (
    <Panel className="p-5 sm:p-6">
      <p className="mb-2 text-sm font-semibold text-ink">Add to your espresso, in this order</p>
      <div className="flex flex-wrap items-center gap-2">
        {ADD_ONS.map((addOn) => {
          const position = addOns.indexOf(addOn) + 1;
          return (
            <button
              key={addOn}
              type="button"
              aria-pressed={position > 0}
              onClick={() => toggle(addOn)}
              className={cn(
                "rounded-control px-3 py-1.5 text-sm font-medium outline-none ring-2 ring-inset focus-visible:outline-2 focus-visible:outline-focus",
                position > 0 ? "bg-surface text-ink ring-viz-change" : "bg-surface-sunken text-ink-muted ring-transparent",
              )}
            >
              {NAME[addOn]}
              {position > 0 && <span className="tabular ml-2 text-xs text-ink-soft">{position}</span>}
            </button>
          );
        })}
        <Button intent="ghost" onClick={() => setAddOns([])} disabled={addOns.length === 0}>
          Clear
        </Button>
      </div>

      <div aria-live="polite" className="mt-6 grid gap-3">
        <pre className="overflow-x-auto rounded-control bg-surface-sunken px-4 py-2.5 font-mono text-xs whitespace-pre-wrap text-ink-soft">
          {`drink = ${order.expression}`}
        </pre>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="rounded-control bg-surface-sunken px-4 py-2.5">
            <p className="text-xs text-ink-muted">drink.description()</p>
            <p className="mt-1 font-mono text-xs font-semibold text-ink">{order.description}</p>
          </div>
          <div className="rounded-control bg-surface-sunken px-4 py-2.5">
            <p className="text-xs text-ink-muted">drink.cost()</p>
            <p className="tabular mt-1 font-mono text-xs font-semibold text-ink">{formatPrice(order.cents)}</p>
          </div>
        </div>
      </div>
    </Panel>
  );
}
