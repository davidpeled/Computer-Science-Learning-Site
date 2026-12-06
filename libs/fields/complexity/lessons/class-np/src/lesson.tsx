import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { MAP, MAP_GRAPH, recordCheck, recordMap } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const CHECK = recordCheck();
const STORY = recordMap();

const CERTIFICATES: [string, string, string][] = [
  ["SAT", "A true/false value for each variable", "Evaluate the formula: linear in its length."],
  ["3-coloring", "A color for each node", "Compare the two ends of every road: O(E)."],
  ["Hamiltonian cycle", "The order to visit the nodes", "Check each node appears once and each step is a road: O(V)."],
  ["Clique of size k", "The k nodes", "Check every pair is joined: O(k²)."],
  ["Sudoku", "The filled grid", "Check every row, column and box: O(n²) cells."],
  ["Composite number", "A factor", "Divide: polynomial in the number of digits."],
];

const GUESS = `// NP as "guess, then check": a machine that can guess picks the right certificate if one exists.
function threeColorableByGuessing(roads: [string, string][], nodes: string[]): boolean {
  const colorOf = new Map(nodes.map((n) => [n, guess(["red", "green", "blue"])]));   // n lucky guesses
  return isProperColoring(roads, colorOf);                                            // then a fast check
}
// No real computer can guess. A real one tries the 3ⁿ colorings one by one,
// and nobody knows a way that is always fundamentally faster.`;

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A Sudoku is hard to solve and easy to check. Hand someone a filled grid and they can confirm it in a minute,
            one row, column and box at a time. NP is the class of problems with that shape: when the answer is yes,
            there is a proof of it, called a <strong>certificate</strong>, that is short (polynomial in the input) and
            can be checked in polynomial time.
          </p>
          <p>
            The name stands for <em>nondeterministic polynomial time</em>, not "non-polynomial". It comes from the
            other way to say the same thing: a machine that could guess the certificate and then check it would answer
            in polynomial time.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          NP is the class of problems whose yes answers can be verified quickly. Whether they can also be found quickly
          is the P vs NP question.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch a certificate get checked">
        <Prose>
          <p>
            Can this map be colored with three colors so that no road joins two of the same? The claim comes with a
            coloring. The checker does not search; it walks the roads once.
          </p>
        </Prose>
        <GraphVisualizer label="Checking a 3-coloring, step by step" shape={MAP_GRAPH} timeline={CHECK} code={{ source: SOURCE, lang: "typescript" }} />
        <Callout kind="note" className="mt-6">
          The checker only has to be right about yes answers. When a map cannot be 3-colored there is no certificate
          to hand over, and no short proof of that is known: saying "no" is the job of co-NP.
        </Callout>
      </LessonSection>

      <LessonSection id="certificates" step={3} title="Certificates everywhere">
        <ProblemTable head={["Problem", "Certificate for yes", "Checking it"]} rows={CERTIFICATES} />
        <CodeBlock className="mt-6" code={GUESS} lang="typescript" />
      </LessonSection>

      <LessonSection id="map" step={4} title="Where NP sits">
        <ClassMapVisualizer label="NP on the map, step by step" map={MAP} timeline={STORY} />
        <Callout kind="tip" className="mt-6">
          "This problem is in NP" is not bad news on its own: sorting and shortest paths are in NP too, because P is
          inside NP. The bad news is "NP-complete" or "NP-hard".
        </Callout>
      </LessonSection>
    </>
  );
}
