import { Callout, KeyIdea, LessonSection, Prose } from "@/design-system";
import { ArrayVisualizer } from "../../visuals/array-visualizer";
import { ComplexityTable } from "../../components/complexity-table";
import { record } from "./timeline";

const SOURCE = `function __CAMEL__(items: number[]): number[] {
  // TODO: the reference implementation. Line numbers here
  // are what timeline steps point at.
  return items;
}`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "__TITLE__". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 * Loaded lazily, so heavy lesson code never weighs on other pages.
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

      <LessonSection id="watch" step={2} title="Watch it work">
        <ArrayVisualizer
          label="__TITLE__, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <ComplexityTable
          complexity={{
            time: { best: "O(?)", average: "O(?)", worst: "O(?)" },
            space: "O(?)",
          }}
        />
      </LessonSection>

      <LessonSection id="when" step={4} title="When to use it">
        <Prose>
          <p>TODO: where this shows up in real software, and what to reach for instead.</p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          TODO: a common mistake or a sharp insight.
        </Callout>
      </LessonSection>
    </>
  );
}
