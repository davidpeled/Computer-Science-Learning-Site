import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { SOURCE } from "./source";
import { record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Think of a coat check with numbered hooks. You hand over a coat and the attendant works out a hook from your
            ticket. When you come back, the same ticket gives the same hook, and the attendant goes straight to it
            instead of checking every coat.
          </p>
          <p>
            A <strong>hash map</strong> does this with keys. A <strong>hash function</strong> turns a key into a number,
            and that number (divided by the number of buckets) says which <strong>bucket</strong> holds the entry. Setting
            and getting both go straight to one bucket.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A hash map computes where a key lives from the key itself, so it never searches the whole collection.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            Three keys go in, and two of them, <code>dog</code> and <code>eve</code>, land in the same bucket. Then{" "}
            <code>get</code> finds them again. Follow how few buckets each call touches.
          </p>
        </Prose>
        <DiagramVisualizer
          label="A hash map: set, collide and get, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript", label: "hash-map.ts" }}
        />
      </LessonSection>

      <LessonSection id="collisions" step={3} title="When two keys share a bucket">
        <Prose>
          <p>
            There are far more possible keys than buckets, so some keys always collide. The version above handles it by{" "}
            <strong>chaining</strong>: each bucket holds a small list, and a lookup scans that list for the exact key.
          </p>
          <p>
            That is why the code compares <code>k === key</code> and does not trust the bucket alone. The hash only
            narrows the search to one short list.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Real maps grow. When the buckets fill up, they create more buckets and place every entry again, so the lists stay
          short. That is what keeps lookups fast as the map gets large.
        </Callout>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            <code>set</code> and <code>get</code> are <strong>O(1) on average</strong>: one hash, one bucket, a short
            scan. In the worst case every key lands in one bucket and a lookup becomes O(n), which is why a good hash
            function spreads keys evenly.
          </p>
          <p>
            The price is order and space. A hash map does not keep keys sorted, and it holds spare empty buckets.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={5} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Dictionaries.</strong> JavaScript <code>Map</code> and plain objects, Python <code>dict</code>, Java{" "}
              <code>HashMap</code>.
            </li>
            <li>
              <strong>Caches.</strong> Look up a saved result by its request or id.
            </li>
            <li>
              <strong>Counting and grouping.</strong> Word counts, or sorting records into groups by a field.
            </li>
            <li>
              <strong>Sets and deduplication.</strong> Checking whether you have seen a value before.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
