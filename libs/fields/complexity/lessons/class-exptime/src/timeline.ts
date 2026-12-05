import { createRecorder, defineGraph, edgeKey, graphFrame, type GraphFrame, type Timeline, type VizMark } from "@cs/visualization";
import { PROBLEMS, defineClassMap, lineOf, recordClassMap, type ClassMapFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  pass: lineOf(SOURCE, "while (changed)"),
  win: lineOf(SOURCE, 'result.set(p, "win")'),
  lose: lineOf(SOURCE, 'result.set(p, "lose")'),
  done: lineOf(SOURCE, "return result;"),
} as const;

/** Positions and the moves out of each, top to bottom: every move goes one row down. */
export const MOVES: Record<string, string[]> = {
  s: ["p", "q"],
  p: ["r", "t"],
  q: ["t", "u"],
  r: ["v"],
  t: ["v", "w"],
  u: ["w"],
  v: [],
  w: [],
};
const ORDER = Object.keys(MOVES);

export const GAME = defineGraph(
  [
    { id: "s", label: "S", x: 50, y: 13 },
    { id: "p", label: "P", x: 28, y: 38 },
    { id: "q", label: "Q", x: 72, y: 38 },
    { id: "r", label: "R", x: 14, y: 63 },
    { id: "t", label: "T", x: 50, y: 63 },
    { id: "u", label: "U", x: 86, y: 63 },
    { id: "v", label: "V", x: 32, y: 87 },
    { id: "w", label: "W", x: 68, y: 87 },
  ],
  ORDER.flatMap((from) => MOVES[from]!.map((to) => ({ from, to }))),
);

/** Runs the same passes as SOURCE. Returns each label in the order it was set, with the pass it was set in. */
export function solve(): { id: string; result: "win" | "lose"; pass: number }[] {
  const result = new Map<string, "win" | "lose">();
  const order: { id: string; result: "win" | "lose"; pass: number }[] = [];
  let changed = true;
  let pass = 0;
  while (changed) {
    changed = false;
    pass++;
    for (const p of ORDER) {
      if (result.has(p)) continue;
      const after = MOVES[p]!.map((q) => result.get(q));
      if (after.includes("lose")) {
        result.set(p, "win");
        order.push({ id: p, result: "win", pass });
        changed = true;
      } else if (after.every((r) => r === "win")) {
        result.set(p, "lose");
        order.push({ id: p, result: "lose", pass });
        changed = true;
      }
    }
  }
  return order;
}

/**
 * One step per position labeled. Marks: "settled" = a win for the player to move, "change" = a loss,
 * "focus" = the moves that decided the label. Badges: the label.
 */
export function recordSolve(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const frame = graphFrame();
  rec.step(
    frame,
    "A tiny game: from each position the player to move picks a move down one row, and a player with no move left has lost. Who wins from S? Label every position, from the end backward.",
    LINES.pass,
  );
  for (const { id, result, pass } of solve()) {
    const name = id.toUpperCase();
    const moves = MOVES[id]!;
    frame.marks = { ...frame.marks, [id]: result === "win" ? "settled" : "change" };
    frame.badges = { ...frame.badges, [id]: result };
    frame.visited = [...frame.visited, id];
    frame.edgeMarks = Object.fromEntries(moves.map((to) => [edgeKey(id, to), "focus" as VizMark]));
    const caption =
      moves.length === 0
        ? `Pass ${pass}: ${name} has no moves, so whoever must move there has lost.`
        : result === "win"
          ? `Pass ${pass}: from ${name} there is a move to a lost position (${moves.filter((m) => frame.badges[m] === "lose").map((m) => m.toUpperCase()).join(", ")}), so ${name} is a win.`
          : `Pass ${pass}: every move from ${name} leads to a win for the opponent, so ${name} is lost.`;
    rec.step(frame, caption, moves.length === 0 || result === "lose" ? LINES.lose : LINES.win);
  }
  frame.edgeMarks = {};
  rec.step(
    frame,
    "S is a win: move to P. The method touched every position. In chess on an n × n board the number of positions is exponential in n, and so is the work.",
    LINES.done,
  );
  return rec.done();
}

const { primes, sat, qbf, chess, go } = PROBLEMS;
export const MAP = defineClassMap([primes, sat, qbf, chess, go]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["expspace", "pspace", "np", "conp", "npc", "p", "nl", "l", "primes", "sat", "qbf"], [
    {
      show: ["exptime"],
      marks: { exptime: "accent" },
      caption: "EXPTIME: problems a program answers in 2^(n^k) steps for some fixed k. It contains everything inside it on the map: P, NP and PSPACE.",
    },
    {
      show: ["chess", "go"],
      marks: { exptime: "accent", chess: "change", go: "change" },
      caption: "Chess and Go on an n × n board are EXPTIME-complete: games can last exponentially long, and positions can repeat, so the whole position table is needed.",
    },
    {
      marks: { exptime: "accent", p: "settled", chess: "settled" },
      caption: "This wall is proven. The time hierarchy theorem shows P ≠ EXPTIME, so EXPTIME-complete problems, like these games, provably have no polynomial algorithm.",
    },
    {
      marks: { exptime: "accent", pspace: "focus", qbf: "focus" },
      caption: "Not proven: whether PSPACE ≠ EXPTIME. Games that end within polynomially many moves (like QBF) are in PSPACE; whether that really is easier is open.",
    },
  ]);
}
