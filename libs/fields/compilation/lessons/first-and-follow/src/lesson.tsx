import { Callout, Figure, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { Stage } from "@cs/visualization";
import { TraceViewStatic, TraceVisualizer } from "@cs/compilation-shared";
import { FIRST_SOURCE, FOLLOW_SOURCE } from "./source";
import { GRAMMAR, recordSets, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const FIRST = recordSets(GRAMMAR, "first");
const FOLLOW = recordSets(GRAMMAR, "follow");
const DONE = { ...FOLLOW.at(-1)!.frame, verdict: undefined, table: { ...FOLLOW.at(-1)!.frame.table!, columnMarks: {}, cellMarks: {} } };

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A parser that reads left to right has to decide what it is looking at from the next token alone. Seeing{" "}
            <code>(</code>, it should know that an expression is starting; seeing <code>)</code> after an expression, that the
            expression is over. Two sets per nonterminal hold exactly that knowledge:
          </p>
          <ul>
            <li>
              <strong>FIRST(A)</strong>: the terminals that can be the first token of something A derives. If A can derive
              nothing at all, ε is in it too, and A is called <strong>nullable</strong>.
            </li>
            <li>
              <strong>FOLLOW(A)</strong>: the terminals that can come right after A in some sentence, with $ for the end of
              the input.
            </li>
          </ul>
          <p>
            The grammar here is the textbook's expression grammar without left recursion: E is a sum of terms, T a product
            of factors, and E' and T' are “the rest of the sum” and “the rest of the product”, which may be empty.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Both sets are computed the same way: start small, apply a few rules over every production, and repeat until a
          whole round changes nothing. That loop, a <strong>fixpoint</strong>, is how compilers compute almost everything they
          know about a program.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="first" step={2} title="Computing FIRST">
        <Prose className="mb-6">
          <p>
            Three rules. A production that starts with a terminal puts it in FIRST of its head. A production that starts with
            a nonterminal B passes on FIRST(B), and if B is nullable, looks at the next symbol too. An ε-production puts ε in.
          </p>
        </Prose>
        <TraceVisualizer label="Computing the FIRST sets, round by round" shape={SHAPE} timeline={FIRST} code={{ source: FIRST_SOURCE, lang: "typescript", label: "first.ts" }} />
        <Callout kind="note" className="mt-6">
          FIRST(E) is still empty after round 1 because the productions are taken in order and E comes first: when E → T E'
          is looked at, FIRST(T) is still empty. The order changes how many rounds it takes, never the answer.
        </Callout>
      </LessonSection>

      <LessonSection id="follow" step={3} title="Computing FOLLOW">
        <Prose className="mb-6">
          <p>
            For every production A → α B β: what can start β follows B. And if β can vanish (or there is nothing after B),
            whatever follows A follows B as well, because B is then at the end of A.
          </p>
        </Prose>
        <TraceVisualizer label="Computing the FOLLOW sets, round by round" shape={SHAPE} timeline={FOLLOW} code={{ source: FOLLOW_SOURCE, lang: "typescript", label: "follow.ts" }} />
      </LessonSection>

      <LessonSection id="using" step={4} title="What the sets are for">
        <Prose>
          <p>
            Read the finished table as a parser would. When the parser must expand E' and the next token is <code>+</code>, it
            uses E' → + T E', because + is in FIRST(+ T E'). When the next token is <code>)</code> or $, it uses E' → ε,
            because those are in FOLLOW(E'): the sum is over. That rule, applied to every production, fills the{" "}
            <TextLink to="/compilation/ll1-parsing">LL(1) parse table</TextLink>. The SLR parser of{" "}
            <TextLink to="/compilation/lr-parsing">LR parsing</TextLink> uses FOLLOW in the same way, to decide when to reduce.
          </p>
        </Prose>
        <Figure className="mt-6" caption="The finished sets for the expression grammar. These are the textbook's (example 4.30), worked out by the code above.">
          <Stage className="flex items-center justify-center">
            <TraceViewStatic shape={SHAPE} frame={DONE} />
          </Stage>
        </Figure>
        <Callout kind="tip" className="mt-6">
          A grammar is LL(1) when these sets never leave a choice: for each nonterminal, the FIRST sets of its alternatives do
          not overlap, and if one alternative can vanish, FOLLOW of the nonterminal does not overlap the others' FIRST sets.
          Left recursion (E → E + T) always breaks the rule, which is why this grammar uses E' instead.
        </Callout>
      </LessonSection>
    </>
  );
}
