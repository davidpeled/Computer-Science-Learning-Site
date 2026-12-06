import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./checkout-form.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `class Checkbox {
  constructor(private field: TextField, private submit: Button) {}
  toggle() {
    this.checked = !this.checked;
    this.field.visible = !this.checked;            // knows the field
    this.submit.enabled = this.checked || this.field.value !== ""; // and the button
  }
}

class TextField {
  constructor(private box: Checkbox, private submit: Button) {} // and back again
  // ...`;

const USAGE = `const form = new CheckoutForm();

form.sameAsBilling.toggle();
form.submit.enabled; // true
form.shipping.visible; // false`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Pilots near an airport do not radio every other plane to agree who lands first. They all talk to the control
            tower, and the tower decides. Each pilot needs to know one frequency, not every other aircraft in the sky.
          </p>
          <p>
            Objects in code can end up like planes without a tower: a form&rsquo;s widgets, the panels of an editor, the
            services in a booking flow, each reaching into the others to keep them in step. Every new rule adds another
            link:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Mediator" className="mt-4" />
        <Prose className="mt-4">
          <p>
            A <strong>Mediator</strong> is the tower: one object that every participant reports to, and that alone decides
            how the others should react.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="A mediator coordinating a checkout form, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "checkout-form.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="note" title="Mediator or Observer?">
            With <strong>Observer</strong>, a subject broadcasts to whoever subscribed and does not care what they do. A{" "}
            <strong>Mediator</strong> knows every participant and decides, in one place, what each change means for the
            others. Mediators are often built with observers underneath.
          </Callout>
          <Callout kind="tip" title="You have already used this">
            A parent React component that holds the state and passes it down to its children, and a chat server that relays
            messages between users, are both mediators.
          </Callout>
          <Callout kind="warn">
            Keep the mediator to coordination. When it starts doing the widgets&rsquo; own work, all the complexity that was
            spread between them ends up in one class nobody wants to touch.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
