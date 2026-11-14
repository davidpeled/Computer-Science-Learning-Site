import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import source from "./order.ts?raw";
import { record } from "./scenario";

const USAGE = `const orders = new InMemoryOrderRepository();

const order = orders.find("42");
order.addLine("book", Money.of(20), 2);     // ok: total is $40
try {
  order.addLine("lamp", Money.of(480), 1);  // throws: total would be $520
} catch (error) {
  console.error(error);                   // report the rejected change
}
orders.save(order);`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "Aggregate". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Think of an order on a shop site. It has lines, each line has a product, a price and a quantity, and there is
            one rule over the whole thing: <strong>the total is never above $500</strong>. That rule is only true if
            nobody can change a line without the order noticing.
          </p>
          <p>
            If any code can grab a line and set its quantity, the rule breaks quietly. The total is wrong, and nothing
            in the code is the one place to blame. You would have to check the rule everywhere a line can change.
          </p>
          <p>
            An <strong>aggregate</strong> fixes that by drawing a boundary. The objects that must always agree sit
            inside it. One of them is the <strong>aggregate root</strong>, and it is the only one the outside is allowed
            to hold and call. The root checks the rule every time.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          An aggregate is a group of objects that change together, behind one root that guards their rules.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="parts" step={2} title="The parts">
        <Prose>
          <ul>
            <li>
              <strong>Aggregate root</strong> (<code>Order</code>): the only way in. It owns the rule and checks it before
              any change.
            </li>
            <li>
              <strong>Inner parts</strong> (<code>OrderLine</code>): live and die with the root. Outside code never holds a
              reference to one.
            </li>
            <li>
              <strong>Value objects</strong> (<code>Money</code>): no identity, never changed once made. Two amounts of $20
              are the same thing.
            </li>
            <li>
              <strong>Repository</strong> (<code>InMemoryOrderRepository</code>): loads and saves the whole aggregate, one per
              aggregate, never a single line.
            </li>
          </ul>
        </Prose>
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer
          label="An Order aggregate keeping its $500 rule, step by step"
          timeline={TIMELINE}
          code={{ source, lang: "typescript", label: "order.ts" }}
        />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <Prose className="mt-6">
          <p>The rejected lamp addition is handled, so saving still runs with only the books in the order.
            Invalid prices and quantities are rejected before a line can change the aggregate.</p>
          <p>This demo repository stores live references in memory: changes to a saved Order are visible
            without another save. A persistent adapter must map and save the whole aggregate atomically,
            using a database transaction where needed; the Map does not demonstrate transaction guarantees.</p>
        </Prose>
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="Keep aggregates small">
            Draw the boundary around what must be consistent <em>right now</em>, and no wider. Point to other aggregates
            by id, not by holding the object, so each one can be saved and changed on its own.
          </Callout>
          <Callout kind="warn">
            An aggregate is not a table or a folder of related classes. If a rule does not need two objects to agree at the
            same moment, they probably belong in different aggregates.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
