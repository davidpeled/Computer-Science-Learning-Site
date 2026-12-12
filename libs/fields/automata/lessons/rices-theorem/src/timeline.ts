import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf } from "@cs/automata-shared";
import { SOURCE } from "./source";

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  property: [at("// P: a property"), at("// Suppose this existed"), at("declare function hasP")],
  witness: [at("// The empty language lacks P"), at("declare const MP")],
  accepts: [at("// Then this would decide acceptance."), at("function accepts")],
  build: [at("const Mprime"), at('if (M(w) !== "accept")'), at("return MP(x);"), at("};")],
  ask: at("return hasP(Mprime);"),
  yes: at("return MP(x);"),
  no: at('if (M(w) !== "accept")'),
} as const;

/**
 * Rice's theorem's proof as a diagram: accepts (being built) builds M′ from M and w, then asks the supposed decider
 * for P about M′. M′ accepts either MP's language (which has P) or nothing (which lacks P).
 *
 * Marks: accent = the supposed decider, focus = what is running now, change = what this step builds or
 * concludes, settled = an answer shown to be right, dim = what the argument rules out.
 */
export function recordProof(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "input", label: "question", kind: "client", x: 10, y: 50, members: ["⟨M, w⟩"] },
      { id: "accepts", label: "accepts", kind: "class", x: 38, y: 50, members: ["accepts(M, w)"] },
      { id: "mprime", label: "M′", kind: "object", x: 72, y: 16, members: ["run M on w", "then run MP on x"] },
      { id: "hasp", label: "hasP", kind: "interface", x: 72, y: 84, members: ["hasP(M)", "L(MP) has P, ∅ not"] },
    ],
    [
      { id: "input-accepts", from: "input", to: "accepts", kind: "uses", label: "asks" },
      { id: "accepts-mprime", from: "accepts", to: "mprime", kind: "creates", label: "builds" },
      { id: "accepts-hasp", from: "accepts", to: "hasp", kind: "uses", label: "asks" },
    ],
  );

  frame.hidden = ["input", "accepts", "mprime"];
  frame.marks = { hasp: "accent" };
  rec.step(
    frame,
    'Take any property P of the language a program accepts ("accepts hello", "accepts nothing", "accepts a regular language"), as long as some programs have it and some do not. Suppose hasP(M) decides it.',
    LINES.property,
  );

  rec.step(
    frame,
    "Two facts to set up. The empty language either has P or not; say it does not (if it does, run the same proof with \"not P\", which is decidable exactly when P is). And since P is not trivial, some program MP accepts a language that has P.",
    LINES.witness,
  );

  frame.hidden = ["input", "mprime"];
  frame.marks = { hasp: "accent", accepts: "change" };
  rec.step(
    frame,
    "The plan: use hasP to write accepts(M, w), a decider for acceptance. The reductions lesson showed acceptance is undecidable, so hasP cannot exist.",
    LINES.accepts,
  );

  frame.hidden = ["mprime"];
  frame.marks = { hasp: "accent", accepts: "focus", input: "focus", "input-accepts": "focus" };
  frame.message = { edge: "input-accepts", label: "⟨M, w⟩" };
  rec.step(frame, "accepts gets a program M and an input w.", LINES.accepts);

  frame.hidden = [];
  frame.marks = { hasp: "accent", accepts: "focus", mprime: "change", "accepts-mprime": "change" };
  frame.message = { edge: "accepts-mprime", label: "build" };
  rec.step(
    frame,
    "Build M′. On any input x, M′ first runs M on w, ignoring x. If M accepts w, M′ then runs MP on x and gives MP's answer. Building it only writes text; nothing runs yet.",
    LINES.build,
  );

  frame.marks = { hasp: "accent", accepts: "focus", mprime: "focus", "accepts-hasp": "focus" };
  frame.message = { edge: "accepts-hasp", label: "hasP(M′)" };
  rec.step(frame, "Ask hasP about M′. The answer depends only on the language M′ accepts, and that language depends on whether M accepts w.", LINES.ask);

  frame.marks = { hasp: "accent", accepts: "focus", mprime: "settled", "accepts-hasp": "settled" };
  frame.message = { edge: "accepts-hasp", label: "true", reverse: true };
  rec.step(
    frame,
    "Case 1: M accepts w. Then M′ gets past its first line on every x and accepts exactly what MP accepts. That language has P, so hasP says true, and accepts returns true. Right.",
    [LINES.yes, LINES.ask],
  );

  frame.marks = { hasp: "accent", accepts: "focus", mprime: "dim", "accepts-hasp": "settled" };
  frame.message = { edge: "accepts-hasp", label: "false", reverse: true };
  rec.step(
    frame,
    "Case 2: M does not accept w (it rejects, or runs forever). Then M′ accepts nothing at all. The empty language lacks P, so hasP says false, and accepts returns false. Right again.",
    [LINES.no, LINES.ask],
  );

  frame.message = undefined;
  frame.marks = { accepts: "change", hasp: "dim", input: "settled", "input-accepts": "settled", mprime: "settled", "accepts-mprime": "settled" };
  rec.step(
    frame,
    "So accepts would decide acceptance, which is impossible. P was any non-trivial property of what a program accepts, so every such property is undecidable. That is Rice's theorem.",
    [...LINES.property, ...LINES.accepts],
  );

  return rec.done();
}
