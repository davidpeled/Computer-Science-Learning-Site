import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TreeVisualizer } from "@cs/visualization";
import { FactTable, TraceVisualizer } from "@cs/compilation-shared";
import { CHECK_SOURCE, SCOPE_SOURCE } from "./source";
import { BLOCKS, NARROW, recordCheck, recordScopes, SCOPE_SHAPE, WIDEN } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const WIDEN_RUN = recordCheck(WIDEN);
const NARROW_RUN = recordCheck(NARROW);
const SCOPES = recordScopes();

const RULES: [string, string, string][] = [
  ["A literal", "60, 2.5", "int without a fraction, float with one"],
  ["A name", "rate", "the type its declaration gave it, from the symbol table"],
  ["E₁ op E₂, same types", "init + t", "that type"],
  ["E₁ op E₂, int and float", "rate * 60", "float, with inttofloat around the int side"],
  ["x = E", "pos = …", "fine if E's type fits x; an int widens to a float; a float never narrows to an int"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A program can be perfectly grammatical and still make no sense: adding a string to a list, calling a number,
            storing 2.5 in an int. <strong>Type checking</strong> catches these before the program runs. It gives a type to
            every expression in the syntax tree, from its parts, and checks each operator is used on types it accepts.
          </p>
          <p>
            It does more than reject. A machine adds ints with one instruction and floats with another, and has none for an
            int plus a float. When the language allows mixing them, the checker decides which conversions are needed and
            puts them in the tree, so the code generator finds only operations the machine has.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Expression", "Example", "Its type"]} rows={RULES} />
        <KeyIdea className="mt-6">
          Type checking is a synthesized attribute: the type of a node is computed from the types of its children, bottom-up,
          exactly like the values in <TextLink to="/compilation/syntax-directed-translation">syntax-directed translation</TextLink>.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="widen" step={2} title="Inserting a conversion">
        <Prose className="mb-6">
          <p>
            The textbook's statement, <code>{WIDEN.text}</code>, where all three names are floats and 60 is an int:
          </p>
        </Prose>
        <TreeVisualizer label={`Type checking ${WIDEN.text}`} shape={WIDEN.tree} timeline={WIDEN_RUN} strip="Typed" code={{ source: CHECK_SOURCE, lang: "typescript", label: "check.ts" }} />
        <Callout kind="note" className="mt-6">
          Converting an int to a float never loses information, so languages do it silently: a <strong>widening</strong>, or
          coercion. The opposite, float to int, drops the fraction, and most languages want it written out as a cast.
        </Callout>
      </LessonSection>

      <LessonSection id="reject" step={3} title="Rejecting a program">
        <Prose className="mb-6">
          <p>
            Now <code>{NARROW.text}</code>, where count and total are ints. The division is fine, it widens total. The trouble
            is where the result goes:
          </p>
        </Prose>
        <TreeVisualizer label={`Type checking ${NARROW.text}`} shape={NARROW.tree} timeline={NARROW_RUN} strip="Typed" code={{ source: CHECK_SOURCE, lang: "typescript", label: "check.ts" }} />
      </LessonSection>

      <LessonSection id="scopes" step={4} title="Which declaration?">
        <Prose className="mb-6">
          <p>
            “The symbol table says rate is a float” hides a question: which rate? In a language with blocks, the same name
            can be declared again inside a block, and then means something else there. The compiler keeps one table per open
            block, chained outwards, and looks a name up from the innermost table out. The program is{" "}
            <code>{BLOCKS.join(" ")}</code>:
          </p>
        </Prose>
        <TraceVisualizer label="Looking names up through nested blocks" shape={SCOPE_SHAPE} timeline={SCOPES} code={{ source: SCOPE_SOURCE, lang: "typescript", label: "scope.ts" }} />
        <Callout kind="tip" className="mt-6">
          This is static scoping: which declaration a use refers to depends only on where it is in the text, so the compiler
          settles it once. Linters' “x shadows a variable in an outer scope” warnings come from exactly this lookup, finding a
          name in more than one table on the chain.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={5} title="Types beyond numbers">
        <Prose>
          <p>
            Real type systems have <strong>type expressions</strong>: arrays of a type, pointers to one, records, functions
            from some types to another. Checking a call means checking each argument against the function's parameter types
            and giving the call the result type. Two type expressions are the same either when they are built the same way
            (<strong>structural equivalence</strong>, as for TypeScript's object types) or only when they have the same name
            (<strong>name equivalence</strong>, as for classes in Java).
          </p>
          <p>
            Some languages let the compiler work types out instead of being told: <strong>type inference</strong>, in ML,
            Haskell, Rust's <code>let</code> and TypeScript's <code>const</code>, solves equations between unknown types
            gathered from the same bottom-up walk.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
