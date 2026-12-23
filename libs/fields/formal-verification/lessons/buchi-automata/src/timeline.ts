import { automatonFrame, createRecorder, transitionKey, type AutomatonFrame, type TapeFrame, type Timeline, type VizMark } from "@cs/visualization";
import { explore, lineOf } from "@cs/formal-verification-shared";
import { accepts, AGAIN, findBrokenRun, PRODUCT, PRODUCT_EDGES, PRODUCT_STATES, productKeys } from "./machines";
import { SEARCH_SOURCE } from "./source";

const marked = (ids: readonly string[], mark: VizMark): Record<string, VizMark> => Object.fromEntries(ids.map((id) => [id, mark]));

/* ───────────────────────────── Endless words ───────────────────────── */

export const WORDS = [
  { stem: ["b"], loop: ["a", "b"] },
  { stem: ["a", "a"], loop: ["b"] },
] as const;

/**
 * One automaton on two endless words: only what happens on the repeating part decides.
 *
 * Marks: focus = the state and the letter just read; settled = an accepting state visited for ever; change = the part that repeats.
 */
export function recordWords(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  WORDS.forEach(({ stem, loop }, which) => {
    const letters = [...stem, ...loop];
    const tape = (read: number): TapeFrame => ({
      label: "Word",
      cells: letters,
      head: read < letters.length ? read : stem.length,
      marks: { ...marked(letters.slice(0, read).map((_, i) => String(i)), "dim"), ...(read > 0 && { [read - 1]: "focus" as VizMark }) },
      groups: [{ from: stem.length, to: letters.length - 1, label: "forever", mark: "change" }],
    });
    let state = AGAIN.start;
    rec.step(
      automatonFrame({ marks: { [state]: "focus" }, tape: tape(0) }),
      which === 0 ? "This word has no end: b, and then a b repeated for ever. The automaton moves to Y whenever it reads an a, and to N whenever it reads a b. Y has a double ring: it is accepting." : "A second word: a, a, and then b for ever.",
    );
    letters.forEach((letter, index) => {
      const next = AGAIN.next(state, letter);
      const last = index === letters.length - 1;
      rec.step(
        automatonFrame({ marks: { [next]: "focus" }, edgeMarks: { [transitionKey(state, next)]: "focus" }, tape: tape(index + 1) }),
        `Read ${letter}: to ${next}.${last ? " The head goes back to the start of the repeating part." : ""}`,
      );
      state = next;
    });
    const good = accepts(stem, loop);
    rec.step(
      automatonFrame({
        marks: good ? { N: "settled", Y: "settled" } : { N: "change" },
        edgeMarks: marked(good ? ["N>Y", "Y>N"] : ["N>N"], good ? "settled" : "change"),
        tape: { label: "Word", cells: letters, marks: marked(loop.map((_, i) => String(stem.length + i)), "change"), groups: [{ from: stem.length, to: letters.length - 1, label: "forever", mark: "change" }] },
        result: { accepted: good, text: good ? "Accepted" : "Not accepted" },
      }),
      good
        ? "From now on the run goes N, Y, N, Y for ever. There is no last state to look at, so the rule is: accept if the run visits an accepting state again and again without end. It does."
        : "Now the run stays in N. It visited Y at the start, but visits that stop do not count. This automaton accepts exactly the words with a's without end.",
    );
  });
  return rec.done();
}

/* ─────────────────────────── The model check ───────────────────────── */

export const SEARCH_LINES = {
  reach: lineOf(SEARCH_SOURCE, "reachableFrom"),
  accepting: lineOf(SEARCH_SOURCE, "isAccepting(state)"),
  circle: lineOf(SEARCH_SOURCE, "const circle"),
  found: lineOf(SEARCH_SOURCE, "return { wayIn"),
} as const;

const CLIENT_STATES = ["I", "W", "S", "T"];
const WATCHER_STATES = ["n0", "n1"];

/**
 * “Every request is served” checked on a client that retries: the client, the automaton for the opposite, both
 * together, and the accepted run that breaks the promise.
 *
 * Marks: focus = what the step is about; change = pairs found now, and the broken run; settled = pairs found before.
 */
export function recordCheck(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const shown = new Set<string>();
  const arrows = productKeys(PRODUCT_EDGES);
  const hidden = () => [...PRODUCT_STATES, ...arrows].filter((id) => !shown.has(id));
  const badges = { W: "open", T: "open" };

  rec.step(automatonFrame({ marks: marked(CLIENT_STATES, "focus"), hidden: [...WATCHER_STATES, ...hidden()], badges }), "A client that does not give up: idle, then waiting (W), then served (S). If a request fails, it tries again later (T). In W and T a request is open. The promise is: every open request gets served.");
  rec.step(
    automatonFrame({ marks: marked(WATCHER_STATES, "focus"), hidden: hidden(), badges }),
    "Now an automaton that looks for the opposite: a request that is never served. In 0 it just watches. At any open request it may guess “this is the one” and go to 1. There it can only go on as long as it does not see S. State 1 is accepting.",
  );
  let from = "";
  let batch: { to: string; key: string; isNew: boolean }[] = [];
  const flush = () => {
    if (!from) return;
    const fresh = batch.filter((move) => move.isNew).map((move) => move.to);
    const old = PRODUCT_STATES.filter((id) => shown.has(id));
    batch.forEach((move) => shown.add(move.to).add(move.key));
    const [client, watcher] = [from[0]!, from[1]!];
    const why =
      from === "I0"
        ? "The client asks and is in W. The automaton may stay in 0, or guess and go to 1. Both are possible, so there are two pairs."
        : from === "W1"
          ? "From W1 the client could be served, but the automaton in 1 cannot read S, so that pair does not exist. Only the failure goes on."
          : from === "T1"
            ? "From T1 the client tries again, and we are back in W1."
            : `From ${from}, follow every move of the client in ${client}, with the automaton in ${watcher}. ${fresh.length ? `New: ${fresh.join(", ")}.` : "Nothing new."}`;
    rec.step(
      automatonFrame({ marks: { ...marked(old, "settled"), ...marked(fresh, "change"), [from]: "focus" }, edgeMarks: marked(batch.map((move) => move.key), "focus"), hidden: hidden(), badges }),
      why,
      SEARCH_LINES.reach,
    );
    batch = [];
  };
  shown.add("I0");
  rec.step(automatonFrame({ marks: { I: "focus", n0: "focus", I0: "change" }, hidden: hidden(), badges }), "Run both at the same time. A pair holds the state of the client and the state of the automaton. They start in I0.", SEARCH_LINES.reach);
  explore(PRODUCT, undefined, (event) => {
    if (event.kind === "visit") {
      flush();
      from = event.key;
    } else if (event.kind === "move") batch.push({ to: event.edge.to, key: transitionKey(event.edge.from, event.edge.to), isNew: event.isNew });
  });
  flush();

  const { wayIn, circle } = findBrokenRun(PRODUCT_EDGES, PRODUCT_STATES, "I0")!;
  const onCircle = circle.map((edge) => edge.to);
  rec.step(
    automatonFrame({ marks: { ...marked(PRODUCT_STATES, "dim"), ...marked(onCircle, "change") }, edgeMarks: marked(productKeys(circle), "change"), badges }),
    `A run is accepted if it visits an accepting pair without end, so we need a circle through one. Here it is: ${circle[0]!.from} to ${onCircle.join(" to ")}.`,
    [SEARCH_LINES.accepting, SEARCH_LINES.circle],
  );
  const run = [...wayIn, ...circle];
  const cells = ["I", ...run.map((edge) => edge.to[0]!)];
  rec.step(
    automatonFrame({
      marks: { ...marked(PRODUCT_STATES, "dim"), ...marked(["I0", ...run.map((edge) => edge.to)], "change") },
      edgeMarks: marked(productKeys(run), "change"),
      badges,
      tape: { label: "Client", cells, marks: marked(cells.map((_, i) => String(i)), "change"), groups: [{ from: wayIn.length + 1, to: cells.length - 1, label: "forever", mark: "change" }] },
      result: { accepted: false, text: "The promise can break" },
    }),
    "Add the way in, and read off what the client does: it asks, and then fails and tries again for ever. If there had been no such circle, no run could break the promise, and it would be proved.",
    SEARCH_LINES.found,
  );
  return rec.done();
}

