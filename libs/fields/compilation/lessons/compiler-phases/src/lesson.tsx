import { Callout, Figure, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { DiagramVisualizer, Stage, TreeViewStatic, treeFrame } from "@cs/visualization";
import { assignmentTree, FactTable } from "@cs/compilation-shared";
import { COMPILE_SOURCE } from "./source";
import { intermediateCode, MACHINE, OPTIMIZED, recordPhases, STATEMENT, STATEMENT_TEXT, tokenStream } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordPhases();
const TREE = assignmentTree(STATEMENT);

const PHASE_ROWS: [string, string, string][] = [
  ["Lexer (lexical analysis)", "Characters", tokenStream()],
  ["Parser (syntax analysis)", "Tokens", "A syntax tree: = over pos and +, with * below +"],
  ["Type checker (semantic analysis)", "The tree", "The same tree, typed, with inttofloat(60)"],
  ["IR generator", "The typed tree", intermediateCode().join("; ")],
  ["Optimizer", "Three-address code", OPTIMIZED.join("; ")],
  ["Code generator", "Better three-address code", `${MACHINE.length} machine instructions`],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A compiler translates a program from the language a person wrote it in to the instructions a machine runs. Done
            in one step that would be hopeless: the text is a stream of characters, and the machine knows nothing but
            registers and memory. So a compiler is built as a <strong>pipeline of phases</strong>, each one a small program
            that reads one representation of the program and writes the next.
          </p>
          <p>
            The first phases take the text apart and work out what it means: which characters form words, how the words
            form statements, and whether the statements make sense. That is the <strong>front end</strong>, or analysis. The
            last phases build the program up again for a target machine: that is the <strong>back end</strong>, or
            synthesis. A <strong>symbol table</strong> sits beside all of them and remembers every name and what is known
            about it.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Each phase turns one representation of the program into a simpler or more precise one: characters into tokens,
          tokens into a tree, a tree into instructions. No phase has to understand everything.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="One statement, six phases">
        <Prose className="mb-6">
          <p>
            Follow the textbook's running example, <code>{STATEMENT_TEXT}</code>, where all three names are floats. Each box
            shows what its phase hands on:
          </p>
        </Prose>
        <DiagramVisualizer label="One statement through the phases of a compiler" timeline={RUN} code={{ source: COMPILE_SOURCE, lang: "typescript", label: "compile.ts" }} />
      </LessonSection>

      <LessonSection id="forms" step={3} title="What each phase hands on">
        <Prose className="mb-6">
          <p>
            Every phase has a precise input and output, which is what lets each one be written, tested and replaced on its
            own. The rest of this section has a lesson for each row.
          </p>
        </Prose>
        <FactTable head={["Phase", "Reads", `Writes, for ${STATEMENT_TEXT}`]} rows={PHASE_ROWS} />
        <Figure className="mt-6" caption="The syntax tree the parser builds. The tree, not the text, is what every later phase works on: precedence is already settled by its shape.">
          <Stage className="flex items-center">
            <TreeViewStatic shape={TREE} frame={treeFrame()} />
          </Stage>
        </Figure>
      </LessonSection>

      <LessonSection id="ends" step={4} title="Front end and back end">
        <Prose>
          <p>
            The line between the two halves is the <strong>intermediate representation</strong> (IR): three-address code
            here. The front end knows the source language and nothing about the machine; the back end knows the machine and
            nothing about the source. That split pays off when there are many of each. With m languages and n machines,
            compilers written end to end need m × n of them. Through a shared IR, m front ends and n back ends are enough:
            m + n. That is how LLVM serves C, Rust and Swift on x86, ARM and WebAssembly, and how the JVM runs Java and
            Kotlin anywhere.
          </p>
          <p>
            Phases are a way to think, not always a way to run. A real compiler often makes one <strong>pass</strong> over
            the text that does several phases at once: the parser asks the lexer for one token at a time, and calls the
            translator each time it recognizes a piece of the grammar. The textbook's compiler, and the one the Open
            University's course has students write, works that way.
          </p>
        </Prose>
        <Callout kind="note" className="mt-6">
          Two phases come straight from{" "}
          <TextLink to="/automata/formal-languages">formal languages</TextLink>: tokens are described by regular expressions
          and recognized by finite automata, and statements by a context-free grammar and recognized by a{" "}
          <TextLink to="/automata/pushdown-automata">pushdown automaton</TextLink>. Compilation is where that theory gets
          used every day.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={5} title="Where you meet it">
        <Prose>
          <p>
            The same pipeline is inside tools that are not called compilers. A linter is a front end that reports instead of
            translating. A code formatter parses, then prints the tree back out. TypeScript's compiler is a type checker
            with a back end that only erases types. Babel is a front end and a back end for the same language. A database
            parses SQL, checks it against the schema (its symbol table), and plans a query: an optimizer and a code
            generator for a machine made of indexes and joins.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          When a tool reports an error, the phase that found it tells you what kind of error it is: “unexpected character”
          comes from the lexer, “expected ;” from the parser, and “cannot assign string to number” from the type checker.
        </Callout>
      </LessonSection>
    </>
  );
}
