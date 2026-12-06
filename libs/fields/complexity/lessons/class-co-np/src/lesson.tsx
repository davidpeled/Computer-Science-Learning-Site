import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { K4, MAP, recordMap, recordSearch } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SEARCH = recordSearch();
const STORY = recordMap();

const PAIRS: [string, string, string][] = [
  ["SAT: can the formula be true?", "UNSAT: is it never true?", "co-NP-complete"],
  ["Is there a setting that makes it false?", "TAUT: is it true for every setting?", "co-NP-complete"],
  ["Is the graph 3-colorable?", "Is it impossible to 3-color?", "co-NP-complete"],
  ["Is the number composite?", "Is it prime?", "in P (both sides)"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Every yes/no problem has a <em>complement</em>: the same question with yes and no swapped. "Can this
            formula be made true?" becomes "Is this formula false for every setting?". co-NP is the class of complements
            of NP problems. Put the other way round: a problem is in co-NP when every <strong>no</strong> answer has a
            short proof that can be checked in polynomial time.
          </p>
          <p>
            A tautology checker is the classic example. To refute "this formula is always true", show one setting
            that makes it false. To confirm it, there seems to be nothing better than checking all 2ⁿ settings.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          NP: short proofs of yes. co-NP: short proofs of no. A counterexample is short; "no counterexample exists" is
          not known to be.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch a 'no' take the whole search">
        <Prose>
          <p>
            Four towns, all joined to each other. Is it impossible to color them with three colors? A yes here means
            no coloring exists, and the only general way to confirm that is to try them.
          </p>
        </Prose>
        <GraphVisualizer label="Ruling out every 3-coloring, step by step" shape={K4} timeline={SEARCH} code={{ source: SOURCE, lang: "typescript" }} />
        <Callout kind="note" className="mt-6">
          For four towns there is a shortcut: four nodes all joined to each other obviously need four colors. Shortcuts
          like that exist for special graphs. For graphs in general, nobody has found a short proof of uncolorability,
          and finding one would show NP = co-NP.
        </Callout>
      </LessonSection>

      <LessonSection id="pairs" step={3} title="Problems and their complements">
        <ProblemTable head={["In NP", "Its complement, in co-NP", "Status of the complement"]} rows={PAIRS} />
      </LessonSection>

      <LessonSection id="map" step={4} title="Where co-NP sits">
        <ClassMapVisualizer label="co-NP on the map, step by step" map={MAP} timeline={STORY} />
        <Callout kind="tip" className="mt-6">
          In code, co-NP problems show up as "prove that nothing can go wrong": every input passes, no schedule clashes,
          this config can never deadlock. Tools that do this (model checkers, SAT-based verifiers) search for a
          counterexample and report "none found" only after exhausting the space.
        </Callout>
      </LessonSection>
    </>
  );
}
