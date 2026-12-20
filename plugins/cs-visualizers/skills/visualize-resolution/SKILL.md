---
name: visualize-resolution
description: Use when the user asks to visualize, trace or explain a proof by resolution, a rule engine or logic program that derives conclusions, or why a set of constraints in code you wrote or changed contradicts itself, for example "show me why these policy rules conflict", "walk me through how the Prolog query is answered" or "explain the unsat core the solver returned". Produces a self-contained HTML page in the CS learning site's style that resolves the user's real clauses step by step, from the facts and the negated goal down to the empty clause. Typical for Prolog and Datalog rules, policy and permission rule sets, inference in type checkers and linters, unsat cores and proofs from SAT or SMT solvers, and theorem-prover output.
---

# Visualize: Resolution (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to resolution. The site's lesson ("Logic / Resolution") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Resolution`, scenario `kind` = `"tree"`.

## 1. Find the clauses and the goal

- **Facts and rules** become clauses. A rule "a and b imply c" (`c :- a, b.` in Prolog, `if (a && b) allow` in a policy) is the clause ¬a ∨ ¬b ∨ c. A fact is a one-literal clause.
- **The goal** is what the user wants proved ("Alice can delete", "the config is invalid"). It goes in **negated**: the proof shows facts ∧ ¬goal is impossible.
- **When the solver already said UNSAT**, the clauses are its unsat core, and the goal is "these constraints conflict": no negation needed.
- Write each clause with short names (at most 6 characters per node label, so `¬p∨q` style, no spaces), and say in the first caption what each name means.
- First-order rules with variables (`parent(X, Y)`): use one ground instance (with the real constants filled in) and say so.

## 2. Scenario outline (6 to 12 steps)

Draw the proof as a tree: each resolvent is the parent of the two clauses it came from, so the empty clause `□` is the root and the facts and negated goal are leaves. A clause used twice is drawn twice. At most 16 nodes and 7 leaves.

1. The leaves only (everything derived is `hidden`): the facts with badge `given`, the negated goal with badge `goal`, marked `accent`.
2. For each resolution, two steps: first the two clauses that clash (`focus`), naming the variable that is plain in one and negated in the other; then the resolvent appears (`change`, badge `on p`), with the rule in words: cancel p, keep the rest.
3. The last resolution gives `□`: say it can never be true.
4. The whole proof `settled`, and the conclusion in the user's words: "so Alice can delete", or "these three rules cannot all hold: drop or change one".

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Fact | A one-literal clause: a stored fact, a ground atom, a fixed setting |
| Rule | An implication: a Prolog clause, a policy rule, a constraint |
| Negated goal | The query, or the property being checked, negated |
| Resolution step | Two clauses sharing a variable with opposite signs |
| Empty clause | The contradiction: the goal follows, or the constraints conflict |

## 4. Points to make

- **Only one variable cancels at a time.** Two clauses that clash on two variables give a tautology and prove nothing.
- **Resolution is sound and refutation complete.** Every resolvent follows, and if the clauses really are contradictory, some sequence of resolutions reaches □.
- **Proofs are certificates.** A short list of resolutions anyone can check. For a SAT solver's UNSAT on something that matters, ask for a proof (DRAT) and check it independently.
- **Search cost.** Resolving everything with everything can explode; Prolog resolves goal-first (SLD resolution) and Datalog bottom-up with indexes. Say which the user's engine does, and where a rule order could make a query slow or loop.

## Finish

Validate the page and tell the user where it is, as the guide describes.
