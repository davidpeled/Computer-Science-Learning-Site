import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import source from "./money.ts?raw";
import { record } from "./scenario";

const USAGE = `const price = Money.of(20, "USD");
const same = Money.of(20, "USD");
price.equals(same);                      // true: same values

const total = price.plus(Money.of(5, "USD"));   // a new Money, $25
price.plus(Money.of(5, "EUR"));                  // throws: different currencies`;

const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            You hand a cashier a $20 bill. They give you a different $20 bill back, and you do not mind. The bills have
            serial numbers, but for paying, only the <strong>value</strong> matters.
          </p>
          <p>
            A <strong>value object</strong> works like that. It has no id. It is equal to another one when its values are
            equal, and it never changes once it is made. To &quot;change&quot; it, you make a new one. Money, dates, addresses and
            email addresses are typical examples.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A value object is defined by its values, never changes, and keeps its own rules.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <DiagramVisualizer label="A Money value object: equal by value, never changed, rejecting wrong currency, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "money.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={3} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="Safe to share">
            Because nothing can change a value object, you can pass the same one to many places without copying it or
            worrying that someone will modify it behind your back.
          </Callout>
          <Callout kind="warn">
            Replace a bare <code>number</code> or <code>string</code> with a value object when it carries a rule, like a
            currency or a valid format. For a plain label with no rule, a primitive is fine.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
