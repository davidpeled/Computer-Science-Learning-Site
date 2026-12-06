import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { GAME, MAP, recordMap, recordSolve } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SOLVE = recordSolve();
const STORY = recordMap();

const SCALE: [string, string, string][] = [
  ["n = 10", "1,024", "a microsecond"],
  ["n = 40", "about 10¹²", "about 20 minutes"],
  ["n = 60", "about 10¹⁸", "about 36 years"],
  ["n = 100", "about 10³⁰", "far longer than the age of the universe"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            EXPTIME is the class of problems a program answers in at most 2^(n^k) steps for some fixed k. Every brute
            force over all subsets, all settings or all positions lands here. So does everything in P, NP and PSPACE: a
            program that uses polynomial memory has only exponentially many possible states, so it either finishes
            within that many steps or loops forever.
          </p>
          <p>
            What makes EXPTIME special is that it is provably bigger than P. Some problems in it, including
            generalized chess, checkers and Go, have <em>no</em> polynomial-time algorithm, and that is a theorem, not a
            conjecture.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          EXPTIME problems take exponential time, and EXPTIME-complete ones provably cannot do better: P ≠ EXPTIME is
          one of the few separations anyone has proven.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch a game get solved">
        <Prose>
          <p>
            The classic EXPTIME method is the one chess endgame tables use: list every position, label the finished
            ones, then sweep backward. A position is a win if some move reaches a lost position for the opponent, and lost
            if every move hands the opponent a win.
          </p>
        </Prose>
        <GraphVisualizer label="Solving a game backward, step by step" shape={GAME} timeline={SOLVE} strip="Labeled" code={{ source: SOURCE, lang: "typescript" }} />
        <Callout kind="note" className="mt-6">
          T is reached from both P and Q, and gets labeled once. A table of positions avoids redoing work, but the
          table itself has one row per position, and on an n × n board there are exponentially many.
        </Callout>
      </LessonSection>

      <LessonSection id="scale" step={3} title="What 2ⁿ means">
        <ProblemTable head={["Input size", "2ⁿ steps", "At a billion steps per second"]} rows={SCALE} />
      </LessonSection>

      <LessonSection id="map" step={4} title="Where EXPTIME sits">
        <ClassMapVisualizer label="EXPTIME on the map, step by step" map={MAP} timeline={STORY} />
        <Callout kind="tip" className="mt-6">
          Real chess is a fixed 8 × 8 game, so technically one giant table of constant size. Complexity classes talk
          about how cost grows with n, which is why the theorems use n × n boards.
        </Callout>
      </LessonSection>
    </>
  );
}
