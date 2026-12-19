import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { TruthTableVisualizer } from "@cs/__FIELD__-shared";
import { FORMULA, recordTable, TABLE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordTable(FORMULA);

/**
 * Lesson body for "__TITLE__". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>TODO: explain the idea with an everyday analogy before any definition.</p>
        </Prose>
        <KeyIdea className="mt-6">TODO: the one sentence the reader should remember.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <TruthTableVisualizer label="__TITLE__, step by step" shape={TABLE} timeline={RUN} />
        <Callout kind="tip" className="mt-6">
          TODO: where this shows up in real code.
        </Callout>
      </LessonSection>
    </>
  );
}
