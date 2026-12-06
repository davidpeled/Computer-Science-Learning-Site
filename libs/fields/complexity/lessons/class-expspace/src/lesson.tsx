import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { ClassMapVisualizer, GrowthVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { CHART, MAP, recordExpansion, recordMap } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const EXPANSION = recordExpansion();
const STORY = recordMap();

const LADDER: [string, string, string][] = [
  ["PSPACE", "n^k cells", "Regular expression equivalence (plain)"],
  ["EXPTIME", "2^(n^k) steps", "Chess and Go on n × n boards"],
  ["EXPSPACE", "2^(n^k) cells", "Regular expression equivalence with squaring"],
  ["Beyond", "2^2^n and more", "Presburger arithmetic (doubly exponential time), then undecidable problems"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            EXPSPACE is the class of problems a program answers with 2^(n^k) cells of memory. It contains everything
            before it on the map, including EXPTIME, because a program cannot fill more cells than it has steps.
          </p>
          <p>
            Like EXPTIME, it has a proven lower wall: the space hierarchy theorem shows PSPACE ≠ EXPSPACE. So an
            EXPSPACE-complete problem provably cannot be solved in polynomial memory, and therefore not in polynomial
            time either.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          EXPSPACE-complete problems need exponential memory, and that is proven. Short inputs that describe enormous
          objects are the usual cause.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch a short expression blow up">
        <Prose>
          <p>
            Regular expressions with a squaring operator are a compact way to describe very long strings. Asking whether
            two of them match the same strings is EXPSPACE-complete. The naive approach shows why memory explodes:
            write each one out, and every ² doubles what you hold.
          </p>
        </Prose>
        <GrowthVisualizer label="Expanding squares, step by step" chart={CHART} timeline={EXPANSION} code={{ source: SOURCE, lang: "typescript" }} />
        <Callout kind="note" className="mt-6">
          Smarter algorithms avoid writing everything out, but they cannot avoid exponential memory in the worst case:
          that is what EXPSPACE-complete means. Squaring makes descriptions exponentially shorter, and the problem pays it
          back in memory.
        </Callout>
      </LessonSection>

      <LessonSection id="ladder" step={3} title="The ladder of budgets">
        <ProblemTable head={["Class", "Budget", "A complete (or typical) problem"]} rows={LADDER} />
      </LessonSection>

      <LessonSection id="map" step={4} title="Where EXPSPACE sits">
        <ClassMapVisualizer label="EXPSPACE on the map, step by step" map={MAP} timeline={STORY} />
      </LessonSection>
    </>
  );
}
