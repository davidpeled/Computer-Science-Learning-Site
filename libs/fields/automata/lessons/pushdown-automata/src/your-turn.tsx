import { useMemo, useState } from "react";
import { Segmented } from "@cs/design-system";
import { AutomatonVisualizer } from "@cs/automata-shared";
import { INPUTS } from "./lesson-data";
import { MACHINE, recordRun } from "./timeline";

/** The reader picks an input and plays the PDA on it. */
export function YourTurn() {
  const [input, setInput] = useState<string>(INPUTS[0]);
  const timeline = useMemo(() => recordRun(input), [input]);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
        <span aria-hidden>Input</span>
        <Segmented aria-label="Input" options={INPUTS.map((value) => ({ value, label: value }))} value={input} onValueChange={setInput} />
      </div>
      <AutomatonVisualizer key={input} label={`The PDA reading ${input}, step by step`} shape={MACHINE} timeline={timeline} />
    </div>
  );
}
