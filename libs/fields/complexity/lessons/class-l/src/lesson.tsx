import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { ClassMapVisualizer, GrowthVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { CHART, MAP, recordMap, recordScan } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SCAN = recordScan();
const STORY = recordMap();

const EXAMPLES: [string, string][] = [
  ["Balanced brackets", "A depth counter and a position."],
  ["Adding or comparing two numbers", "Positions in each number and a carry."],
  ["Is this array sorted?", "One index; compare each item with the next."],
  ["Undirected reachability", "Reingold's algorithm walks the graph with a constant number of node names."],
  ["Is this a tree (connected, n − 1 edges)?", "Counters, plus reachability in L."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Space classes measure memory instead of time. To make tiny budgets meaningful, the input is read-only and
            does not count; only scratch memory does. L (also written LOGSPACE) is the class of problems a program
            answers with O(log n) bits of scratch memory.
          </p>
          <p>
            log n bits is exactly what it takes to store one number up to n: a position in the input, a counter, the
            name of a node. So a program in L may keep a constant number of pointers and counters, and nothing that
            grows like the input, such as a copy of it, a visited set or a stack of all the open brackets.
          </p>
        </Prose>
        <KeyIdea className="mt-6">L is what a program can decide while remembering only a few numbers, each no bigger than the input's length.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the memory stay small">
        <Prose>
          <p>
            Checking brackets could push every "(" on a stack, which takes memory proportional to the input. It does not
            need to: all a stack of identical brackets remembers is how many there are.
          </p>
        </Prose>
        <GrowthVisualizer label="Balanced brackets in logarithmic space, step by step" chart={CHART} timeline={SCAN} code={{ source: SOURCE, lang: "typescript" }} />
      </LessonSection>

      <LessonSection id="examples" step={3} title="Problems in L">
        <ProblemTable head={["Problem", "The scratch memory"]} rows={EXAMPLES} />
        <Callout kind="note" className="mt-6">
          With several kinds of bracket, such as ( [ and {"{"}, a counter is not enough, and the obvious method needs a stack. The
          problem is still in L, by a cleverer algorithm that rescans the input instead of remembering it: memory can
          often be traded for time.
        </Callout>
      </LessonSection>

      <LessonSection id="map" step={4} title="Where L sits">
        <ClassMapVisualizer label="L on the map, step by step" map={MAP} timeline={STORY} />
        <Callout kind="tip" className="mt-6">
          L is the theory behind streaming and embedded code: when the data is too big to hold, the question is which
          answers you can compute with a few running counters, in one pass or a few.
        </Callout>
      </LessonSection>
    </>
  );
}
