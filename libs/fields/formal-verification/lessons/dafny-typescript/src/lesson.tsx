import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { DiagramVisualizer, TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/formal-verification-shared";
import { COMMANDS_SOURCE, CONTRACT_SOURCE, DAFNY_OUTPUT, FINAL_SOURCE, TRIM_SOURCE, WEAK_SOURCE } from "./source";
import { PROOF_SHAPE, recordProof, recordRoundTrip, recordVersions, VERSIONS_SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const ROUND_TRIP = recordRoundTrip();
const VERSION_STEPS = recordVersions();
const PROOF = recordProof();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A builder you have never met wires your new kitchen. You do not stand next to them and watch every cable. You agree on
            what the result must do, and an inspector with a meter checks it before the power goes on.
          </p>
          <p>
            An AI assistant is that builder. It writes a hundred lines faster than you can read ten, it sounds just as sure when it is
            wrong, and the tests it writes often share the blind spot of its code. So give it an inspector.{" "}
            <strong>Dafny</strong> is a language with a verifier built in: it accepts a function only when it can prove that the
            function keeps its promises for <em>every</em> input.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          You write or approve the promises, which are short. The agent writes the code and the proof, which are long. A program that
          cannot be talked into anything checks that they fit.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="loop" step={2} title="From TypeScript to a proof and back">
        <Prose className="mb-6">
          <p>
            Your code base is TypeScript, and it can stay that way. <strong>LemmaScript</strong>, an open-source tool that is still a
            preview, translates annotated TypeScript into Dafny. This is one job going around:
          </p>
        </Prose>
        <DiagramVisualizer label="An agent, a translator and a verifier working on one file, step by step" timeline={ROUND_TRIP} />
        <Callout kind="note" className="mt-6">
          There is also the other direction: write the logic in Dafny and let Dafny compile it to JavaScript. That suits a new, separate
          module. Annotating TypeScript suits code you already have, because the file that is checked is the file that runs.
        </Callout>
      </LessonSection>

      <LessonSection id="bill" step={3} title="Splitting a bill, three times">
        <Prose className="mb-6">
          <p>
            Every shop, invoice tool and expense app has a function like this one. The three versions below are typical of what an
            assistant writes. We ran each of them through LemmaScript and Dafny, and the answers in the table are what came back:
          </p>
        </Prose>
        <TraceVisualizer
          label="Three versions of a bill split, tested and then verified, step by step"
          shape={VERSIONS_SHAPE}
          timeline={VERSION_STEPS}
          code={{ source: CONTRACT_SOURCE, lang: "typescript", label: "split-bill.ts" }}
        />
        <Prose className="mt-6 mb-4">
          <p>This is the message the agent gets for the first version. It points at the promise, which is all it needs for the next try:</p>
        </Prose>
        <CodeBlock code={DAFNY_OUTPUT} lang="pseudo" label="dafny verify, version 1 (shortened)" />
      </LessonSection>

      <LessonSection id="proof" step={4} title="Why the third version holds">
        <Prose className="mb-6">
          <p>
            Dafny finds most steps by itself, but for a loop it needs an <TextLink to="/algorithms/loop-invariants">invariant</TextLink>.
            Finding one used to be the slow, expert part of the job. It is also something an agent can try again and again, because a
            wrong guess is refused and does no harm. Here is the one that makes “adds up” provable:
          </p>
        </Prose>
        <TraceVisualizer
          label="The invariant of the bill split, case by case, step by step"
          shape={PROOF_SHAPE}
          timeline={PROOF}
          code={{ source: FINAL_SOURCE, lang: "typescript", label: "split-bill.ts, version 3" }}
        />
        <Callout kind="tip" className="mt-6">
          You do not have to review the invariants. If one is wrong the proof fails, and if the proof goes through they have done their
          job. Review the <code>requires</code> and <code>ensures</code> lines.
        </Callout>
      </LessonSection>

      <LessonSection id="promise" step={5} title="The promise is your job">
        <Prose className="mb-6">
          <p>Suppose the agent writes the promises too, and keeps only the first of the three. Then this version is also proved:</p>
        </Prose>
        <CodeBlock code={WEAK_SOURCE} lang="typescript" label="Verified, and useless" />
        <Prose className="mt-6">
          <p>
            Everybody pays nothing. Dafny reports 0 errors, and it is right: one share for each person is all that was promised. A proof
            can only be as good as what it proves. So read a contract with these questions:
          </p>
          <ul>
            <li>
              <strong>Could something silly keep this promise?</strong> Try a function that returns zeros, an empty list, or its own
              input.
            </li>
            <li>
              <strong>Does it ask for too much?</strong> A <code>requires</code> that no caller can meet makes every promise easy to
              keep, because the function never has to do anything.
            </li>
            <li>
              <strong>Did the agent change it?</strong> Weakening a promise is the easiest way to make an error go away. So is{" "}
              <code>{"//@ assume"}</code>, which tells Dafny to believe a claim without a proof. Look for both in the diff, and let your
              build refuse them.
            </li>
          </ul>
        </Prose>
      </LessonSection>

      <LessonSection id="real" step={6} title="Real projects">
        <Prose className="mb-6">
          <p>
            Hono is a popular web framework for TypeScript. Until version 4.12.12 it cleaned up cookie names with <code>trim()</code>,
            the call that you or an assistant would reach for without a thought. But <code>trim()</code> removes more than spaces and
            tabs:
          </p>
        </Prose>
        <CodeBlock code={TRIM_SOURCE} lang="typescript" label="The bug in two lines" />
        <Prose className="mt-6 mb-6">
          <p>
            Browsers protect names that start with <code>__Host-</code>. To the browser, the first name above is an ordinary one, so
            anybody who may set a cookie may set it. The server trimmed it and read it as the protected one. This became CVE-2026-39410.
            The makers of LemmaScript then took the repaired function, as it stands in Hono, and proved with Dafny that it removes spaces
            and tabs from the two ends and nothing else.
          </p>
        </Prose>
        <FactTable
          head={["Where", "What was proved", "How it reaches production"]}
          rows={[
            ["Hono", "The cookie cleanup removes only spaces and tabs", "The TypeScript is annotated in place"],
            ["Collab Todo", "The task rules of a shared to-do app, in 85 functions", "The web page and the server import the same TypeScript file"],
            ["AWS", "The engine that decides whether a request is allowed", "Written in Dafny, compiled to Java, called a billion times a second"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            And can models write such proofs? In a benchmark from 2025, at least one of the tested models solved 82% of the Dafny tasks,
            against 44% for Verus (Rust) and 27% for Lean. When the authors looked at a sample of the solved tasks, about 9% had a
            promise that was too weak. That is the trap from the section above.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="limits" step={7} title="What the proof does not cover">
        <FactTable
          head={["Gap", "What can go wrong", "What helps"]}
          rows={[
            ["Numbers", "The proof uses exact whole numbers. In JavaScript they stop being exact above 2⁵³, and 0.1 + 0.2 is not 0.3", "Count in cents, and set a largest total"],
            ["Callers", "JSON from the network can say people = 0 or total = 12.5. The proof assumed neither happens", "Check the requires lines while the program runs, where data comes in"],
            ["The outside world", "Databases, clocks, networks and the user interface are not in the model", "Keep the rules in pure functions, and test the rest"],
            ["The tools", "The translator, Dafny and Z3 can have bugs, and the translator is young", "Keep your tests, and compare the two on random inputs"],
          ]}
        />
        <Callout kind="warn" className="mt-6">
          “Verified” is a statement about one function and one list of promises. It is not a statement about the app.
        </Callout>
      </LessonSection>

      <LessonSection id="try" step={8} title="Try it on your own code">
        <Prose className="mb-6">
          <p>
            Pick a small function without side effects, where a mistake would hurt: money, permissions, dates, limits, state changes.
            Write the promises yourself, then let your assistant run these commands until there are no errors:
          </p>
        </Prose>
        <CodeBlock code={COMMANDS_SOURCE} lang="pseudo" label="Terminal" />
        <Prose className="mt-6">
          <p>
            Put <code>lsc check</code> in your build as well, so that a later edit, by a person or a model, cannot quietly break a promise.
            To see how a verifier works out what to prove, go back to{" "}
            <TextLink to="/formal-verification/weakest-preconditions">weakest preconditions</TextLink>. For the solver that answers,
            see <TextLink to="/formal-verification/smt-solving">SMT solving</TextLink>.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
