import { createRecorder, type Timeline } from "@cs/visualization";
import { automatonFrame, defineAutomaton, inputTape, runDfa, symbols, transitionKey, type AutomatonFrame, type Dfa } from "@cs/automata-shared";

export const ALPHABET = ["a", "b"];

/** The example language: strings over {a, b} with an even number of a's. */
export const inLanguage = (s: string) => [...s].filter((c) => c === "a").length % 2 === 0;

/** Every string over the alphabet up to `max` symbols, shortest first and in dictionary order within a length. */
export function shortlex(max: number): string[] {
  const out = [""];
  let layer = [""];
  for (let n = 1; n <= max; n++) {
    layer = layer.flatMap((s) => ALPHABET.map((c) => s + c));
    out.push(...layer);
  }
  return out;
}

/** An empty picture: listing strings needs no machine. */
export const NO_MACHINE = defineAutomaton([], []);

/**
 * Σ* in order, each string marked in or out of the language. A language is the set of strings marked "in".
 */
export function recordListing(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const strings = shortlex(2);
  strings.forEach((s, i) => {
    const as = [...s].filter((c) => c === "a").length;
    const inL = inLanguage(s);
    const verdict = { accepted: inL, text: inL ? "In L" : "Not in L" };
    const why = `${as} a${as === 1 ? "" : "'s"}, ${inL ? "an even number" : "an odd number"}`;
    let caption: string;
    if (i === 0) caption = `Every string over Σ = {a, b}, shortest first. Length 0: only the empty string, written ε. It has 0 a's, and 0 is even, so ε is in L.`;
    else if (s.length === 1 && s === "a") caption = `Length 1: the strings a and b. a has ${why}: not in L.`;
    else if (s.length === 2 && s === "aa") caption = `Length 2: four strings, 2 × 2. aa has ${why}: in L.`;
    else caption = `${s}: ${why}. ${inL ? "In L." : "Not in L."}`;
    rec.step(automatonFrame({ tape: { label: "String", cells: symbols(s) }, result: verdict }), caption);
  });
  rec.step(
    automatonFrame({ tape: { label: "String", cells: symbols("abba") } }),
    `It goes on forever: 8 strings of length 3, 16 of length 4, and so on. All of them together are Σ*, and L is the infinite set picked out of it: ε, b, aa, bb, aab, aba, baa, bbb, …`,
  );
  return rec.done();
}

/** A DFA that decides L: e = "an even number of a's so far", o = "odd". */
export const DFA: Dfa = {
  states: ["e", "o"],
  alphabet: ALPHABET,
  start: "e",
  accept: ["e"],
  delta: { e: { a: "o", b: "e" }, o: { a: "e", b: "o" } },
};

export const SHAPE = defineAutomaton(
  [
    { id: "e", label: "even", x: 30, y: 54, start: true, accept: true },
    { id: "o", label: "odd", x: 70, y: 54 },
  ],
  [
    { from: "e", to: "e", label: "b" },
    { from: "e", to: "o", label: "a" },
    { from: "o", to: "e", label: "a" },
    { from: "o", to: "o", label: "b" },
  ],
);

/** The DFA deciding whether `input` is in L, one symbol a step. */
export function recordDecide(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = symbols(input);
  const { path, accepted } = runDfa(DFA, cells);
  const name = (id: string) => (id === "e" ? "even" : "odd");
  rec.step(
    automatonFrame({ marks: { e: "focus" }, tape: inputTape(cells, 0) }),
    `A machine can answer the question "is this string in L?" without listing anything. It only needs to remember whether it has seen an even or an odd number of a's. Start in even: no a's yet. The input is ${input}.`,
  );
  cells.forEach((symbol, i) => {
    rec.step(
      automatonFrame({ marks: { [path[i + 1]!]: "focus" }, edgeMarks: { [transitionKey(path[i]!, path[i + 1]!)]: "focus" }, tape: inputTape(cells, i + 1) }),
      symbol === "a" ? `Read a: the count of a's flips to ${name(path[i + 1]!)}.` : `Read b: b's do not matter, stay in ${name(path[i + 1]!)}.`,
    );
  });
  const end = path.at(-1)!;
  rec.step(
    automatonFrame({ marks: { [end]: accepted ? "settled" : "focus" }, tape: inputTape(cells, cells.length), result: { accepted, text: accepted ? "In L" : "Not in L" } }),
    accepted
      ? `Done, in ${name(end)}, the accepting state: ${input} is in L. Two states decide membership for strings of any length.`
      : `Done, in ${name(end)}, not accepting: ${input} is not in L.`,
  );
  return rec.done();
}
