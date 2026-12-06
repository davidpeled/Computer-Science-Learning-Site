import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./importer.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `class CsvImporter {
  run(text: string) {
    const rows = parseCsv(text);
    const good = rows.filter(hasValidEmail);
    db.save(good);
    return report(rows, good);
  }
}

class JsonImporter {
  run(text: string) {
    const rows = JSON.parse(text);
    db.save(rows); // forgot to validate
    return report(rows, rows);
  }
}`;

const USAGE = `const importer: Importer = file.name.endsWith(".json") ? new JsonImporter() : new CsvImporter();
const result = importer.run(await file.text());

// A new format is one small subclass:
class TsvImporter extends Importer {
  protected parse(text: string): Row[] {
    return text.trim().split("\\n").slice(1).map((line) => {
      const [name = "", email = ""] = line.split("\\t");
      return { name, email };
    });
  }
}`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A builder puts up every house on a street from the same plan: foundation, frame, roof, then the finish. Buyers
            only choose the parts the plan leaves open, such as the tiles or the paint. Nobody can ask for the roof before the
            frame.
          </p>
          <p>
            Code has streets of similar houses too. Two importers, two report generators, two payment flows that run the
            same steps but differ in one of them. Written separately, the copies drift:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Template Method" className="mt-4" />
        <Prose className="mt-4">
          <p>
            A <strong>Template Method</strong> is the builder&rsquo;s plan: one method in a base class that runs every step
            in order and calls out to subclasses only for the parts that vary.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="Template method importing contacts, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "importer.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            A test framework&rsquo;s <code>setUp</code> and <code>tearDown</code>, React class components&rsquo;{" "}
            <code>componentDidMount</code>, and Java&rsquo;s <code>AbstractList</code> (write <code>get</code> and{" "}
            <code>size</code>, get the rest) are all template methods with steps for you to fill in.
          </Callout>
          <Callout kind="note" title="Template Method or Strategy?">
            Both let one step vary. <strong>Template Method</strong> picks it with a subclass, fixed when the object is
            made. <strong>Strategy</strong> passes the step in as an object, so it can be swapped at run time.
          </Callout>
          <Callout kind="warn">
            Keep the template method itself closed to overriding (in TypeScript, by convention or a comment). A subclass
            that rewrites <code>run()</code> brings back exactly the drift the pattern removed.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
