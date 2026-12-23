import { automatonFrame, createRecorder, defineTrace, traceCellKey, transitionKey, type AutomatonFrame, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { lineOf } from "@cs/formal-verification-shared";
import { always, atom, check, eventually, implies, type Ltl, type Run } from "./ltl";
import { canAlwaysReturn, FIX, LINKS, reachRounds, SCREEN_NAMES, SCREENS } from "./screens";
import { REACH_SOURCE } from "./source";

/* ───────────────────────────── LTL on a run ────────────────────────── */

const ask = atom("ask");
const ok = atom("ok");
export const PROMISE = always(implies(ask, eventually(ok)));

export const ROWS: { id: string; label: string; formula: Ltl }[] = [
  { id: "ask", label: "ask", formula: ask },
  { id: "ok", label: "ok", formula: ok },
  { id: "eventually", label: "F ok", formula: eventually(ok) },
  { id: "implies", label: "ask → F ok", formula: implies(ask, eventually(ok)) },
  { id: "always", label: "G (ask→F ok)", formula: PROMISE },
];

export const GOOD_RUN: Run = { moments: [[], ["ask"], [], ["ok"], ["ask"], ["ok"]], back: 3 };
export const BAD_RUN: Run = { moments: [[], ["ask"], ["ok"], ["ask"], [], []], back: 3 };

export const RUN_TABLE = defineTrace({
  table: { label: "One endless run", corner: "Moment", columns: GOOD_RUN.moments.map((_, i) => ({ id: `m${i}`, label: String(i) })), rows: ROWS.map(({ id, label }) => ({ id, label })) },
});

/**
 * “Every request is answered” worked out from the inside, on a run that keeps the promise and on one that breaks it.
 *
 * Marks: accent = the moments that repeat for ever; focus = the row being filled; settled = the promise holds; change = where it breaks.
 */
export function recordRun(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const play = (run: Run, says: string[]) => {
    const rows = ROWS.map(({ formula }) => check(formula, run));
    const loop = Object.fromEntries(run.moments.map((_, i) => [`m${i}`, i >= run.back ? "accent" : undefined]).filter(([, mark]) => mark)) as Record<string, VizMark>;
    const values = (count: number) => rows.map((row, r) => row.map((value) => (r < count ? (value ? "yes" : "no") : null)));
    rec.step({ table: { values: values(2), columnMarks: loop } }, says[0]!);
    for (let r = 2; r < ROWS.length; r++) {
      const last = r === ROWS.length - 1;
      const holds = rows[r]![0]!;
      const cells: [string, VizMark][] = last
        ? run.moments.map((_, i) => [traceCellKey(ROWS[r]!.id, `m${i}`), rows[r]![i] ? "settled" : "change"])
        : run.moments.map((_, i) => [traceCellKey(ROWS[r]!.id, `m${i}`), rows[r]![i] || r === 2 ? "focus" : "change"]);
      rec.step(
        { table: { values: values(r + 1), columnMarks: loop, cellMarks: Object.fromEntries(cells) }, ...(last && { verdict: { holds, text: holds ? "The promise is kept" : "The promise is broken" } }) },
        says[r - 1]!,
      );
    }
  };
  play(GOOD_RUN, [
    "One run of a server, moment by moment. “ask” is true when a request comes in, “ok” when it is answered. After moment 5 the run goes back to moment 3, and repeats moments 3 to 5 for ever.",
    "Start with the innermost part. F ok means: ok is true now or at some later moment. Every moment has an ok ahead of it, because the repeating part has one in it.",
    "ask → F ok means: if there is a request now, an answer comes. At moments without a request there is nothing to keep, so it is true there too.",
    "G means: from here on, always. The row above has no “no” in it, so the promise holds at moment 0, and that is what we ask about a run.",
  ]);
  play(BAD_RUN, [
    "Another run of the same server. The first request, at moment 1, is answered. The second comes at moment 3, and then moments 3 to 5 repeat.",
    "F ok is true up to moment 2, where the last ok is. From moment 3 on there is none ahead, however often the run goes around.",
    "At moment 3 there is a request and no answer to come. That is the only kind of moment that says “no” here.",
    "One “no” ahead is enough to make G false, already at moment 0. The run is a lasso, which is how a broken liveness promise always looks.",
  ]);
  return rec.done();
}

/* ─────────────────────────── CTL on a map ──────────────────────────── */

export const REACH_LINES = {
  start: lineOf(REACH_SOURCE, "new Set(goal)"),
  more: [lineOf(REACH_SOURCE, "states.filter"), lineOf(REACH_SOURCE, "!yes.has(state)")],
  stop: lineOf(REACH_SOURCE, "return yes"),
} as const;

const keys = (links: readonly { from: string; to: string }[]) => links.map((link) => transitionKey(link.from, link.to));
const marked = (ids: readonly string[], mark: VizMark): Record<string, VizMark> => Object.fromEntries(ids.map((id) => [id, mark]));
const listed = (ids: readonly string[]) => ids.join(" and ");

/**
 * “From everywhere you can get back home” by the labeling algorithm, on an app with a dead end and on the repaired one.
 *
 * Marks: settled = can reach home; change = found in this round; focus = states the step is about.
 */
export function recordScreens(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const fix = keys([FIX]);
  const yesBadges = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, "EF H"]));

  rec.step(automatonFrame({ marks: { H: "focus" }, hidden: fix }), "The screens of an app: H is home, L a list, E an editor, S “saved”, X “your session has expired”. We want AG EF H: from every screen you can get to, there is a way back home. Again we start with the inner part, EF H.");
  const rounds = reachRounds(["H"], LINKS);
  const yes: string[] = [];
  rounds.forEach((round, index) => {
    const from = LINKS.filter((link) => round.includes(link.from) && yes.includes(link.to));
    rec.step(
      automatonFrame({ marks: { ...marked(yes, "settled"), ...marked(round, "change") }, edgeMarks: marked(index === 0 ? [] : keys(from), "change"), hidden: fix, badges: yesBadges([...yes, ...round]) }),
      index === 0 ? "EF H means: some path from here leads to home. Home itself is there already." : `Go backwards along the arrows. ${listed(round)} ${round.length === 1 ? "has" : "have"} a link to a screen that can get home, so ${round.length === 1 ? "it" : "they"} can too.`,
      index === 0 ? REACH_LINES.start : REACH_LINES.more,
    );
    yes.push(...round);
  });
  const lost = SCREENS.filter((id) => !yes.includes(id));
  rec.step(
    automatonFrame({ marks: { ...marked(yes, "settled"), ...marked(lost, "focus") }, hidden: fix, badges: yesBadges(yes) }),
    `Another round adds nothing, so we are done with EF H. ${listed(lost)} was never reached: from ${SCREEN_NAMES[lost[0]!]} the only link leads to itself.`,
    REACH_LINES.stop,
  );
  const good = canAlwaysReturn(["H"], LINKS);
  rec.step(
    automatonFrame({
      marks: { ...marked(SCREENS.filter((id) => !good.includes(id)), "change") },
      edgeMarks: marked(keys(LINKS.filter((link) => ["H>L", "L>E", "E>X"].includes(transitionKey(link.from, link.to)))), "change"),
      hidden: fix,
      result: { accepted: good.includes("H"), text: "AG EF H is false" },
    }),
    "Now AG: on every path, always. It fails wherever some path leads to X, and that is every screen, home included. The path there is the bug report: open, edit, and let the session expire.",
  );
  const fixed = [...LINKS, FIX];
  rec.step(
    automatonFrame({ marks: marked(canAlwaysReturn(["H"], fixed), "settled"), edgeMarks: marked(fix, "change"), badges: yesBadges(reachRounds(["H"], fixed).flat()), result: { accepted: canAlwaysReturn(["H"], fixed).includes("H"), text: "AG EF H is true" } }),
    "Put a link on the expired page and check again. Now every screen can reach home, so no path can lead to one that cannot. The promise holds everywhere.",
  );
  return rec.done();
}
