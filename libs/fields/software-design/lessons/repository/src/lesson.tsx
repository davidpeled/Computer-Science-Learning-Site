import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import source from "./order-repository.ts?raw";
import { record } from "./scenario";

const USAGE = `// production
const orders = new SqlOrderRepository(database);

// in a test
const orders = new InMemoryOrderRepository();

await addBook(orders, "42");     // the same use case works with either`;

const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Think of a library desk. You ask for a book by its title, you read it, and you give it back. You never see the
            shelves, the catalogue system or the warehouse.
          </p>
          <p>
            A <strong>repository</strong> is that desk for aggregates. The business code asks for an Order by id, changes it
            through its root, and hands it back. It looks like an in-memory collection. SQL, tables and mapping are hidden
            behind it.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A repository makes loading and saving whole aggregates look like using a collection.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <DiagramVisualizer label="A use case loading and saving an Order through a repository, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "order-repository.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={3} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="One repository per aggregate">
            Load and save the whole aggregate, never a single line. The interface uses domain words (<code>find</code>,{" "}
            <code>save</code>), and the implementation lives in infrastructure.
          </Callout>
          <Callout kind="warn">
            Do not turn it into a bag of queries for every screen. Reports and lists that read many aggregates usually need
            a separate read model, not more repository methods.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
