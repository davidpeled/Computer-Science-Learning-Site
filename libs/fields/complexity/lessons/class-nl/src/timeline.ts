import { createRecorder, defineGraph, edgeKey, graphFrame, type GraphFrame, type Timeline, type VizMark } from "@cs/visualization";
import { PROBLEMS, defineClassMap, lineOf, recordClassMap, type ClassMapFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  arrived: lineOf(SOURCE, "if (node === t) return true;"),
  dead: lineOf(SOURCE, "if (out.length === 0) return false;"),
  guess: lineOf(SOURCE, "node = guess(out);"),
} as const;

/** One-way roads, every one running left to right. */
export const ROADS: Record<string, string[]> = {
  s: ["a", "b"],
  a: ["c", "d"],
  b: ["d"],
  c: ["e"],
  d: ["t"],
  e: [],
  t: [],
};

export const NETWORK = defineGraph(
  [
    { id: "s", label: "S", x: 8, y: 50 },
    { id: "a", label: "A", x: 34, y: 24 },
    { id: "b", label: "B", x: 34, y: 76 },
    { id: "c", label: "C", x: 62, y: 18 },
    { id: "d", label: "D", x: 62, y: 66 },
    { id: "e", label: "E", x: 90, y: 18 },
    { id: "t", label: "T", x: 90, y: 66 },
  ],
  Object.entries(ROADS).flatMap(([from, outs]) => outs.map((to) => ({ from, to }))),
);

/** The two series of guesses the lesson plays: an unlucky one and a lucky one. */
export const UNLUCKY = ["s", "a", "c", "e"];
export const LUCKY = ["s", "a", "d", "t"];

/** Runs the same loop as SOURCE, with the guesses given in advance. Returns the walk and the verdict. */
export function walk(guesses: string[], t = "t", n = Object.keys(ROADS).length): { path: string[]; ok: boolean } {
  let node = guesses[0]!;
  const path = [node];
  for (let steps = 0; steps < n; steps++) {
    if (node === t) return { path, ok: true };
    const out = ROADS[node]!;
    if (out.length === 0) return { path, ok: false };
    const next = guesses[steps + 1];
    if (next === undefined || !out.includes(next)) throw new Error(`Guess ${next} is not a road out of ${node}.`);
    node = next;
    path.push(node);
  }
  return { path, ok: node === t };
}

/** Every s–t series of guesses that works. */
export function luckyWalks(): string[][] {
  const out: string[][] = [];
  const go = (path: string[]) => {
    const node = path.at(-1)!;
    if (node === "t") return out.push(path);
    for (const next of ROADS[node]!) go([...path, next]);
  };
  go(["s"]);
  return out;
}

/**
 * Marks: "focus" = where the walk is now (the only node in memory), "dim" = where it has been (forgotten),
 * "change" = a dead end, "settled" = arrived at t. Badges: the step counter.
 */
export function recordWalks(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const frame = graphFrame();
  frame.marks = { s: "accent", t: "accent" };
  rec.step(frame, "Every road is one-way, left to right. Is there a path from S to T? The program may only remember one node name and a step counter: about 2 log n bits.", LINES.guess);

  const play = (path: string[], ok: boolean, label: string) => {
    path.forEach((node, step) => {
      const last = step === path.length - 1;
      frame.marks = { t: "accent", ...Object.fromEntries(path.slice(0, step).map((id) => [id, "dim" as VizMark])), [node]: last ? (ok ? "settled" : "change") : "focus" };
      frame.edgeMarks = step > 0 ? { [edgeKey(path[step - 1]!, node)]: "focus" } : {};
      frame.badges = { [node]: `step ${step}` };
      const caption =
        step === 0
          ? `${label}: start at S. Memory holds "S, step 0".`
          : last && ok
            ? `Guessed ${node.toUpperCase()}: that is T. This series of guesses says yes, and one lucky series is all NL needs.`
            : last
              ? `Guessed ${node.toUpperCase()}: no road out. This series of guesses fails, but that proves nothing about other series.`
              : `Guess a road out of ${path[step - 1]!.toUpperCase()}: ${node.toUpperCase()}. Memory now holds only "${node.toUpperCase()}, step ${step}"; where it came from is forgotten.`;
      rec.step(frame, caption, step === 0 ? LINES.arrived : last ? (ok ? LINES.arrived : LINES.dead) : LINES.guess);
    });
  };
  play(UNLUCKY, false, "An unlucky series of guesses");
  play(LUCKY, true, "A lucky one");
  frame.marks = { s: "settled", a: "settled", d: "settled", t: "settled" };
  frame.edgeMarks = Object.fromEntries(LUCKY.slice(1).map((node, i) => [edgeKey(LUCKY[i]!, node), "settled" as VizMark]));
  frame.badges = {};
  rec.step(frame, "The answer is yes because a path exists, and a guessing machine would find it with log n memory. Directed reachability is NL-complete: the hardest problem in NL.", LINES.arrived);
  return rec.done();
}

const { ureach, parens, reach, twoSat, primes, sat } = PROBLEMS;
export const MAP = defineClassMap([ureach, parens, reach, twoSat, primes, sat]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["pspace", "np", "conp", "npc", "p", "l", "ureach", "parens", "primes", "sat"], [
    {
      show: ["nl", "reach", "twoSat"],
      marks: { nl: "accent", reach: "change", twoSat: "change" },
      caption: "NL: problems a guessing program answers with O(log n) memory. Directed reachability and 2-SAT are NL-complete.",
    },
    {
      marks: { nl: "accent", l: "focus", ureach: "focus", reach: "focus" },
      caption: "L ⊆ NL, and whether they are equal is open. Undirected reachability is in L, so the open question is whether one-way roads really need the guessing.",
    },
    {
      marks: { nl: "accent", p: "settled" },
      caption: "NL ⊆ P: a real program can explore the whole graph of the guesser's states, which is polynomially large, with a breadth-first search.",
    },
    {
      marks: { nl: "accent", np: "dim", sat: "dim" },
      caption: "Guessing is cheap here. Immerman and Szelepcsényi showed NL = co-NL, so 'there is no path' also has a log-space guessing proof. For NP, the same question is wide open.",
    },
  ]);
}
