import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { CLASS_CURVES, GrowthTable, GrowthVisualizer } from "@cs/__FIELD__-shared";
import { SOURCE } from "./source";
import { CHART, record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "__TITLE__". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>TODO: explain the intuition with an everyday analogy before any code.</p>
        </Prose>
        <KeyIdea className="mt-6">TODO: the one sentence the reader should remember.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it grow">
        <GrowthVisualizer label="__TITLE__, step by step" chart={CHART} timeline={TIMELINE} code={{ source: SOURCE, lang: "typescript" }} />
      </LessonSection>

      <LessonSection id="numbers" step={3} title="In numbers">
        <GrowthTable rows={[CLASS_CURVES.linear]} sizes={[10, 1000, 1_000_000]} highlight="linear" />
      </LessonSection>

      <LessonSection id="where" step={4} title="Where you meet it">
        <Prose>
          <p>TODO: the code shapes that cause it in real software, and how to get out of it.</p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          TODO: a common mistake or a sharp insight.
        </Callout>
      </LessonSection>
    </>
  );
}
