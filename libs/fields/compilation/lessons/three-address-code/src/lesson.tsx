import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TraceVisualizer } from "@cs/compilation-shared";
import { BODY, CONDITION, showBool } from "./backpatch";
import { BACKPATCH_SOURCE, GEN_SOURCE } from "./source";
import { PATCH_SHAPE, QUAD_SHAPE, recordBackpatch, recordGen, STATEMENT_TEXT } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const GEN = recordGen();
const PATCH = recordBackpatch();

const FORMS: [string, string][] = [
  ["x = y op z", "t2 = b * t1"],
  ["x = op y", "t1 = minus c"],
  ["x = y", "a = t5"],
  ["goto L", "goto 107"],
  ["if x relop y goto L", "if x < 100 goto 106"],
  ["param x, call p, n and return y", "a procedure call with n arguments"],
  ["x = y[i] and x[i] = y", "array access"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Between the syntax tree and machine code, most compilers use an <strong>intermediate representation</strong>
            that looks like a very simple assembly language. In <strong>three-address code</strong>, each instruction has at
            most one operator and at most three addresses: two operands and a result. An address is a name from the program,
            a constant, or a <strong>temporary</strong> (t1, t2, …) the compiler makes up to hold a value in between.
          </p>
          <p>
            It is close enough to a machine that code generation is mostly a matter of picking instructions, and far enough
            from any one machine that the optimizer can work on it without knowing which.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Instruction", "Example"]} rows={FORMS} />
        <KeyIdea className="mt-6">
          Three-address code gives every intermediate value a name. Once it has a name, it can be moved, reused, kept in a
          register or thrown away, which is what every later phase does.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="expressions" step={2} title="Flattening an expression">
        <Prose className="mb-6">
          <p>
            The textbook's <code>{STATEMENT_TEXT}</code>, translated children first. Under the statement, each piece already
            translated is bracketed with the temporary that holds it:
          </p>
        </Prose>
        <TraceVisualizer label={`Translating ${STATEMENT_TEXT} into three-address code`} shape={QUAD_SHAPE} timeline={GEN} code={{ source: GEN_SOURCE, lang: "typescript", label: "gen.ts" }} />
        <Callout kind="note" className="mt-6">
          The table is the same code as <strong>quadruples</strong>, the way a compiler stores it: one record per instruction,
          with the result named. <strong>Triples</strong> leave the result out and refer to an instruction by its number
          instead, which saves the temporaries and makes the code harder to reorder.
        </Callout>
      </LessonSection>

      <LessonSection id="jumps" step={3} title="Conditions become jumps">
        <Prose className="mb-6">
          <p>
            In <code>
              if ({showBool(CONDITION)}) {BODY}
            </code>
            , the condition is never computed as a true or false value. With <strong>short-circuit</strong> evaluation, as
            in C, Java and JavaScript, once x &lt; 100 holds the rest is skipped. So a condition becomes jumps: one place to
            go when it is true, another when it is false.
          </p>
          <p>
            The trouble is that those places are further down, not yet emitted. <strong>Backpatching</strong> emits each jump
            with a hole, keeps a <strong>truelist</strong> and a <strong>falselist</strong> of holes per part of the
            condition, and fills a whole list at once when its target becomes known. && and || only merge lists and fill
            some of them:
          </p>
        </Prose>
        <TraceVisualizer label="Translating the condition with backpatching" shape={PATCH_SHAPE} timeline={PATCH} code={{ source: BACKPATCH_SOURCE, lang: "typescript", label: "backpatch.ts" }} />
        <Callout kind="tip" className="mt-6">
          Backpatching is what makes a one-pass compiler possible: the code is written once, in order, as the parser reads
          the program, and nothing is ever rewritten but the holes. Assemblers resolve forward labels the same way.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={4} title="Where it goes next">
        <Prose>
          <p>
            The code from the first player computes <code>b * -c</code> twice. Building a <strong>DAG</strong> instead of a
            tree, with one node per distinct value, would have shared it, and an optimizer working on three-address code finds
            it too, by spotting two instructions with the same operator and operands. Grouping the code into{" "}
            <TextLink to="/compilation/basic-blocks">basic blocks</TextLink> is the next step, and{" "}
            <TextLink to="/compilation/code-generation">code generation</TextLink> turns each instruction into machine
            instructions.
          </p>
        </Prose>
        <Callout kind="note" className="mt-6">
          Real compilers use the same idea under other names: LLVM IR, Java bytecode and .NET CIL are all three-address or
          stack codes. LLVM IR adds one rule, <strong>static single assignment</strong>: every temporary is assigned exactly
          once, which makes most optimizations simpler.
        </Callout>
      </LessonSection>
    </>
  );
}
