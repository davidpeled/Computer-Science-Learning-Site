import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AutomatonVisualizer, TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/formal-verification-shared";
import { SCREEN_PICTURE } from "./screens";
import { REACH_SOURCE } from "./source";
import { recordRun, recordScreens, RUN_TABLE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordRun();
const SCREENS = recordScreens();

const code = (text: string) => <code key={text}>{text}</code>;

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            “Every request is answered.” Within how long? Even if a second request comes first? Everyone nods at such a sentence, and
            everyone means something else. To check it on a system, it has to be exact.
          </p>
          <p>
            <TextLink to="/logic/propositional-logic">Propositional logic</TextLink> talks about one moment: a request is open, the
            door is closed. <strong>Temporal logic</strong> adds words for time, such as “always” and “at some point”. Amir Pnueli
            brought it to programs in 1977, because servers and operating systems are not about a final result. They are about what
            happens along the way.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A handful of words is enough: next, always, at some point, until. Put together, they say what a system promises, in a form
          a program can check.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="words" step={2} title="The words">
        <FactTable
          head={["Written", "Read", "True at a moment if"]}
          rows={[
            [code("X p"), "next p", "p is true at the next moment"],
            [code("F p"), "at some point p (finally)", "p is true now or later"],
            [code("G p"), "always p (globally)", "p is true now and at every later moment"],
            [code("p U q"), "p until q", "q is true at some point, and p at every moment before that"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            These are the words of <strong>LTL</strong>, linear temporal logic. A formula of LTL is about one run, and a system
            satisfies it if all its runs do. <code>G ¬(both inside)</code> is a{" "}
            <TextLink to="/formal-verification/safety-and-liveness">safety</TextLink> promise, and <code>G (ask → F ok)</code> a
            liveness one.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="run" step={3} title="Checking one run">
        <Prose className="mb-6">
          <p>
            A run never ends, but this one repeats itself, so a few columns show all of it. The columns with a colored title are the
            part that repeats. The formula is worked out from the inside to the outside, one row for each part:
          </p>
        </Prose>
        <TraceVisualizer label="Every request is answered, checked on two endless runs, step by step" shape={RUN_TABLE} timeline={RUN} />
        <Callout kind="note" className="mt-6">
          A real system has too many runs to check like this, one after another. The next lesson shows how to check all of them at
          once, with <TextLink to="/formal-verification/buchi-automata">Büchi automata</TextLink>.
        </Callout>
      </LessonSection>

      <LessonSection id="map" step={4} title="Checking a whole map">
        <Prose className="mb-6">
          <p>
            Some promises are not about one run. “From every screen you can get back home” does not say that you will, only that there
            is a way. It is about the choices you have at each point. <strong>CTL</strong>, computation tree logic, has words for
            that: <code>A</code> for “on every path from here” and <code>E</code> for “on some path from here”, always written
            together with one of the time words:
          </p>
        </Prose>
        <AutomatonVisualizer label="Can you always get back home, checked on a map of screens, step by step" shape={SCREEN_PICTURE} timeline={SCREENS} code={{ source: REACH_SOURCE, lang: "typescript", label: "can-reach.ts" }} />
        <Callout kind="tip" className="mt-6">
          The check marks states and never follows single runs. That makes it fast: the work grows with the size of the map times the
          length of the formula. Edmund Clarke and Allen Emerson, and at the same time Jean-Pierre Queille and Joseph Sifakis, had
          this idea around 1981, and called it <strong>model checking</strong>.
        </Callout>
      </LessonSection>

      <LessonSection id="difference" step={5} title="LTL or CTL?">
        <Prose>
          <p>Neither can say everything the other can:</p>
        </Prose>
        <FactTable
          className="mt-6"
          head={["Promise", "LTL", "CTL"]}
          rows={[
            ["Never two threads inside", code("G ¬bad"), code("AG ¬bad")],
            ["Every request is answered", code("G (ask → F ok)"), code("AG (ask → AF ok)")],
            ["You can always get back home", "Cannot be said: it is about possible paths", code("AG EF home")],
            ["From some moment on, it stays stable", code("F G stable"), "Cannot be said: AF AG stable asks for more"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            Most people find LTL easier to write, since a run is a story and stories are how we think. It also handles fairness
            assumptions well: write <code>fair → promise</code>. SPIN checks LTL and NuSMV checks both. TLA+ has its own temporal
            logic, close to LTL. A larger logic, CTL*, contains both.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="mistakes" step={6} title="Formulas that say something else">
        <Prose>
          <ul>
            <li>
              <strong>True for the wrong reason.</strong> <code>G (ask → F ok)</code> holds in a system where nobody can ever ask.
              Always check that the interesting case can happen: <code>EF ask</code> should be true.
            </li>
            <li>
              <strong>One answer for many requests.</strong> The same formula is satisfied if ten requests are followed by a single
              ok. If each needs its own, give requests numbers.
            </li>
            <li>
              <strong>F where you mean X.</strong> “After a reset the counter is zero” is <code>G (reset → X zero)</code>. With{" "}
              <code>F</code> it may be zero an hour later.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
