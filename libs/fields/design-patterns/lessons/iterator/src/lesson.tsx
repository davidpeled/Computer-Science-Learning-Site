import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./orders.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `let cursor: string | undefined;
do {
  const page = await api.get("/orders", { cursor });
  for (const order of page.items) addToReport(order);
  cursor = page.next;
} while (cursor);
// ...and the same loop in the export job, the email digest and the audit`;

const USAGE = `const orders = new Orders((cursor) => api.get("/orders", { cursor }));

for await (const order of orders) {
  addToReport(order);
  if (reportIsFull()) break; // stops early: later pages are never fetched
}`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A TV remote has a &ldquo;next channel&rdquo; button. You do not need to know whether the channels come from an
            antenna, a cable box or the internet, or how they are numbered inside. You press next, and you get the next
            one.
          </p>
          <p>
            Collections in code are stored in many ways: arrays, trees, database cursors, pages of an API. Without a
            &ldquo;next&rdquo; button, each caller learns the storage and writes its own loop over it:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Iterator" className="mt-4" />
        <Prose className="mt-4">
          <p>
            An <strong>Iterator</strong> is the remote: an object that remembers where a walk is and hands out the next
            item on request. The collection creates it; the caller just keeps asking for the next one.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="An iterator over a paged API, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "orders.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            Every <code>for...of</code> loop in JavaScript uses an iterator: arrays, strings, <code>Map</code> and{" "}
            <code>Set</code> all hand one out through <code>Symbol.iterator</code>. A generator function (
            <code>function*</code>) is the quickest way to write your own.
          </Callout>
          <Callout kind="warn">
            Changing a collection while you iterate over it gives surprising results: items skipped or seen twice. Collect
            the changes and apply them after the loop, or iterate over a copy.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
