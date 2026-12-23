import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/formal-verification-shared";
import { CLAMP_SOURCE, MULTIPLY_SOURCE, WP_SOURCE } from "./source";
import { CLAMP_SHAPE, LOOP_SHAPE, recordClamp, recordObligations } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const CLAMP = recordClamp();
const OBLIGATIONS = recordObligations();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Your train leaves at 9:00. The walk to the station takes 10 minutes and breakfast takes 20, so you work backwards: at the
            station by 9:00, out of the door by 8:50, at the table by 8:30. Getting up at 6:00 would also work, but 8:30 is the
            latest time that does. It asks the least of you.
          </p>
          <p>
            Do the same with code. Start from what you want to be true at the end, and ask of each line, last one first: what is
            the <em>least</em> that must be true before it? That is the <strong>weakest precondition</strong>, written wp(S, Q) for
            a program S and a goal Q. Edsger Dijkstra introduced it in 1975.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          In <TextLink to="/formal-verification/hoare-logic">Hoare logic</TextLink> you guess the claims and check them. The weakest
          precondition computes them. Only loops still need your help.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="clamp" step={2} title="What does this code need?">
        <Prose className="mb-6">
          <p>
            Two lines that keep a number inside a range. Most people would call them obviously right. Let us ask the code instead,
            from the bottom up:
          </p>
        </Prose>
        <TraceVisualizer label="The weakest precondition of a clamp, step by step" shape={CLAMP_SHAPE} timeline={CLAMP} code={{ source: CLAMP_SOURCE, lang: "typescript", label: "clamp" }} />
        <Callout kind="tip" className="mt-6">
          Now you have a decision to make, with the facts in front of you: check lo ≤ hi and throw an error, or write it in the
          function's documentation. Before, it was a surprise waiting for the first caller who mixes up the two arguments.
        </Callout>
      </LessonSection>

      <LessonSection id="rules" step={3} title="A function over programs">
        <Prose className="mb-6">
          <p>There is one case for each kind of statement, so the whole method fits on a page:</p>
        </Prose>
        <CodeBlock code={WP_SOURCE} lang="typescript" label="wp.ts" />
        <Prose className="mt-6">
          <p>
            Three cases need no thought at all. The last one asks for an <strong>invariant</strong>, because the loop could run any
            number of times, and hands back two things to prove. Such leftovers are called{" "}
            <strong>verification conditions</strong> or proof obligations.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="loops" step={4} title="A loop leaves things to prove">
        <Prose className="mb-6">
          <p>
            This is the loop from the last lesson, which multiplies by adding. We give an invariant, and the method lists what has to
            be shown. The first try is not good enough, and you can see why:
          </p>
        </Prose>
        <TraceVisualizer
          label="The proof obligations of a loop with a weak and a strong invariant, step by step"
          shape={LOOP_SHAPE}
          timeline={OBLIGATIONS}
          code={{ source: MULTIPLY_SOURCE, lang: "typescript", label: "multiply" }}
        />
        <Callout kind="note" className="mt-6">
          “Not proved” does not mean “wrong”. The loop was right all along. Read a failed proof as a question: is there a bug, or did
          I not say enough?
        </Callout>
      </LessonSection>

      <LessonSection id="tools" step={5} title="How the tools work">
        <Prose>
          <p>Verifiers such as Dafny, Frama-C, Why3 and Viper all follow the same path:</p>
        </Prose>
        <FactTable
          className="mt-6"
          head={["Step", "Who does it", "What comes out"]}
          rows={[
            ["Write the code with its contract and invariants", "You", "An annotated program"],
            ["Work backwards through every function", "The verifier", "Verification conditions, claims with no program in them"],
            ["Prove each one", "An SMT solver", "“Holds”, or values that break it"],
            ["Read what failed", "You", "A fixed bug, or a stronger invariant"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            A function call is treated like a small program of its own. The caller has to show the function's precondition, and may
            then use its postcondition. The body is checked once, on its own, which is why these tools can handle large programs.
          </p>
          <p>
            In our players the small search for counterexamples was enough to show a failure, but trying small numbers is not a proof
            that a claim always holds. For that you need a solver that reasons about all numbers:{" "}
            <TextLink to="/formal-verification/smt-solving">SMT solving</TextLink>.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
