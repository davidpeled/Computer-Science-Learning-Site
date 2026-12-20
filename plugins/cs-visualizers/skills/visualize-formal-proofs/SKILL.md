---
name: visualize-formal-proofs
description: Use when the user asks to visualize, check or explain a derivation that code you wrote or changed builds or verifies step by step, for example "show me how the rule engine you added derives this permission", "walk me through how this checker accepts a proof" or "why does the type checker conclude this?". Produces a self-contained HTML page in the CS learning site's style that lists the user's real derivation as numbered lines, each with its justification (a given fact, an instance of a rule, or modus ponens from two earlier lines), and checks it top to bottom. Typical for rule engines and inference over facts, proof or certificate checkers, type checkers and inference rules, policy engines that explain a decision, and audit trails of derived values.
---

# Visualize: Formal proofs (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to formal proofs. The site's lesson ("Logic / Formal proofs") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Formal proofs`, scenario `kind` = `"truth-table"`.

## 1. Find the derivation in the code

- **The hypotheses**: the facts the code starts from (rows loaded from a table, the request's claims, the declared types).
- **The axioms or rule schemas**: the fixed rules with placeholders (`if X is a member of G and G may read D, then X may read D`; a typing rule). Say which placeholder stands for which value in each use, as the lesson does with φ, ψ and χ.
- **The rule of inference**: what combines two earlier lines into a new one. Usually it is modus ponens in disguise: a fact `a` and a rule `a → b` give `b`.
- **The goal**: the line the derivation ends on (the permission granted, the type inferred, the certificate accepted).

Pick one real derivation from the user's code or tests, with 4 to 12 lines. If it is longer, show the part that matters and say what was left out.

## 2. Scenario outline

Columns: `#` (`input: true`, the line number as text) and `Rule` (the justification in at most 6 characters: `Hyp`, `A1`, `MP 1,2`, or the user's own rule names, abbreviated and explained in the first caption), with `"noteLabel": "Formula"` for the line itself (at most 24 characters; write an earlier line inside it as `(k)` when it does not fit, and say so).

1. The goal and the hypotheses; every row in `hiddenRows`.
2. One step per line, in order: reveal it, `focus` its row, mark its `Rule` cell `change`, and say why it is allowed: which rule, and what its placeholders stand for here, or which two earlier lines modus ponens uses (mark those rows `accent`). Then mark the line's cells `settled`.
3. If a line does not follow, mark it `change`, give the `verdict` "Line k does not follow" with the reason, and stop: this is the bug to show.
4. Otherwise end with the `verdict` "Proved: …" and say that the check never needed to know what the facts mean.

When the code assumes something temporarily (a branch, a "suppose" in a rule), a second table can show the deduction theorem: one row per old line, a `New lines` column (`A1+MP`, `A2+MP`, or the proof of a → a), and the rewritten line `a → φ` as the note.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Hypothesis | Input facts, loaded rows, declared types |
| Axiom schema | A rule with placeholders, applied to many values |
| Modus ponens | Combining a fact with a rule whose condition it satisfies |
| Proof | The derived list, a trace, an explanation of a decision |
| Checker | The function that replays the derivation and accepts or rejects it |

## 4. Points to make

- **Checking is mechanical, finding is not.** The checker is a short loop; searching for a derivation can be expensive or endless. Say which one the user's code does.
- **A checker is only as good as its rules.** Every rule must be valid (true in every case it applies to). A single unsound rule lets the code derive anything.
- **Derivations explain decisions.** Keeping the lines, not just the result, gives the "why" a user or an auditor asks for.
- **Assumptions can be discharged.** The deduction theorem turns "assuming a, b" into "a → b", at the cost of a longer derivation.

## Finish

Validate the page and tell the user where it is, as the guide describes.
