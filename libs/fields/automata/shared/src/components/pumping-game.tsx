import { useState } from "react";
import { Segmented } from "@cs/design-system";
import { automatonFrame, defineAutomaton } from "../domain/automaton-frame";
import { symbols } from "../domain/machines";
import { SUPERSCRIPTS, pumpParts, type PumpPart } from "../domain/pumping";
import { AutomatonViewStatic } from "../visuals/automaton-view";

const NO_MACHINE = defineAutomaton([], []);
const PUMPS = [0, 1, 2, 3];
const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, k) => from + k);
const clamp = (value: number, options: number[]) => Math.min(Math.max(value, options[0]!), options.at(-1)!);

export interface PumpingGameProps {
  /** Which lemma: "regular" splits s = xyz with |xy| ≤ p; "context-free" splits s = uvxyz with |vxy| ≤ p. */
  kind: "regular" | "context-free";
  /** The string s the reader must split, in the language and at least p long. */
  word: string;
  /** The pumping length. */
  p: number;
  inLanguage: (s: string) => boolean;
  /** What changes when pumping, in words: "4 a's and 4 b's". */
  count: (s: string) => string;
}

/**
 * The pumping game with the reader as the opponent: they pick the split of s and how many times to pump, and
 * see whether the pumped string escapes the language. Shared by both pumping lemma lessons.
 */
export function PumpingGame({ kind, word, p, inLanguage, count }: PumpingGameProps) {
  const [picks, setPicks] = useState<Record<string, number>>(kind === "regular" ? { x: 1, y: 2, i: 2 } : { v: 1, x: 1, y: 1, start: 3, i: 2 });
  const controls: { key: string; label: string; options: number[] }[] = [];
  const pick = (key: string, label: string, options: number[]) => {
    controls.push({ key, label, options });
    return clamp(picks[key] ?? options[0]!, options);
  };

  let parts: PumpPart[];
  let name: (i: number) => string;
  if (kind === "regular") {
    const x = pick("x", "Length of x", range(0, p - 1));
    const y = pick("y", "Length of y", range(1, p - x));
    parts = [
      { label: "x", length: x },
      { label: "y", length: y, pumped: true },
      { label: "z", length: word.length - x - y },
    ];
    name = (i) => `xy${SUPERSCRIPTS[i]}z`;
  } else {
    // |vy| ≥ 1 and |vxy| ≤ p: x leaves room for a y when v is empty.
    const v = pick("v", "Length of v", range(0, p));
    const x = pick("x", "Length of x", range(0, p - v - (v === 0 ? 1 : 0)));
    const y = pick("y", "Length of y", range(v === 0 ? 1 : 0, p - v - x));
    const start = pick("start", "Where v starts", range(0, word.length - v - x - y));
    parts = [
      { label: "u", length: start },
      { label: "v", length: v, pumped: true },
      { label: "x", length: x },
      { label: "y", length: y, pumped: true },
      { label: "z", length: word.length - start - v - x - y },
    ];
    name = (i) => `uv${SUPERSCRIPTS[i]}xy${SUPERSCRIPTS[i]}z`;
  }
  const i = pick("i", "Pump i times", PUMPS);
  const { text, groups } = pumpParts(word, parts, i);
  const inL = inLanguage(text);

  return (
    <div className="flex flex-col gap-5 rounded-stage bg-surface-sunken p-5 sm:p-8">
      <div className="flex flex-wrap gap-x-8 gap-y-4">
        {controls.map(({ key, label, options }) => (
          <div key={key} className="flex flex-col gap-1.5 text-xs font-semibold text-ink-soft">
            <span aria-hidden>{label}</span>
            <Segmented
              aria-label={label}
              options={options.map((value) => ({ value: String(value), label: String(value) }))}
              value={String(clamp(picks[key] ?? options[0]!, options))}
              onValueChange={(value) => setPicks((old) => ({ ...old, [key]: Number(value) }))}
            />
          </div>
        ))}
      </div>
      <AutomatonViewStatic
        shape={NO_MACHINE}
        frame={automatonFrame({
          tape: { label: name(i), cells: symbols(text), groups },
          result: { accepted: inL, text: inL ? "In L" : "Not in L" },
        })}
      />
      <p className="text-sm text-ink" aria-live="polite">
        {i === 1
          ? "With i = 1 the string is s itself, so it is always in L. Try another i."
          : `${count(text)}: ${inL ? "in L. You escaped (this cannot happen)." : "not in L. Whatever split you pick, pumping breaks it."}`}
      </p>
    </div>
  );
}
