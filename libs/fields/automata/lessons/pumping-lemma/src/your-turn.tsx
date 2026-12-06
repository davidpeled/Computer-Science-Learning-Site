import { useState } from "react";
import { Segmented } from "@cs/design-system";
import { AutomatonViewStatic, automatonFrame, symbols, type TapeGroup } from "@cs/automata-shared";
import { isAnBn, pump } from "./pumping";
import { GAME_P, GAME_S, NO_MACHINE } from "./timeline";

const options = (values: number[]) => values.map((value) => ({ value: String(value), label: String(value) }));

/** You play the opponent: pick the split of s = aᵖbᵖ and how many times to pump, and see whether you escape. */
export function YourTurn() {
  const [x, setX] = useState(1);
  const [y, setY] = useState(2);
  const [i, setI] = useState(2);
  const maxY = GAME_P - x;
  const yLength = Math.min(y, maxY);
  const pumped = pump(GAME_S, { x, y: yLength }, i);
  const zLength = GAME_S.length - x - yLength;

  const groups: TapeGroup[] = [];
  if (x) groups.push({ from: 0, to: x - 1, label: "x" });
  for (let k = 0; k < i; k++) groups.push({ from: x + k * yLength, to: x + (k + 1) * yLength - 1, label: "y", mark: "focus" });
  if (zLength) groups.push({ from: x + i * yLength, to: x + i * yLength + zLength - 1, label: "z" });
  const inL = isAnBn(pumped);
  const as = [...pumped].filter((c) => c === "a").length;

  return (
    <div className="flex flex-col gap-5 rounded-stage bg-surface-sunken p-5 sm:p-8">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
          <span aria-hidden>Length of x</span>
          <Segmented aria-label="Length of x" options={options([0, 1, 2, 3])} value={String(x)} onValueChange={(v) => setX(Number(v))} />
        </div>
        <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
          <span aria-hidden>Length of y</span>
          <Segmented
            aria-label="Length of y"
            options={options(Array.from({ length: maxY }, (_, k) => k + 1))}
            value={String(yLength)}
            onValueChange={(v) => setY(Number(v))}
          />
        </div>
        <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
          <span aria-hidden>Pump i times</span>
          <Segmented aria-label="Pump i times" options={options([0, 1, 2, 3])} value={String(i)} onValueChange={(v) => setI(Number(v))} />
        </div>
      </div>
      <AutomatonViewStatic
        shape={NO_MACHINE}
        frame={automatonFrame({
          tape: { label: `xy${["⁰", "¹", "²", "³"][i]}z`, cells: symbols(pumped), groups },
          result: { accepted: inL, text: inL ? "In L" : "Not in L" },
        })}
      />
      <p className="text-sm text-ink" aria-live="polite">
        {i === 1
          ? "With i = 1 the string is s itself, so it is always in L. Try another i."
          : `${as} a's and ${GAME_P} b's: ${inL ? "in L. You escaped (this cannot happen)." : "not in L. Whatever split you pick, pumping breaks it."}`}
      </p>
    </div>
  );
}
