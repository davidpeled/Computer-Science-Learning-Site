import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./ui-kit.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `function confirmDelete() {
  const dialog = isTerminal ? new TerminalDialog("Delete file?") : new WebDialog("Delete file?");
  const button = isTerminal ? new TerminalButton("Delete") : new WebButton("Delete");
  return dialog.render(button.render());
}

function renameFile() {
  const dialog = isTerminal ? new TerminalDialog("Rename") : new WebDialog("Rename");
  const button = new WebButton("Save"); // forgot the check: a web button in a terminal
  // ...`;

const USAGE = `// Choose the family once, at start-up.
const kit: UiKit = process.stdout.isTTY ? new TerminalKit() : new WebKit();

// Everything after that builds through the kit.
show(confirmDelete(kit));`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A furniture shop sells matching sets: a modern chair, a modern sofa and a modern table, or the same three in a
            classic style. You pick the style once, and everything delivered matches. Nobody ends up with a classic chair at
            a modern table.
          </p>
          <p>
            Code has matching sets too: the parts of a UI theme, a database driver&rsquo;s connection and query objects, a
            cloud provider&rsquo;s storage and queue clients. When every place that needs a part picks the style itself, one
            forgotten check mixes the sets:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Abstract Factory" className="mt-4" />
        <Prose className="mt-4">
          <p>
            An <strong>Abstract Factory</strong> is the shop: one object that makes every part of one style. Pick the factory
            once, and all the parts match.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="An abstract factory building matching UI parts, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "ui-kit.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="note" title="Abstract Factory or Factory Method?">
            A <strong>Factory Method</strong> is one method that a subclass overrides to make one product. An{" "}
            <strong>Abstract Factory</strong> is a whole object with a method per product, passed to the code that needs
            the family. Each of its methods is often a factory method.
          </Callout>
          <Callout kind="tip" title="You have already used this">
            Java&rsquo;s JDBC drivers, which hand out matching connections, statements and result sets, and theme objects in
            UI libraries that make every component in one style, are abstract factories.
          </Callout>
          <Callout kind="warn">
            Do not reach for it with only one family &ldquo;in case&rdquo; a second appears. An interface with one
            implementation is cost with no benefit until that day comes.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
