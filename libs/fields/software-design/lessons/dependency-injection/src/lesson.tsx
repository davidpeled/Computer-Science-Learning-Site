import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import source from "./order-service.ts?raw";
import { record } from "./scenario";

const BEFORE = `class OrderService {
  private orders = new SqlOrderRepository();   // builds its own dependency

  async place(id: string) {
    await this.orders.save(id);
  }
}

// a test cannot avoid the real database`;

const USAGE = `// main.ts: the root picks SQL
const service = buildForProduction(database);

// in a test: the root picks the fake
const fake = new InMemoryOrderRepository();
await buildForTest(fake).place("42");
expect(fake.saved).toEqual(["42"]);`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A lamp has a plug, not a power station welded inside it. You can plug it into any socket, and in a workshop
            you can plug it into a test supply.
          </p>
          <p>
            <strong>Dependency injection</strong> gives a class that plug. Instead of creating the things it needs, the
            class asks for them (usually in its constructor) and someone else supplies them. The class depends on a
            small interface, and the real or fake implementation arrives from outside.
          </p>
        </Prose>
        <CodeBlock code={BEFORE} lang="typescript" label="Without injection" className="mt-6" />
        <KeyIdea className="mt-6">A class should receive its dependencies, not create them. Something else decides which ones.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <DiagramVisualizer label="OrderService built with a SQL adapter, then with a fake, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "order-service.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={3} title="Using it">
        <Prose>
          <p>
            The code that chooses implementations is the <strong>composition root</strong>: <code>main</code>, a
            bootstrap file or a test setup. Keep every <code>new</code> of a service there. A DI container can do the
            wiring for you, but it is the same idea: constructor in, supplier outside.
          </p>
        </Prose>
        <CodeBlock code={USAGE} lang="typescript" label="Usage" className="mt-6" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="Inject what varies">
            Inject things that hit the outside world or change between environments: storage, clocks, mail, HTTP. A
            plain helper such as a price formatter needs no injection.
          </Callout>
          <Callout kind="warn">
            Do not pass the container itself into your classes and ask it for things. That hides the dependencies again
            (a service locator). Keep the container at the root.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
