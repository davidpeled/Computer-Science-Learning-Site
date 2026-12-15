import { Callout, CodeBlock, Figure, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { Stage, treeFrame, TreeViewStatic, TreeVisualizer, type VizMark } from "@cs/visualization";
import { FactTable } from "@cs/automata-shared";
import { EXAMPLE, PARSE_TREE_EXAMPLE } from "./lesson-data";
import { PROGRAM, PROGRAM_SOURCE } from "./program";
import { EVALUATE_SOURCE, PARSER_SOURCE } from "./source";
import { astTree, parse, parseTree } from "./syntax";
import { astShape, recordBuild, recordEvaluate, recordProgram } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const EXAMPLE_AST = parse(EXAMPLE);
const EXAMPLE_SHAPE = astShape(EXAMPLE_AST);
const BUILD = recordBuild(EXAMPLE);
const EVALUATE = recordEvaluate(EXAMPLE_AST);
const PROGRAM_RUN = recordProgram();

/** The parse tree and the AST of the same expression, with what survives into the AST marked in both. */
const CST = parseTree(PARSE_TREE_EXAMPLE);
const CST_FRAME = treeFrame({ marks: Object.fromEntries(CST.kept.map((id) => [id, "accent" as VizMark])) });
const AST = astTree(parse(PARSE_TREE_EXAMPLE)).shape;
const AST_FRAME = treeFrame({ marks: Object.fromEntries(AST.nodes.map((node) => [node.id, "accent" as VizMark])) });

const GRAMMAR: [string, string][] = [
  ["Expr → Expr + Term | Expr - Term | Term", "A sum is a sum, plus or minus one more term"],
  ["Term → Term * Factor | Term / Factor | Factor", "A product is a product, times or divided by one more factor"],
  ["Factor → number | ( Expr )", "A factor is a number, or a whole expression in brackets"],
];

const DROPPED: [string, string, string][] = [
  ["Chains of one child", "Expr → Term → Factor → 2", "Only say 2 is also a term and an expression"],
  ["Brackets", "( and )", "The shape of the tree already groups 3 + 4"],
  ["Operator leaves", "Term with children Term, *, Factor", "Become one * node with two children"],
  ["Semicolons, commas, keywords", "; , then", "Punctuation that only helped the parser"],
];

const USES: [string, string][] = [
  ["Compilers and interpreters", "Check types, then evaluate the tree or turn it into machine code or bytecode"],
  ["Linters (ESLint, Pylint)", "Each rule visits the nodes it cares about, like every == comparison, and reports it"],
  ["Formatters (Prettier, gofmt)", "Throw away the original spacing and print the tree again, in one standard style"],
  ["Editors", "Go to definition, rename a variable everywhere, fold a block: all find nodes, not text"],
  ["Codemods and Babel", "Rewrite the tree (rename an API, add an argument) and print it back as code"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            To a computer, source code starts as a string of characters. 2 + 3 * 4 is nine characters, and nothing in them
            says that 3 * 4 happens first. Before a program can be checked, run or compiled, something has to find its
            structure: which operations there are, and what each one works on.
          </p>
          <p>
            That structure is a tree. Each operation is a node and its operands are its children, so the tree for 2 + 3 *
            4 has + at the top, with 2 on one side and the node 3 * 4 on the other. The <strong>parser</strong> builds it
            from the text using a grammar, and every later stage of a compiler, a linter or a formatter works on the tree,
            never on the text again.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          An abstract syntax tree (AST) keeps the meaning of the code and drops its spelling: operators become nodes,
          operands become their children, and brackets disappear because the shape of the tree already does their job.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="parse-tree" step={2} title="Parse tree or AST">
        <Prose>
          <p>
            A context-free grammar for arithmetic puts * and / one level below + and -, so they bind tighter. Each line is
            one variable and its rules:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Rule", "Reads as"]} rows={GRAMMAR} />
        <Prose className="mt-6">
          <p>
            The <strong>parse tree</strong> (or concrete syntax tree) records every rule the grammar used: a node per
            variable and a leaf per token. The AST keeps only what matters for the meaning. Here are both for{" "}
            {PARSE_TREE_EXAMPLE}, with the parts that survive into the AST marked:
          </p>
        </Prose>
        <Figure
          className="mt-6"
          caption={`The parse tree has ${CST.shape.nodes.length} nodes and the AST ${AST.nodes.length}. Every number and operator token of the parse tree becomes a node of the AST; everything else was there to help the parser decide.`}
        >
          <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <Stage className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-ink-soft">Parse tree</span>
              <TreeViewStatic shape={CST.shape} frame={CST_FRAME} />
            </Stage>
            <Stage className="flex flex-col justify-center gap-2">
              <span className="text-xs font-semibold text-ink-soft">Abstract syntax tree</span>
              <TreeViewStatic shape={AST} frame={AST_FRAME} />
            </Stage>
          </div>
        </Figure>
        <FactTable className="mt-6" head={["Dropped from the parse tree", "Example", "Why it can go"]} rows={DROPPED} />
      </LessonSection>

      <LessonSection id="build" step={3} title="Building the tree">
        <Prose className="mb-6">
          <p>
            The easiest parser to write by hand is <strong>recursive descent</strong>: one function per grammar rule, each
            calling the function of the rule below it for its operands. The grammar is rewritten with loops instead of
            left recursion (Expr → Term, then any number of + Term), and each loop folds what it has read into a new node.
            Watch it build the AST of {EXAMPLE}:
          </p>
        </Prose>
        <TreeVisualizer
          label={`A recursive descent parser building the AST of ${EXAMPLE}, step by step`}
          shape={EXAMPLE_SHAPE}
          timeline={BUILD}
          code={{ source: PARSER_SOURCE, lang: "typescript", label: "parser.ts" }}
        />
      </LessonSection>

      <LessonSection id="evaluate" step={4} title="Walking the tree">
        <Prose className="mb-6">
          <p>
            Once the tree exists, computing the answer is a short recursive function. A number is its own value; an
            operator node first evaluates its two children, then combines them. Values flow up from the leaves to the
            root:
          </p>
        </Prose>
        <TreeVisualizer
          label={`Evaluating the AST of ${EXAMPLE}, step by step`}
          shape={EXAMPLE_SHAPE}
          timeline={EVALUATE}
          strip="Done"
          code={{ source: EVALUATE_SOURCE, lang: "typescript", label: "evaluate.ts" }}
        />
      </LessonSection>

      <LessonSection id="your-turn" step={5} title="Your turn: precedence and grouping">
        <Prose className="mb-6">
          <p>
            Type an expression and change the rules. Precedence decides which operator ends up lower in the tree (lower
            means done first). Grouping decides how a chain of the same level leans: 1 - 2 - 3 is (1 - 2) - 3 = −4 when it
            groups from the left, and 1 - (2 - 3) = 2 from the right. Same text, a different tree, a different answer.
          </p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="statements" step={6} title="Statements are trees too">
        <Prose className="mb-6">
          <p>
            A real language has more kinds of nodes, but the idea does not change. An if statement is a node with three
            children, an assignment a node with two, and the expressions hang below them. Here is a two-line program, run by
            an interpreter that walks its tree:
          </p>
        </Prose>
        <CodeBlock className="mb-6" code={PROGRAM_SOURCE} lang="typescript" label="program" />
        <TreeVisualizer label="An interpreter running the if statement, step by step" shape={PROGRAM} timeline={PROGRAM_RUN} />
      </LessonSection>

      <LessonSection id="using" step={7} title="Using it well">
        <Prose>
          <p>Almost every tool that understands code works on its AST rather than on its text:</p>
        </Prose>
        <FactTable className="mt-6" head={["Tool", "What it does with the tree"]} rows={USES} />
        <Callout kind="tip" className="mt-6">
          To see the real AST of your own code, paste it into an AST explorer (astexplorer.net shows the trees of
          JavaScript, CSS, SQL and more), or print it: Python has ast.dump(ast.parse(code)), and TypeScript has
          ts.createSourceFile. Node names differ between tools, but the shape is the one drawn here.
        </Callout>
        <Callout kind="note" className="mt-4">
          Real parsers keep a little more than this one: each node remembers where in the file it came from (its line and
          column), so error messages can point at your code, and formatters keep comments attached to nearby nodes.
        </Callout>
      </LessonSection>
    </>
  );
}
