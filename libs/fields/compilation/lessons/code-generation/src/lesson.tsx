import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TraceVisualizer } from "@cs/compilation-shared";
import { GENERATOR_SOURCE } from "./source";
import { recordCodegen, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const CODEGEN = recordCodegen();

const MACHINE: [string, string][] = [
  ["LD R, x", "Load: copy the value of x from memory into register R."],
  ["ST x, R", "Store: copy register R back into the memory of x."],
  ["OP R, S, T", "Compute S op T, both in registers, into R: ADD, SUB, MUL."],
];

const RULES: [string, string][] = [
  ["Already there", "The value is in a register: use it, and load nothing."],
  ["Empty", "A register that holds nothing."],
  ["Safe to lose", "A register whose values are all in memory too, or never needed again."],
  ["Reuse an operand", "For the result: the register of an operand that is never read again in the block."],
  ["Spill", "Nothing else is left: store a register's values to memory, then take it."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            The last phase of a compiler turns three-address code into instructions of a real machine. Picking the instruction
            for each operation is the easy part. The hard part is that the machine computes only in a handful of{" "}
            <strong>registers</strong>, and moving a value between memory and a register costs far more than an add.
          </p>
          <p>
            So the code generator keeps two tables while it works through a block. The <strong>register descriptor</strong>{" "}
            says what each register holds right now. The <strong>address descriptor</strong> says where the current value of
            each name is: in memory, in one or more registers, or both. A function called <strong>getReg</strong> reads them
            to choose a register for every operand and result.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Machine instruction", "What it does"]} rows={MACHINE} />
        <KeyIdea className="mt-6">
          Load a value only when it is in no register, overwrite a register only when what it holds is safe to lose, and store
          a value only if someone needs it after the block.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it generate">
        <Prose className="mb-6">
          <p>
            The textbook's example block, on a machine with three registers. t, u and v are temporaries; a, b, c and d are
            live when the block ends, so their final values must be in memory then.
          </p>
        </Prose>
        <TraceVisualizer label="Generating code for a block with three registers" shape={SHAPE} timeline={CODEGEN} code={{ source: GENERATOR_SOURCE, lang: "typescript", label: "codegen.ts" }} />
      </LessonSection>

      <LessonSection id="getreg" step={3} title="How getReg chooses">
        <Prose className="mb-6">
          <p>
            For each operand, and then for the result, getReg tries these in order and takes the first that works. Each rule
            avoids a memory move the next one would cost.
          </p>
        </Prose>
        <FactTable head={["Rule", "Which register"]} rows={RULES} />
        <Callout kind="note" className="mt-6">
          The rules need to know whether a name is read again in the block and whether it is live after it. That is{" "}
          <strong>next-use</strong> information, found by one backward pass over the block, and across blocks it comes from the{" "}
          <TextLink to="/compilation/data-flow-analysis">liveness analysis</TextLink> of the next lesson.
        </Callout>
      </LessonSection>

      <LessonSection id="beyond" step={4} title="Beyond one block">
        <Prose>
          <p>
            This generator forgets everything at the end of each block: it stores what is live and starts the next block with
            empty registers. Real compilers do better in three ways.
          </p>
          <ul>
            <li>
              <strong>Global register allocation</strong> keeps a variable in a register across the blocks of a loop. The
              classic method colors an interference graph: names live at the same time must get different registers, and a
              name that cannot be colored is spilled.
            </li>
            <li>
              <strong>Instruction selection</strong> matches patterns in a tree of operations to the machine's richer
              instructions, such as an add that reads memory directly or a load with an index built in.
            </li>
            <li>
              <strong>Peephole optimization</strong> slides a small window over the output and removes waste: a store
              followed by a load of the same value, a jump to the next instruction, x + 0.
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Compiler Explorer (godbolt.org) shows the machine code a real compiler makes for your function. Compare an
          unoptimized build with -O2: most of the difference is values that stay in registers instead of going back and forth
          to the stack.
        </Callout>
      </LessonSection>
    </>
  );
}
