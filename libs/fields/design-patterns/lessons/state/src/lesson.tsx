import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./player.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `press() {
  if (this.status === "stopped") { this.playFromStart(); this.status = "playing"; }
  else if (this.status === "playing") { this.pause(); this.status = "paused"; }
  else if (this.status === "paused") { this.resume(); this.status = "playing"; }
}

stop() {
  if (this.status === "playing" || this.status === "paused") { /* ... */ }
  // ...and the same switch again in next(), seek(), onHeadphonesUnplugged()
}`;

const USAGE = `const player = new Player();

player.press();   // play from the start    → Playing
player.press();   // pause                  → Paused
player.press();   // resume where it paused → Playing
player.stop();    // stop and rewind        → Stopped`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A music player has one big button. When nothing is playing it means <em>play</em>. While a song plays it means{" "}
            <em>pause</em>. When paused it means <em>resume</em>. Same button, three meanings, and which one depends on the
            situation the player is in.
          </p>
          <p>The first version usually keeps a status field and asks it everywhere:</p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without State" className="mt-4" />
        <Prose className="mt-4">
          <p>
            Each method grows a switch, every new status touches all of them, and a missed case is a bug. The{" "}
            <strong>State</strong> pattern turns each status into a class. The player holds the current one and asks it what
            to do.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <Prose>
          <p>The current state is in the field color, and the Player box shows which one it holds.</p>
        </Prose>
        <DiagramVisualizer label="State pattern in a music player, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "player.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            An order that is pending, paid, shipped or cancelled; a connection that is connecting, open or closed; a
            document in draft, review or published; a game character standing, running or jumping. Each is a state machine,
            and this pattern is one way to write it.
          </Callout>
          <Callout kind="note" title="State or Strategy?">
            The code looks the same: an object holds another and delegates to it. In <strong>Strategy</strong> the caller
            picks the behavior and it stays put. In <strong>State</strong> the states replace each other as events happen.
          </Callout>
          <Callout kind="warn">
            The transitions are spread across the state classes, so no single place shows the whole machine. Draw it in a
            comment or a test, or use a transition table when the transitions matter more than the behavior.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
