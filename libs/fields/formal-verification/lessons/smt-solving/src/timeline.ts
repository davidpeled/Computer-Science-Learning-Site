import { automatonFrame, createRecorder, defineAutomaton, defineTrace, traceCellKey, transitionKey, type AutomatonFrame, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { lineOf } from "@cs/formal-verification-shared";
import { CLAUSES, difference, FACTS, factsOf, not, solve, type Fact } from "./solver";
import { LOOP_SOURCE } from "./source";

export const LOOP_LINES = {
  sat: lineOf(LOOP_SOURCE, "sat(clauses)"),
  theory: lineOf(LOOP_SOURCE, "theory(chosen)"),
  values: lineOf(LOOP_SOURCE, "return answer.values"),
  learn: lineOf(LOOP_SOURCE, "clauses.push"),
} as const;

export const SOLVER_SHAPE = defineTrace({
  table: {
    label: "The facts",
    corner: "Name",
    columns: [{ id: "means", label: "means" }, { id: "chosen", label: "SAT says" }],
    rows: FACTS.map(({ id }) => ({ id, label: id })),
  },
  output: { label: "Clauses" },
});

const showClause = (clause: readonly string[]) => clause.join(" ∨ ");

/**
 * The two solvers taking turns on the printer puzzle.
 *
 * Marks: focus = the facts chosen true; change = a clash, and the clause it teaches; settled = a choice that numbers can meet.
 */
export function recordSolver(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const clauses = [...CLAUSES];
  let chosen: string[] | null = null;
  const frame = (mark?: VizMark, only?: string[]): TraceFrame => ({
    table: {
      values: FACTS.map((fact) => [fact.text, chosen ? (chosen.includes(fact.id) ? "true" : "not needed") : null]),
      cellMarks: Object.fromEntries((only ?? chosen ?? []).flatMap((id) => (mark ? [[traceCellKey(id, "chosen"), mark], ...(mark === "focus" ? [] : [[traceCellKey(id, "means"), mark]])] : []))) as Record<string, VizMark>,
    },
    output: { lines: clauses.map(showClause) },
  });
  rec.step(frame(), "Two jobs share a printer: A takes 3 minutes, B takes 2. a and b are their starting times. Either A is done before B starts (p), or B before A (q). B must start by minute 2 (r). Give each fact a letter, and what is left is a list of clauses.");
  let round = 0;
  solve(CLAUSES, (event) => {
    if (event.kind === "chosen") {
      round++;
      chosen = event.facts;
      rec.step(
        { ...frame("focus"), action: { text: "SAT solver", mark: "focus" } },
        round === 1
          ? `The SAT solver sees only letters. It makes every clause true by choosing ${event.facts.join(", ")}. It has no idea that these letters are about time.`
          : `The SAT solver chooses again. The new clause rules out p, so the first clause forces q.`,
        LOOP_LINES.sat,
      );
    } else if (event.kind === "clash") {
      const words = factsOf(event.facts).map((fact) => fact.text);
      rec.step(
        { ...frame("change", event.facts), action: { text: "number solver: impossible", mark: "change" }, verdict: { holds: false, text: "These cannot all be true" } },
        `Now the solver for numbers gets the chosen facts and forgets the clauses. If A starts at 0 or later and B waits for A, then B starts at 3 or later, not by 2. So ${words.slice(0, -1).join(", ")} and ${words.at(-1)} cannot all be true.`,
        LOOP_LINES.theory,
      );
      clauses.push(event.facts.map(not));
      rec.step(
        { ...frame(), action: { text: "learn a clause", mark: "change" }, output: { lines: clauses.map(showClause), marks: { [clauses.length - 1]: "change" } } },
        "It sends the reason back as a clause: at least one of these must be false. The SAT solver can read that, and will never make this choice again.",
        LOOP_LINES.learn,
      );
    } else if (event.kind === "values") {
      rec.step(
        { ...frame("settled"), action: { text: "number solver: possible", mark: "settled" }, verdict: { holds: true, text: `a = ${event.values.a}, b = ${event.values.b}` } },
        `This time there are numbers: B starts at minute ${event.values.b} and A at minute ${event.values.a}. Both solvers agree, so this is a solution. If the SAT solver had run out of choices, that would have been a proof that none exists.`,
        LOOP_LINES.values,
      );
    }
  });
  return rec.done();
}

/* ─────────────────────────── Inside the number solver ──────────────── */

/** An arrow from y to x with length c for every fact x - y ≤ c. */
const arrowOf = (fact: Fact) => ({ from: `v${fact.right}`, to: `v${fact.left}`, label: String(fact.most).replace("-", "−") });
const keyOf = (fact: Fact) => transitionKey(`v${fact.right}`, `v${fact.left}`);

export const DISTANCE_SHAPE = defineAutomaton(
  [
    { id: "v0", label: "0", x: 50, y: 82, badge: "below" },
    { id: "va", label: "a", x: 22, y: 24, badge: "above" },
    { id: "vb", label: "b", x: 78, y: 24, badge: "above" },
  ],
  FACTS.map(arrowOf),
);

/** The circle of facts that made the first choice impossible, and the second choice's distances. */
export function recordDifference(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const first = factsOf(["p", "r", "s", "t"]);
  const second = factsOf(["q", "r", "s", "t"]);
  const hiddenBut = (facts: readonly Fact[]) => FACTS.filter((fact) => !facts.includes(fact)).map(keyOf);
  const mark = (facts: readonly Fact[], value: VizMark) => Object.fromEntries(facts.map((fact) => [keyOf(fact), value]));
  const p = first.filter((fact) => fact.id === "p");

  rec.step(automatonFrame({ edgeMarks: mark(p, "focus"), hidden: hiddenBut(p) }), "Draw a circle for each time, and one for the number 0. The fact a+3 ≤ b says that a is at least 3 less than b. Draw it as an arrow from b to a with length −3.");
  rec.step(automatonFrame({ hidden: hiddenBut(first) }), "The other facts of the first choice become arrows too. b ≤ 2 goes from 0 to b with length 2. a ≥ 0 says that 0 is at most a, an arrow from a to 0 with length 0, and b ≥ 0 is the same for b.");
  const clash = difference(first).clash!;
  const order = [...clash.slice(clash.findIndex((fact) => fact.right === "0")), ...clash.slice(0, clash.findIndex((fact) => fact.right === "0"))];
  let total = 0;
  order.forEach((fact, index) => {
    total += fact.most;
    const done = index === order.length - 1;
    rec.step(
      automatonFrame({
        marks: { v0: "focus", ...(done ? {} : { [`v${fact.left}`]: "focus" }) },
        edgeMarks: mark(order.slice(0, index + 1), done ? "change" : "focus"),
        hidden: hiddenBut(first),
        badges: { [`v${fact.left}`]: `at most ${String(total).replace("-", "−")}`.slice(0, 10) },
        ...(done && { result: { accepted: false, text: "Impossible" } }),
      }),
      done
        ? `And back to 0, for a total of ${String(total).replace("-", "−")}. The three facts together say that 0 is at most −1. A circle with a negative total is always a contradiction like this, and the facts on it are the reason to send back.`
        : index === 0
          ? "Walk along the arrows and add up the lengths. From 0 to b: b is at most 2."
          : `From b to a: a is at most ${String(total).replace("-", "−")}.`,
    );
  });

  const { values } = difference(second);
  rec.step(automatonFrame({ hidden: hiddenBut(second) }), "Now the second choice, with b+2 ≤ a in place of a+3 ≤ b. The arrow between a and b has turned around, and has length −2. Every circle now adds up to 0 or more.");
  rec.step(
    automatonFrame({
      marks: { v0: "settled", va: "settled", vb: "settled" },
      edgeMarks: mark(second, "settled"),
      hidden: hiddenBut(second),
      badges: { va: `a = ${values!.a}`, vb: `b = ${values!.b}` },
      result: { accepted: true, text: "Possible" },
    }),
    `With no negative circle, shortest distances exist, and they are the solution: a = ${values!.a}, b = ${values!.b}. So checking facts about differences is a shortest path problem, which a computer solves quickly.`,
  );
  return rec.done();
}
