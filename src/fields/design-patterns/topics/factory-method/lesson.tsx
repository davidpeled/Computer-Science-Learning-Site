import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@/design-system";
import { PatternProfileCard } from "../../components/pattern-profile";
import { PatternVisualizer } from "../../visuals/pattern-visualizer";
import { Showroom } from "./arena";
import source from "./cars.ts?raw";
import { profile, record } from "./scenario";

const USAGE = `const dealership: Dealership = new TruckDealership();

dealership.order();   // "Truck: Heavy and strong, hauls 1 ton"

// A new kind of car is one new class. Dealership and the callers stay as they are:
class ElectricDealership extends Dealership {
  protected createCar(): Car {
    return new ElectricCar();
  }
}`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "Factory Method". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 * Loaded lazily, so heavy lesson code never weighs on other pages.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Walk into a car dealership and say &ldquo;I would like to order a car.&rdquo; The steps are always the same:
            take the order, get the car, test drive it, hand over the keys. What changes is <em>which</em> car arrives.
            A truck dealership brings you a truck. A sports car dealership brings you a sports car.
          </p>
          <p>
            In code, the first version of <code>order()</code> has <code>new Sedan()</code> in the middle. Then someone
            wants trucks, and <code>order()</code> grows an <code>if (type === &quot;truck&quot;)</code>. Then sports cars. Every new
            car edits the method that already works, and the method ends up knowing every car there is.
          </p>
          <p>
            <strong>Factory Method</strong> pulls the single <code>new</code> out into its own method,{" "}
            <code>createCar()</code>. The base class <code>Dealership</code> keeps the steps that never change and calls{" "}
            <code>createCar()</code> where it needs a car. Each subclass overrides it and returns its own kind.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work: order a truck">
        <PatternVisualizer
          label="Factory Method pattern in a car dealership, step by step"
          timeline={TIMELINE}
          code={{ source, lang: "typescript", label: "cars.ts" }}
        />
      </LessonSection>

      <LessonSection id="try" step={4} title="Visit the showroom">
        <Prose>
          <p>
            These are the real classes from above. Pick a dealership, and <code>order()</code> runs. It is the same
            method each time. Only the class on the first line decides which car comes out.
          </p>
        </Prose>
        <div className="mt-6">
          <Showroom />
        </div>
      </LessonSection>

      <LessonSection id="use" step={5} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            Java&rsquo;s <code>Collection.iterator()</code> (each collection returns its own kind of iterator), Python&rsquo;s{" "}
            <code>__iter__</code>, and framework hooks such as <code>createDialog()</code> or <code>createParser()</code> that
            your subclass overrides are factory methods.
          </Callout>
          <Callout kind="warn">
            Do not make a subclass per product when all that changes is one value. <code>new Dealership(&quot;truck&quot;)</code>{" "}
            with a lookup table is simpler, and it is often called a &ldquo;simple factory&rdquo;. Reach for Factory
            Method when the rest of the steps are shared and a subclass needs real room to decide.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
