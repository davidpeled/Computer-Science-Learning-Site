import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { PatternProfileCard } from "@cs/design-patterns-shared";
import source from "./rules.ts?raw";
import { profile, record } from "./scenario";

const PROBLEM = `function showNewCheckout(user: User) {
  // every change to who sees it is a code change and a release
  return (user.country === "FR" && user.age >= 18) || user.plan === "pro";
}`;

const USAGE = `// The sentence comes from configuration, edited by the product team.
const rule = parse("country = FR and age >= 18 or plan = pro");

rule.matches({ country: "FR", age: 16, plan: "pro" }); // true
rule.matches({ country: "DE", age: 30, plan: "free" }); // false`;

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A musician reads a score: notes, rests, repeats, each with its own meaning. Put them together and the score is a
            small language that any musician can &ldquo;run&rdquo;. A new piece is new sheet music, not a new musician.
          </p>
          <p>
            Programs sometimes need a small language too: search filters, discount rules, who gets a new feature. Written
            as code, every change means a release:
          </p>
        </Prose>
        <CodeBlock code={PROBLEM} lang="typescript" label="Without Interpreter" className="mt-4" />
        <Prose className="mt-4">
          <p>
            An <strong>Interpreter</strong> gives each rule of the language its own class. A sentence becomes a tree of these
            objects, and asking the root for an answer makes the whole tree work it out, piece by piece.
          </p>
        </Prose>
        <KeyIdea className="mt-6">{profile.intent}</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="The shape of it">
        <PatternProfileCard profile={profile} />
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <DiagramVisualizer label="An interpreter evaluating a feature-flag rule, step by step" timeline={TIMELINE} code={{ source, lang: "typescript", label: "rules.ts" }} />
      </LessonSection>

      <LessonSection id="use" step={4} title="Using it">
        <CodeBlock code={USAGE} lang="typescript" label="Usage" />
        <div className="mt-6 grid gap-4">
          <Callout kind="note" title="Interpreter and Composite">
            The tree of rules is a <strong>Composite</strong>: And and Or hold smaller rules and answer the same question.
            Interpreter adds the idea that the tree <em>is a sentence</em> in a language, usually built by a parser.
          </Callout>
          <Callout kind="tip" title="You have already used this">
            Regular expressions, SQL <code>WHERE</code> clauses, spreadsheet formulas and search queries like{" "}
            <code>is:open label:bug</code> are all small languages run by interpreters.
          </Callout>
          <Callout kind="warn">
            Rules from users are input like any other: limit their size and depth, and never turn them into code with{" "}
            <code>eval</code>.
          </Callout>
        </div>
      </LessonSection>
    </>
  );
}
