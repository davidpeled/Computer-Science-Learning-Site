import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@/design-system";
import { DiagramVisualizer } from "@/visualization";
import { PatternProfileCard } from "../../components/pattern-profile";
import { profile, record } from "./scenario";
import source from "./pub-sub.ts?raw";

const PROBLEM = `function placeOrder(order: Order) {
  save(order);
  emailService.sendConfirmation(order);
  analytics.trackSale(order);
  // ...and the warehouse, and the loyalty points, and what comes next
}`;

const USAGE = `const bus = new EventBus();

// In the email module:
bus.subscribe<Order>("order.placed", (order) => sendConfirmation(order));

// In the analytics module:
const stop = bus.subscribe<Order>("order.placed", (order) => trackSale(order));

// In checkout, which imports neither module:
bus.publish("order.placed", order);

stop(); // analytics stops listening`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "Publish-Subscribe". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 * Loaded lazily, so heavy lesson code never weighs on other pages.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A radio station broadcasts on a frequency. It has no idea who is tuned in, and listeners never call the studio.
            Both sides only agree on the channel.
          </p>
          <p>The same shape fixes a function that has to tell half the app what just happened:</p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without a bus" className="mt-4" />
        <Prose className="mt-4">
          <p>
            Checkout now imports email, analytics and the rest, so it breaks when any of them changes, and every new
            reaction means editing it again.
          </p>
          <p>
            In <strong>Publish-Subscribe</strong>, a broker sits in the middle. Publishers send messages to a named topic.
            Subscribers ask the broker for the topics they want. The two sides never meet.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer
          label="Publish-Subscribe in an order flow, step by step"
          timeline={TIMELINE}
          code={{ source, lang: "typescript", label: "pub-sub.ts" }}
        />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="note" title="How it differs from Observer">
            In Observer, the observer calls <code>subscribe</code> on the subject itself, so they know each other. In
            Publish-Subscribe a broker is in between, and messages are chosen by topic. You get less coupling, and in
            exchange it is harder to see who reacts to what.
          </Callout>
          <Callout kind="tip" title="You have already used this">
            Redux actions, browser <code>postMessage</code>, message queues like Kafka, RabbitMQ and Google Pub/Sub, and
            the events in most front-end frameworks follow this shape.
          </Callout>
          <Callout kind="warn">
            Two traps. Topic names are plain strings, so a typo means silence, with no error anywhere. And with no direct
            call, nobody can follow a flow by reading code: keep topic names in one typed place, and log published
            messages while you debug.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
