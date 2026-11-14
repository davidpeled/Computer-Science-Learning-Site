import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@/design-system";
import { PatternProfileCard } from "../../components/pattern-profile";
import { PatternVisualizer } from "../../visuals/pattern-visualizer";
import { StrategyArena } from "./arena";
import source from "./rps.ts?raw";
import { profile, record } from "./scenario";

const USAGE = `const you = new Player("You", new RandomStrategy());
const rival = new Player("Rival", new StubbornStrategy());

you.play(rivalHistory);                    // asks RandomStrategy
you.setStrategy(new CounterStrategy());    // swap it while the game runs
you.play(rivalHistory);                    // asks CounterStrategy`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "Strategy". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 * Loaded lazily, so heavy lesson code never weighs on other pages.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Think about people playing rock, paper, scissors. One always throws rock. One picks at random. One copies
            whatever you threw last. It is the same game and the same kind of player. Only <strong>how they decide</strong>{" "}
            is different, and a clever player can change how they decide between rounds.
          </p>
          <p>
            The first version of this in code is one <code>Player</code> class full of{" "}
            <code>if (style === "random") … else if (style === "stubborn") …</code>. Every new style means opening{" "}
            <code>Player</code> again, and testing one style on its own is awkward.
          </p>
          <p>
            The <strong>Strategy</strong> pattern pulls each way of deciding into its own small class. They all answer
            the same question, <code>choose(history)</code>, so the Player can hold any of them.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <PatternVisualizer
          label="Strategy pattern in rock, paper, scissors, step by step"
          timeline={TIMELINE}
          code={{ source, lang: "typescript", label: "rps.ts" }}
        />
      </LessonSection>

      <LessonSection id="try" step={4} title="Try it yourself">
        <Prose>
          <p>
            These are the real <code>Player</code> and strategy classes from above. Give each side a strategy, play a few
            rounds, then swap one while you play. Try <strong>Counter</strong> against <strong>Stubborn</strong>: after the
            first round it never loses.
          </p>
        </Prose>
        <div className="mt-6">
          <StrategyArena />
        </div>
      </LessonSection>

      <LessonSection id="use" step={5} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="A strategy can be just a function">
            In languages with first-class functions, <code>type Strategy = (history: Move[]) =&gt; Move</code> is often all
            you need. Reach for a class when a strategy has its own state or more than one method.
          </Callout>
          <Callout kind="warn">
            Do not create a strategy for every <code>if</code>. Two behaviors that will never change are fine as a boolean.
            The pattern pays off when behaviors multiply or need to change at runtime.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
