import {
  automatonFrame,
  createRecorder,
  defineAutomaton,
  transitionKey,
  type AutomatonFrame,
  type AutomatonShape,
  type DiagramEdge,
  type DiagramFrame,
  type DiagramNode,
  type Timeline,
  type VizMark,
} from "@cs/visualization";
import { lineOf } from "@cs/concurrency-shared";
import { ORDERED_SOURCE, UNSAFE_SOURCE } from "./source";
import { holder, isDone, moves, reach, SAME_ORDER, SENDER_FIRST, wants, type Plan, type Situation, type Transfer } from "./transfers";

/* ───────────────────────── Holding and waiting ───────────────────────── */

const NODES: DiagramNode[] = [
  { id: "t1", label: "Transfer 1", kind: "client", x: 18, y: 24, members: ["Ana pays Ben"] },
  { id: "t2", label: "Transfer 2", kind: "client", x: 82, y: 76, members: ["Ben pays Ana"] },
  { id: "ana", label: "Ana's lock", kind: "object", x: 18, y: 76, members: ["free"] },
  { id: "ben", label: "Ben's lock", kind: "object", x: 82, y: 24, members: ["free"] },
];
/** An arrow from a lock to its holder, and one from a transfer to the lock it waits for. Followed around, they show the circle. */
const EDGES: DiagramEdge[] = [
  { id: "ana-t1", from: "ana", to: "t1", kind: "uses" },
  { id: "t1-ben", from: "t1", to: "ben", kind: "creates", label: "waits for" },
  { id: "ben-t2", from: "ben", to: "t2", kind: "uses" },
  { id: "t2-ana", from: "t2", to: "ana", kind: "creates", label: "waits for" },
];

/** The two transfers lock the sender first. Marks: focus = who moves; change = the new arrow. */
export function recordCircle(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const show = (at: Situation, asking: readonly Transfer[], marks: Record<string, VizMark>, caption: string, line?: number | readonly number[]) => {
    const visible = new Set<string>();
    for (const account of ["ana", "ben"] as const) {
      const who = holder(SENDER_FIRST, at, account);
      if (who) visible.add(`${account}-t${who}`);
    }
    for (const who of asking) {
      const need = wants(SENDER_FIRST, at, who)!;
      if (holder(SENDER_FIRST, at, need) === null) throw new Error(`Transfer ${who} does not have to wait.`);
      visible.add(`t${who}-${need}`);
    }
    const nodes = NODES.map((node) => {
      const who = node.id === "ana" || node.id === "ben" ? holder(SENDER_FIRST, at, node.id) : null;
      return who ? { ...node, members: [`held by ${who}`] } : node;
    });
    rec.step({ nodes, edges: EDGES, marks, hidden: EDGES.map((edge) => edge.id).filter((id) => !visible.has(id)) }, caption, line);
  };
  const first = lineOf(UNSAFE_SOURCE, "from.lock.acquire");
  const second = lineOf(UNSAFE_SOURCE, "to.lock.acquire");
  const stuck: Situation = { 1: 1, 2: 1 };
  const all = Object.fromEntries([...NODES, ...EDGES].map(({ id }) => [id, "change" as const]));

  show({ 1: 0, 2: 0 }, [], { t1: "focus", t2: "focus" }, "Ana pays Ben, and at the same moment Ben pays Ana. Each transfer needs both locks, so that nobody sees money that has left one account and not reached the other.", [lineOf(UNSAFE_SOURCE, "transfer(ana"), lineOf(UNSAFE_SOURCE, "transfer(ben")]);
  show({ 1: 1, 2: 0 }, [], { t1: "focus", ana: "change", "ana-t1": "change" }, "Transfer 1 locks the sender first. That is Ana, and her lock is free.", first);
  show(stuck, [], { t2: "focus", ben: "change", "ben-t2": "change", "ana-t1": "settled" }, "Transfer 2 does the same. Its sender is Ben, and his lock is free too.", first);
  show(stuck, [1], { t1: "focus", ben: "focus", "t1-ben": "change", "ana-t1": "settled", "ben-t2": "settled" }, "Transfer 1 now needs Ben's lock. Transfer 2 holds it, so transfer 1 waits. It keeps Ana's lock while it does.", second);
  show(stuck, [1, 2], { t2: "focus", ana: "focus", "t2-ana": "change", "ana-t1": "settled", "ben-t2": "settled", "t1-ben": "settled" }, "Transfer 2 needs Ana's lock. Transfer 1 holds it, so transfer 2 waits as well.", second);
  show(stuck, [1, 2], all, "Follow the arrows: they go in a circle. Each one waits for the other to finish, and neither ever will. That is a deadlock. There is no error and no crash. Two transfers just never end.", second);
  return rec.done();
}

/* ───────────────────────── Every situation ───────────────────────── */

/** Drawn from the moves the code finds. Each circle shows who holds Ana's lock and who holds Ben's. */
function drawPlan(plan: Plan): AutomatonShape {
  const { situations, arrows } = reach(plan);
  const show = (who: Transfer | null) => (who === null ? "–" : String(who));
  return defineAutomaton(
    [...situations].map(([id, at]) => ({
      id,
      label: `${show(holder(plan, at, "ana"))} ${show(holder(plan, at, "ben"))}`,
      x: 12 + (at[1] + at[2]) * 19,
      y: 50 + (at[2] - at[1]) * 17,
      badge: at[2] > at[1] ? ("below" as const) : at[1] > at[2] ? ("above" as const) : ("below" as const),
      ...(id === "s00" && { start: true }),
      ...(isDone(at) && { accept: true }),
    })),
    arrows.map(({ from, to, who }) => ({ from, to, label: String(who) })),
  );
}
export const CIRCLE_PICTURE = drawPlan(SENDER_FIRST);
export const ORDERED_PICTURE = drawPlan(SAME_ORDER);

const doneBadges = (plan: Plan) =>
  Object.fromEntries(
    [...reach(plan).situations].flatMap(([id, at]) => {
      const done = ([1, 2] as const).filter((who) => at[who] === 2);
      return done.length === 0 ? [] : [[id, done.length === 2 ? "both done" : `${done[0]} done`]];
    }),
  );

const marked = (ids: readonly string[], mark: VizMark) => Object.fromEntries(ids.map((id) => [id, mark]));

/** All situations when each transfer locks its sender first: one of them has no way out. */
export function recordEverySituation(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const { situations, stuck } = reach(SENDER_FIRST);
  const badges = doneBadges(SENDER_FIRST);
  const ids = [...situations.keys()];
  const trap = stuck[0]!;
  const early = ["s00", "s10", "s01"];

  rec.step(
    automatonFrame({ marks: { s00: "focus" }, hidden: ids.filter((id) => id !== "s00"), badges: {} }),
    "Each circle is one situation. It says who holds Ana's lock, then who holds Ben's. At the start both are free.",
  );
  rec.step(
    automatonFrame({ marks: { s00: "settled", s10: "change", s01: "change" }, hidden: ids.filter((id) => !early.includes(id)) }),
    "Either transfer may move first, and it locks its own sender. The number on an arrow says who moves.",
    lineOf(UNSAFE_SOURCE, "from.lock.acquire"),
  );
  rec.step(
    automatonFrame({ marks: marked(ids.filter((id) => !early.includes(id)), "change"), badges }),
    "Here is every other situation. A transfer that gets its second lock moves the money and gives both back.",
    lineOf(UNSAFE_SOURCE, "to.lock.acquire"),
  );
  rec.step(
    automatonFrame({
      marks: { ...marked(ids, "dim"), ...marked(["s00", "s10", "s20", "s21", "s22"], "settled") },
      edgeMarks: marked([transitionKey("s00", "s10"), transitionKey("s10", "s20"), transitionKey("s20", "s21"), transitionKey("s21", "s22")], "settled"),
      badges,
    }),
    "Most runs are fine. If transfer 1 gets both locks before transfer 2 starts, everything ends well. This is the run you see when you test it.",
  );
  rec.step(
    automatonFrame({
      marks: { ...marked(ids, "dim"), s00: "focus", s10: "focus", s01: "focus", [trap]: "change" },
      edgeMarks: marked(["s00>s10", "s00>s01", "s10>s11", "s01>s11"], "change"),
      badges,
      result: { accepted: false, text: "No way out" },
    }),
    "But look at the middle. Both hold one lock, no arrow leaves, and nobody is done. It takes one unlucky moment to get there, and then nothing will ever happen again.",
  );
  return rec.done();
}

/** All situations when both lock Ana first: the trap is gone from the map. */
export function recordOrdered(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const { situations } = reach(SAME_ORDER);
  const badges = doneBadges(SAME_ORDER);
  const ids = [...situations.keys()];
  const acquire = lineOf(ORDERED_SOURCE, "first.lock.acquire");
  rec.step(automatonFrame({ marks: { s00: "focus" }, badges }), "One rule: always lock the account with the smaller id first, whoever pays. Here that is Ana, for both transfers.", lineOf(ORDERED_SOURCE, "const [first"));
  rec.step(
    automatonFrame({ marks: { ...marked(ids, "dim"), s00: "settled", s10: "focus" }, edgeMarks: { "s00>s10": "focus" }, badges }),
    "Say transfer 1 gets Ana's lock. Transfer 2 wants the same lock first, so it waits, and it holds nothing while it waits. Only one arrow leaves this circle.",
    acquire,
  );
  rec.step(
    automatonFrame({ marks: { ...marked(ids, "dim"), s00: "settled", s10: "settled", s20: "focus" }, edgeMarks: { "s00>s10": "settled", "s10>s20": "focus" }, badges }),
    "So Ben's lock is sure to be free for transfer 1. It finishes, gives both back, and then transfer 2 can go.",
    lineOf(ORDERED_SOURCE, "second.lock.acquire"),
  );
  if (ids.some((id) => moves(SAME_ORDER, situations.get(id)!).length === 0 && !isDone(situations.get(id)!))) throw new Error("The ordered plan can get stuck.");
  rec.step(
    automatonFrame({ marks: marked(ids, "settled"), badges, result: { accepted: true, text: "Always ends" } }),
    `These are all ${ids.length} situations. The one in the middle does not exist any more, and every road leads to “both done”.`,
    acquire,
  );
  return rec.done();
}
