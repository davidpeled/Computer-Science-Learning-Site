import { automatonFrame, createRecorder, transitionKey, type AutomatonFrame, type AutomatonShape, type Timeline, type VizMark } from "@cs/visualization";
import { arrowsAlong, bothInside, checkThenTake, drawSystem, explore, lineOf, petersonBadges, petersonLock, statesAlong, type LockState } from "@cs/formal-verification-shared";
import { BROKEN_SOURCE, PETERSON_SOURCE } from "./source";

export const BROKEN_LINES = {
  look: lineOf(BROKEN_SOURCE, "while (busy)"),
  take: lineOf(BROKEN_SOURCE, "busy = true"),
  inside: lineOf(BROKEN_SOURCE, "print()"),
  leave: lineOf(BROKEN_SOURCE, "busy = false;     //"),
} as const;

export const PETERSON_LINES = {
  ask: [lineOf(PETERSON_SOURCE, "wants[me] = true"), lineOf(PETERSON_SOURCE, "turn = other;")],
  wait: lineOf(PETERSON_SOURCE, "while ("),
  inside: lineOf(PETERSON_SOURCE, "print()"),
  leave: lineOf(PETERSON_SOURCE, "wants[me] = false"),
} as const;

const brokenSearch = explore(checkThenTake, bothInside);

/** The part of the broken lock the search has seen when it finds two threads inside. */
export const BROKEN_PICTURE: AutomatonShape = drawSystem(
  brokenSearch.edges,
  "ii",
  {
    ii: { label: "II", x: 11, y: 50 },
    wi: { label: "SI", x: 31, y: 26 },
    iw: { label: "IS", x: 31, y: 74 },
    ci: { label: "PI", x: 54, y: 14 },
    ic: { label: "IP", x: 54, y: 86 },
    ww: { label: "SS", x: 51, y: 44 },
    cw: { label: "PS", x: 72, y: 32 },
    wc: { label: "SP", x: 72, y: 62 },
    cc: { label: "PP", x: 92, y: 38 },
  },
  { "ci>ii": { bend: -20 }, "ic>ii": { bend: 20 }, "cw>iw": { bend: 9 } },
);

const marked = (keys: readonly string[], mark: VizMark): Record<string, VizMark> => Object.fromEntries(keys.map((key) => [key, mark]));

const BROKEN_WORDS: Record<LockState["a"], string> = { i: "idle", w: "past the check", c: "printing" };
const inWords = ({ a, b }: LockState) => (a === b ? `both are ${BROKEN_WORDS[a]}` : `A is ${BROKEN_WORDS[a]} and B is ${BROKEN_WORDS[b]}`);

/**
 * Breadth-first search of the check-then-take lock, one visited state per step, until two threads are inside.
 *
 * Marks: focus = the state being visited and its moves; change = states found now, and the bad run; settled = visited.
 */
export function recordBroken(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const shown = new Set(["ii"]);
  const visited: string[] = [];
  const arrows = new Set<string>();
  const hidden = () => [...BROKEN_PICTURE.states.map((s) => s.id).filter((id) => !shown.has(id)), ...BROKEN_PICTURE.transitions.map((t) => transitionKey(t.from, t.to)).filter((key) => !arrows.has(key))];

  rec.step(automatonFrame({ marks: { ii: "change" }, hidden: hidden() }), "The first letter is thread A, the second is B. I is idle, S has seen the lock free and is about to take it, P is printing. At the start both are idle.", BROKEN_LINES.look);

  let at: { key: string; state: LockState } | null = null;
  let found: { key: string; label: string; state: LockState }[] = [];
  let known: string[] = [];
  const flush = () => {
    if (!at) return;
    const { key, state } = at;
    const fresh = found.filter((f) => !known.includes(f.key));
    const old = found.filter((f) => known.includes(f.key));
    const name = (id: string) => BROKEN_PICTURE.states.find((s) => s.id === id)!.label;
    const say = [
      ...fresh.map((f) => `If ${f.label} moves, ${inWords(f.state)}.`),
      ...(old.length ? [`${old.map((f) => name(f.key)).join(" and ")} ${old.length === 1 ? "is a state" : "are states"} we already have.`] : []),
    ].join(" ");
    const takes = state.a === "w" || state.b === "w";
    rec.step(
      automatonFrame({
        marks: { ...marked(visited, "settled"), ...marked(fresh.map((f) => f.key), "change"), [key]: "focus" },
        edgeMarks: marked(found.map((f) => transitionKey(key, f.key)), "focus"),
        hidden: hidden(),
      }),
      `Visit ${name(key)}: ${inWords(state)}. ${say}`,
      state.a === "c" || state.b === "c" ? (takes ? [BROKEN_LINES.take, BROKEN_LINES.leave] : BROKEN_LINES.leave) : takes ? BROKEN_LINES.take : BROKEN_LINES.look,
    );
    visited.push(key);
    found = [];
  };
  explore(checkThenTake, bothInside, (event) => {
    if (event.kind === "visit") {
      flush();
      at = { key: event.key, state: event.state };
      known = [...shown];
    } else if (event.kind === "move") {
      shown.add(event.edge.to);
      arrows.add(transitionKey(event.edge.from, event.edge.to));
      found.push({ key: event.edge.to, label: event.edge.label, state: event.to });
    } else {
      flush();
      rec.step(
        automatonFrame({
          marks: { ...marked([...shown], "dim"), ...marked(statesAlong(event.path), "change") },
          edgeMarks: marked(arrowsAlong(event.path), "change"),
          tape: { label: "Run", cells: event.path.map((edge) => edge.label), marks: marked(event.path.map((_, i) => String(i)), "change") },
          result: { accepted: false, text: "Two threads inside" },
        }),
        `PP is what must never happen: both are printing. The way there is ${event.path.map((edge) => edge.label).join(", ")}: both threads look and see the lock free, and only then does each one take it. The search goes level by level, so no shorter run breaks the lock.`,
        [BROKEN_LINES.look, BROKEN_LINES.take],
      );
    }
  });
  return rec.done();
}

/**
 * Peterson's lock: its whole state space, level by level, and no state with both inside.
 *
 * Marks: change = states found in this step; settled = visited; focus = the state the argument is about.
 */
export function recordPeterson(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const badges = petersonBadges();
  const { states } = explore(petersonLock);
  const distance = new Map([["iia", 0]]);
  explore(petersonLock, undefined, (event) => {
    if (event.kind === "move" && event.isNew) distance.set(event.edge.to, distance.get(event.edge.from)! + 1);
  });
  const levels = Math.max(...distance.values());
  const upTo = (level: number) => [...states.keys()].filter((key) => distance.get(key)! <= level);
  const SAY = [
    "Here a state needs one more thing: whose turn it is. I is idle, W is waiting, C is printing (the critical section). At the start both are idle.",
    "A thread that wants in gives the turn away. If A asks, it is B's turn; if B asks, it is A's.",
    "When A asks and B is idle, A goes straight in. If B asks before that, the turn goes back to A, and now both wait.",
    "With both waiting, the turn decides: the thread that asked first goes in, and the other keeps waiting. If nobody else asked, the one inside leaves and both are idle again.",
  ];
  for (let level = 0; level <= levels; level++) {
    const now = upTo(level).filter((key) => distance.get(key) === level);
    rec.step(
      automatonFrame({ marks: { ...marked(upTo(level - 1), "settled"), ...marked(now, "change") }, hidden: [...states.keys()].filter((key) => distance.get(key)! > level), badges }),
      SAY[level]!,
      level === 0 ? undefined : level === 1 ? PETERSON_LINES.ask : level === 2 ? [...PETERSON_LINES.ask, PETERSON_LINES.inside] : PETERSON_LINES.wait,
    );
  }
  rec.step(
    automatonFrame({ marks: marked(["cwa", "wcb"], "focus"), edgeMarks: { "cwa>iwa": "focus", "wcb>wib": "focus" }, badges }),
    "Look at the two states with one thread inside and one waiting. It is the turn of the thread inside, so the other one cannot move. The only way on is for the one inside to leave.",
    [PETERSON_LINES.wait, PETERSON_LINES.leave],
  );
  rec.step(
    automatonFrame({ marks: marked([...states.keys()], "settled"), badges, result: { accepted: true, text: "Never both inside" } }),
    `Nothing is left to visit. The lock has ${states.size} reachable states, and both threads are inside in none of them. However long it runs, it never gets to one, so in this model the lock is proved safe.`,
  );
  return rec.done();
}
