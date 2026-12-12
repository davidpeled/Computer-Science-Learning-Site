import { createRecorder, diagramFrame, type DiagramFrame, type DiagramNode, type Timeline } from "@cs/visualization";
import { lineOf } from "@cs/automata-shared";
import { SOURCE } from "./source";

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  accepts: [at("// Suppose this existed"), at("declare function accepts")],
  halts: [at("// Then this would decide"), at("function halts")],
  build: [at("// f: build M′"), at("const Mprime"), at("M(x);"), at('return "accept";'), at("};")],
  ask: at("return accepts(Mprime, w);"),
  run: at("M(x);"),
  accept: at('return "accept";'),
} as const;

/**
 * Halting reduces to acceptance, as a diagram: halts (the decider being built) builds M′ from M, then asks the
 * supposed decider for acceptance about M′. Each case of what M does follows the call and the answer.
 *
 * Marks: accent = the supposed decider, focus = what is running now, change = what this step builds or
 * concludes, settled = an answer shown to be right, dim = what the argument rules out.
 */
export function recordHaltingToAcceptance(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "input", label: "question", kind: "client", x: 10, y: 50, members: ["⟨M, w⟩"] },
      { id: "halts", label: "halts", kind: "class", x: 38, y: 50, members: ["halts(M, w)"] },
      { id: "mprime", label: "M′", kind: "object", x: 70, y: 16, members: ["on x: run M on x", "then accept"] },
      { id: "accepts", label: "accepts", kind: "interface", x: 72, y: 84, members: ["accepts(M, w)"] },
    ],
    [
      { id: "input-halts", from: "input", to: "halts", kind: "uses", label: "asks" },
      { id: "halts-mprime", from: "halts", to: "mprime", kind: "creates", label: "builds" },
      { id: "halts-accepts", from: "halts", to: "accepts", kind: "uses", label: "asks" },
    ],
  );

  frame.hidden = ["input", "halts", "mprime"];
  frame.marks = { accepts: "accent" };
  rec.step(
    frame,
    "A new question: does program M accept input w? Suppose someone hands us accepts(M, w), a decider for it: it always stops, with true when M accepts w and false otherwise.",
    LINES.accepts,
  );

  frame.hidden = ["input", "mprime"];
  frame.marks = { accepts: "accent", halts: "change" };
  rec.step(
    frame,
    "The plan: use accepts to write halts, a decider for the halting problem. The halting problem lesson proved halts cannot exist, so if accepts gives us one, accepts cannot exist either.",
    LINES.halts,
  );

  frame.hidden = ["mprime"];
  frame.marks = { accepts: "accent", halts: "focus", input: "focus", "input-halts": "focus" };
  frame.message = { edge: "input-halts", label: "⟨M, w⟩" };
  rec.step(frame, "halts gets a program M and an input w, and must say whether M stops on w.", LINES.halts);

  frame.hidden = [];
  frame.marks = { accepts: "accent", halts: "focus", mprime: "change", "halts-mprime": "change" };
  frame.message = { edge: "halts-mprime", label: "build" };
  rec.step(
    frame,
    "Step one is the translation f: build a new program M′. On input x, M′ runs M on x, and if M ever stops, M′ accepts, whatever M answered. Building M′ only writes text. It never runs M, so it always finishes.",
    LINES.build,
  );

  frame.marks = { accepts: "accent", halts: "focus", mprime: "focus", "halts-accepts": "focus" };
  frame.message = { edge: "halts-accepts", label: "⟨M′, w⟩" };
  rec.step(frame, "Step two: ask accepts whether M′ accepts w. The whole trick is in how M′ was built: it accepts w exactly when M stops on w.", LINES.ask);

  frame.marks = { accepts: "accent", halts: "focus", mprime: "settled", "halts-accepts": "settled" };
  frame.message = { edge: "halts-accepts", label: "true", reverse: true };
  rec.step(
    frame,
    "Case 1: M stops on w. Then M′ reaches its accept line on w, accepts says true, and halts returns true. Right.",
    [LINES.accept, LINES.ask],
  );

  frame.marks = { accepts: "accent", halts: "focus", mprime: "dim", "halts-accepts": "settled" };
  frame.message = { edge: "halts-accepts", label: "false", reverse: true };
  rec.step(
    frame,
    "Case 2: M runs forever on w. Then M′ is stuck inside M(x) and never accepts, so accepts says false (it is a decider: it answers without running M′ forever). halts returns false. Right again.",
    [LINES.run, LINES.ask],
  );

  frame.message = undefined;
  frame.marks = { halts: "change", accepts: "dim", input: "settled", "input-halts": "settled", mprime: "settled", "halts-mprime": "settled" };
  rec.step(
    frame,
    "So halts always stops with the right answer: a decider for the halting problem, which cannot exist. The only thing we assumed was accepts, so accepts cannot exist. Acceptance is undecidable. In symbols: HALT ≤ A_TM.",
    [...LINES.accepts, ...LINES.halts],
  );

  return rec.done();
}

/* ─────────────────────────── One problem leads to many ─────────────────────────── */

const PROBLEMS: DiagramNode[] = [
  { id: "halt", label: "HALT", kind: "object", x: 12, y: 22, members: ["does M stop on w?"] },
  { id: "atm", label: "A_TM", kind: "object", x: 42, y: 22, members: ["does M accept w?"] },
  { id: "etm", label: "E_TM", kind: "object", x: 74, y: 22, members: ["is L(M) empty?"] },
  { id: "eqtm", label: "EQ_TM", kind: "object", x: 80, y: 78, members: ["L(M₁) = L(M₂)?"] },
  { id: "regtm", label: "REGULAR_TM", kind: "object", x: 36, y: 78, members: ["is L(M) regular?"] },
];

export interface ChainStep {
  /** The reduction this step adds, as an edge from the known undecidable problem to the new one. */
  from: string;
  to: string;
  /** What the translation builds, shown traveling along the arrow. */
  build: string;
  caption: string;
}

/** Each reduction: what the translation builds from the known problem's input, and why answering the new problem answers the old one. */
export const CHAIN: ChainStep[] = [
  {
    from: "halt",
    to: "atm",
    build: "M′: run M, accept",
    caption: "The reduction from the last section: M′ runs M and then accepts, so M′ accepts w exactly when M stops on w. Acceptance is undecidable.",
  },
  {
    from: "atm",
    to: "etm",
    build: "M_w: run M on w",
    caption:
      "From ⟨M, w⟩ build M_w: it ignores its own input and runs M on w, accepting if M does. If M accepts w, M_w accepts every string; if not, none. So \"is L(M_w) empty?\" answers \"does M accept w?\", flipped. Emptiness is undecidable.",
  },
  {
    from: "etm",
    to: "eqtm",
    build: "compare with M∅",
    caption:
      "Let M∅ be a machine that rejects everything. L(M) is empty exactly when M and M∅ accept the same strings, so a decider for equivalence would decide emptiness. Equivalence is undecidable: no tool can check that a refactor did not change what a program does.",
  },
  {
    from: "atm",
    to: "regtm",
    build: "M′: 0ⁿ1ⁿ or all",
    caption:
      "From ⟨M, w⟩ build M′: on input x, accept if x is 0ⁿ1ⁿ; otherwise run M on w and accept if it does. If M accepts w, M′ accepts every string (regular); if not, exactly 0ⁿ1ⁿ (not regular). Regularity is undecidable.",
  },
];

/**
 * The chain of reductions as a diagram: problems as boxes, a reduction as an arrow from the problem already known
 * to be undecidable to the new one. Marks: settled = known undecidable, change = the problem this step proves.
 */
export function recordChain(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const edges = CHAIN.map((step) => ({ id: `${step.from}-${step.to}`, from: step.from, to: step.to, kind: "uses" as const, label: "≤" }));
  const frame = diagramFrame(PROBLEMS, edges);
  const known = new Set(["halt"]);
  const shown = new Set(["halt"]);
  const hide = () => [...PROBLEMS.map((p) => p.id).filter((id) => !shown.has(id)), ...edges.filter((e) => !shown.has(e.id)).map((e) => e.id)];

  frame.hidden = hide();
  frame.marks = { halt: "settled" };
  rec.step(frame, "Start from one problem known to be undecidable: the halting problem. Each arrow below is a reduction, pointing from a problem we know is undecidable to a new one.");

  for (const step of CHAIN) {
    const id = `${step.from}-${step.to}`;
    shown.add(step.to);
    shown.add(id);
    frame.hidden = hide();
    frame.marks = Object.fromEntries([...known].map((p) => [p, "settled" as const]));
    frame.marks[step.from] = "focus";
    frame.marks[step.to] = "change";
    frame.marks[id] = "change";
    frame.message = { edge: id, label: step.build };
    rec.step(frame, step.caption);
    known.add(step.to);
  }

  frame.message = undefined;
  frame.marks = Object.fromEntries([...known, ...edges.map((e) => e.id)].map((id) => [id, "settled" as const]));
  rec.step(
    frame,
    "Every one of these follows the same recipe: build a machine whose behavior depends on whether M accepts w, so the new question answers the old one. Rice's theorem turns the recipe into one proof that covers every question about what a program accepts.",
  );
  return rec.done();
}
