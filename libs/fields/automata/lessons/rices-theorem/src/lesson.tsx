import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { RiceQuiz } from "./quiz";
import { recordProof } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const PROOF = recordProof();

const TOOLS: [string, string, string][] = [
  ["Type checkers, sound static analyzers", "Reject some programs that would have been fine", "\"Possibly null\" on a value that never is"],
  ["Linters, bug finders", "Miss some real problems, to avoid false alarms", "A dead-code check that cannot see through a callback"],
  ["Restricted languages", "Give up programs: every program stops, so more becomes decidable", "Regexes without backreferences, SQL without recursion, configuration languages"],
  ["Runtime checks, timeouts", "Give up answering in advance: watch the real run instead", "A watchdog that kills a request after 30 seconds"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            The reductions lesson proved one question after another undecidable: does a program accept w, accept nothing,
            accept a regular language. Each proof built a different machine, but the recipe was always the same. In 1951
            Henry Rice showed the recipe never fails.
          </p>
          <p>
            <strong>Rice's theorem</strong>: every <strong>non-trivial</strong> property of the language a Turing machine
            recognizes is undecidable. A property of the language is a question about <em>what</em> the program accepts,
            so two programs that accept the same strings always get the same answer, however differently they are written.
            Non-trivial means some programs have it and some do not.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          If a question is about what a program does, not how it is written, and the answer is not the same for every
          program, then no program can answer it for every program.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="proof" step={2} title="Watch the proof">
        <Prose>
          <p>
            The proof is one reduction, from acceptance to the property. It never says what the property is, so it works
            for all of them at once.
          </p>
        </Prose>
        <DiagramVisualizer
          label="Rice's theorem: deciding acceptance from any property, step by step"
          timeline={PROOF}
          code={{ source: SOURCE, lang: "typescript", label: "rice.ts" }}
        />
      </LessonSection>

      <LessonSection id="your-turn" step={3} title="Your turn: does Rice apply?">
        <Prose>
          <p>
            Two conditions, both needed: the question is about the language (programs that accept the same strings get
            the same answer), and it is not trivial. For each question about a program, decide whether some program could
            answer it for every program.
          </p>
        </Prose>
        <div className="mt-6">
          <RiceQuiz />
        </div>
      </LessonSection>

      <LessonSection id="code" step={4} title="What tools do instead">
        <Prose>
          <p>
            "Can this be null here?", "Is this code ever reached?", "Does this function always return a value?" are all
            questions about behavior, so Rice's theorem says no tool can answer them exactly for every program. Tools
            still answer them, by giving something up:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Approach", "What it gives up", "Example"]} rows={TOOLS} />
        <Callout kind="tip" className="mt-6">
          Rice's theorem does not make a check useless. It tells you which way your check must be wrong, and that is a
          design choice: a compiler should never accept a type error (so it rejects some good programs), a linter should
          not drown you in noise (so it misses some bugs).
        </Callout>
      </LessonSection>
    </>
  );
}
