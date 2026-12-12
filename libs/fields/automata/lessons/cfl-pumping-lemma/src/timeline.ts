import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { SUPERSCRIPTS, automatonFrame, defineAutomaton, pumpParts, symbols, type AutomatonFrame, type PumpPart, type TapeFrame } from "@cs/automata-shared";
import { countABC, isAnBn, isAnBnCn } from "./languages";

/** Both players show strings only. */
export const NO_MACHINE = defineAutomaton([], []);

/** The tree's string: S → a S b three times deep, the last one S → a b. */
export const TREE_S = "aaabbb";
/** u v x y z, as cut by the two S's on the path: the upper makes v x y = aabb, the lower makes x = ab. */
export const TREE_PARTS: PumpPart[] = [
  { label: "u", length: 1 },
  { label: "v", length: 1, pumped: true },
  { label: "x", length: 2 },
  { label: "y", length: 1, pumped: true },
  { label: "z", length: 1 },
];

export const GAME_P = 3;
export const GAME_S = "a".repeat(GAME_P) + "b".repeat(GAME_P) + "c".repeat(GAME_P);
/** The split the opponent picks in the recorded game: vxy = abb, across the a's and the b's. */
export const GAME_PARTS: PumpPart[] = [
  { label: "u", length: 2 },
  { label: "v", length: 1, pumped: true },
  { label: "x", length: 1 },
  { label: "y", length: 1, pumped: true },
  { label: "z", length: 4 },
];

function tape(s: string, extra: Partial<TapeFrame> = {}, label = "s"): TapeFrame {
  return { label, cells: symbols(s), ...extra };
}

/** Cells outside `from`..`to` dimmed: what a subtree does not make. */
function outside(length: number, from: number, to: number): Partial<Record<number, VizMark>> {
  return Object.fromEntries(Array.from({ length }, (_, i) => i).filter((i) => i < from || i > to).map((i) => [i, "dim" as VizMark]));
}

const inL = (accepted: boolean) => ({ accepted, text: accepted ? "In L" : "Not in L" });

/**
 * Why pumping works for a grammar: walk down the parse tree of aaabbb, where S repeats on one path; the part the
 * upper S makes around the lower one (v and y) can be repeated or removed.
 *
 * Marks: dim = symbols the current S does not make; focus = the pumped parts v and y.
 */
export function recordTree(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const n = TREE_S.length;
  const subtree = (depth: number) => ({ from: depth, to: n - 1 - depth, label: "S" });

  rec.step(
    automatonFrame({ tape: tape(TREE_S, { groups: [subtree(0)] }), result: inL(true) }),
    `The grammar S → a S b | a b makes aⁿbⁿ. Its parse tree for s = ${TREE_S} has S at the root, and the root makes the whole string.`,
  );
  rec.step(
    automatonFrame({ tape: tape(TREE_S, { groups: [subtree(1)], marks: outside(n, 1, n - 2) }), result: inL(true) }),
    "The root used S → a S b: it wrote an a and a b around a second S. That S makes the middle, aabb.",
  );
  rec.step(
    automatonFrame({ tape: tape(TREE_S, { groups: [subtree(2)], marks: outside(n, 2, n - 3) }), result: inL(true) }),
    "That S used S → a S b again, around a third S that makes ab, with S → a b. One path down the tree has met S three times.",
  );
  const { groups } = pumpParts(TREE_S, TREE_PARTS, 1);
  rec.step(
    automatonFrame({ tape: tape(TREE_S, { groups }), result: inL(true) }),
    "This had to happen: a grammar has finitely many variables, so a tall enough tree repeats one on some path (the pigeonhole principle again), and a long enough string needs a tall tree. Take two S's on the path: the upper makes v x y = aabb, the lower makes x = ab, and u and z are the rest.",
  );
  for (const i of [2, 0]) {
    const pumped = pumpParts(TREE_S, TREE_PARTS, i);
    rec.step(
      automatonFrame({ tape: tape(pumped.text, { groups: pumped.groups }, `uv${SUPERSCRIPTS[i]}xy${SUPERSCRIPTS[i]}z`), result: inL(isAnBn(pumped.text)) }),
      i === 2
        ? `Both S's can make anything an S can make. Put a copy of the upper subtree where the lower one was: v and y appear twice, u v² x y² z = ${pumped.text}. Still in the language.`
        : `Or put the lower subtree where the upper one was: v and y vanish, u x z = ${pumped.text}. Still in. v and y always pump together, one on each side of x: that is the pumping lemma for context-free languages.`,
    );
  }
  return rec.done();
}

/**
 * The game for aⁿbⁿcⁿ on strings: the opponent picks p and a split, you pick s and i.
 *
 * Marks: focus = the copies of v and y; accent = the b's, the block that keeps the window from reaching both ends.
 */
export function recordGame(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const bs = Object.fromEntries(Array.from({ length: GAME_P }, (_, k) => [GAME_P + k, "accent" as VizMark]));

  rec.step(
    automatonFrame({ tape: tape(GAME_S), result: inL(true) }),
    `Suppose L = aⁿbⁿcⁿ (as many a's, then b's, then c's) were context-free. The opponent picks a pumping length, say p = ${GAME_P}. You pick s = aᵖbᵖcᵖ = ${GAME_S}.`,
  );
  rec.step(
    automatonFrame({ tape: tape(GAME_S, { marks: bs }), result: inL(true) }),
    `The opponent splits s = u v x y z with v y not empty and v x y at most p = ${GAME_P} symbols long. The b's alone are ${GAME_P} long, so a window that short can never touch an a and a c at once.`,
  );
  const { groups } = pumpParts(GAME_S, GAME_PARTS, 1);
  rec.step(
    automatonFrame({ tape: tape(GAME_S, { groups }), result: inL(true) }),
    "Say the opponent picks u = aa, v = a, x = b, y = b, z = bccc: the window v x y = abb sits across the a's and the b's.",
  );
  for (const i of [2, 0]) {
    const pumped = pumpParts(GAME_S, GAME_PARTS, i);
    rec.step(
      automatonFrame({ tape: tape(pumped.text, { groups: pumped.groups }, `uv${SUPERSCRIPTS[i]}xy${SUPERSCRIPTS[i]}z`), result: inL(isAnBnCn(pumped.text)) }),
      i === 2
        ? `You pump with i = 2: u v² x y² z = ${pumped.text}, with ${countABC(pumped.text)}. The c's fell behind: not in L.`
        : `i = 0 works too: u x z = ${pumped.text}, with ${countABC(pumped.text)}. Not in L.`,
    );
  }
  rec.step(
    automatonFrame({ tape: tape(GAME_S, { marks: bs }) }),
    "Every other split fails the same way: the window touches at most two of the three letters, so pumping changes at most two of the counts and the third is left behind. You win against any p and any split, so aⁿbⁿcⁿ is not context-free: no grammar and no pushdown automaton recognizes it.",
  );
  return rec.done();
}
