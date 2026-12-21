import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TraceVisualizer } from "@cs/compilation-shared";
import { PARSER_SOURCE } from "./source";
import { BROKEN, EXAMPLE, itemsOf, notSlrConflict, recordLR, SHAPE, SLR } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordLR(EXAMPLE);
const ERROR = recordLR(BROKEN);
const CONFLICT = notSlrConflict();

/** A few states of the LR(0) automaton, with their items and where each symbol leads. */
const STATES: [string, string, string][] = [0, 1, 2, 5].map((state) => [
  `I${state}`,
  itemsOf(state).join("   "),
  [...SLR.automaton.transitions[state]!].map(([symbol, target]) => `${symbol} → I${target}`).join(", ") || "none",
]);

const FAMILIES: [string, string, string][] = [
  ["SLR", "LR(0) items, reduce on FOLLOW", "Small tables; fails on some ordinary grammars"],
  ["LR(1)", "Items carry the token that may follow", "Parses the most grammars, with far more states"],
  ["LALR", "LR(1), with states that differ only in that token merged", "As many states as SLR, almost as strong as LR(1): yacc and Bison"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A <strong>bottom-up</strong> parser builds the parse tree from the leaves up. It reads tokens onto a stack
            (a <strong>shift</strong>) until the top of the stack is the whole body of some production, then replaces it by
            the production's head (a <strong>reduce</strong>). When the stack holds only the start symbol and the input is
            used up, the input is a sentence. The part of the stack that gets reduced is called the <strong>handle</strong>.
          </p>
          <p>
            Deciding when to shift and when to reduce is the whole difficulty. An <strong>LR</strong> parser decides with a
            table, and keeps <strong>states</strong> on its stack instead of bare symbols: each state sums up everything read
            so far, so the parser never needs to look deep into the stack. LR means <strong>L</strong>eft to right,{" "}
            <strong>R</strong>ightmost derivation in reverse.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          An LR parser postpones every decision until it has seen the whole body of a production. That is why it handles
          grammars an LL parser cannot, left recursion included: the grammar here is E → E + T | T, used as is.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it parse">
        <Prose className="mb-6">
          <p>
            The input is the textbook's <code>{EXAMPLE.join(" ")}</code>. The table's first six columns are ACTION (sN: shift
            and go to state N; rN: reduce by production N; acc: accept), the last three GOTO, the state to go to after a
            reduction to E, T or F. Under each state on the stack is the symbol it was reached on. The productions are
            numbered 1) E → E + T, 2) E → T, 3) T → T * F, 4) T → F, 5) F → ( E ), 6) F → id.
          </p>
        </Prose>
        <TraceVisualizer label={`Parsing ${EXAMPLE.join(" ")} with the SLR table`} shape={SHAPE} timeline={RUN} code={{ source: PARSER_SOURCE, lang: "typescript", label: "lr.ts" }} />
        <Callout kind="note" className="mt-6">
          Look at the first reductions. After id, the parser reduces F → id and then T → F at once, but after T it waits: in
          state 2 with * next, the table says shift, because T might be the start of T * F. With + next it reduces T to E. The
          precedence of * over + is in the table.
        </Callout>
      </LessonSection>

      <LessonSection id="items" step={3} title="Where the states come from">
        <Prose className="mb-6">
          <p>
            A state is a set of <strong>items</strong>: productions with a dot in them, marking how much of the body has been
            seen. E → E · + T means “an E has been read, and a + T may come next”. The construction starts from the
            augmented production E' → · E, adds the items of every nonterminal right after a dot (the <strong>closure</strong>),
            and makes a new state for each symbol that can be read next (<strong>GOTO</strong>). This expression grammar gets
            {` ${SLR.automaton.states.length} `}states, the same 12 as the textbook, in the same order.
          </p>
        </Prose>
        <FactTable head={["State", "Items", "On a symbol, go to"]} rows={STATES} />
        <Prose className="mt-6">
          <p>
            Then the table: a transition on a terminal is a shift, a transition on a nonterminal a GOTO entry. An item with
            the dot at the end, A → α ·, means the body is complete: <strong>SLR</strong> reduces by it on every token in{" "}
            <TextLink to="/compilation/first-and-follow">FOLLOW(A)</TextLink>. That is how state 2 ends up with r2 under +, )
            and $, and s7 under *.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="errors" step={4} title="Finding a syntax error">
        <Prose className="mb-6">
          <p>
            An empty ACTION cell is an error, found at the first token that cannot continue anything read so far. With{" "}
            <code>{BROKEN.join(" ")}</code>, the parser stops at the closing parenthesis.
          </p>
        </Prose>
        <TraceVisualizer label={`Parsing ${BROKEN.join(" ")}, which has an error`} shape={SHAPE} timeline={ERROR} />
      </LessonSection>

      <LessonSection id="families" step={5} title="SLR, LR(1) and LALR">
        <Prose className="mb-6">
          <p>
            FOLLOW is a blunt tool: it says what can follow A anywhere, not what can follow it here. In the textbook's grammar
            for assignments through pointers, S → L = R | R, L → * R | id, R → L, state {CONFLICT.state} holds{" "}
            {CONFLICT.items.map((item, index) => (
              <span key={item}>
                {index > 0 && " and "}
                <code>{item}</code>
              </span>
            ))}
            . On <code>{CONFLICT.terminal}</code>, SLR wants to {CONFLICT.actions.join(" and to ")}: a{" "}
            <strong>shift-reduce conflict</strong>, though the grammar is not ambiguous. The fix is to remember, in each item,
            which token may actually follow it.
          </p>
        </Prose>
        <FactTable head={["Parser", "States from", "In practice"]} rows={FAMILIES} />
        <Callout kind="tip" className="mt-6">
          Bison, yacc and most parser generators build LALR tables, and report conflicts the same way: “shift/reduce
          conflict in state 2 on =”. When you see one, the grammar leaves a real choice the parser cannot make with one token,
          such as which if an else belongs to. Bison picks shift by default, which is the usual answer for that dangling else.
        </Callout>
      </LessonSection>
    </>
  );
}
