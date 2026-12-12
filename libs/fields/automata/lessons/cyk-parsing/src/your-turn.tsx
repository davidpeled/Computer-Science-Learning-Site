import { useMemo, useState } from "react";
import { Segmented } from "@cs/design-system";
import { AutomatonVisualizer } from "@cs/automata-shared";
import { WORDS } from "./lesson-data";
import { NO_MACHINE, recordParse } from "./timeline";

/** The reader picks a string of brackets and watches CYK fill its table. */
export function YourTurn() {
  const [word, setWord] = useState<string>(WORDS[0]);
  const timeline = useMemo(() => recordParse(word), [word]);
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
        <span aria-hidden>Word</span>
        <Segmented aria-label="Word" options={WORDS.map((value) => ({ value, label: value }))} value={word} onValueChange={setWord} />
      </div>
      <AutomatonVisualizer key={word} label={`CYK on ${word}, step by step`} shape={NO_MACHINE} timeline={timeline} />
    </div>
  );
}
