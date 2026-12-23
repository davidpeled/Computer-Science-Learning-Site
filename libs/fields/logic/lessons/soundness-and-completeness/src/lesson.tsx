import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TreeVisualizer } from "@cs/visualization";
import { FactTable, showProof, TruthTableVisualizer } from "@cs/logic-shared";
import { HYPOTHESES, PROOF, TAUTOLOGY } from "./lesson-data";
import { KALMAR_SOURCE, SOUND_SOURCE } from "./source";
import { kalmarTree, recordKalmar, recordSoundness, soundTable } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SOUND = recordSoundness(PROOF, HYPOTHESES);
const KALMAR = recordKalmar(TAUTOLOGY);
const KALMAR_SHAPE = kalmarTree(TAUTOLOGY);

const TWO_SIDES: [string, string, string][] = [
  ["Soundness", "If Γ ⊢ φ then Γ ⊨ φ", "Every proof is right: the calculus proves nothing false"],
  ["Completeness", "If Γ ⊨ φ then Γ ⊢ φ", "Every truth has a proof: the calculus misses nothing"],
  ["Together", "Γ ⊢ φ exactly when Γ ⊨ φ", "Proofs and truth tables answer the same question"],
];

const CONSEQUENCES: [string, string][] = [
  ["Consistency", "No formula and its negation are both provable: if they were, both would be true in every row, which is impossible."],
  ["A decision procedure", "Whether ⊢ φ is decidable: build the truth table. Completeness guarantees a proof exists when the table says yes."],
  ["Strong completeness", "The same holds with infinitely many hypotheses Γ. Its proof needs a new tool, compactness, the subject of the next lesson."],
  ["Independence", "To show an axiom cannot be proved from the others, find a strange semantics in which the others are valid and it is not."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Two questions can be asked about a formula, and they sound alike. Is it <em>true</em>: true in every row of its truth
            table that makes the hypotheses true (written Γ ⊨ φ, semantics)? And is it <em>provable</em>: is there a list of
            lines, each an axiom, a hypothesis or a modus ponens step, ending in it (written Γ ⊢ φ, syntax)? One is about
            meaning, the other about symbols. Nothing says in advance that they must agree.
          </p>
          <p>For the propositional calculus they do, and that fact has two halves:</p>
        </Prose>
        <FactTable className="mt-6" head={["Name", "Says", "In words"]} rows={TWO_SIDES} />
        <KeyIdea className="mt-6">
          Soundness: proofs only lead to truths. Completeness: every truth can be reached by a proof. With both, you may switch
          freely between computing a truth table and writing a proof.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="soundness" step={2} title="Soundness">
        <Prose className="mb-6">
          <p>
            Take the proof of r from p, p → q and q → r in the{" "}
            <TextLink to="/logic/formal-proofs">formal proofs</TextLink> lesson, and check it against every row of the truth
            table:
          </p>
        </Prose>
        <TruthTableVisualizer
          label="Checking a proof against every row of the truth table"
          shape={soundTable(PROOF)}
          timeline={SOUND}
          code={{ source: SOUND_SOURCE, lang: "typescript", label: "is-sound.ts" }}
        />
        <Callout kind="note" className="mt-6">
          The general proof is an <TextLink to="/logic/proof-by-induction">induction</TextLink> on the length of the proof. Each line is a hypothesis (true in every row that is in
          play), an axiom (a tautology: check A1, A2 and A3 with a truth table) or follows by modus ponens from two earlier lines
          that are already true, and modus ponens never leads from true to false. So every line, the last one included, is true
          in every row in play.
        </Callout>
      </LessonSection>

      <LessonSection id="completeness" step={3} title="Completeness">
        <Prose className="mb-6">
          <p>
            The other direction is harder, because we have to <em>find</em> a proof for any tautology, without being told how.
            Kalmár's argument does it with two lemmas. First, for one row of the truth table, the literals of that row (p or ¬p
            for each variable) prove φ if φ is true in that row, and ¬φ if not. Second, <strong>proof by cases</strong>: if Γ, x ⊢ φ
            and Γ, ¬x ⊢ φ, then Γ ⊢ φ. For a tautology every row gives φ, and cases remove the variables one at a time. Here
            it is on {showProof(TAUTOLOGY)}:
          </p>
        </Prose>
        <TreeVisualizer
          label={`Kalmár's argument proving ${showProof(TAUTOLOGY)}, step by step`}
          shape={KALMAR_SHAPE}
          timeline={KALMAR}
          strip="Proved"
          code={{ source: KALMAR_SOURCE, lang: "typescript", label: "kalmar.ts" }}
        />
        <Callout kind="tip" className="mt-6">
          The proof is constructive: follow it and you get an actual list of lines. But it is exponential, one branch per row of
          the truth table, just like the table itself. No one knows a method that always finds short proofs, and whether one
          exists is tied to the open question NP versus co-NP.
        </Callout>
      </LessonSection>

      <LessonSection id="consequences" step={4} title="What follows">
        <FactTable head={["Consequence", "Why"]} rows={CONSEQUENCES} />
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            Every tool that reasons about code needs both halves. A sound analyzer never says “safe” about code that can fail; a
            complete one never complains about code that is fine. Real analyzers usually give up completeness to stay sound and
            fast, which is why they sometimes warn about code you know is correct.
          </p>
          <p>
            The same two theorems hold for predicate logic (Gödel's completeness theorem), as the{" "}
            <TextLink to="/logic/predicate-proofs">proofs with quantifiers</TextLink> lesson shows. What fails there is the
            decision procedure: there is no truth table to compute, so a search for a proof may run forever.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
