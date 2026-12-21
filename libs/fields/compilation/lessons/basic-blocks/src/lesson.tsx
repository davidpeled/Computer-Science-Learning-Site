import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { FactTable, TraceVisualizer } from "@cs/compilation-shared";
import { PARTITION_SOURCE } from "./source";
import { recordFlowGraph, recordLeaders, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const LEADERS = recordLeaders();
const GRAPH = recordFlowGraph();

const USES: [string, string][] = [
  ["Inside one block", "Local optimizations: common subexpressions, dead code, constant folding, and register use while generating code."],
  ["Across the graph", "Global optimizations, by data-flow analysis: which values are live, which definitions reach a use."],
  ["Around loops", "Moving work that does not change out of the loop, and replacing multiplications by additions."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Three-address code is a flat list of instructions with jumps between them. That is hard to reason about: before
            any instruction, control may have come from the one above or from any jump that targets it. A{" "}
            <strong>basic block</strong> is a run of instructions where neither can happen in the middle. Control enters only
            at the first instruction and leaves only after the last, so once a block starts, all of it runs, in order.
          </p>
          <p>
            Blocks are the nodes of the <strong>flow graph</strong>, with an edge wherever control can pass from the end of one
            block to the start of another. Every optimization and the code generator see the program this way.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Cut the code before every instruction control can jump to, and after every jump. What is left between the cuts are
          basic blocks.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="leaders" step={2} title="Finding the leaders">
        <Prose className="mb-6">
          <p>
            An instruction that starts a block is a <strong>leader</strong>. Three rules find them all: the first instruction;
            every instruction a jump goes to; every instruction right after a jump.
          </p>
        </Prose>
        <TraceVisualizer label="Cutting the code into basic blocks" shape={SHAPE} timeline={LEADERS} code={{ source: PARTITION_SOURCE, lang: "typescript", label: "blocks.ts" }} />
      </LessonSection>

      <LessonSection id="graph" step={3} title="Joining them into a flow graph">
        <Prose className="mb-6">
          <p>
            Each block's last instruction says where control goes next: to a jump's target, to the next block if it can fall
            through, or both after a conditional jump.
          </p>
        </Prose>
        <DiagramVisualizer label="Building the flow graph of the blocks" timeline={GRAPH} />
        <Callout kind="note" className="mt-6">
          A <strong>back edge</strong> goes to a block that dominates its source: every path from the start to B5 passes through
          B2. Each back edge marks a natural loop, the blocks that can reach its source without passing its target. That is how
          a compiler finds loops in code that no longer has a while in it.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={4} title="What blocks are for">
        <FactTable head={["Scope", "What the compiler does there"]} rows={USES} />
        <Prose className="mt-6">
          <p>
            The next two lessons use this graph. <TextLink to="/compilation/code-generation">Code generation</TextLink> picks
            registers one block at a time, and <TextLink to="/compilation/data-flow-analysis">data-flow analysis</TextLink> runs
            over the whole graph to find which variables are live where.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Profilers and coverage tools count executions per basic block, not per line: one counter at the top of a block tells
          how often every instruction in it ran. Branch coverage is coverage of the flow graph's edges.
        </Callout>
      </LessonSection>
    </>
  );
}
