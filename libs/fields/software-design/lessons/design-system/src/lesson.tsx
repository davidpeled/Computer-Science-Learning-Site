import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import source from "./tokens.ts?raw";
import { record } from "./scenario";

const USAGE = `buttonStyle("primary");   // { background: "royalblue", color: "white", padding: "8px 16px", ... }
buttonStyle("danger");    // same shape, background: "crimson"

// Rebrand: change tokens.color.primary once and every primary button follows.`;

const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A big city paints every road sign from the same standard: same red, same shape, same font. Drivers learn it once
            and trust it everywhere. If each town invented its own signs, nobody would know what to read.
          </p>
          <p>
            A <strong>design system</strong> is that standard for a product. It has <strong>tokens</strong> (named decisions
            such as colors, spacing and radius), <strong>components</strong> built only from those tokens, and rules for how
            to use them. Screens are made by assembling components, not by choosing values.
          </p>
        </Prose>
        <KeyIdea className="mt-6">Decide once, name it, and let every screen use the name instead of the value.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <DiagramVisualizer label="Tokens, a Button and two screens, and a rebrand, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "tokens.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={3} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="Name tokens by meaning">
            Prefer <code>color.danger</code> over <code>color.red</code>. A meaning stays true when the shade changes, and
            it also lets dark mode swap the values without touching a single component.
          </Callout>
          <Callout kind="warn">
            A design system only works if people use it. If a screen writes <code>dodgerblue</code> by hand, it has left the
            system. Catch it in code review or with a lint rule, and add a missing component instead of working around it.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
