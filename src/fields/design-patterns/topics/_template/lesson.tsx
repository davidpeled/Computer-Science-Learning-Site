import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@/design-system";
import { PatternProfileCard } from "../../components/pattern-profile";
import { PatternVisualizer } from "../../visuals/pattern-visualizer";
import { profile, record } from "./scenario";

const SOURCE = `// TODO: a minimal, idiomatic implementation.
// Line numbers here are what scenario steps point at.
class __PASCAL__ {
  doWork() {}
}`;

const USAGE = `// TODO: how a caller uses it.`;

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
          <p>TODO: a real-world analogy first, then the software situation.</p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <PatternVisualizer
          label="__TITLE__ scenario, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <Callout kind="warn" className="mt-6">
          TODO: the most common way this pattern gets misused.
        </Callout>
      </LessonSection>
    </>
  );
}
