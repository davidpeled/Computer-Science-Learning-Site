import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { automatonFrame, defineAutomaton, inputTape, lineOf, runDfa, symbols, transitionKey, type AutomatonFrame, type Dfa } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { merge, minimize, type Groups } from "./minimize";

/** Strings over {a, b} that end in "ab", with two states too many: q3 does q0's job, and q4 does q1's. */
export const DFA: Dfa = {
  states: ["q0", "q1", "q2", "q3", "q4"],
  alphabet: ["a", "b"],
  start: "q0",
  accept: ["q2"],
  delta: {
    q0: { a: "q1", b: "q3" },
    q1: { a: "q1", b: "q2" },
    q2: { a: "q4", b: "q3" },
    q3: { a: "q4", b: "q3" },
    q4: { a: "q4", b: "q2" },
  },
};

export const SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 12, y: 48, start: true },
    { id: "q1", label: "q1", x: 38, y: 26 },
    { id: "q2", label: "q2", x: 68, y: 26, accept: true, badge: "above" },
    { id: "q3", label: "q3", x: 38, y: 70, badge: "left" },
    { id: "q4", label: "q4", x: 68, y: 70, badge: "right" },
  ],
  [
    { from: "q0", to: "q1", label: "a" },
    { from: "q0", to: "q3", label: "b" },
    { from: "q1", to: "q1", label: "a" },
    { from: "q1", to: "q2", label: "b" },
    { from: "q2", to: "q4", label: "a" },
    { from: "q2", to: "q3", label: "b" },
    { from: "q3", to: "q3", label: "b", loop: "below" },
    { from: "q3", to: "q4", label: "a" },
    { from: "q4", to: "q4", label: "a", loop: "below" },
    { from: "q4", to: "q2", label: "b" },
  ],
);

/** Groups are named by letter in the order they appear: A (not accepting), B (accepting), then each new split. */
const LETTERS = "ABCDEFGH";

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  start: [at("let groups = ["), at("dfa.states.filter((s) => !dfa.accept.includes(s)),"), at("dfa.states.filter((s) => dfa.accept.includes(s)),")],
  check: [at("for (const symbol of dfa.alphabet)"), at("const byTarget = groupBy(")],
  split: [at("if (byTarget.length > 1)"), at("groups = groups.flatMap(")],
  done: at("return groups;"),
} as const;

const braces = (states: string[]) => `{${states.join(", ")}}`;

/**
 * The refinement of the DFA above. Every step comes from an event of `minimize`. Each state's badge names its
 * group, so the groups are read in words, not in colors.
 *
 * Marks: focus = the group being checked and its arrows on the symbol; change = the states split off;
 * settled = the final groups.
 */
export function recordRefinement(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const names = new Map<string, string>();
  let next = 0;
  const nameOf = (group: string[]) => {
    const key = group.join(",");
    if (!names.has(key)) names.set(key, LETTERS[next++]!);
    return names.get(key)!;
  };
  const badges = (groups: Groups) => Object.fromEntries(groups.flatMap((g) => g.map((s) => [s, `group ${nameOf(g)}`])));

  rec.step(
    automatonFrame(),
    "This DFA accepts the strings over a and b that end in ab, with 5 states. Two states are equivalent if, from either one, exactly the same rest-of-inputs lead to acceptance. Equivalent states can be merged. Which ones are they?",
  );

  minimize(DFA, (event) => {
    if (event.kind === "start") {
      const [rest, accepting] = event.groups;
      rec.step(
        automatonFrame({ badges: badges(event.groups) }),
        `Start with what is certain: an accepting state and a non-accepting one are never equivalent, because the empty rest-of-input already tells them apart. So: group A = ${braces(rest!)}, group B = ${braces(accepting!)}.`,
        LINES.start,
      );
      return;
    }
    if (event.kind === "check") {
      const name = nameOf(event.group);
      const arrows = event.group.map((s) => transitionKey(s, DFA.delta[s]![event.symbol]!));
      const where = event.group.map((s) => `${s} → ${DFA.delta[s]![event.symbol]} (${nameOf(event.groups[event.targets[s]!]!)})`).join(", ");
      const focus = Object.fromEntries(event.group.map((s) => [s, "focus" as VizMark]));
      const edges = Object.fromEntries(arrows.map((key) => [key, "focus" as VizMark]));
      if (!event.split) {
        rec.step(
          automatonFrame({ marks: focus, edgeMarks: edges, badges: badges(event.groups) }),
          `Check group ${name} on ${event.symbol}: ${where}. Every arrow lands in the same group, so ${event.symbol} does not tell them apart.`,
          LINES.check,
        );
        return;
      }
      const parts = event.split.filter((g) => !event.groups.includes(g));
      // The first part keeps the group's letter; the others get new ones.
      names.set(parts[0]!.join(","), name);
      const moved = parts.slice(1).flat();
      const after = badges(event.split);
      rec.step(
        automatonFrame({
          marks: { ...focus, ...Object.fromEntries(moved.map((s) => [s, "change" as VizMark])) },
          edgeMarks: edges,
          badges: after,
        }),
        `Check group ${name} on ${event.symbol}: ${where}. The arrows land in different groups, so these states are not all equivalent. Split: ${parts.map((g) => `${braces(g)} (${after[g[0]!]!.replace("group ", "")})`).join(" and ")}.`,
        LINES.split,
      );
      return;
    }
    rec.step(
      automatonFrame({ marks: Object.fromEntries(DFA.states.map((s) => [s, "settled" as VizMark])), badges: badges(event.groups) }),
      `A whole round of checks without a split: every group is consistent, so it is final. ${event.groups.map((g) => `${nameOf(g)} = ${braces(g)}`).join(", ")}. q0 and q3 are equivalent, and so are q1 and q4: 5 states become 3.`,
      LINES.done,
    );
  });
  return rec.done();
}

export const GROUPS = minimize(DFA);
/** The groups by the letter the refinement gave them. */
export const GROUP_NAMES: Record<string, string> = { "q0,q3": "A", "q1,q4": "C", q2: "B" };
export const MINIMAL = merge(DFA, GROUPS, (g) => GROUP_NAMES[g.join(",")]!);

export const MINIMAL_SHAPE = defineAutomaton(
  [
    { id: "A", label: "A", x: 18, y: 46, start: true },
    { id: "C", label: "C", x: 50, y: 46 },
    { id: "B", label: "B", x: 82, y: 46, accept: true },
  ],
  [
    { from: "A", to: "A", label: "b" },
    { from: "A", to: "C", label: "a" },
    { from: "C", to: "C", label: "a" },
    { from: "C", to: "B", label: "b" },
    { from: "B", to: "C", label: "a" },
    { from: "B", to: "A", label: "b", bend: 30 },
  ],
);

const MEMBERS: Record<string, string> = { A: "{q0,q3}", C: "{q1,q4}", B: "{q2}" };

/** The merged DFA reading `input`. Each state's badge says which old states it stands for. */
export function recordMinimalRun(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = symbols(input);
  const { path, accepted } = runDfa(MINIMAL, cells);
  rec.step(
    automatonFrame({ marks: { A: "focus" }, badges: MEMBERS, tape: inputTape(cells, 0) }),
    `Each group is now one state, and an arrow goes where any member's arrow went (they all agree). A stands for q0 and q3, C for q1 and q4, B for q2. The input is ${input}.`,
  );
  cells.forEach((symbol, i) => {
    rec.step(
      automatonFrame({
        marks: { [path[i + 1]!]: "focus" },
        edgeMarks: { [transitionKey(path[i]!, path[i + 1]!)]: "focus" },
        badges: MEMBERS,
        tape: inputTape(cells, i + 1),
      }),
      `Read ${symbol}: ${path[i]} → ${path[i + 1]}.`,
    );
  });
  const end = path.at(-1)!;
  rec.step(
    automatonFrame({ marks: { [end]: accepted ? "settled" : "focus" }, badges: MEMBERS, tape: inputTape(cells, cells.length), result: { accepted } }),
    `It ends in ${end}${accepted ? ", accepting" : ", not accepting"}, exactly as the 5-state DFA would: ${input} ${accepted ? "ends" : "does not end"} in ab. Same language, fewer states, and no smaller DFA for it exists.`,
  );
  return rec.done();
}
