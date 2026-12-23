import { automatonFrame, createRecorder, transitionKey, type AutomatonFrame, type Timeline, type VizMark } from "@cs/visualization";
import { arrowsAlong, bothInside, explore, findLasso, petersonBadges, petersonLock, PLAIN_LOCK_PICTURE, plainLock, statesAlong, type LockState } from "@cs/formal-verification-shared";

const marked = (keys: readonly string[], mark: VizMark): Record<string, VizMark> => Object.fromEntries(keys.map((key) => [key, mark]));
export const aWaits = (state: LockState) => state.a === "w";
const waitingIn = (states: Map<string, LockState>) => [...states].filter(([, state]) => aWaits(state)).map(([key]) => key);

/**
 * The plain lock against both promises: no state breaks the first, and a circle breaks the second.
 *
 * Marks: settled = the promise holds here; focus = A is waiting; change = the run on which A waits forever.
 */
export function recordPlain(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const { states } = explore(plainLock);
  const all = [...states.keys()];
  const waiting = waitingIn(states);
  const name = (key: string) => PLAIN_LOCK_PICTURE.states.find((state) => state.id === key)!.label;

  rec.step(automatonFrame({ marks: { ii: "focus" } }), "A lock that works, for threads A and B. I is idle, W is waiting, C is inside. When the lock is free, any waiting thread may take it.");
  rec.step(
    automatonFrame({ marks: marked(all, "settled"), result: { accepted: !all.some((key) => bothInside(states.get(key)!)), text: "Safe" } }),
    `First promise: never both inside. Look at each of the ${all.length} states on its own. None is CC, so the promise is kept. To check a safety promise like this one, it is enough to look at states.`,
  );
  rec.step(
    automatonFrame({ marks: marked(waiting, "focus") }),
    `Second promise: if A waits, A gets in at some point. A is waiting in ${waiting.map(name).join(", ")}. None of these states is wrong on its own, because waiting is allowed. What would be wrong is to never leave them.`,
  );

  const lasso = findLasso(plainLock, aWaits)!;
  const run = [...lasso.stem, ...lasso.loop];
  if (lasso.stem.length > 0) {
    rec.step(
      automatonFrame({ marks: { ...marked(waiting, "focus"), ...marked(statesAlong(lasso.stem), "change") }, edgeMarks: marked(arrowsAlong(lasso.stem), "change") }),
      `Look for a circle that stays inside them. First A asks for the lock, and we are in ${name(lasso.loop[0]!.from)}.`,
    );
  }
  lasso.loop.forEach((edge, index) => {
    const to = states.get(edge.to)!;
    const does = to.b === "w" ? "B asks for the lock too." : to.b === "c" ? "The lock is free and either may take it. B does." : "B leaves, and the lock is free again. A could take it now, but B is faster.";
    rec.step(
      automatonFrame({
        marks: { ...marked(waiting, "focus"), ...marked(statesAlong(lasso.loop.slice(0, index + 1)), "change") },
        edgeMarks: marked(arrowsAlong([...lasso.stem, ...lasso.loop.slice(0, index + 1)]), "change"),
      }),
      `${does} ${index === lasso.loop.length - 1 ? `We are back in ${name(edge.to)}, and the circle is closed.` : "A is still waiting."}`,
    );
  });
  rec.step(
    automatonFrame({
      marks: { ...marked(all, "dim"), ...marked(statesAlong(run), "change") },
      edgeMarks: marked(arrowsAlong(run), "change"),
      tape: {
        label: "Run",
        cells: statesAlong(run).map(name),
        marks: marked(statesAlong(run).map((_, i) => String(i)), "change"),
        groups: [{ from: lasso.stem.length + 1, to: run.length, label: "forever", mark: "change" }],
      },
      result: { accepted: false, text: "A can wait forever" },
    }),
    "Nothing stops B from going around this circle for ever while A waits. This is called starvation. The run that shows it is a way in and then a circle, a shape called a lasso, because you cannot show “never” by stopping somewhere.",
  );
  return rec.done();
}

/**
 * Peterson's lock against the same promise: the waiting states have no circle among them, so every wait ends.
 *
 * Marks: focus = A is waiting; change = the longest wait; settled = A is inside.
 */
export function recordFair(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const badges = petersonBadges();
  const { states, edges } = explore(petersonLock);
  const waiting = waitingIn(states);
  const inside = [...states].filter(([, state]) => state.a === "c").map(([key]) => key);
  const among = edges.filter((edge) => waiting.includes(edge.from) && waiting.includes(edge.to));
  const longest = longestPath(among);

  rec.step(automatonFrame({ marks: marked(waiting, "focus"), badges }), `Peterson's lock, where a thread that asks lets the other one go first. A waits in these ${waiting.length} states. Is there a circle among them?`);
  rec.step(
    automatonFrame({ marks: { ...marked([...states.keys()], "dim"), ...marked(waiting, "focus") }, edgeMarks: marked(among.map((edge) => transitionKey(edge.from, edge.to)), "focus"), badges }),
    `These ${among.length} arrows are the only ones that go from waiting to waiting. All of them are moves of B, and they do not form a circle.`,
  );
  longest.forEach((edge, index) => {
    const to = states.get(edge.to)!;
    rec.step(
      automatonFrame({
        marks: { ...marked([...states.keys()], "dim"), ...marked(waiting, "focus"), ...marked(statesAlong(longest.slice(0, index + 1)), "change") },
        edgeMarks: marked(arrowsAlong(longest.slice(0, index + 1)), "change"),
        badges,
      }),
      to.b === "c" ? "The longest wait: B asked first, so B goes in." : to.b === "i" ? "B leaves. A may go in now, but say B is faster again." : "B asks again, and that gives the turn to A. From here only A can move.",
    );
  });
  const last = longest.at(-1)!.to;
  const enters = edges.find((edge) => edge.from === last && inside.includes(edge.to))!;
  rec.step(
    automatonFrame({ marks: { ...marked([...states.keys()], "dim"), ...marked(waiting, "focus"), [enters.to]: "settled" }, edgeMarks: { [transitionKey(enters.from, enters.to)]: "settled" }, badges, result: { accepted: true, text: "Every wait ends" } }),
    "A goes in. B can overtake a waiting A once, and never twice. With no circle to be stuck in, every wait ends, as long as threads that can move do move in the end.",
  );
  return rec.done();
}

/** The longest walk over edges that form no circle. */
export function longestPath(edges: readonly { from: string; to: string; label: string }[]): { from: string; to: string; label: string }[] {
  const from = (key: string, seen: readonly string[]): { from: string; to: string; label: string }[] => {
    if (seen.includes(key)) throw new Error("These edges form a circle.");
    return edges
      .filter((edge) => edge.from === key)
      .map((edge) => [edge, ...from(edge.to, [...seen, key])])
      .reduce((best, path) => (path.length > best.length ? path : best), []);
  };
  return [...new Set(edges.map((edge) => edge.from))].map((key) => from(key, [])).reduce((best, path) => (path.length > best.length ? path : best), []);
}
