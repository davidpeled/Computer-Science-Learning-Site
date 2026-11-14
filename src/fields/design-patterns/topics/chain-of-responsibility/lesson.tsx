import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@/design-system";
import { DiagramVisualizer } from "@/visualization";
import { PatternProfileCard } from "../../components/pattern-profile";
import { ValidatorWorkshop } from "./arena";
import { profile, record } from "./scenario";
import source from "./validator.ts?raw";

const PROBLEM = `function validate(form: Signup) {
  if (!form.email.includes("@")) return "Email must contain @";
  if (form.password.length < 8) return "Password needs 8 or more characters";
  if (form.age < 18) return "You must be 18 or older";
  // ...and the next rule, and the one for the other form
}`;

const USAGE = `const chain = new EmailValidator();
chain.setNext(new PasswordValidator()).setNext(new AgeValidator());

chain.validate({ email: "ana@mail.com", password: "abc", age: 30 });
// "Password needs 8 or more characters"

// Another form, another chain, the same links:
const login = new EmailValidator();
login.setNext(new PasswordValidator());`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

/**
 * Lesson body for "Chain of Responsibility". The page header (title, summary, meta) and
 * prev/next navigation are rendered by the site around this component.
 * Loaded lazily, so heavy lesson code never weighs on other pages.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Call a company with a problem. The first person tries to help. If it is beyond them, they pass you to someone
            more senior, and so on, until somebody sorts it out. You never needed to know who would. You only dialed the
            first number.
          </p>
          <p>A signup form check can start out as one function that does all of that itself:</p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without a chain" className="mt-4" />
        <Prose className="mt-4">
          <p>
            It works until the rules grow. A second form needs only two of the three. A new customer needs a fourth. Each
            change means opening this function, and the rules cannot be reused or tested one at a time.
          </p>
          <p>
            In the <strong>Chain of Responsibility</strong>, each rule becomes its own small handler that knows the next
            one. A handler that finds a problem answers at once. A handler that is happy passes the form along.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer
          label="Chain of Responsibility in a signup validator, step by step"
          timeline={TIMELINE}
          code={{ source, lang: "typescript", label: "validator.ts" }}
        />
      </LessonSection>

      <LessonSection id="try" step={4} title="Try it yourself">
        <Prose>
          <p>
            These are the real validators from above. Tap them to build a chain: the order you tap is the order they run.
            Then change the answers. With a short password <em>and</em> an age under 18, the order decides which problem
            you see, and the links after the first rejection are never called.
          </p>
        </Prose>
        <div className="mt-6">
          <ValidatorWorkshop />
        </div>
      </LessonSection>

      <LessonSection id="use" step={5} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="tip" title="You have already used this">
            Express and Koa middleware (<code>next()</code>), DOM events bubbling up from a button to the page, and
            logging levels in most logging libraries all work this way. Unlike a Decorator, a link may stop the chain and
            answer on its own.
          </Callout>
          <Callout kind="warn">
            Two traps. A request can fall off the end with nobody handling it, so decide what that means (here, no problem
            found). And if you want <em>all</em> the problems on screen at once, this is the wrong tool: every rule must
            run, so loop over a list of rules instead.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
