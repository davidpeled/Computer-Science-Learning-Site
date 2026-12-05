import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./config.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `// checkout.ts
const config = new Config();   // reads settings.json

// analytics.ts
const config = new Config();   // reads it again: a second, separate copy
config.set("currency", "USD"); // checkout never sees this`;

const USAGE = `Config.get().read("currency");   // the one instance, built on first use
Config.get() === Config.get();    // true

// The TypeScript way: a module is evaluated once, so its export is already shared.
// config.ts
export const config = new Settings();`;

const BETTER = `// Pass it in instead of reaching for it:
class Checkout {
  constructor(private config: Settings) {}
}

new Checkout(config);                          // the real one in the app
new Checkout(new Settings({ currency: "GBP" })); // a fresh one in a test`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            An office has one shared calendar for the meeting room. If everyone kept their own copy, two teams would book the
            same hour. The point is that there is exactly <em>one</em>, and everybody looks at it.
          </p>
          <p>Some objects are like that: the app&rsquo;s settings, a connection pool, a logger. Created freely, they multiply:</p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Singleton" className="mt-4" />
        <Prose className="mt-4">
          <p>
            The <strong>Singleton</strong> pattern makes the class itself guarantee there is only one: the constructor is
            private, and a static method builds the instance once and hands out that same one forever.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="Singleton for app settings, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "config.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it, and when not to">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <Prose className="mt-6">
          <p>
            Singleton is the best known pattern and the most argued about. It solves &ldquo;one instance&rdquo; and quietly
            adds &ldquo;reachable from anywhere&rdquo;, which is a global variable. Code that calls <code>Config.get()</code>{" "}
            deep inside hides what it depends on, and a test cannot easily give it different settings. Often the better
            design keeps a single instance but <strong>passes it in</strong>:
          </p>
        </Prose>
        <CodeBlock code={BETTER} lang="typescript" label="Dependency injection instead" className="mt-4" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            A logger from <code>getLogger()</code>, a database pool created once at startup, and every module-level{" "}
            <code>export const</code> in JavaScript are single shared instances.
          </Callout>
          <Callout kind="warn">
            &ldquo;One per process&rdquo; is not &ldquo;one in the world&rdquo;. Two browser tabs, two server instances or
            two worker threads each get their own singleton. Shared data across them needs a database or a cache.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
