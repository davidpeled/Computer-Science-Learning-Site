import { createRecorder, defineTrace, diagramFrame, traceCellKey, type DiagramEdge, type DiagramFrame, type DiagramNode, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { lineOf } from "@cs/formal-verification-shared";
import { CONTRACT_SOURCE, FINAL_SOURCE } from "./source";
import { AGENT_TESTS, brokenBill, PROMISE_IDS, VERSIONS, type PromiseId, type Version } from "./versions";

/* ─────────────────────── Who hands what to whom ────────────────────── */

const NODES: DiagramNode[] = [
  { id: "you", label: "You", kind: "client", x: 16, y: 38 },
  { id: "agent", label: "AI agent", kind: "class", x: 50, y: 12 },
  { id: "dafny", label: "Dafny", kind: "class", x: 84, y: 38, members: ["with Z3"] },
  { id: "app", label: "Your app", kind: "client", x: 16, y: 88 },
  { id: "ts", label: "split-bill.ts", kind: "object", x: 50, y: 62 },
  { id: "dfy", label: "split-bill.dfy", kind: "object", x: 84, y: 88 },
];
const EDGES: DiagramEdge[] = [
  { id: "ask", from: "you", to: "agent", kind: "uses" },
  { id: "write", from: "agent", to: "ts", kind: "creates" },
  { id: "translate", from: "ts", to: "dfy", kind: "creates" },
  { id: "verify", from: "dafny", to: "dfy", kind: "uses" },
  { id: "report", from: "dafny", to: "agent", kind: "notifies" },
  { id: "import", from: "app", to: "ts", kind: "uses" },
];

/**
 * One trip around the loop that fails, one that succeeds, and the release.
 *
 * Marks: focus = who acts now; change = what is new or has failed; settled = proved; accent = the promise.
 */
export function recordRoundTrip(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = (marks: Record<string, VizMark>, hidden: string[], message?: DiagramFrame["message"]): DiagramFrame => ({ ...diagramFrame(NODES, EDGES), marks, hidden, ...(message && { message }) });

  rec.step(frame({ you: "focus", ask: "accent" }, ["ts", "dfy", "dafny", "app"], { edge: "ask", label: "3 promises" }), "You say what the function must promise, not how it works. For a bill: one share for each person, the shares add up to the total, and nobody pays more than one cent more than anybody else.");
  rec.step(frame({ agent: "focus", write: "focus", ts: "change" }, ["dfy", "dafny", "app"], { edge: "write", label: "code" }), "The agent writes ordinary TypeScript. Your promises are in the same file, as comments that start with //@. TypeScript ignores them.");
  rec.step(frame({ ts: "focus", translate: "focus", dfy: "change" }, ["dafny", "app"], { edge: "translate", label: "lsc gen" }), "Dafny does not read TypeScript. A tool called LemmaScript translates the function and its promises into Dafny, line by line.");
  rec.step(frame({ dafny: "focus", verify: "focus", dfy: "accent" }, ["app"], { edge: "verify", label: "verify" }), "Dafny turns the code and the promises into claims about numbers, and the solver Z3 tries to prove each one for every total and every number of people. Nothing is run.");
  rec.step(frame({ dafny: "change", report: "change", agent: "focus" }, ["app"], { edge: "report", label: "not proved" }), "One promise cannot be proved. The message names it, and it goes back to the agent, not to you. This is better feedback than “it looks wrong”.");
  rec.step(frame({ agent: "focus", write: "focus", ts: "change" }, ["app"], { edge: "write", label: "a new version" }), "The agent changes the code and the loop starts again. It may take many rounds. That is fine, because a wrong version cannot slip through by sounding sure of itself.");
  rec.step(frame({ dafny: "settled", report: "settled", ts: "settled", dfy: "settled" }, ["app"], { edge: "report", label: "0 errors" }), "Now every promise is proved. You did not have to follow the loop in the code. You have to read the three promises, and agree that they are what you want.");
  rec.step(frame({ app: "focus", import: "settled", ts: "settled" }, ["dafny", "dfy"], { edge: "import", label: "import" }), "Your app imports the TypeScript file as it is. The Dafny file was only for the proof and never ships.");
  return rec.done();
}

/* ─────────────────────────── Three versions ────────────────────────── */

const contractLine = (needle: string) => lineOf(CONTRACT_SOURCE, needle);
export const CONTRACT_LINES: Record<PromiseId, number> = {
  each: contractLine("ensures \\result.length"),
  sum: contractLine("ensures sum"),
  fair: contractLine("ensures forall"),
};
const ALL_PROMISES = Object.values(CONTRACT_LINES);
const BODY = contractLine("the agent writes");

const PROMISE_LABELS: Record<PromiseId, string> = { each: "one each", sum: "adds up", fair: "fair" };
const TESTS_LABEL = `${AGENT_TESTS.length} tests`;

export const VERSIONS_SHAPE = defineTrace({
  table: {
    label: "What we know",
    corner: "Check",
    columns: VERSIONS.map((version, index) => ({ id: version.id, label: `Version ${index + 1}` })),
    rows: [{ id: "tests", label: TESTS_LABEL }, ...PROMISE_IDS.map((id) => ({ id, label: PROMISE_LABELS[id] }))],
  },
  output: { label: "The agent's code" },
});

type Row = "tests" | PromiseId;
const ROW_IDS: Row[] = ["tests", ...PROMISE_IDS];

/**
 * Three versions of the function against the agent's own tests and against the proof.
 *
 * Marks: focus = the version being checked; settled = passed or proved; change = new code, or a promise that fails.
 */
export function recordVersions(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const cells = new Map<string, { text: string; mark: VizMark }>();
  const frame = (version: Version | null, codeMark: VizMark | null, extra: Pick<TraceFrame, "action" | "verdict"> = {}): TraceFrame => ({
    ...extra,
    table: {
      values: ROW_IDS.map((row) => VERSIONS.map(({ id }) => cells.get(traceCellKey(row, id))?.text ?? null)),
      cellMarks: Object.fromEntries([...cells].map(([key, { mark }]) => [key, mark])),
      ...(version && { columnMarks: { [version.id]: "focus" as VizMark } }),
    },
    output: { lines: version ? version.code : [], marks: version && codeMark ? Object.fromEntries(version.code.map((_, line) => [line, codeMark])) : {} },
  });
  const test = (version: Version) => cells.set(traceCellKey("tests", version.id), { text: "pass", mark: "settled" });
  const prove = (version: Version) => {
    for (const id of PROMISE_IDS) cells.set(traceCellKey(id, version.id), id === version.unproved ? { text: "not proved", mark: "change" } : { text: "proved", mark: "settled" });
  };
  /** The first bill that breaks the version, with what each person pays. */
  const example = (version: Version) => {
    const bill = brokenBill(version, version.unproved!)!;
    return { ...bill, shares: version.split(bill) };
  };
  const [first, second, third] = VERSIONS;
  const verify = { text: "dafny verify", mark: "accent" as VizMark };

  rec.step(frame(null, null), "This is what you hand to the agent: a name, the inputs, and three promises. All money is in whole cents. The body is empty.", ALL_PROMISES);

  rec.step(frame(first, "change"), "The first version is what most people would write. Divide, round down, and let everybody pay the same.", BODY);
  test(first);
  rec.step(frame(first, null, { action: { text: "run the agent's own tests", mark: "accent" } }), `The agent also wrote ${AGENT_TESTS.length} tests, such as ${AGENT_TESTS[0]!.total} cents for ${AGENT_TESTS[0]!.people} people. They all pass, so it reports that it is done. Every bill it tried divides evenly.`, BODY);
  prove(first);
  rec.step(frame(first, null, { action: verify }), "The proof is not satisfied with four bills. There is one share for each person and the split is fair, but Dafny cannot show that the shares add up.", CONTRACT_LINES.sum);
  const lost = example(first);
  const lostSum = lost.shares.reduce((a, b) => a + b, 0);
  rec.step(
    frame(first, null, { action: { text: `${lost.total} ÷ ${lost.people} = ${lost.shares.join(" + ")}`, mark: "change" }, verdict: { holds: false, text: `${lost.total - lostSum} cent is missing` } }),
    `Dafny tells us which promise fails. A quick search finds a bill that shows it: ${lost.total} cents for ${lost.people} people gives ${lost.shares.join(", ")}, which is ${lostSum}. On an invoice, that is a cent nobody pays.`,
    CONTRACT_LINES.sum,
  );

  rec.step(frame(second, "change"), "The agent reads the message and repairs exactly that. Whatever is left over goes to the last person.", BODY);
  test(second);
  prove(second);
  rec.step(frame(second, null, { action: verify }), "The tests still pass, and now the shares add up for every bill. But the repair broke something else: the split is not always fair.", CONTRACT_LINES.fair);
  const unfair = example(second);
  const [usual, last] = [unfair.shares[0]!, unfair.shares.at(-1)!];
  rec.step(
    frame(second, null, { action: { text: `${unfair.total} ÷ ${unfair.people}: ${unfair.people - 1} pay ${usual}, one pays ${last}`, mark: "change" }, verdict: { holds: false, text: `The last one pays ${last - usual} cents more` } }),
    `With ${unfair.total} cents and ${unfair.people} people, the last person pays ${last} and the others ${usual}. Nobody wrote a test for that, but you wrote the promise.`,
    CONTRACT_LINES.fair,
  );

  rec.step(frame(third, "change"), "The third version hands the leftover cents out one at a time, to the first people in the list.", BODY);
  test(third);
  prove(third);
  rec.step(
    frame(third, null, { action: verify, verdict: { holds: true, text: "Proved for every bill" } }),
    "All three promises are proved, for every total and any number of people from one up. The tests said “pass” three times. Only the proof could tell the versions apart.",
    ALL_PROMISES,
  );
  return rec.done();
}

/* ─────────────────────────── The final proof ───────────────────────── */

/** The bill that the proof is shown next to. */
export const SAMPLE = { total: 11, people: 4 };

export const PROOF_ROWS = [
  { id: "start", label: "start", given: "i = 0, sum = 0", show: "0 = share*0 + 0" },
  { id: "payer", label: "i < extra", given: "sum + share + 1", show: "min grows by 1" },
  { id: "rest", label: "i ≥ extra", given: "sum + share", show: "min stays" },
  { id: "finish", label: "finish", given: "i = people", show: "sum = total" },
] as const;
type ProofRow = (typeof PROOF_ROWS)[number]["id"];

export const PROOF_SHAPE = defineTrace({
  stack: { label: `Shares of ${SAMPLE.total}` },
  table: { label: "Left to prove", corner: "Case", columns: [{ id: "given", label: "in this case" }, { id: "show", label: "show" }, { id: "answer", label: "answer" }], rows: PROOF_ROWS.map(({ id, label }) => ({ id, label })) },
});

const finalLine = (needle: string) => lineOf(FINAL_SOURCE, needle);

/**
 * The invariant that makes "adds up" provable, case by case, next to one bill as an example.
 *
 * Marks: focus = the case being looked at; settled = it holds; change = the share just added.
 */
export function recordProof(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const shares = VERSIONS[2].split(SAMPLE);
  const share = Math.floor(SAMPLE.total / SAMPLE.people);
  const extra = SAMPLE.total % SAMPLE.people;
  const done = new Set<ProofRow>();
  const INVARIANT = finalLine("invariant sum(shares)");
  const frame = (count: number, row: ProofRow | null, added: number[] = [], verdict?: TraceFrame["verdict"]): TraceFrame => {
    if (row) done.add(row);
    const sum = shares.slice(0, count).reduce((a, b) => a + b, 0);
    return {
      action: { text: `${sum} = ${share}*${count} + min(${count}, ${extra})`, mark: "accent" },
      stack: { cells: shares.slice(0, count).map((value) => ({ text: String(value) })), marks: Object.fromEntries(added.map((index) => [index, "change" as VizMark])) },
      table: {
        values: PROOF_ROWS.map(({ id, given, show }) => [given, show, done.has(id) ? "holds" : null]),
        cellMarks: Object.fromEntries([...done].map((id) => [traceCellKey(id, "answer"), "settled" as VizMark])),
        rowMarks: row ? { [row]: "focus" } : {},
      },
      ...(verdict && { verdict }),
    };
  };
  rec.step(frame(0, null), `The agent has to explain the loop to Dafny with an invariant: after i people, the sum is share*i, plus one cent for each person who paid extra. That is min(i, extra). We follow ${SAMPLE.total} cents for ${SAMPLE.people} people next to it, so share is ${share} and extra is ${extra}.`, INVARIANT);
  rec.step(frame(0, "start"), "Before the first round nobody has paid. The sum is 0 and so is the right side.", INVARIANT);
  rec.step(frame(extra, "payer", Array.from({ length: extra }, (_, i) => i)), `While i is below extra, a round adds share + 1. On the right side share*i grows by share and min(i, extra) by 1. Both sides grow by the same amount. In our bill that covers the first ${extra} people.`, [finalLine("const one"), finalLine("shares.push")]);
  rec.step(frame(shares.length, "rest", [shares.length - 1]), "From then on a round adds only share, and min(i, extra) has stopped growing. The two sides stay equal.", [finalLine("const one"), finalLine("shares.push")]);
  rec.step(
    frame(shares.length, "finish", [], { holds: true, text: "The shares add up" }),
    "At the end i is people, and extra is smaller than people. So the sum is share*people + extra, and that is the total: dividing and keeping the remainder loses nothing. No bill was special in this argument, so it covers them all.",
    [finalLine("ensures sum"), finalLine("return shares;")],
  );
  return rec.done();
}
