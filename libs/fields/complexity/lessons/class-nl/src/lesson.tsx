import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { MAP, NETWORK, recordMap, recordWalks } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const WALKS = recordWalks();
const STORY = recordMap();

const FACTS: [string, string, string][] = [
  ["L ⊆ NL ⊆ P", "proven", "Simulate the guesser by searching its polynomially many states."],
  ["NL ⊆ SPACE(log² n)", "proven (Savitch, 1970)", "Ask 'is there a path of length 2^k from u to v?' by trying every midpoint, recursively."],
  ["NL = co-NL", "proven (Immerman, Szelepcsényi, 1987)", "A guesser can also prove that t cannot be reached, by counting the reachable nodes."],
  ["L = NL?", "open", "Is guessing ever needed with logarithmic memory?"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            NL is L with guessing. A nondeterministic program may, at any point, guess which way to go; the answer is
            yes if <em>some</em> series of guesses leads to yes. It still gets only O(log n) bits of scratch memory.
          </p>
          <p>
            Finding a path through one-way roads fits this exactly. A guesser stands at one node, picks a road out,
            and keeps only its current node and a step counter. If a path exists, some series of guesses walks it. Without
            guessing, the usual search keeps a visited set, which is n bits.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          NL: a yes answer is a path that a guessing walker can follow while remembering only where it stands now.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch two series of guesses">
        <GraphVisualizer label="Reachability by guessing, step by step" shape={NETWORK} timeline={WALKS} code={{ source: SOURCE, lang: "typescript" }} />
        <Callout kind="note" className="mt-6">
          The step counter is what keeps the guesser honest: if a walk could circle forever, it gives up after n steps,
          because a shortest path never visits a node twice.
        </Callout>
      </LessonSection>

      <LessonSection id="facts" step={3} title="What guessing buys, and what it does not">
        <ProblemTable head={["Statement", "Status", "Why"]} rows={FACTS} />
        <Prose className="mt-6">
          <p>
            Savitch's trick generalizes: anything a guesser does in space s, a real program does in space s². So for
            memory, guessing helps at most quadratically, and NPSPACE = PSPACE. For time, no such bound is known, which
            is why P vs NP is hard and its memory analogues are not.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="map" step={4} title="Where NL sits">
        <ClassMapVisualizer label="NL on the map, step by step" map={MAP} timeline={STORY} />
      </LessonSection>
    </>
  );
}
