import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { MAP, recordMap, recordParadox } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const PARADOX = recordParadox();
const STORY = recordMap();

const ATTEMPTS: [string, string][] = [
  ["Run it and wait", "If it stops, you know. If it has not stopped yet, you never know whether it will."],
  ["A time limit", "A guess: a slow program that would have finished is called stuck."],
  ["Look for loops with no exit", "Fooled by loops that exit on a condition no tool can predict."],
  ["Restrict the language", "Works: with only loops of a fixed length, every program stops. But some programs can no longer be written."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Every class so far, from P out to EXPSPACE, asked how much time or memory a problem needs. A program solving any
            of them may be slow, but it always finishes with the right answer. Such a problem is <strong>decidable</strong>.
          </p>
          <p>
            Some problems are not. The most famous is the <strong>halting problem</strong>: given a program and an input,
            will the program ever stop, or will it run forever? It sounds like a job for a good debugger. In 1936 Alan
            Turing proved that no program can answer it correctly for every program and input, however clever it is and
            however long it may run.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Undecidable does not mean hard. It means no program can exist that always stops with the right answer.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the contradiction">
        <Prose>
          <p>
            The proof assumes a perfect <code>halts</code> exists and builds a short program it must get wrong. It works
            for any <code>halts</code> anyone could write, because the trick only uses its answer.
          </p>
        </Prose>
        <DiagramVisualizer
          label="The halting problem: the paradox program, step by step"
          timeline={PARADOX}
          code={{ source: SOURCE, lang: "typescript", label: "paradox.ts" }}
        />
        <Callout kind="note" className="mt-6">
          The trick is self-reference: a program can read programs, including itself. The same idea proves that some true
          statements of arithmetic can never be proved (Gödel) and that there are more real numbers than whole numbers
          (Cantor).
        </Callout>
      </LessonSection>

      <LessonSection id="attempts" step={3} title="Why running it does not settle it">
        <Prose>
          <p>
            Half of the question is easy. If a program stops, running it shows that, eventually. The other half is the
            problem: a program that has run for an hour may stop in the next second, or never. Every practical approach
            gives up something:
          </p>
        </Prose>
        <ProblemTable className="mt-6" head={["Approach", "What it gives up"]} rows={ATTEMPTS} />
      </LessonSection>

      <LessonSection id="map" step={4} title="Beyond every class">
        <ClassMapVisualizer label="Undecidable problems on the map, step by step" map={MAP} timeline={STORY} />
        <Callout kind="tip" className="mt-6">
          To show a new problem is undecidable, reduce the halting problem to it: if your problem could be solved, so could
          halting. It is the same arrow as for NP-hard, pointing out of the map.
        </Callout>
      </LessonSection>

      <LessonSection id="code" step={5} title="What it means for your code">
        <Prose>
          <p>
            <strong>Rice's theorem</strong> takes it further: any question about what a program <em>does</em> (not how it is
            written) that is true for some programs and false for others is undecidable. "Does it ever divide by zero?",
            "Can this variable be null here?", "Is this code ever reached?" all fall under it.
          </p>
          <p>
            So every type checker, linter and compiler warning is an approximation. Each one chooses a side: report
            problems that cannot happen (false alarms), or miss some that can. Servers use timeouts and watchdogs because
            no tool could have told them in advance which request would hang.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
