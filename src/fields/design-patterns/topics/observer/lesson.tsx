import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@/design-system";
import { DiagramVisualizer } from "@/visualization";
import { PatternProfileCard } from "../../components/pattern-profile";
import { profile, record } from "./scenario";
import source from "./observer.ts?raw";

const PROBLEM = `class PriceTicker {
  setPrice(price: number) {
    this.price = price;
    this.chart.addPoint(price);
    this.alert.check(price);
    // ...and the logger, and the mobile app, and the next screen
  }
}`;

const USAGE = `const ticker = new PriceTicker();
const chart = new PriceChart();
const alert = new PriceAlert();

ticker.subscribe(chart);
const stopAlert = ticker.subscribe(alert);

ticker.setPrice(130);  // chart and alert both update
stopAlert();           // the alert stops listening
ticker.setPrice(90);   // only the chart updates`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "Observer". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 * Loaded lazily, so heavy lesson code never weighs on other pages.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Think of a newsletter. The writer does not know who reads it. Readers sign up when they want it and cancel
            when they do not, and the writer just sends each issue to whoever is on the list.
          </p>
          <p>In code, the writer is an object that changes, and the first draft often calls everyone who cares by name:</p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Observer" className="mt-4" />
        <Prose className="mt-4">
          <p>
            Every new screen means opening <code>PriceTicker</code> again, and the ticker cannot be used or tested without
            all of them.
          </p>
          <p>
            In the <strong>Observer</strong> pattern, the ticker only keeps a list. Whoever wants to hear about changes
            subscribes with one shared method, and the ticker calls that method on everyone.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer
          label="Observer in a price ticker, step by step"
          timeline={TIMELINE}
          code={{ source, lang: "typescript", label: "observer.ts" }}
        />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            DOM <code>addEventListener</code>, Node's <code>EventEmitter</code>, RxJS observables and the subscriptions
            behind React state libraries all work this way. In each, one thing changes and a list of listeners is called.
          </Callout>
          <Callout kind="warn">
            Two traps. An observer that never unsubscribes stays on the list, so it keeps running and keeps the object in
            memory (a leak). And an observer that changes the subject while it is being notified can set off a loop of
            updates. Keep <code>update</code> small and always return the unsubscribe function.
          </Callout>
          <Callout kind="note" title="Next: Publish-Subscribe">
            Here the observers know the subject, because they call <code>subscribe</code> on it. When even that is too
            much coupling, a go-between can sit in the middle. That is Publish-Subscribe.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
