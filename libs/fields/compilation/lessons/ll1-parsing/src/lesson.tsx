import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TraceVisualizer } from "@cs/compilation-shared";
import { PARSER_SOURCE } from "./source";
import { BROKEN, EXAMPLE, recordLL1, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordLL1(EXAMPLE);
const ERROR = recordLL1(BROKEN);

const FIXES: [string, string, string][] = [
  ["Left recursion", "E → E + T | T", "E → T E'   and   E' → + T E' | ε"],
  ["Common prefix", "S → if E then S | if E then S else S", "S → if E then S S'   and   S' → else S | ε"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A <strong>top-down</strong> parser builds the parse tree from the root down. It starts from the start symbol and,
            reading the tokens from left to right, keeps replacing the leftmost nonterminal by one of its productions until
            the string of terminals it has built is the input. The only hard part is choosing the production.
          </p>
          <p>
            An <strong>LL(1)</strong> parser chooses by looking at the next token, and nothing else: <strong>L</strong>eft to
            right, <strong>L</strong>eftmost derivation, <strong>1</strong> token of lookahead. The choices are worked out in
            advance into a table, one row per nonterminal and one column per token. Each cell holds the production to use, or
            nothing, which means the input has an error.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          The parser keeps what it still expects to see on a stack. A terminal on top must match the next token; a
          nonterminal on top is replaced by the production the table names for the next token.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it parse">
        <Prose className="mb-6">
          <p>
            The input is <code>{EXAMPLE.join(" ")}</code>, and the table comes from the{" "}
            <TextLink to="/compilation/first-and-follow">FIRST and FOLLOW sets</TextLink> of the expression grammar. Each step
            shows the stack and the input before the move, with the move above them:
          </p>
        </Prose>
        <TraceVisualizer label={`Parsing ${EXAMPLE.join(" ")} with the LL(1) table`} shape={SHAPE} timeline={RUN} code={{ source: PARSER_SOURCE, lang: "typescript", label: "ll1.ts" }} />
        <Callout kind="note" className="mt-6">
          The productions used, read top to bottom, are the leftmost derivation of the input, and they are the parse tree in
          preorder: the parser builds the tree from the root down, left to right, without ever going back.
        </Callout>
      </LessonSection>

      <LessonSection id="table" step={3} title="Filling the table">
        <Prose>
          <p>Each production A → α goes into row A, in two kinds of column:</p>
          <ul>
            <li>
              under every terminal in <strong>FIRST(α)</strong>: if the next token can start α, use α;
            </li>
            <li>
              if α can derive ε, also under every terminal in <strong>FOLLOW(A)</strong>: if the next token can only come
              after A, A must be empty here.
            </li>
          </ul>
          <p>
            That is how E' → ε lands under <code>)</code> and <code>$</code>: a sum is over when a closing parenthesis or the
            end of the input comes next. A grammar is LL(1) exactly when no cell gets two productions.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="errors" step={4} title="Finding a syntax error">
        <Prose className="mb-6">
          <p>
            Give it <code>{BROKEN.join(" ")}</code>. The parser fails at the first token that cannot continue any sentence,
            and the empty cell says what it expected instead: one of the tokens that row does have an entry for.
          </p>
        </Prose>
        <TraceVisualizer label={`Parsing ${BROKEN.join(" ")}, which has an error`} shape={SHAPE} timeline={ERROR} />
        <Callout kind="tip" className="mt-6">
          This is why parser error messages read “expected an expression, found *”: the row of the nonterminal on top lists
          what could have come next. Real parsers then recover, for instance by skipping tokens until one in FOLLOW of the
          nonterminal, so they can report more than one error per run.
        </Callout>
      </LessonSection>

      <LessonSection id="grammars" step={5} title="Making a grammar LL(1)">
        <Prose className="mb-6">
          <p>
            Most grammars are not LL(1) as first written. Two rewrites fix the usual problems without changing the language.
            A left-recursive rule loops forever, because to expand E the parser would first expand E; a rule whose
            alternatives start the same way leaves the parser unable to choose with one token.
          </p>
        </Prose>
        <FactTable head={["Problem", "Grammar", "Rewritten"]} rows={FIXES} />
        <Prose className="mt-6">
          <p>
            An LL(1) table can also be written as code: one function per nonterminal, which looks at the next token and calls
            the functions of the production it picks. That is <strong>recursive descent</strong>, the way most hand-written
            parsers work, from GCC's and Clang's to TypeScript's; the{" "}
            <TextLink to="/automata/abstract-syntax-tree">syntax tree lesson</TextLink> builds one. The call stack takes the
            place of the parser's stack.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
