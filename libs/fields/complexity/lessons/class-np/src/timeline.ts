import { createRecorder, defineGraph, edgeKey, graphFrame, type GraphFrame, type Timeline } from "@cs/visualization";
import { PROBLEMS, defineClassMap, lineOf, recordClassMap, type ClassMapFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  loop: lineOf(SOURCE, "for (const [a, b] of roads)"),
  compare: lineOf(SOURCE, "colorOf.get(a) === colorOf.get(b)"),
  yes: lineOf(SOURCE, "return true;"),
} as const;

export const MAP_GRAPH = defineGraph(
  [
    { id: "a", label: "A", x: 12, y: 30 },
    { id: "b", label: "B", x: 50, y: 14 },
    { id: "c", label: "C", x: 88, y: 30 },
    { id: "d", label: "D", x: 12, y: 80 },
    { id: "e", label: "E", x: 50, y: 62 },
    { id: "f", label: "F", x: 88, y: 80 },
  ],
  [
    { from: "a", to: "b" },
    { from: "b", to: "c" },
    { from: "a", to: "d" },
    { from: "c", to: "f" },
    { from: "d", to: "e" },
    { from: "e", to: "f" },
    { from: "b", to: "e" },
    { from: "a", to: "e" },
    { from: "c", to: "e" },
  ],
);

/** The certificate: the coloring someone hands us along with the claim "yes, it can be 3-colored". */
export const CERTIFICATE: Record<string, "red" | "green" | "blue"> = { a: "red", b: "green", c: "red", d: "green", e: "blue", f: "green" };

/** Runs the same check as SOURCE. Returns the roads it compared, in order, and the verdict. */
export function check(colorOf: Record<string, string>): { compared: string[]; ok: boolean } {
  const compared: string[] = [];
  for (const { from, to } of MAP_GRAPH.edges) {
    compared.push(edgeKey(from, to));
    if (colorOf[from] === colorOf[to]) return { compared, ok: false };
  }
  return { compared, ok: true };
}

/**
 * One step per road compared. Marks: "focus" = the road and its two ends being compared, "settled" = roads already
 * checked. Badges: the colors in the certificate.
 */
export function recordCheck(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const frame = graphFrame({ badges: { ...CERTIFICATE } });
  rec.step(
    frame,
    "Someone claims this map can be 3-colored and hands over a coloring as proof. Finding one might take up to 3⁶ = 729 tries. Checking this one takes a single pass over the roads.",
    LINES.loop,
  );
  const { compared, ok } = check(CERTIFICATE);
  const done: Record<string, "settled"> = {};
  for (const key of compared) {
    const [from, to] = key.split("-") as [string, string];
    frame.edgeMarks = { ...done, [key]: "focus" };
    frame.marks = { [from]: "focus", [to]: "focus" };
    rec.step(frame, `${from.toUpperCase()} is ${CERTIFICATE[from]}, ${to.toUpperCase()} is ${CERTIFICATE[to]}: different, fine.`, LINES.compare);
    done[key] = "settled";
  }
  frame.edgeMarks = done;
  frame.marks = Object.fromEntries(MAP_GRAPH.nodes.map((n) => [n.id, "settled" as const]));
  rec.step(
    frame,
    ok
      ? `All ${compared.length} roads checked, no clash: the proof holds. ${compared.length} comparisons for ${compared.length} roads, polynomial time. That is what puts 3-coloring in NP.`
      : "A clash: the proof is wrong.",
    LINES.yes,
  );
  return rec.done();
}

const { primes, twoCol, factor, graphIso, sat, threeCol, clique, hamCycle, taut } = PROBLEMS;
export const MAP = defineClassMap([primes, twoCol, factor, graphIso, sat, threeCol, clique, hamCycle, taut]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["pspace"], [
    {
      show: ["np", "threeCol", "sat", "clique", "hamCycle"],
      marks: { np: "accent", threeCol: "focus", sat: "focus", clique: "focus", hamCycle: "focus" },
      caption: "NP: every yes/no problem whose yes answers have a proof (a certificate) that a program checks in polynomial time. A coloring, a satisfying setting, a clique, a round trip.",
    },
    {
      show: ["p", "primes", "twoCol"],
      marks: { np: "accent", p: "settled", primes: "focus", twoCol: "focus" },
      caption: "Everything in P is in NP: a program that can find the answer needs no proof at all, it just solves the problem again.",
    },
    {
      show: ["graphIso"],
      marks: { np: "accent", graphIso: "focus" },
      caption: "Some NP problems are neither known to be in P nor known to be among the hardest. Graph isomorphism is the best known example.",
    },
    {
      show: ["conp", "taut", "factor"],
      marks: { np: "accent", conp: "focus", taut: "focus", factor: "focus" },
      caption: "NP is lopsided: it only promises proofs of yes. Problems with short proofs of no form co-NP, the mirror image. Factoring has both kinds.",
    },
    {
      show: ["npc"],
      marks: { np: "accent", npc: "change", sat: "change", threeCol: "change", clique: "change", hamCycle: "change" },
      caption: "Inside NP sit the NP-complete problems, the hardest of them all. If any one of them is in P, then P = NP. Nobody knows, and most people bet against it.",
    },
  ]);
}
