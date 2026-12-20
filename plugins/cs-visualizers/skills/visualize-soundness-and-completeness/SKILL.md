---
name: visualize-soundness-and-completeness
description: Use when the user asks whether a checker, analyzer, rule engine or derivation in code you wrote or changed is sound (never accepts or derives something false) or complete (never misses something true), for example "prove the rules you added can't grant access they shouldn't", "show me this inference never derives a wrong fact" or "does this checker miss any valid case?". Produces a self-contained HTML page in the CS learning site's style that checks the user's real derivation against every row of a truth table, or walks the case split that shows every valid case is covered. Typical for rule engines and policy evaluators, static analyzers and linters, type checkers, query rewriters, validators with derived rules, and test oracles.
---

# Visualize: Soundness and completeness (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to soundness and completeness. The site's lesson ("Logic / Soundness and completeness") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Soundness and completeness`, scenario `kind` = `"truth-table"` for soundness, `"tree"` for completeness.

## 1. Find the two sides in the code

- **The syntactic side (⊢)**: what the code derives or accepts: the facts a rule engine concludes, what a checker says yes to, the warnings an analyzer raises.
- **The semantic side (⊨)**: what is actually true: the real outcome for each combination of inputs. With at most four boolean inputs, every combination fits in one table.
- **Soundness** asks: whenever the inputs make the premises true, is every derived fact true? **Completeness** asks: is every fact that is true in all such cases derived?
- Name each boolean input with at most 6 characters and say in the first caption which expression it stands for.

## 2. Scenario outline

### Soundness (a truth table, 8 to 18 steps)

Columns: the inputs (`input: true`), then one column per derived line, titled `"(k) formula"` (at most 18 characters), and `"noteLabel": "Row"`.

1. The derivation and its premises, the table empty.
2. One step per row, in binary order: fill the whole row. A row where some premise is false is `dim` with the note "out of play". Otherwise `focus` it, then `settled` with the note "every line true"; a false derived line is `change` with the note "line k is false" (that is the soundness bug).
3. The `verdict`: "Sound: … ⊨ …" or "Not sound: a line fails", and why it generalizes: every rule holds in every case, and combining true facts gives true facts.

### Completeness (a tree, 6 to 16 steps)

The tree of a case split on the inputs, one level per input, the true literal on the left: labels such as `"p,¬q"` (at most 6 characters), the root `"⊢ φ"`, `strip` = `"Proved"`.

1. The claim to cover and its inputs.
2. Each leaf in post-order: the case is decided by its row (`settled` with the badge `"⊢ φ"`, or `change` with `"⊢ ¬φ"` when that case is false).
3. Each inner node after its two children: cases with x and with ¬x combine and remove x (`settled`), or the split fails (`change`, badge `"✗"`).
4. The root: covered in every case, or the case that is missing.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Premises | Input facts, guards, the configuration |
| Derived lines | Conclusions, accepted results, emitted warnings |
| Truth | The real outcome, computed directly for each input combination |
| Out of play | Combinations the premises rule out |
| Case split | `if`/`else` on one input at a time, a decision tree |

## 4. Points to make

- **Sound and complete are different promises.** Analyzers are usually sound but incomplete (false alarms), test suites the other way (they can miss bugs but never invent one).
- **One unsound rule is enough to derive anything.** Show the row that breaks it.
- **Brute force is exponential.** The table doubles with each input; past a handful, prove the rules one by one instead (each rule valid, each combination step truth-preserving).
- **Completeness by cases** costs one branch per row too, but it builds the proof, not just the verdict.

## Finish

Validate the page and tell the user where it is, as the guide describes.
