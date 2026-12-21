import { createRecorder, diagramFrame, type DiagramEdge, type DiagramFrame, type DiagramNode, type Timeline, type VizMark } from "@cs/visualization";
import { checkTypes, lineOf, lowerAssignment, parseAssignment, tokenize, type Assignment, type BaseType } from "@cs/compilation-shared";
import { COMPILE_SOURCE } from "./source";

/** The textbook's running example (figure 1.7), with shorter names. */
export const STATEMENT_TEXT = "pos = init + rate * 60";
export const STATEMENT: Assignment = parseAssignment(STATEMENT_TEXT);
export const SYMBOLS: Record<string, BaseType> = { pos: "float", init: "float", rate: "float" };

const line = (needle: string) => lineOf(COMPILE_SOURCE, needle);
export const LINES = {
  compile: line("function compile"),
  lex: line("lex(source"),
  parse: line("parse(tokens)"),
  check: line("check(tree"),
  lower: line("lower(typed)"),
  optimize: line("optimize(code)"),
  generate: line("generate(better"),
} as const;

/** The lexer numbers each name by its entry in the symbol table: pos is id1, init id2, rate id3. */
export function symbolNumbers(): Map<string, number> {
  const numbers = new Map<string, number>();
  for (const token of tokenize(STATEMENT_TEXT)) if (token.kind === "id" && !numbers.has(token.text)) numbers.set(token.text, numbers.size + 1);
  return numbers;
}

/** The token stream in the textbook's notation: ⟨id,1⟩ for the first name in the symbol table. */
export function tokenStream(): string {
  const numbers = symbolNumbers();
  return tokenize(STATEMENT_TEXT)
    .map((token) => (token.kind === "id" ? `⟨id,${numbers.get(token.text)}⟩` : token.text))
    .join(" ");
}

/** Replaces each name by its symbol table number, as every phase after the lexer sees it. */
const numbered = (text: string) => text.replace(/\b(pos|init|rate)\b/g, (name) => `id${symbolNumbers().get(name)}`);

/** Three-address code for the statement, from the field's own type checker and translator. */
export function intermediateCode(): string[] {
  return lowerAssignment(STATEMENT, checkTypes(STATEMENT, SYMBOLS).types).code.map(numbered);
}

/** The optimizer's result and the generated code, as in the textbook's figure 1.7. */
export const OPTIMIZED = ["t1 = id3 * 60.0", "id1 = id2 + t1"];
export const MACHINE = ["LDF  R2, id3", "MULF R2, R2, #60.0", "LDF  R1, id2", "ADDF R1, R1, R2", "STF  id1, R1"];

const NODES: DiagramNode[] = [
  { id: "source", label: "Source text", kind: "client", x: 11, y: 50 },
  { id: "lexer", label: "Lexer", kind: "class", x: 24, y: 13 },
  { id: "parser", label: "Parser", kind: "class", x: 55, y: 13 },
  { id: "checker", label: "Type checker", kind: "class", x: 86, y: 13 },
  { id: "ir", label: "IR generator", kind: "class", x: 86, y: 87 },
  { id: "optimizer", label: "Optimizer", kind: "class", x: 55, y: 87 },
  { id: "codegen", label: "Code generator", kind: "class", x: 24, y: 87 },
  { id: "symbols", label: "Symbol table", kind: "object", x: 55, y: 50 },
];

const EDGES: DiagramEdge[] = [
  { id: "read", from: "source", to: "lexer", kind: "uses" },
  { id: "tokens", from: "lexer", to: "parser", kind: "uses" },
  { id: "tree", from: "parser", to: "checker", kind: "uses" },
  { id: "typed", from: "checker", to: "ir", kind: "uses" },
  { id: "code", from: "ir", to: "optimizer", kind: "uses" },
  { id: "better", from: "optimizer", to: "codegen", kind: "uses" },
  { id: "enter", from: "lexer", to: "symbols", kind: "creates" },
  { id: "lookup", from: "checker", to: "symbols", kind: "uses" },
  { id: "storage", from: "codegen", to: "symbols", kind: "uses" },
];

/** The phases in order, each with the edge its input arrives on. */
export const PHASES = ["lexer", "parser", "checker", "ir", "optimizer", "codegen"] as const;

/**
 * One statement through the six phases of figure 1.7. Each phase's box lists what it hands to the next one.
 *
 * Marks: focus = the phase working now; change = what it just wrote (its output, a symbol table entry);
 * settled = phases that are done; accent = the symbol table, which every phase shares.
 */
export function recordPhases(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const members: Record<string, string[]> = { source: [STATEMENT_TEXT] };
  const done = new Set<string>();
  const frame = (marks: Record<string, VizMark>, message?: DiagramFrame["message"], hidden: string[] = []): DiagramFrame => {
    const base = diagramFrame(
      NODES.map((node) => (members[node.id] ? { ...node, members: members[node.id] } : node)),
      EDGES,
    );
    const settled = Object.fromEntries([...done].map((id) => [id, "settled" as VizMark]));
    return { ...base, marks: { symbols: "accent", ...settled, ...marks }, ...(message && { message }), hidden };
  };
  const numbers = symbolNumbers();
  const names = [...numbers.keys()];

  rec.step(
    frame({ source: "focus" }, undefined, [...PHASES, "symbols", ...EDGES.map((e) => e.id)]),
    `A compiler gets the statement ${STATEMENT_TEXT} as plain characters. It will not read it in one go: six phases each turn it into a form that is easier for the next one.`,
    LINES.compile,
  );

  members.lexer = [tokenStream()];
  members.symbols = names.map((name) => `${numbers.get(name)}  ${name}`);
  rec.step(
    frame({ lexer: "focus", read: "focus", source: "settled" }, { edge: "read", label: "characters" }),
    `The lexer groups the characters into tokens: names, operators and numbers, with the spaces gone. Each name gets an entry in the symbol table, so pos becomes ⟨id,1⟩.`,
    LINES.lex,
  );
  rec.step(
    frame({ lexer: "focus", enter: "change", symbols: "change" }, { edge: "enter", label: names.join(", ") }),
    `The symbol table now has ${names.join(", ")}, numbered 1 to ${names.length}. Every later phase refers to a name by that entry, and adds what it learns about it.`,
    LINES.lex,
  );
  done.add("lexer");

  members.parser = [numbered("pos = init + (rate * 60)")];
  rec.step(
    frame({ parser: "focus", tokens: "focus" }, { edge: "tokens", label: "tokens" }),
    `The parser checks the tokens against the grammar and builds a syntax tree. The tree says what the text only implies: rate * 60 is done first, because * binds tighter than +.`,
    LINES.parse,
  );
  done.add("parser");

  rec.step(
    frame({ checker: "focus", tree: "focus" }, { edge: "tree", label: "syntax tree" }),
    `The type checker walks the tree. pos, init and rate are floats, but 60 is an int, and the machine cannot multiply a float by an int.`,
    LINES.check,
  );
  members.symbols = names.map((name) => `${numbers.get(name)}  ${name}  ${SYMBOLS[name]}`);
  members.checker = [numbered("rate * inttofloat(60)")];
  rec.step(
    frame({ checker: "focus", lookup: "focus", symbols: "change" }, { edge: "lookup", label: "types" }),
    `So it wraps 60 in inttofloat, a conversion the programmer never wrote. A program that cannot be fixed this way, such as one adding a string to a number, stops here with an error.`,
    LINES.check,
  );
  done.add("checker");

  const ir = intermediateCode();
  members.ir = ir.slice(0, 3);
  rec.step(
    frame({ ir: "focus", typed: "focus" }, { edge: "typed", label: "typed tree" }),
    `The IR generator flattens the tree into three-address code: at most one operator per instruction, each result in a new temporary. ${ir.length} instructions, the last one ${ir.at(-1)}.`,
    LINES.lower,
  );
  done.add("ir");

  members.optimizer = OPTIMIZED;
  rec.step(
    frame({ optimizer: "focus", code: "focus" }, { edge: "code", label: "three-address code" }),
    `The optimizer does the conversion of 60 once, at compile time (it is 60.0), and drops the copy into t3. ${ir.length} instructions become ${OPTIMIZED.length}.`,
    LINES.optimize,
  );
  done.add("optimizer");

  members.codegen = MACHINE.slice(1, 4);
  rec.step(
    frame({ codegen: "focus", better: "focus" }, { edge: "better", label: "better code" }),
    `The code generator picks real instructions and registers: load rate and init into registers, multiply, add, store into pos. ${MACHINE.length} machine instructions in all.`,
    LINES.generate,
  );
  rec.step(
    frame({ codegen: "focus", storage: "focus" }, { edge: "storage", label: "addresses" }),
    `It asks the symbol table where each name lives in memory, the last thing the table is needed for.`,
    LINES.generate,
  );
  done.add("codegen");

  rec.step(
    frame({ source: "settled" }),
    `Done. The lexer, parser and type checker understood the program (the front end); the IR generator, optimizer and code generator rewrote it for a machine (the back end).`,
    LINES.compile,
  );
  return rec.done();
}
