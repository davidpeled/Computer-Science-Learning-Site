import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@/design-system";
import { PatternProfileCard } from "../../components/pattern-profile";
import { PatternVisualizer } from "../../visuals/pattern-visualizer";
import { HttpWorkshop } from "./arena";
import { CoffeeCounter } from "./coffee-arena";
import { recordCoffee } from "./coffee-scenario";
import coffeeSource from "./coffee.ts?raw";
import source from "./http-client.ts?raw";
import { profile, recordHttp } from "./scenario";

const COFFEE_USAGE = `const drink: Drink = new Whip(new Sugar(new Milk(new Espresso())));

drink.description();   // "Espresso, milk, sugar, whip"
drink.cost();          // 330 (cents): the add-ons stack their prices`;

const USAGE = `const client: HttpClient =
  new RetryClient(
    new LoggingClient(
      new AuthClient(new RealClient()),
      console.log,
    ),
  );

client.get("/users");   // retried, logged, authenticated: the caller just calls get()`;

/** Recorded once when the lesson module loads, not on every render. */
const COFFEE_TIMELINE = recordCoffee();
const HTTP_TIMELINE = recordHttp();

/**
 * Lesson body for "Decorator". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 * Loaded lazily, so heavy lesson code never weighs on other pages.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Order a coffee. You start with an espresso. Add milk, then sugar, then whipped cream. It is still a drink you
            can ask the price of, and each add-on only changes the price and the description a little. Nobody had to
            build a &ldquo;milk-sugar-whip-espresso&rdquo; ahead of time.
          </p>
          <p>
            In code, the first version is one <code>Espresso</code> class with <code>hasMilk</code>,{" "}
            <code>hasSugar</code> and <code>hasWhip</code> flags. Or you subclass, and get one class per combination:{" "}
            <code>MilkEspresso</code>, <code>MilkSugarEspresso</code>, <code>MilkSugarWhipEspresso</code>&hellip; Add one
            new topping and the number of classes doubles.
          </p>
          <p>
            The <strong>Decorator</strong> pattern makes each add-on a small class that is itself a <code>Drink</code> and{" "}
            <strong>holds another Drink</strong>. It does its own bit, then asks the drink inside for the rest. Because every
            layer looks like any other drink, you can stack them in any order.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work: a coffee">
        <PatternVisualizer
          label="Decorator pattern in a coffee order, step by step"
          timeline={COFFEE_TIMELINE}
          code={{ source: coffeeSource, lang: "typescript", label: "coffee.ts" }}
        />
      </LessonSection>

      <LessonSection id="try" step={4} title="Order one yourself">
        <Prose>
          <p>
            These are the real classes from above. Tap add-ons to wrap the espresso. The first one you tap is closest to
            the coffee. Watch the expression grow, and the description and price with it.
          </p>
        </Prose>
        <div className="mt-6">
          <CoffeeCounter />
          <CodeBlock code={COFFEE_USAGE} lang="typescript" label="Usage" className="mt-6" />
        </div>
      </LessonSection>

      <LessonSection id="real" step={5} title="The same idea in real code">
        <Prose>
          <p>
            An HTTP client is the version you will meet at work. <code>RealClient</code> sends the request. Around it,{" "}
            <code>AuthClient</code>, <code>LoggingClient</code> and <code>RetryClient</code> are all{" "}
            <code>HttpClient</code>s that wrap another one. Here the layers do more than add a number: Auth changes the
            request on the way in, Logging writes on both ways, and Retry decides to call again based on the answer.
          </p>
        </Prose>
        <div className="mt-6">
          <PatternVisualizer
            label="Decorator pattern in an HTTP client, step by step"
            timeline={HTTP_TIMELINE}
            code={{ source, lang: "typescript", label: "http-client.ts" }}
          />
        </div>
        <Prose className="mt-8">
          <p>
            Switch layers on and off and make a call. Try <strong>Fails once</strong> with{" "}
            <strong>Logging inside Retry</strong>: the log shows both attempts. Move Logging <em>outside</em> Retry and it
            sees only one call. With coffee the order only changed the wording. Here it changes what happens.
          </p>
        </Prose>
        <div className="mt-6">
          <HttpWorkshop />
        </div>
      </LessonSection>

      <LessonSection id="use" step={6} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="HTTP client usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            Express middleware, Python&rsquo;s <code>@decorator</code> syntax, Java&rsquo;s{" "}
            <code>new BufferedReader(new FileReader(…))</code> and React higher-order components are all the same idea.
          </Callout>
          <Callout kind="warn">
            A wrapper is a different object. If code checks <code>client instanceof RealClient</code>, or you compare
            clients by identity, the layers get in the way. Also keep each decorator to one job, or you rebuild the
            tangle one level up.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
