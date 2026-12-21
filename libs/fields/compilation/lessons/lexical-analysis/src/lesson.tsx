import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TraceVisualizer } from "@cs/compilation-shared";
import { LEXER_SOURCE } from "./source";
import { EXAMPLE, recordLexing, SHAPE } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordLexing(EXAMPLE);

const TOKENS: [string, string, string][] = [
  ["id", "[A-Za-z_][A-Za-z0-9_]*", "rate, x1, ifx"],
  ["num", "[0-9]+", "60, 10"],
  ["relop", "< | > | <= | >=", ">="],
  ["assign", "=", "="],
  ["ws", "( )+", "spaces, dropped"],
  ["if, while, …", "a name in the keyword table", "if"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Reading <code>if ifx&gt;=10</code>, you do not see ten characters. You see four words: <code>if</code>, a name,
            a comparison and a number. The <strong>lexer</strong> (or scanner) does that grouping for the compiler. It reads
            the characters once, from left to right, and hands the parser a list of <strong>tokens</strong>, each a kind
            (name, number, comparison) and the text it covers, its <strong>lexeme</strong>.
          </p>
          <p>
            Each kind of token is a regular language, written as a regular expression. Together they make one finite
            automaton, a DFA, kept as a table: for each state and each kind of character, the next state. The lexer runs
            the DFA from the start state and follows the table as long as it can.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Token", "Pattern", "Lexemes"]} rows={TOKENS} />
        <KeyIdea className="mt-6">
          A lexer always takes the <strong>longest match</strong>: it keeps reading while the text can still be one token,
          then backs up to the last place the DFA accepted. That is why <code>&gt;=</code> is one token and <code>ifx</code> is
          a name, not the keyword <code>if</code> followed by <code>x</code>.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the lexer read">
        <Prose className="mb-6">
          <p>
            The table has one row per state and one column per class of character; a dash means there is no move. Each step
            reads one character and one cell:
          </p>
        </Prose>
        <TraceVisualizer label={`Splitting ${EXAMPLE} into tokens, step by step`} shape={SHAPE} timeline={RUN} code={{ source: LEXER_SOURCE, lang: "typescript", label: "lexer.ts" }} />
        <Callout kind="note" className="mt-6">
          Keywords are not in the DFA. They match as names, and one lookup in a keyword table turns them into their own
          token. Putting every keyword in the automaton would work too, and would make the table far bigger for no gain.
        </Callout>
      </LessonSection>

      <LessonSection id="your-turn" step={3} title="Your turn: split a line">
        <Prose className="mb-6">
          <p>Type a line and play it. Try a character the language does not have, such as + or ;, to see where a lexical error comes from.</p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="table" step={4} title="Where the table comes from">
        <Prose>
          <p>
            Nobody writes that table by hand for a real language. A lexer generator such as <strong>lex</strong> or{" "}
            <strong>flex</strong>, which the textbook uses, takes the list of patterns and builds it, with the constructions
            from the automata lessons:
          </p>
          <ol>
            <li>
              Each regular expression becomes an NFA by{" "}
              <TextLink to="/automata/thompson-construction">Thompson's construction</TextLink>, and one new start state with ε
              arrows to all of them joins them into one NFA.
            </li>
            <li>
              The <TextLink to="/automata/subset-construction">subset construction</TextLink> turns it into a DFA. A DFA
              state that contains accepting states of several patterns accepts the one listed first, which is how a keyword
              rule written before the name rule wins on a tie.
            </li>
            <li>
              <TextLink to="/automata/dfa-minimization">Minimization</TextLink> merges states that behave the same, so the
              table is as small as it can be.
            </li>
          </ol>
        </Prose>
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            A lexer is the part of a compiler that touches every character, so it is usually the hottest loop in the front
            end, and the reason lexers are tables and not chains of <code>if</code> statements. It is also where the
            language's small print lives: whether <code>1.e5</code> is a number, whether comments nest, whether a newline
            ends a statement.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Longest match is not free: a lexer may read past the end of a token before it knows the token is over, then back
          up. For most languages that is one character. A pattern that would make it back up far (in old Fortran,{" "}
          <code>DO 5 I = 1.25</code> is an assignment and <code>DO 5 I = 1,25</code> a loop) is a sign the language is hard to
          scan.
        </Callout>
      </LessonSection>
    </>
  );
}
