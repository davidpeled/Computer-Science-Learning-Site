import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, BLANK, FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { SYMBOL_ORDER, ZERO_ONE, ZERO_ONE_SHAPE } from "./machines";
import { Simulator } from "./simulator";
import { recordZeroOne } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordZeroOne("0011");

const PARTS: [string, string, string][] = [
  ["Q", "The states", "q0, q1, q2, q3, acc, rej"],
  ["Σ", "The input alphabet: what the input is made of", "0, 1"],
  ["Γ", "The tape alphabet: Σ, the blank, and any marks the machine writes", `0, 1, x, y, ${BLANK}`],
  ["δ", "The transition function: from a state, on the symbol under the head, what to write, which way to move, and the next state", "the table below"],
  ["q₀", "The start state", "q0"],
  ["q_accept", "The accept state: entering it stops the machine with yes", "acc"],
  ["q_reject", "The reject state: entering it stops the machine with no", "rej"],
];

const WORKING = ZERO_ONE.states.filter((s) => s !== ZERO_ONE.accept && s !== ZERO_ONE.reject);
const TABLE = WORKING.map((state) => [
  `${state === ZERO_ONE.start ? "→ " : ""}${state}`,
  ...SYMBOL_ORDER.map((symbol) => {
    const rule = ZERO_ONE.delta[state]?.[symbol];
    return rule ? `${rule.write}, ${rule.move}, ${rule.to}` : "reject";
  }),
]);

const MACHINES: [string, string, string][] = [
  ["Finite automaton (DFA, NFA)", "Only its state", "Regular languages: regexes, tokenizers"],
  ["Pushdown automaton", "Its state and a stack", "Context-free languages: balanced brackets, most programming language syntax"],
  ["Turing machine", "Its state and an unbounded tape it can read, write and move along both ways", "Everything any computer can compute"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A finite automaton reads its input once, left to right, and remembers only which state it is in. That is why
            it cannot check that a string has as many 0's as 1's: it would have to count, and it has nowhere to write the
            count down.
          </p>
          <p>
            In 1936 Alan Turing asked what a person doing a calculation with pencil and paper really does. They look at
            one spot on the paper, keep a little in their head, write or erase a symbol, and move their attention left or
            right. A <strong>Turing machine</strong> is exactly that: a finite set of states (what is in their head), a{" "}
            <strong>tape</strong> of cells that goes on forever (the paper), and a <strong>head</strong> that reads one
            cell, writes over it, and moves one cell left or right.
          </p>
          <p>
            The input starts on the tape and every other cell holds a blank ({BLANK}). The machine runs until it enters
            its accept state or its reject state. Nothing forces it to ever do either.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A Turing machine is a finite automaton with a tape it can write on and move along both ways. That one change
          is enough to compute anything any computer can.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it match 0's with 1's">
        <Prose>
          <p>
            The language 0ⁿ1ⁿ (some 0's, then the same number of 1's) is not regular: the pumping lemma proves no DFA can
            recognize it. This machine does it by crossing off symbols on the tape: it turns the first 0 left into an x,
            runs right and turns the first 1 into a y, runs back to the x, and repeats. When no 0 is left, it checks that
            only y's remain. The tape is its memory, as big as the input needs.
          </p>
        </Prose>
        <AutomatonVisualizer
          label="A Turing machine deciding 0ⁿ1ⁿ on 0011, step by step"
          shape={ZERO_ONE_SHAPE}
          timeline={RUN}
          code={{ source: SOURCE, lang: "typescript", label: "turing-machine.ts" }}
        />
        <Callout kind="note" className="mt-6">
          An arrow labeled 0→x,R means "on 0, write x and move right". One labeled 0,y→R leaves the symbol as it is.
          There are no arrows into rej: by convention, a symbol with no rule sends the machine there.
        </Callout>
      </LessonSection>

      <LessonSection id="parts" step={3} title="The seven parts">
        <Prose>
          <p>
            Formally, a Turing machine is seven things, written (Q, Σ, Γ, δ, q₀, q_accept, q_reject). Compared with a DFA it adds
            a tape alphabet, so it can write marks that are not part of the input, and two halting states, so it can
            stop before the input is used up, or never stop at all.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Part", "What it is", "For 0ⁿ1ⁿ"]} rows={PARTS} />
        <Prose className="mt-6">
          <p>
            The transition function as a table: one row per working state, one column per tape symbol, and in each cell
            the symbol to write, the move and the next state.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["State", ...SYMBOL_ORDER.map((s) => `on ${s}`)]} rows={TABLE} />
      </LessonSection>

      <LessonSection id="simulator" step={4} title="Your turn: run a machine">
        <Prose>
          <p>
            Pick a machine and type an input. The simulator runs the real machine and records every move, so you can step
            through it. Try 0ⁿ1ⁿ on 0101 or 00111, Binary + 1 on 111, and Find a 1 on 000, which never stops.
          </p>
        </Prose>
        <div className="mt-6">
          <Simulator />
        </div>
      </LessonSection>

      <LessonSection id="power" step={5} title="Why this machine is the yardstick">
        <Prose>
          <p>
            Each machine in this field adds memory to the one before it, and each step up recognizes more languages. The
            Turing machine is the last step: people have proposed many other models (several tapes, random access memory,
            the lambda calculus, every programming language ever designed), and each one has turned out to compute
            exactly what a Turing machine computes, no more.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Machine", "Its memory", "What it recognizes"]} rows={MACHINES} />
        <Prose className="mt-6">
          <p>
            The <strong>Church–Turing thesis</strong> says this is no accident: "computable by an algorithm" means
            "computable by a Turing machine". It cannot be proved, because "algorithm" has no other precise definition,
            but nobody has found a counterexample. A system that can simulate any Turing machine (with unbounded memory)
            is called <strong>Turing complete</strong>: every general-purpose programming language is, and so,
            accidentally, are C++ templates, SQL with recursive queries, and spreadsheet formulas with LAMBDA.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          A Turing machine can end a run in three ways: accept, reject, or never stop. That third way is where the next
          lessons start: what a machine can decide, what it can only recognize, and what no machine can do at all.
        </Callout>
      </LessonSection>
    </>
  );
}
