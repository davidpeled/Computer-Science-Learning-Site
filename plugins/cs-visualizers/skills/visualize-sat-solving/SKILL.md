---
name: visualize-sat-solving
description: Use when the user asks to visualize or explain how code you wrote or changed finds values that satisfy a set of rules, or shows that none exist, by following forced choices, guessing and backing up, for example "show me how the dependency resolver you added picks versions", "why does this config have no solution?" or "walk through this SAT solver". Produces a self-contained HTML page in the CS learning site's style that plays unit propagation, guesses and conflicts on the user's real rules. Typical for package and version resolvers, feature-flag and configuration rules, sudoku and constraint solvers with propagation, code that calls a SAT or SMT solver, and bounded model checks.
---

# Visualize: SAT solving with DPLL (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to SAT solving. The site's lesson ("Logic / SAT solving with DPLL") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `SAT solving with DPLL`, scenario `kind` = `"truth-table"` for the clauses, or `"tree"` for the search.

## 1. Find the variables, the rules and the search

- **Variables**: the yes/no choices ("package b is installed", "cell 3 holds 7"). Give each a letter or a short name, and list what each means on the page.
- **Rules as clauses**: write each as an "or" of literals. "a needs b" is `¬a ∨ b`; "not both" is `¬a ∨ ¬b`; "one of them" is `a ∨ b`. If the code never writes clauses, translate its checks and say that you did.
- **Forced moves (unit propagation)**: where a rule with one option left sets a value.
- **Guess**: where the code picks a value with nothing forcing it, and in what order.
- **Conflict**: a rule with every literal false, and what the code undoes when that happens.

If the code hands the rules to a library, show the clauses it sends and the answer, and say that the steps in between show plain DPLL on the same clauses, not the library's own trace. If the code guesses but never propagates, it is plain backtracking: say so, and show which steps propagation would have saved.

## 2. Scenario outline (8 to 14 steps)

Choose 3 to 6 variables and 4 to 8 rules that produce at least one conflict.

**The clauses (truth-table).** First row: the values so far. Then one row per clause: its name in an input column, and each literal under its variable (`"a"`, `"¬a"`, at most 6 characters). A note column `"Status"` always says it in words: `"2 open"`, `"forces b = T"`, `"true"`, `"conflict"` (at most 24 characters).

1. No values yet. How many assignments there are (2ⁿ).
2. One step per move. A guess: the new value `change`. A forced value: the clause's row `focus`. True literals `settled`, false ones `dim`. A conflict: the row `change`.
3. Backing up: clear everything that followed from the guess, and set the other value.
4. The answer: the verdict `Satisfiable` with the values in the user's terms, or `Unsatisfiable`.

**The search (tree)**, better when the answer is no: `"start"`, then one node per value (`"b=T"`, at most 6 characters), at most 16 nodes and 7 leaves. Badges `"guess"`, `"forced"`, `"✗"`. Dead leaves `change`, subtrees that failed `dim`. End with every leaf dead: together they are the proof.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Clause | A rule object, a `requires` / `conflicts` entry, a constraint check |
| Unit propagation | A loop that fills in whatever has one option left |
| Guess | Picking the next candidate, "newest version first" |
| Backtrack | `return null` or `false`, a popped state, a restored copy |
| Answer no | "No compatible versions found", `UNSAT` |

## 4. Points to make

- **Propagation does most of the work.** Count the guesses against 2ⁿ rows.
- **A yes is easy to check, a no covers every case.** Name the rules that conflict, in the user's terms; that is the useful error message.
- **The worst case stays exponential.** SAT is NP-complete; real rules are usually far easier.
- **Modern solvers also learn**: they add a clause for each conflict so the same dead end is never entered twice (CDCL). Say whether this code does.

## Finish

Validate the page and tell the user where it is, as the guide describes.
