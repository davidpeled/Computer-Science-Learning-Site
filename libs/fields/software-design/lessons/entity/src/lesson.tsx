import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import source from "./customer.ts?raw";
import { record } from "./scenario";

const USAGE = `const before = customers.find("7");
before.changeEmail("dana@new.com");

const after = customers.find("7");       // a second object in memory
before.equals(after);                    // true: same id
before.equals(customers.find("8"));      // false: different id, even if the email matches`;

const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Think about a customer called Dana. Dana moves, changes their email and gets married. Everything about Dana
            changes, and the shop still has <strong>the same customer</strong>. What stays fixed is the identity: customer
            number 7.
          </p>
          <p>
            An <strong>entity</strong> is an object defined by its identity, not by its details. Two entities are the same
            when their ids are the same, even if every other field differs. Two entities with identical details but
            different ids are different things.
          </p>
        </Prose>
        <KeyIdea className="mt-6">An entity is the same thing over time because it has an id, not because its details match.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <DiagramVisualizer label="A Customer entity changing its email and keeping its identity, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "customer.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={3} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="Entities guard their own changes">
            The id is set once and never changes (<code>readonly</code>). The other details change through methods such as{" "}
            <code>changeEmail</code>, which can refuse a bad value, not through public setters.
          </Callout>
          <Callout kind="warn">
            Do not make everything an entity. If two objects with the same values are interchangeable, like an amount of
            money or an address, they are better as a value object.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
