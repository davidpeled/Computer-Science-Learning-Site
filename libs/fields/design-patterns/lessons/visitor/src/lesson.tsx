import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./document.ts?raw";
import { profile, record } from "./scenario";

const USAGE = `const doc = [new Paragraph("Hello world"), new Image("cat.png", "A cat"), new Table([["a", "b"]])];

doc.map((node) => node.accept(new HtmlExporter()));              // ["<p>Hello world</p>", "<img …>", "<table>…"]
doc.reduce((sum, node) => sum + node.accept(new WordCounter()), 0); // 6`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "Visitor". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 * Loaded lazily, so heavy lesson code never weighs on other pages.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Picture a museum with a mix of exhibits: paintings, statues, old coins. Different guests walk through. An art
            critic writes a review of each one. An insurance appraiser puts a price on each one. The exhibits do not change
            when a new kind of guest arrives. Each exhibit just <strong>lets the guest in</strong> and says what it is.
          </p>
          <p>
            In code, the exhibits are a family of classes, like the nodes of a document or a syntax tree. The first
            version adds each new job as a method on every class: <code>exportHtml()</code>, then <code>countWords()</code>,
            then <code>validate()</code>. The model classes fill up with code that is not about the model.
          </p>
          <p>
            The <strong>Visitor</strong> pattern moves each job into its own class. Every node gets one method,{" "}
            <code>accept(visitor)</code>, and the visitor has one method per kind of node. Each job lives in one place and
            the nodes stay small.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer
          label="Visitor pattern on a document, step by step"
          timeline={TIMELINE}
          code={{ source, lang: "typescript", label: "document.ts" }}
        />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="Why accept() is not just a switch">
            You could write one function with <code>if (node instanceof Paragraph)</code> for every kind. The compiler would
            not tell you when you forget a kind. With a Visitor, adding a node kind to the interface makes every visitor that
            lacks it fail to compile.
          </Callout>
          <Callout kind="warn">
            Visitor makes new operations cheap and new node kinds expensive. Use it when the classes are stable and the
            operations keep coming. If you add a new node type every week, a method on the class is the better choice.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
