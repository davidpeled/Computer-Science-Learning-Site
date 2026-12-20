import { branch, createRecorder, defineTree, treeFrame, type Timeline, type TreeFrame, type TreeShape, type TreeSpec, type VizMark } from "@cs/visualization";
import { defineTruthTable, lineOf, TRUTH_NOTE_MAX, truthCellKey, truthTableFrame, type TruthCell, type TruthTableFrame, type TruthTableShape } from "@cs/logic-shared";
import { checkFoLine, foRuleText, freeVariables, showFo, substitute, type FoFormula, type FoLine, type Term } from "./first-order";
import { SUBSTITUTE_SOURCE } from "./source";

const line = (needle: string) => lineOf(SUBSTITUTE_SOURCE, needle);
export const SUBSTITUTE_LINES = {
  start: line("function substitute"),
  keep: line("if (arg.kind !== \"var\" || arg.name !== x) return arg;"),
  captured: line("throw new Error"),
  replace: line("return t; // a free x"),
  quantifier: line("return { ...phi, body: substitute"),
} as const;

/* ──────────────────────────── Substitution ─────────────────────────── */

type Node = { id: string; label: string; formula?: FoFormula; term?: Term; children: Node[] };

/** The formula as a tree: connectives and quantifiers inside, the atoms' arguments as leaves. Ids in pre-order. */
function nodesOf(formula: FoFormula): Node {
  let next = 0;
  const id = () => `n${next++}`;
  const build = (f: FoFormula): Node => {
    switch (f.kind) {
      case "atom": {
        const node: Node = { id: id(), label: f.pred, formula: f, children: [] };
        node.children = f.args.map((term) => ({ id: id(), label: term.name, term, children: [] }));
        return node;
      }
      case "not": {
        const node: Node = { id: id(), label: "¬", formula: f, children: [] };
        node.children = [build(f.arg)];
        return node;
      }
      case "implies": {
        const node: Node = { id: id(), label: "→", formula: f, children: [] };
        node.children = [build(f.left), build(f.right)];
        return node;
      }
      default: {
        const node: Node = { id: id(), label: `${f.kind === "forall" ? "∀" : "∃"}${f.variable}`, formula: f, children: [] };
        node.children = [build(f.body)];
        return node;
      }
    }
  };
  return build(formula);
}

export function substitutionTree(formula: FoFormula): TreeShape {
  const toSpec = (node: Node): TreeSpec => branch(node.id, node.label, ...node.children.map(toSpec));
  return defineTree("tree", toSpec(nodesOf(formula)));
}

/**
 * φ[t/x] for each term in turn, walking the tree as the code does: a quantifier adds its variable to the bound
 * list, a free x is replaced, and a replacement whose variable is bound there is refused.
 *
 * Marks: focus = the node being looked at; accent = a quantifier the walk is under; settled = a replaced x;
 * change = an x whose replacement would be captured.
 */
export function recordSubstitution(formula: FoFormula, x: string, terms: readonly Term[]): Timeline<TreeFrame> {
  const root = nodesOf(formula);
  const rec = createRecorder<TreeFrame>();
  rec.step(
    treeFrame(),
    `φ(x) = ${showFo(formula)}. Axiom A4 says ∀x φ → φ[t/x]: what holds for every x holds for any term t. φ[t/x] replaces the free x's of φ by t. Watch it with t = ${terms.map((t) => t.name).join(", then t = ")}.`,
    SUBSTITUTE_LINES.start,
  );
  for (const t of terms) {
    const marks: Record<string, VizMark> = {};
    const labels: Record<string, string> = {};
    const result = substitute(formula, x, t);
    let stopped = false;
    const walk = (node: Node, bound: string[]) => {
      if (stopped) return;
      if (node.formula && (node.formula.kind === "forall" || node.formula.kind === "exists")) {
        const variable = node.formula.variable;
        marks[node.id] = "accent";
        rec.step(
          treeFrame({ marks: { ...marks, [node.id]: "focus" }, labels: { ...labels } }),
          variable === x
            ? `${node.label} binds x itself: every x below it is bound, so nothing below changes.`
            : `${node.label}: below this node, ${variable} is bound. A ${variable} placed here by the substitution would mean this quantifier's ${variable}, not the outside one.`,
          SUBSTITUTE_LINES.quantifier,
        );
        if (variable === x) return;
        for (const child of node.children) walk(child, [...bound, variable]);
        return;
      }
      if (node.term) {
        if (node.term.kind !== "var" || node.term.name !== x) return;
        if (t.kind === "var" && bound.includes(t.name)) {
          marks[node.id] = "change";
          labels[node.id] = t.name;
          stopped = true;
          rec.step(
            treeFrame({ marks: { ...marks }, labels: { ...labels } }),
            `A free x under ∃${t.name}: putting ${t.name} here, the quantifier would capture it. The new ${t.name} would no longer be the outside ${t.name} the substitution meant, and the formula would say something else. ${t.name} is not free for x in φ, so A4 may not use it.`,
            SUBSTITUTE_LINES.captured,
          );
          return;
        }
        marks[node.id] = "settled";
        labels[node.id] = t.name;
        rec.step(treeFrame({ marks: { ...marks }, labels: { ...labels } }), `A free x${bound.length ? `, under ${bound.map((b) => `a quantifier on ${b}`).join(" and ")} that ${t.name} is not` : ""}: replace it by ${t.name}.`, SUBSTITUTE_LINES.replace);
        return;
      }
      for (const child of node.children) walk(child, bound);
    };
    walk(root, []);
    if (result) {
      rec.step(
        treeFrame({ marks: { ...marks }, labels: { ...labels } }),
        `Done: φ[${t.name}/x] = ${showFo(result)}. ${t.name} is free for x, so ∀x φ → φ[${t.name}/x] is an instance of A4.`,
        SUBSTITUTE_LINES.start,
      );
    }
  }
  return rec.done();
}

/* ─────────────────────────────── The proof ──────────────────────────── */

export const proofTable = (lines: readonly FoLine[]): TruthTableShape =>
  defineTruthTable(
    [
      { id: "n", label: "#", input: true },
      { id: "rule", label: "Rule" },
    ],
    lines.length,
    "Formula",
  );

/**
 * The checker on a first-order proof, line by line, as in the formal proofs lesson, with A4 and Gen added.
 *
 * Marks: focus = the line being checked; accent = the lines it uses; settled = checked lines; change = its rule.
 */
export function recordProof(lines: readonly FoLine[], hypotheses: readonly FoFormula[]): Timeline<TruthTableFrame> {
  const shape = proofTable(lines);
  const rec = createRecorder<TruthTableFrame>();
  const values: TruthCell[][] = lines.map((l, i) => [String(i + 1), foRuleText(l.why)]);
  const notes = Object.fromEntries(lines.map((l, i) => [i, showFo(l.formula, true)]));
  for (const note of Object.values(notes)) if (note.length > TRUTH_NOTE_MAX) throw new Error(`"${note}" is too long for the note column.`);
  const settled: Record<string, VizMark> = {};
  const hidden = (upTo: number) => lines.map((_, i) => i).filter((i) => i > upTo);
  const goal = `${hypotheses.map((h) => showFo(h)).join(", ")} ⊢ ${showFo(lines.at(-1)!.formula)}`;

  rec.step(truthTableFrame(shape, { values, notes, hiddenRows: hidden(-1) }), `The goal: ${goal}. “Every P is a Q, and everything is a P, so everything is a Q.” The rules are the propositional ones plus A4 and Gen.`);
  for (const [i, l] of lines.entries()) {
    const reason = checkFoLine(lines, i, hypotheses);
    if (reason) throw new Error(`Line ${i + 1} does not check: ${reason}`);
    const rowMarks: Record<number, VizMark> = { [i]: "focus" };
    let caption: string;
    const text = showFo(l.formula);
    if (l.why.rule === "hyp") caption = `Line ${i + 1}, ${text}: a hypothesis.`;
    else if (l.why.rule === "A4") {
      const left = l.formula.kind === "implies" ? l.formula.left : l.formula;
      caption = `Line ${i + 1} is A4 with t = ${l.why.term.name}: ${showFo(left)} implies its body with ${l.why.term.name} put in place of x${l.why.term.name === "x" ? ", which is the body itself. A variable is always free for itself" : ""}.`;
    } else if (l.why.rule === "mp") {
      const [a, b] = l.why.from;
      rowMarks[a - 1] = "accent";
      rowMarks[b - 1] = "accent";
      caption = `Line ${i + 1}, ${text}: modus ponens on lines ${a} and ${b}, exactly as in propositional logic.`;
    } else {
      rowMarks[l.why.from - 1] = "accent";
      const variable = l.formula.kind === "forall" ? l.formula.variable : "x";
      const closed = hypotheses.every((h) => !freeVariables(h).has(variable));
      caption = `Line ${i + 1}, ${text}: generalization from line ${l.why.from}. ${variable} is not free in any hypothesis${closed ? "" : " used"}, so the proof assumed nothing about ${variable}: it was an arbitrary element, and what holds for it holds for all.`;
    }
    rec.step(truthTableFrame(shape, { values, notes, hiddenRows: hidden(i), rowMarks, cellMarks: { ...settled, [truthCellKey(i, "rule")]: "change" } }), caption);
    settled[truthCellKey(i, "n")] = "settled";
    settled[truthCellKey(i, "rule")] = "settled";
  }
  rec.step(
    truthTableFrame(shape, { values, notes, cellMarks: settled, rowMarks: { [lines.length - 1]: "accent" }, verdict: { holds: true, text: `Proved: ${goal}` } }),
    `Every line checks: ${goal}. The pattern is the everyday one: drop the ∀ to talk about one arbitrary x, reason propositionally, then put the ∀ back.`,
  );
  return rec.done();
}
