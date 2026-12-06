import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { ClassMapVisualizer } from "@cs/__FIELD__-shared";
import { MAP, recordMap } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const STORY = recordMap();

/**
 * Lesson body for "__TITLE__". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>TODO: explain the class with an everyday analogy before any definition.</p>
        </Prose>
        <KeyIdea className="mt-6">TODO: the one sentence the reader should remember.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>TODO: run real code (an algorithm, a checker or a reduction) with GraphVisualizer or GrowthVisualizer.</p>
        </Prose>
      </LessonSection>

      <LessonSection id="map" step={3} title="Where it sits">
        <ClassMapVisualizer label="__TITLE__ on the map, step by step" map={MAP} timeline={STORY} />
        <Callout kind="tip" className="mt-6">
          TODO: what is proven and what is open about this class.
        </Callout>
      </LessonSection>
    </>
  );
}
