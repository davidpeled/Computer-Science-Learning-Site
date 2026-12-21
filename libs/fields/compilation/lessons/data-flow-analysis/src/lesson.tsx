import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TraceVisualizer } from "@cs/compilation-shared";
import { LIVENESS_SOURCE } from "./source";
import { recordLiveness, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const LIVENESS = recordLiveness();

const ANALYSES: [string, string, string][] = [
  ["Live variables", "Backward, union", "Dead stores, register allocation"],
  ["Reaching definitions", "Forward, union", "Which assignment a use can see; constant propagation"],
  ["Available expressions", "Forward, intersection", "Common subexpressions across blocks"],
];

const USES: [string, string][] = [
  ["Dead code", "x = e where x is not live afterwards does nothing: remove it."],
  ["Registers", "Two variables live at the same time need different registers. Ones that never are can share."],
  ["Warnings", "A variable live where the function starts is read before it is ever written."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            An optimizer keeps asking questions about points in the program. Will this value be read again? Which assignment
            gave this variable its value? Inside one block the answer is a quick scan. Across a loop it is not: the answer at
            the top depends on the bottom, which depends on the top.
          </p>
          <p>
            <strong>Data-flow analysis</strong> answers such a question everywhere at once. For each block it keeps a set for
            its start, IN, and for its end, OUT, writes equations that link them along the edges of the{" "}
            <TextLink to="/compilation/basic-blocks">flow graph</TextLink>, and solves them by iterating until nothing changes.
          </p>
          <p>
            The example here is <strong>liveness</strong>: a variable is live at a point if its current value may be read
            later. Since that depends on what comes after, the information flows backward:
          </p>
          <ul>
            <li>OUT[B] is the union of IN[S] over every successor S of B.</li>
            <li>IN[B] is use[B], what B reads before writing, plus OUT[B] minus def[B], what B writes.</li>
          </ul>
        </Prose>
        <KeyIdea className="mt-6">
          Start with nothing known, apply the equations to every block, and repeat until a whole round changes nothing. The sets
          only grow and are bounded, so this always stops.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it reach a fixpoint">
        <Prose className="mb-6">
          <p>
            The loop that sums the positive elements of an array, cut into six blocks. Each round visits the blocks from last to
            first, since liveness flows backward; the player shows the visits that change something.
          </p>
        </Prose>
        <TraceVisualizer label="Computing the live variables of the loop, round by round" shape={SHAPE} timeline={LIVENESS} code={{ source: LIVENESS_SOURCE, lang: "typescript", label: "liveness.ts" }} />
      </LessonSection>

      <LessonSection id="uses" step={3} title="What liveness is for">
        <FactTable head={["Use", "How"]} rows={USES} />
        <Callout kind="note" className="mt-6">
          In the result, IN[B1] is a, n: the function's inputs, as it should be. Had a typo made B4 read y instead of x, y would
          appear in IN[B1] too, which is how a compiler warns that a variable may be used before it is set.
        </Callout>
      </LessonSection>

      <LessonSection id="framework" step={4} title="One framework, many analyses">
        <Prose className="mb-6">
          <p>
            Other questions fit the same shape: a set per block, an equation per block, a direction and a way to combine
            sets where paths meet. Only those parts change; the iteration is the same.
          </p>
        </Prose>
        <FactTable head={["Analysis", "Direction, meet", "Used for"]} rows={ANALYSES} />
        <Callout kind="tip" className="mt-6">
          The same machinery runs in linters and IDEs. An "unused variable" or "value is never read" warning is liveness; a
          "possibly undefined" warning is reaching definitions; TypeScript's narrowing of a type after an if is a forward
          analysis over the flow graph.
        </Callout>
      </LessonSection>
    </>
  );
}
