import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./notifications.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `class EmailPasswordReset { notify(user) { /* reset wording + email code */ } }
class SmsPasswordReset   { notify(user) { /* reset wording + SMS code */ } }
class EmailOrderShipped  { notify(user) { /* shipped wording + email code */ } }
class SmsOrderShipped    { notify(user) { /* shipped wording + SMS code */ } }
// add push: 2 more classes. add a welcome message: 3 more.`;

const USAGE = `const channel = user.prefersSms ? new SmsChannel() : new EmailChannel();

new PasswordReset(channel).notify(user.id);
new OrderShipped(channel, "TRK-123").notify(user.id);`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A TV remote and a TV are made separately. Any remote that speaks the standard signal works with any TV that
            understands it. Nobody builds a special &ldquo;Brand A remote for TV model 7&rdquo;: a new remote works with
            every TV, and a new TV with every remote.
          </p>
          <p>
            In code, a class often varies in two ways at once. Handle both with subclasses and you need one for every pair,
            each repeating half of another:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Bridge" className="mt-4" />
        <Prose className="mt-4">
          <p>
            A <strong>Bridge</strong> splits the two ways into two hierarchies. One side holds a reference to the other and
            calls it, like a remote sending signals to a TV. Each side grows on its own.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="A bridge between notifications and channels, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "notifications.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            A logging library&rsquo;s loggers and its transports (console, file, network), and JDBC&rsquo;s API on one side
            with database drivers on the other, are bridges.
          </Callout>
          <Callout kind="note" title="Bridge or Adapter?">
            An <strong>Adapter</strong> is added afterwards to make two existing, mismatched interfaces fit. A{" "}
            <strong>Bridge</strong> is designed up front, so two sides can vary independently from the start.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
