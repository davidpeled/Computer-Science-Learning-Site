---
name: visualize-smt-solving
description: Use when the user asks to visualize or explain how a solver decides a mix of logic and numbers in code you wrote or changed, for example "how does Z3 prove this?", "why does the solver say unsat?", "show me how these constraints contradict each other" or "how does this scheduler find out that the plan is impossible?". Produces a self-contained HTML page in the CS learning site's style that shows the yes or no choices, the number facts they stand for, the conflict, and the clause that is learned from it, on the user's real constraints. Typical for Z3, cvc5 or Yices calls, symbolic execution, verification tools, schedulers with before and after rules, dependency and configuration solvers, and constraint problems.
---

# Visualize: SMT solving (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to SMT solving. The site's lesson ("Formal Verification / SMT solving") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `SMT solving`, scenario `kind` = `"trace"` for the two solvers taking turns, or `"automaton"` for a circle of time constraints.

## 1. Find the formula

- **The facts** (atoms): comparisons such as `x < 10` or `end_a <= start_b`. Give each a letter: `p`, `q`, `r`. The first solver only sees the letters.
- **How they are joined**: and, or, not. Write it as clauses, each of them a choice of which at least one must be true.
- **The question**: is there an answer (a plan, a model), or is there none (a proof)? A proof asks for the **opposite** of the claim: `assert (not claim)`, and `unsat` means that the claim always holds.
- **The theory**: whole numbers, differences of two values, arrays, equal function calls, bit vectors. Differences (`x - y <= c`) can be drawn as a graph.
- Keep 3 to 6 facts and 2 to 5 clauses. If the user's problem is larger, take the part that conflicts: solvers can name it (an unsat core).

It is probably something else when every variable is only true or false: that is `visualize-sat-solving`.

## 2. Scenario outline (6 to 14 steps)

**The two solvers** (`"trace"`): a `table` with one row per fact and columns for its letter, its meaning and the current choice, and an `output` panel with the clauses, the learned ones at the end.

1. The code or rules, and the question.
2. Letters for the facts. The clauses, in letters.
3. **The SAT solver picks** true or false for letters until every clause holds: `focus` on the clause, `change` on the choice. Facts it does not need stay empty.
4. **The number solver looks** at the chosen facts only. If they cannot all be true, mark them `focus` and say why in one sentence with the real numbers.
5. **A clause is learned**: "not both p and q", `change` in the panel. Go back to step 3.
6. The end. `sat`: numbers that work, put into the user's code. `unsat`: no choice is left, and the `verdict` says what this means for the user's question.

**The circle** (`"automaton"`, because its arrows have a direction and may carry a negative number): one state per value and one arrow per fact `x - y <= c`, from `y` to `x` with `c` as its label. Leave out `start` and `accept`. Walk along the arrows and add up. A circle with a sum below zero says that a value is smaller than itself, so the facts on the circle are the explanation. Name them.

## 3. Points to make

- **Two solvers, one conversation**: one is good at choices, one is good at numbers. Each learned clause removes many choices at once.
- **`unsat` is the good answer** when you prove something. `sat` comes with a counterexample: put it into a test.
- **`unknown` and a timeout are not proofs.** Multiplying two variables, `forall`, and strings are where solvers give up.
- **Numbers in the solver are not numbers in the code.** `Int` never overflows. Use bit vectors or range checks when the real type can.

## Finish

Validate the page and tell the user where it is, as the guide describes.
