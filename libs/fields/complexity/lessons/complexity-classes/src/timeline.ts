import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_MAP_CLASSES, PROBLEMS, classMapFrame, defineClassMap, type ClassMapFrame } from "@cs/complexity-shared";

const { ureach, reach, primes, twoCol, matching, factor, graphIso, sat, clique, threeCol, taut, qbf, chess, regexEq, halting } = PROBLEMS;

/** The problems this lesson places on the map, in the order they fill their regions. */
export const MAP = defineClassMap([ureach, reach, primes, twoCol, matching, factor, graphIso, sat, clique, threeCol, taut, qbf, chess, regexEq, halting]);

/** Every class and problem on the map, so a step can say "hide all but these". */
const EVERYTHING = [...CLASS_MAP_CLASSES, ...MAP.problems.map((p) => p.id)];

/**
 * The map, built from the inside out: P first (the classes people mean by "fast"), the tiny-memory classes inside
 * it, then NP and co-NP, then the big classes around them, then the two labels that cut across: NP-complete and NP-hard.
 *
 * Marks: "accent" = the class this step adds, "focus" = the problems it adds, "settled" = a proven separation.
 */
export function record(): Timeline<ClassMapFrame> {
  const rec = createRecorder<ClassMapFrame>();
  let shown: string[] = [];
  const step = (add: string[], marks: ClassMapFrame["marks"], caption: string) => {
    shown = [...shown, ...add];
    rec.step(classMapFrame({ marks, hidden: EVERYTHING.filter((id) => !shown.includes(id)) }), caption);
  };

  step([], {}, "An empty map. Every region drawn on it will be a class: the set of all yes/no problems that can be answered within one budget of time or memory.");
  step(
    ["p", "primes", "twoCol", "matching"],
    { p: "accent", primes: "focus", twoCol: "focus", matching: "focus" },
    "P: problems some program answers in polynomial time, at most n^k steps for a fixed k. Is this number prime? Can these nodes be 2-colored? Can everyone be paired up?",
  );
  step(
    ["nl", "l", "reach", "ureach"],
    { l: "accent", nl: "accent", reach: "focus", ureach: "focus" },
    "Inside P, two classes that budget memory instead of time: L answers with about log n bits of scratch memory, NL may also guess. Reachability in a road network sits here.",
  );
  step(
    ["np", "sat", "clique", "graphIso"],
    { np: "accent", sat: "focus", clique: "focus", graphIso: "focus" },
    "NP: problems whose yes answers come with a proof that can be checked in polynomial time. A satisfying setting of a formula is easy to check, even if it was hard to find.",
  );
  step(
    ["conp", "taut", "factor"],
    { conp: "accent", taut: "focus", factor: "focus" },
    "co-NP: problems whose no answers can be checked quickly. P lies in both NP and co-NP; factoring is in both too, and nobody knows a fast way to do it.",
  );
  step(
    ["pspace", "qbf"],
    { pspace: "accent", qbf: "focus" },
    "PSPACE: problems a program answers with a polynomial amount of memory, however long it takes. Formulas with 'for all' and 'exists', and many two-player games, sit here.",
  );
  step(
    ["exptime", "chess"],
    { exptime: "accent", chess: "focus" },
    "EXPTIME: exponential time, 2^(n^k) steps. Deciding who wins chess on an n × n board needs that much.",
  );
  step(
    ["expspace", "regexEq"],
    { expspace: "accent", regexEq: "focus" },
    "EXPSPACE: exponential memory. Comparing two regular expressions that may square a part of themselves needs that much.",
  );
  step(
    ["npc", "threeCol"],
    { npc: "accent", sat: "focus", clique: "focus", threeCol: "focus" },
    "NP-complete: the problems in NP that every other NP problem can be translated into. Solve one of them fast and you solve all of NP fast.",
  );
  step(
    ["nphard", "halting"],
    { nphard: "accent", qbf: "focus", chess: "focus", regexEq: "focus", halting: "focus" },
    "NP-hard: at least as hard as everything in NP, whether or not the problem is in NP itself. The band runs out of every class, all the way to the halting problem, which no program can answer.",
  );
  step(
    [],
    { p: "settled", exptime: "settled", l: "settled", pspace: "settled" },
    "Only a few walls are proven: P ≠ EXPTIME and L ≠ PSPACE (and NL ≠ PSPACE, PSPACE ≠ EXPSPACE). Every other line on this map is what most researchers expect, and still open.",
  );
  return rec.done();
}
