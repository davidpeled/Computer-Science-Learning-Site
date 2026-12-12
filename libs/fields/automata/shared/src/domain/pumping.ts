import type { TapeGroup } from "./automaton-frame";

/**
 * Pumping a string, for both pumping lemmas: the regular one cuts s into x y z and repeats y, the context-free
 * one cuts it into u v x y z and repeats v and y together.
 */
export interface PumpPart {
  /** The name drawn under the part on the tape: "x", "y", "u". */
  label: string;
  length: number;
  /** Repeated i times when pumping. */
  pumped?: boolean;
}

/** Superscripts for the pumping exponent, 0 to 9. */
export const SUPERSCRIPTS = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"] as const;

/**
 * Cuts `s` into `parts` (in order, covering all of it), repeats the pumped ones `i` times, and returns the new
 * string with a bracket under every copy of every part. Empty parts get no bracket.
 */
export function pumpParts(s: string, parts: PumpPart[], i: number): { text: string; groups: TapeGroup[] } {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  if (total !== s.length) throw new Error(`The parts cover ${total} symbols, but the string has ${s.length}.`);
  let text = "";
  let from = 0;
  const groups: TapeGroup[] = [];
  for (const part of parts) {
    const piece = s.slice(from, from + part.length);
    from += part.length;
    const copies = part.pumped ? i : 1;
    for (let k = 0; k < copies; k++) {
      if (piece) groups.push({ from: text.length, to: text.length + piece.length - 1, label: part.label, ...(part.pumped ? { mark: "focus" as const } : {}) });
      text += piece;
    }
  }
  return { text, groups };
}
