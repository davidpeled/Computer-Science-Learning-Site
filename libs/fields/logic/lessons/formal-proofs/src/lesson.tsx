import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AXIOM_MEANING, AXIOMS, FactTable, showProof, TruthTableVisualizer, type AxiomName } from "@cs/logic-shared";
import { CHAIN_EXTRA, CHAIN_HYPOTHESES, CHAIN_PROOF, SELF_PROOF } from "./lesson-data";
import { CHECK_SOURCE } from "./source";
import { deductionTable, proofTable, recordCheck, recordDeduction } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SELF = recordCheck(SELF_PROOF, [], "⊢ p → p");
const DEDUCTION = recordDeduction(CHAIN_PROOF, CHAIN_HYPOTHESES, CHAIN_EXTRA);

const RULES: [string, string, string][] = [
  ...(Object.keys(AXIOMS) as AxiomName[]).map((name): [string, string, string] => [name, showProof(AXIOMS[name]), AXIOM_MEANING[name]]),
  ["MP", "from φ and φ → ψ, conclude ψ", "modus ponens, the only rule"],
];

const WORDS: [string, string, string][] = [
  ["Syntax", "The symbols and how formulas are built from them", "Parsing, proofs, the checker"],
  ["Semantics", "What a formula means: its truth value under an assignment", "Truth tables, ⊨"],
  ["Γ ⊢ φ", "φ can be proved from the hypotheses Γ", "There is a list of lines that checks"],
  ["Γ ⊨ φ", "φ is true in every assignment that makes all of Γ true", "Every row of the truth table agrees"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A truth table decides whether a formula is a tautology by trying every assignment. That works for propositions, but
            it is not how mathematicians convince each other, and it stops working as soon as there are infinitely many cases,
            as there are once quantifiers arrive. The other way to know that something is true is to <strong>prove</strong> it.
          </p>
          <p>
            A <strong>formal proof</strong> is a proof with everything spelled out: a list of formulas in which every line is an
            axiom, a hypothesis, or follows from earlier lines by a fixed rule. Checking one is pure symbol pushing, like a
            compiler checking types. No step needs to know what the symbols mean. That split, between <em>syntax</em> (the
            symbols and the rules for moving them) and <em>semantics</em> (what they mean), runs through the whole subject.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Word", "Means", "Where you see it"]} rows={WORDS} />
        <KeyIdea className="mt-6">
          A proof is a program's input, not an argument you have to trust: if every line is an axiom or follows from earlier
          lines by modus ponens, the last line is proved.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="rules" step={2} title="The rules">
        <Prose className="mb-6">
          <p>
            This calculus (a <strong>Hilbert system</strong>) uses only ¬ and →, since the other connectives can be written with
            them (p ∧ q is ¬(p → ¬q)). It has three <strong>axiom schemas</strong> and one rule. In a schema, φ, ψ and χ stand for
            any formula, the same one at every place the letter occurs, so each schema is an infinite family of axioms:
          </p>
        </Prose>
        <FactTable head={["Name", "Schema", "Says"]} rows={RULES} />
        <Callout kind="note" className="mt-6">
          Textbooks differ in the exact axioms: some use (¬φ → ¬ψ) → ((¬φ → ψ) → φ) for the third, some have more connectives
          and more axioms. They all prove the same formulas. What matters is that the list is fixed, that each axiom is a
          tautology, and that checking whether a formula is an instance is mechanical.
        </Callout>
      </LessonSection>

      <LessonSection id="first-proof" step={3} title="A first proof: p → p">
        <Prose className="mb-6">
          <p>
            “p implies p” is as obvious as it gets, and still it takes five lines. Watch the checker on the page read the proof.
            The second line is too long for the table, so it writes earlier lines it contains by their number: (1) means the
            formula of line 1.
          </p>
        </Prose>
        <TruthTableVisualizer
          label="Checking a proof of p → p, line by line"
          shape={proofTable(SELF_PROOF)}
          timeline={SELF}
          code={{ source: CHECK_SOURCE, lang: "typescript", label: "check-proof.ts" }}
          codeBeside
        />
        <Callout kind="tip" className="mt-6">
          Finding the proof was the hard part: why A2 with those three letters? There is no rule for that, which is why proof
          search is an art and proof checking is an algorithm. Proof assistants such as Lean, Coq and Isabelle are this checker
          grown up: people (and now AI models) find the proofs, a small trusted kernel checks them.
        </Callout>
      </LessonSection>

      <LessonSection id="deduction" step={4} title="Proving from hypotheses">
        <Prose className="mb-6">
          <p>
            A proof may also use <strong>hypotheses</strong>: Γ ⊢ φ means φ has a proof whose lines may also be members of Γ.
            From p → q, q → r and p, modus ponens twice gives r. That is a proof of r from three hypotheses. What we really
            wanted was p → r from the first two.
          </p>
          <p>
            The <strong>deduction theorem</strong> says this is always possible: if Γ together with a proves b, then Γ alone
            proves a → b. Its proof is an algorithm that rewrites the old proof line by line. Here it is, run on the chain:
          </p>
        </Prose>
        <TruthTableVisualizer label="The deduction theorem, rewriting a proof line by line" shape={deductionTable(CHAIN_PROOF)} timeline={DEDUCTION} />
        <Callout kind="note" className="mt-6">
          This is the formal version of “assume a, then show b” in every mathematics course, and of an <code>if</code> in
          code: inside the branch you may use the condition. The price is length. Each line becomes up to five, so proofs that
          use the theorem again and again grow quickly, which is one reason real systems add more rules instead of fewer.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            Two questions remain, and they are the subject of the{" "}
            <TextLink to="/logic/soundness-and-completeness">next lesson</TextLink>. Is everything we can prove true (is the
            calculus <strong>sound</strong>)? And is everything true provable (is it <strong>complete</strong>)? For
            propositional logic both answers are yes, so ⊢ and ⊨ agree.
          </p>
          <p>
            Proofs matter in code wherever a guarantee must hold for every input: a type checker proves that no call goes to a
            missing method, a verified compiler proves its output does what the source says, and a static analyzer proves a
            null check covers every path. Each one has rules like modus ponens, and each one is only as good as its rules.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Under the Curry–Howard correspondence, a proof of a → b is literally a function from a to b, and modus ponens is
          function application. A2 is the type of the S combinator and A1 is the type of K: the proof of p → p you just checked
          is the program S K K, the identity function.
        </Callout>
      </LessonSection>
    </>
  );
}
