import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AutomatonVisualizer } from "@cs/visualization";
import { FactTable, PETERSON_PICTURE, PLAIN_LOCK_PICTURE } from "@cs/formal-verification-shared";
import { recordFair, recordPlain } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const PLAIN = recordPlain();
const FAIR = recordFair();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A traffic light that is red on every side, all day, never causes a crash. It is perfectly safe and completely useless.
            To say what a good traffic light does you need two kinds of promises:
          </p>
          <ul>
            <li>
              <strong>Safety:</strong> nothing bad ever happens. Two crossing roads are never green together.
            </li>
            <li>
              <strong>Liveness:</strong> something good does happen, sooner or later. Every road gets green at some point.
            </li>
          </ul>
          <p>
            Doing nothing keeps every safety promise that is true at the start, so a specification with only safety in it can be met
            by a program that is stuck.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          If a safety promise is broken, you can point at the moment it broke. If a liveness promise is broken, there is no such
          moment: the good thing just never comes.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="plain" step={2} title="A lock that is safe and unfair">
        <Prose className="mb-6">
          <p>
            Here is the <TextLink to="/formal-verification/transition-systems">transition system</TextLink> of a simple lock, taken
            in one atomic step. We check two promises: never both threads inside, and a thread that waits gets in.
          </p>
        </Prose>
        <AutomatonVisualizer label="A plain lock checked against a safety and a liveness promise, step by step" shape={PLAIN_LOCK_PICTURE} timeline={PLAIN} />
        <Callout kind="note" className="mt-6">
          On a finite map, a run that goes on forever has to come back to some state. So if a liveness promise can be broken, it can
          be broken by a lasso, and to check one it is enough to look for a bad circle.
        </Callout>
      </LessonSection>

      <LessonSection id="fair-lock" step={3} title="A lock where every wait ends">
        <Prose className="mb-6">
          <p>Peterson's lock is safe too, as the last lesson showed. Now for the second promise:</p>
        </Prose>
        <AutomatonVisualizer label="Peterson's lock checked for endless waiting, step by step" shape={PETERSON_PICTURE} timeline={FAIR} />
      </LessonSection>

      <LessonSection id="fairness" step={4} title="Fairness: what you may assume">
        <Prose>
          <p>
            One detail in that last step matters: “as long as threads that can move do move in the end”. If the operating system
            never runs thread A again, no lock can help it. Almost every liveness promise needs an assumption like this one, called{" "}
            <strong>fairness</strong>:
          </p>
        </Prose>
        <FactTable
          className="mt-6"
          head={["Assumption", "What it says", "Does it save A from the plain lock?"]}
          rows={[
            ["Weak fairness", "Whoever can move all the time from some point on gets to move", "No. While B is inside, A cannot move, so A is never able to move all the time"],
            ["Strong fairness", "Whoever can move again and again gets to move", "Yes. The lock is free again and again, so one of those times A gets it"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            Safety promises never need fairness. If something bad can happen, it can happen on a fair run as well as on an unfair
            one, because the bad moment comes after finitely many steps.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="sorting" step={5} title="Telling them apart">
        <Prose>
          <p>Ask how you would show a colleague that the promise was broken. If a recording that stops is enough, it is safety:</p>
        </Prose>
        <FactTable
          className="mt-6"
          head={["Promise", "Kind", "What breaks it"]}
          rows={[
            ["The balance never drops below zero", "Safety", "A run that ends with a negative balance"],
            ["Every request gets an answer", "Liveness", "A request, and then silence for ever"],
            ["Every request gets an answer within 2 seconds", "Safety", "A request, and 2 seconds without an answer"],
            ["The program ends", "Liveness", "A run that goes on for ever"],
            ["If the program ends, its result is right", "Safety", "A run that ends with a wrong result"],
            ["The system never deadlocks", "Safety", "A run into a state with no way on"],
          ]}
        />
        <Callout kind="tip" className="mt-6">
          Look at the second and third rows. A time limit turns liveness into safety, which is easier to check and usually closer to
          what the user wants. “Eventually” would also be satisfied by an answer next year.
        </Callout>
        <Prose className="mt-6">
          <p>
            In 1985 Bowen Alpern and Fred Schneider proved that every promise about the runs of a program is a safety promise and a
            liveness promise put together. “Total correctness” is one example: the result is right <em>if</em> the program ends, and
            it <em>does</em> end. To write such promises down exactly, you use{" "}
            <TextLink to="/formal-verification/temporal-logic">temporal logic</TextLink>.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
