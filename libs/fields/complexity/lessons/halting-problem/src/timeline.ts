import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { ALL_CLASS_IDS, PROBLEMS, defineClassMap, lineOf, recordClassMap, type ClassMapFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

const at = (needle: string) => lineOf(SOURCE, needle);

export const LINES = {
  halts: [at("// Suppose someone wrote this"), at("// true if program(input)"), at("declare function halts")],
  paradox: [at("function paradox"), at("if (halts(program, program))"), at("while (true) {}"), at('// halts said "it runs forever"')],
  call: [at("const src"), at("paradox(src)")],
  ask: at("if (halts(program, program))"),
  loop: at("while (true) {}"),
  stop: at('// halts said "it runs forever"'),
} as const;

/**
 * The proof by contradiction as a diagram: the program that runs paradox on its own source, paradox, the claimed
 * `halts`, and the two ways paradox can go. Each step can send the call or the answer along an edge.
 *
 * Colors: accent = the claimed decider, focus = what is running now, change = the outcome of a case,
 * settled = a fact the argument has established, dim = what the argument rules out.
 */
export function recordParadox(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "main", label: "main", kind: "client", x: 10, y: 50, members: ["paradox(src)"] },
      { id: "paradox", label: "paradox", kind: "class", x: 38, y: 50, members: ["paradox(program)"] },
      { id: "halts", label: "halts", kind: "interface", x: 72, y: 14, members: ["halts(program, input)"] },
      { id: "loop", label: "loop forever", kind: "object", x: 88, y: 56, members: ["while (true)"] },
      { id: "stop", label: "stop", kind: "object", x: 62, y: 86, members: ["return"] },
    ],
    [
      { id: "main-paradox", from: "main", to: "paradox", kind: "uses", label: "runs" },
      { id: "paradox-halts", from: "paradox", to: "halts", kind: "uses", label: "asks" },
      { id: "paradox-loop", from: "paradox", to: "loop", kind: "uses", label: "if true" },
      { id: "paradox-stop", from: "paradox", to: "stop", kind: "uses", label: "if false" },
    ],
  );

  frame.hidden = ["main", "paradox", "loop", "stop"];
  frame.marks = { halts: "accent" };
  rec.step(
    frame,
    "Suppose someone hands us halts(program, input). It never gets stuck, and it is always right: true if the program would stop on that input, false if it would run forever. Let's see what goes wrong.",
    LINES.halts,
  );

  frame.hidden = ["main"];
  frame.marks = { halts: "accent", paradox: "focus", "paradox-halts": "focus" };
  rec.step(
    frame,
    "Write a short program, paradox. It asks halts about a program run on its own text, then does the opposite: if halts says it stops, paradox loops forever; if halts says it runs forever, paradox stops.",
    LINES.paradox,
  );

  frame.hidden = [];
  frame.marks = { halts: "accent", main: "focus", "main-paradox": "focus", paradox: "focus" };
  frame.message = { edge: "main-paradox", label: "paradox(src)" };
  rec.step(frame, "Now the twist: give paradox its own source code. A program is just text, so nothing stops us.", LINES.call);

  frame.marks = { halts: "accent", paradox: "focus", "paradox-halts": "focus" };
  frame.message = { edge: "paradox-halts", label: "halts(src, src)" };
  rec.step(
    frame,
    'paradox asks halts the question about itself: "does paradox stop when it is given paradox\'s source?" halts must answer, and the answer must be true or false.',
    LINES.ask,
  );

  frame.marks = { halts: "accent", paradox: "focus", "paradox-halts": "focus" };
  frame.message = { edge: "paradox-halts", label: "true", reverse: true };
  rec.step(frame, 'Case 1: halts answers true, "paradox stops".', LINES.ask);

  frame.message = undefined;
  frame.marks = { halts: "dim", paradox: "focus", "paradox-loop": "change", loop: "change" };
  rec.step(frame, "Then paradox enters while (true) and never stops. halts said it would stop, so halts was wrong.", LINES.loop);

  frame.marks = { halts: "accent", paradox: "focus", "paradox-halts": "focus", loop: "dim", "paradox-loop": "dim" };
  frame.message = { edge: "paradox-halts", label: "false", reverse: true };
  rec.step(frame, 'Case 2: halts answers false, "paradox runs forever".', LINES.ask);

  frame.message = undefined;
  frame.marks = { halts: "dim", paradox: "focus", "paradox-stop": "change", stop: "change", loop: "dim", "paradox-loop": "dim" };
  rec.step(frame, "Then paradox skips the loop and stops at once. halts said it would run forever, so halts was wrong again.", LINES.stop);

  frame.marks = { halts: "dim", "paradox-halts": "dim", main: "settled", paradox: "settled", "main-paradox": "settled", loop: "settled", stop: "settled" };
  rec.step(
    frame,
    "Both answers are wrong, and there is no third. So no program can be the halting decider we supposed: whatever halts you write, the paradox built around it is an input it gets wrong. The halting problem is undecidable.",
    [...LINES.halts, ...LINES.call],
  );

  return rec.done();
}

/* ────────────────────────────── The map ────────────────────────────── */

const { primes, sat, chess, regexEq, halting, progEq, tiling } = PROBLEMS;
/** Halting takes the middle slot of the undecidable column, so its arrows go up and down without crossing a chip. */
export const MAP = defineClassMap([primes, sat, chess, regexEq, progEq, halting, tiling]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, [...ALL_CLASS_IDS, "primes", "sat", "chess", "regexEq"], [
    {
      marks: { expspace: "accent", primes: "settled", sat: "settled", chess: "settled", regexEq: "settled" },
      caption:
        "Every class on this map, out to EXPSPACE, is made of decidable problems: some program always stops with the right answer. It may take exponential time, but it finishes.",
    },
    {
      show: ["halting"],
      marks: { halting: "change" },
      caption: "The halting problem sits outside all of them. No amount of time or memory helps: no program answers it correctly for every program and input.",
    },
    {
      show: ["progEq"],
      marks: { halting: "settled", progEq: "change" },
      arrows: [{ from: "halting", to: "progEq", mark: "change" }],
      caption:
        'Reductions spread it. To ask "does P stop on x?", compare "run P on x, then return 0" with "return 0". They do the same thing exactly when P stops. So no program can check whether two programs are equivalent.',
    },
    {
      show: ["tiling"],
      marks: { halting: "settled", progEq: "settled", tiling: "change" },
      arrows: [
        { from: "halting", to: "progEq", mark: "settled" },
        { from: "halting", to: "tiling", mark: "change" },
      ],
      caption:
        "Even a puzzle can be undecidable. Square tiles with colored edges can be designed to copy a program's run, row by row, so they cover the whole plane exactly when the program never stops.",
    },
    {
      marks: { nphard: "accent", halting: "focus", sat: "settled" },
      arrows: [{ from: "sat", to: "halting", mark: "focus" }],
      caption:
        "The halting problem is also NP-hard: a program that tries every setting of a formula and stops when one works halts exactly when the formula is satisfiable. Being hard has no ceiling.",
    },
  ]);
}
