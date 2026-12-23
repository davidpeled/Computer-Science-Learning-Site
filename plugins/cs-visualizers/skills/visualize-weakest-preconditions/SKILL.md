---
name: visualize-weakest-preconditions
description: Use when the user asks to visualize or explain what code you wrote or changed needs from its callers, or how a verifier works that out, for example "what is the weakest input check this function needs?", "work out the precondition backwards", "why does Dafny say this invariant might not be maintained?" or "how does this wp function work?". Produces a self-contained HTML page in the CS learning site's style that starts from the promise at the end of the user's real code and carries it backwards line by line, until only a condition on the inputs is left. Typical for guard clauses and validation, branches and clamps, verification condition generators, symbolic execution, static analyzers, and failed proofs in Dafny, Frama-C, Why3 or Verus.
---

# Visualize: Weakest preconditions (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to weakest preconditions and proof obligations. The site's lesson ("Formal Verification / Weakest preconditions") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Weakest preconditions`, scenario `kind` = `"trace"`.

## 1. Find the promise and the paths

- **The promise at the end**: the postcondition, or the condition a dangerous line needs. For `a[i]` that is `0 <= i < a.length`, for a division that the divisor is not zero.
- **The lines between the inputs and that point**, split into assignments, branches, loops and calls. Keep it under ten.
- **The rules**, if the user's code computes them (a function over a syntax tree): one `case` each.
  - assignment `x := e`: write `e` for `x`
  - a sequence: the last statement first
  - `if (b) S else T`: (b implies wp of S) and (not b implies wp of T)
  - a loop: the invariant, plus two things to prove
- **What the code checks today**: compare it with the result. A stronger check refuses good inputs, a weaker one lets bad ones in. This comparison is what the user wants to see.

It is probably something else when the user already has the facts and wants to see them justified (`visualize-hoare-logic`), or asks how the solver decides them (`visualize-smt-solving`).

## 2. Scenario outline (6 to 12 steps)

A `table`: one row per program point, from the start at the top to the end at the bottom, with a column for the condition there (a cell has at most 18 characters, so use short names and `≤`, `∧`, `→`). Long conditions go in an `output` panel instead, with lines of at most 32 characters. Point `line` at the statement being crossed.

1. The code and the promise, in the last row, `change`.
2. One step per statement, from the bottom up: the row below is `focus`, the new condition `change`, finished rows `settled`. `action` says the rule in short form ("write 0 for result").
3. A branch takes three steps: one arm, the other arm, then both joined with the test.
4. Tidy up: simplify the condition at the top. Say what it means in plain words.
5. The `verdict`: the condition is always true (nothing to ask of callers), or it is exactly this check, or no input can satisfy it.

**A loop**: the `output` panel lists the proof obligations, one line each: it starts true, each round keeps it, it is enough. Mark each `settled` when it holds. If one fails, mark it `focus` and give the values that break it, then show the stronger invariant.

## 3. Points to make

- **Weakest means most generous**: every input that works satisfies it. Any other correct check implies it.
- **It is only calculation**, except for the loop, where a person or a tool has to supply the invariant.
- **"The invariant might not be kept" is not always a bug in the code.** Often the invariant forgets a fact such as `i <= n`. The counterexample can be a state the program never reaches.
- **Conditions can grow.** Two arms at every `if` double the condition, which is why real tools name the parts in between.

## Finish

Validate the page and tell the user where it is, as the guide describes.
