import { useId, useMemo, useState } from "react";
import { Segmented } from "@cs/design-system";
import { AutomatonVisualizer } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { SIMULATOR_MACHINES, type SimulatorMachine } from "./machines";
import { recordSimulation } from "./timeline";

/** The longest input the simulator takes: the tape has room for 16 cells, and a machine may need a few blanks. */
export const SIMULATOR_MAX_INPUT = 10;

/** Pick a machine, type an input, and step through the run. Every change records a new run from the real machine. */
export function Simulator() {
  const [machineId, setMachineId] = useState<SimulatorMachine["id"]>(SIMULATOR_MACHINES[0]!.id);
  const machine = SIMULATOR_MACHINES.find((m) => m.id === machineId)!;
  const [input, setInput] = useState(machine.example);
  const timeline = useMemo(() => recordSimulation(machine.tm, input), [machine, input]);
  const inputId = useId();
  const hintId = useId();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-stage bg-surface-sunken p-5 sm:px-8">
        <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
          <span aria-hidden>Machine</span>
          <Segmented
            aria-label="Machine"
            options={SIMULATOR_MACHINES.map((m) => ({ value: m.id, label: m.name }))}
            value={machineId}
            onValueChange={(id) => {
              const next = SIMULATOR_MACHINES.find((m) => m.id === id)!;
              setMachineId(next.id);
              setInput(next.example);
            }}
          />
        </div>
        <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
          <label htmlFor={inputId}>Input</label>
          <input
            id={inputId}
            value={input}
            onChange={(event) => {
              const allowed = machine.tm.alphabet;
              setInput([...event.target.value].filter((c) => allowed.includes(c)).slice(0, SIMULATOR_MAX_INPUT).join(""));
            }}
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            aria-describedby={hintId}
            className="tabular h-8 w-40 rounded-control bg-surface px-2.5 font-mono text-sm text-ink ring-1 ring-line-strong ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
        </div>
        <p id={hintId} className="max-w-sm text-sm text-ink-soft">
          {machine.about} Type up to {SIMULATOR_MAX_INPUT} symbols from {machine.tm.alphabet.join(" and ")}; leave it empty for the empty string.
        </p>
      </div>
      <AutomatonVisualizer
        key={`${machine.id}:${input}`}
        label="The Turing machine simulator, step by step"
        shape={machine.shape}
        timeline={timeline}
        code={{ source: SOURCE, lang: "typescript", label: "turing-machine.ts" }}
      />
    </div>
  );
}
