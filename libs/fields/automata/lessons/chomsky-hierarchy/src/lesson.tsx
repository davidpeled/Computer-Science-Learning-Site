import { Callout, KeyIdea, LessonSection, Prose, RouteLink } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { LEVELS, LevelNest, LevelRef, levelName } from "./levels";
import { BOUNDED_SHAPE, FINITE_SHAPE, PUSHDOWN_SHAPE, recordBounded, recordFinite, recordPushdown } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const FINITE = recordFinite();
const PUSHDOWN = recordPushdown();
const BOUNDED = recordBounded();

/** Bottom rung first, the way the lesson climbs. */
const CLIMB = [...LEVELS].reverse();

const GRAMMARS = CLIMB.map((level) => [<LevelRef key={level.id} type={level.type} />, level.grammar, level.machine, level.example]);

const GRAMMAR_EXAMPLES: [string, string, string][] = [
  ["Type 3", "S → aS | bS | aT,  T → b", "Strings ending in ab: one symbol, then at most one variable, always on the right"],
  ["Type 2", "S → aSb | ε", "aⁿbⁿ: one variable on the left, anything on the right, so S can wrap itself in a and b"],
  ["Type 1", "S → aSBC | aBC,  CB → BC,  aB → ab,  bB → bb,  bC → bc,  cC → cc", "aⁿbⁿcⁿ: a rule may look at a variable's neighbors (CB → BC sorts them), the context in context-sensitive"],
  ["Type 0", "Any α → β, even one that shrinks the string", "Any language a Turing machine recognizes"],
];

const IN_CODE: [string, string, string][] = [
  ["Type 3", "Regular expressions, tokenizers, input validation, protocol and UI state machines", "One pass, constant memory: fast and always finishes"],
  ["Type 2", "Parsers for programming languages, JSON, HTML nesting, arithmetic expressions", "A stack (often the call stack of a recursive-descent parser)"],
  ["Type 1", "Rules that tie distant parts together: declare before use, matching types, the same name at a tag's start and end", "Done after parsing, by a symbol table or a type checker"],
  ["Type 0", "Any program: an interpreter, a compiler's optimizer, a static analyzer", "May never stop, and no tool can always tell"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Every machine in this field answers the same question: is this string in the language? What changes from
            one machine to the next is how much it may <strong>remember</strong> while it reads. A regex engine
            remembers a fixed amount, a parser keeps a stack, and a program can use as much memory as it likes.
          </p>
          <p>
            In 1956 Noam Chomsky sorted languages by the grammars that generate them, and the four kinds turned out to
            match four kinds of machine. The result is a ladder of four rungs, numbered from Type 3 at the bottom to
            Type 0 at the top. Each rung can do everything the one below it does, and more. The{" "}
            <RouteLink to="/automata/formal-languages">alphabets, strings and languages</RouteLink> lesson introduces
            the words this one uses.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          More memory, more languages: a fixed number of states, then a stack, then a tape as long as the input, then a
          tape without end. Every step up is strict, and one language at each step proves it.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="levels" step={2} title="The four levels">
        <Prose>
          <p>
            Each box sits inside the one above it, because every regular language is also context-free, every
            context-free language is context-sensitive, and every context-sensitive language is recursively
            enumerable. Each box links to the lessons that teach that level.
          </p>
        </Prose>
        <LevelNest className="mt-6" />
      </LessonSection>

      <LessonSection id="grammars" step={3} title="Grammars: what a rule may look like">
        <Prose>
          <p>
            A grammar builds strings by rewriting: start from S, replace a variable (an upper-case letter) using a rule,
            and repeat until only symbols are left. The four types differ only in which rules are allowed. The fewer
            the rules may do, the less the machine that recognizes the language needs to remember.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Level", "Rule form", "Recognized by", "Example"]} rows={GRAMMARS} />
        <FactTable className="mt-6" head={["Level", "A grammar", "What it shows"]} rows={GRAMMAR_EXAMPLES} />
        <Callout kind="note" className="mt-6">
          In a rule, a and b are symbols, A and B are variables, and the Greek letters stand for any string of both.
          Type 1 rules may not shrink the string (only S → ε is allowed, for the empty string), which is why a machine
          with a tape the length of the input is enough.
        </Callout>
      </LessonSection>

      <LessonSection id="finite" step={4} title="Type 3 runs out of states">
        <Prose>
          <p>
            Climb from the bottom. A finite automaton can recognize strings ending in ab or valid integers, but not
            aⁿbⁿ: some a's, then exactly as many b's. Here is one that tries, with a state for each count it can hold.
          </p>
        </Prose>
        <AutomatonVisualizer label="A finite automaton tries aⁿbⁿ, step by step" shape={FINITE_SHAPE} timeline={FINITE} />
        <Callout kind="tip" className="mt-6">
          The <RouteLink to="/automata/pumping-lemma">pumping lemma</RouteLink> turns this into a proof for any finite
          automaton, and the <RouteLink to="/automata#regular">regular languages</RouteLink> lessons cover what finite
          automata can do.
        </Callout>
      </LessonSection>

      <LessonSection id="stack" step={5} title="Type 2 runs out of stack">
        <Prose>
          <p>
            A <RouteLink to="/automata/pushdown-automata">pushdown automaton</RouteLink> adds a stack and recognizes
            aⁿbⁿ easily: push for every a, pop for every b. Now add a third letter. aⁿbⁿcⁿ needs two counts checked
            against the same number, and a stack can hand out its count only once.
          </p>
        </Prose>
        <AutomatonVisualizer label="A pushdown automaton tries aⁿbⁿcⁿ, step by step" shape={PUSHDOWN_SHAPE} timeline={PUSHDOWN} />
        <Callout kind="tip" className="mt-6">
          The <RouteLink to="/automata/cfl-pumping-lemma">pumping lemma for context-free languages</RouteLink> proves
          that no pushdown automaton recognizes aⁿbⁿcⁿ, however it is built.
        </Callout>
      </LessonSection>

      <LessonSection id="bounded" step={6} title="Type 1: a tape the size of the input">
        <Prose>
          <p>
            Give the machine a tape it can move along in both directions and write on, but only the cells its input came
            in. That is a <strong>linear-bounded automaton</strong>: a{" "}
            <RouteLink to="/automata/turing-machine">Turing machine</RouteLink> that never leaves its input. Writing
            lets it cross symbols off, so it can count the a's, b's and c's against each other as many times as it
            needs.
          </p>
        </Prose>
        <AutomatonVisualizer label="A linear-bounded automaton decides aⁿbⁿcⁿ, step by step" shape={BOUNDED_SHAPE} timeline={BOUNDED} />
        <Callout kind="note" className="mt-6">
          Arrows into rej are not drawn: a missing rule means reject. On a tape of fixed size a machine has only finitely
          many configurations, so a loop can always be caught. That makes every context-sensitive language decidable.
        </Callout>
      </LessonSection>

      <LessonSection id="top" step={7} title="Type 0: a tape without end">
        <Prose>
          <p>
            Remove the bound and the machine is a full Turing machine. Its languages, the recursively enumerable ones,
            are exactly those some program can recognize: say yes to every string in the language, and on the others
            either say no or run forever. Running forever is the price of the top rung.
          </p>
          <p>
            Between Type 1 and Type 0 sit the <strong>decidable</strong> languages, recognized by a machine that always
            stops. They are not one of Chomsky's four types, but they are where computability starts. The{" "}
            <RouteLink to="/automata/decidable-languages">decidable and recognizable languages</RouteLink> lesson draws
            that line, the <RouteLink to="/complexity/halting-problem">halting problem</RouteLink> is a language that is
            recursively enumerable but not decidable, and <RouteLink to="/automata/reductions">reductions</RouteLink>{" "}
            and <RouteLink to="/automata/rices-theorem">Rice's theorem</RouteLink> find many more. Above the top rung
            are languages no machine recognizes at all, such as the programs that run forever.
          </p>
        </Prose>
        <FactTable
          className="mt-6"
          head={["Language", "Lowest level", "Why not lower"]}
          rows={[
            ["Strings ending in ab", <LevelRef key="3" type={3} />, "It is the bottom"],
            ["aⁿbⁿ", <LevelRef key="2" type={2} />, "A finite automaton runs out of states"],
            ["aⁿbⁿcⁿ", <LevelRef key="1" type={1} />, "One stack checks one count, not two"],
            ["Programs that halt", <LevelRef key="0" type={0} />, "No machine that always stops can decide it"],
          ]}
        />
      </LessonSection>

      <LessonSection id="in-code" step={8} title="Where each level shows up in code">
        <FactTable head={["Level", "In real code", "What it costs"]} rows={IN_CODE} />
        <Callout kind="tip" className="mt-6">
          Pick the lowest level that does the job. A regex that tries to match nested brackets is a Type 2 problem in a
          Type 3 tool and will always miss a case; a full parser for a phone number is more than it needs. Compilers
          use both: a regular tokenizer, a context-free parser, then a type checker for the {levelName(LEVELS[1]!)} rules.
        </Callout>
      </LessonSection>
    </>
  );
}
