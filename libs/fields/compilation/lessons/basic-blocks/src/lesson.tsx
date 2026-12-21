import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";

/**
 * Lesson body for "Basic blocks and flow graphs". Once this field has its own frame type and
 * renderer (see libs/fields/algorithms/shared/src/visuals for an example), add a
 * "Watch it work" section with a VisualizerRoot here and in this template.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>TODO: explain the intuition with an everyday analogy.</p>
        </Prose>
        <KeyIdea className="mt-6">TODO: the one sentence the reader should remember.</KeyIdea>
      </LessonSection>

      <LessonSection id="details" step={2} title="How it works">
        <Prose>
          <p>TODO</p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          TODO
        </Callout>
      </LessonSection>
    </>
  );
}
