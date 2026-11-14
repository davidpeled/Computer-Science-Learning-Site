import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import source from "./contexts.ts?raw";
import { record } from "./scenario";

const USAGE = `// Shipping subscribes to a message from Ordering
onOrderPlaced((event) => {
  const shipment = shipmentFrom(event);   // translate into Shipping's own words
  shipments.save(shipment);
});`;

const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Ask three people in a company what a &quot;customer&quot; is. Sales says it is a buyer with a credit limit. Billing says
            it is an account with invoices. Shipping says it is a person at an address. They are all right, inside their own
            area.
          </p>
          <p>
            Forcing one <code>Customer</code> class on everyone makes it huge and tangled. Instead, draw a boundary around
            each area and give it its own model, with its own words. Each area is a <strong>bounded context</strong>.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A bounded context is a boundary inside which every word has one clear meaning.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <DiagramVisualizer label="Three contexts exchanging a message and translating it, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "contexts.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={3} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="Share messages, not models">
            Contexts talk through small, stable messages. The receiver translates them into its own model, so the
            sender can change its internals freely. Each context can then have its own layers, as in the Structure lesson.
          </Callout>
          <Callout kind="warn">
            A context is a business boundary, not a folder or a microservice. You can have several contexts in one
            codebase. Split into separate services only when you need to deploy or scale them separately.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
