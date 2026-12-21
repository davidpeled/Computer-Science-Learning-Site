---
name: visualize-first-and-follow
description: Use when the user asks to visualize or explain FIRST and FOLLOW sets, nullable symbols, or a fixpoint computation over a grammar in code you wrote or changed, for example "show me how the grammar tool you added computes FIRST sets", "why is this rule nullable" or "explain how the parser generator decides which rule to pick". Produces a self-contained HTML page in the CS learning site's style that computes the sets of the user's real grammar round by round until nothing changes. Typical for parser generators, grammar linters, LL(1) table builders, PEG and EBNF tools, and course assignments on predictive parsing.
---

# Visualize: FIRST and FOLLOW (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to FIRST and FOLLOW. The site's lesson ("Compilation / FIRST and FOLLOW") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `192`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `FIRST and FOLLOW`, scenario `kind` = `"trace"`.

## 1. Find the computation

Look for a grammar as data (a list of productions, `{ lhs, rhs: string[] }`, a map from nonterminal to alternatives), and a loop that keeps adding to sets until nothing changes: `let changed = true; while (changed) { … }`, or a worklist. FIRST adds the first terminal of each right side, passing through nullable symbols; FOLLOW adds what can come right after a nonterminal, and the FOLLOW of the left side when the rest is nullable. A separate `nullable` set is common.

If the user's grammar is written as code (one function per rule in a recursive descent parser), the sets are implicit in the `if (token is …)` tests: draw them from those tests, and say in the first caption that the code never computes them.

| Role | What to look for in the code |
| --- | --- |
| Grammar | The productions, with ε written as an empty right side |
| Nullable | The set of nonterminals that can derive the empty string |
| FIRST step | Adding FIRST of the first symbol, and moving on while it is nullable |
| FOLLOW seed | `$` (end of input) added to FOLLOW of the start symbol |
| FOLLOW step | FIRST of what follows B added to FOLLOW(B); FOLLOW(A) added when the rest is nullable |
| Fixpoint loop | `changed` flag or worklist |

## 2. Scenario layout

Two players, one per set, or one player that does FIRST and then FOLLOW, if the grammar is small.

- `table` `{ "label": "FIRST", "corner": "" }`: one row per nonterminal (at most 12), one column per round (at most 9, with labels `"round 1"` … or `"1"` …), or a single column that grows. Cells are sets written as `{ +, ε }`, at most 18 characters. A cell that grew in this round is `change`; the whole column of the last round `settled`.
- `output` `{ "label": "Productions" }` with the grammar, the production being used `focus`.
- `action`: `FIRST(T') gets *`, `FOLLOW(E) gets )`.

## 3. Scenario outline (8 to 12 steps per player)

1. The grammar and empty sets.
2. Round 1, productions that start with a terminal: those terminals go in (`change`).
3. Productions that start with a nonterminal: copy its FIRST so far; ε productions add ε.
4. Round 2: something new arrives through a nonterminal that was filled late (`change`); say why it took a second round.
5. A round where nothing changes: the sets are final (`settled`), verdict `{ "holds": true, "text": "Fixpoint after 3 rounds" }`.

For FOLLOW: start with `$` in FOLLOW of the start symbol, then one step per kind of rule application, and end the same way.

## 4. Points to make

- **Why it stops.** Sets only grow and there are finitely many terminals, so the loop ends; the number of rounds depends on the order productions are visited.
- **What they are for.** An LL(1) table puts A → α under every terminal in FIRST(α), and under FOLLOW(A) when α is nullable. An SLR parser reduces A → α only on FOLLOW(A). Two entries in one cell is a conflict: the grammar is not LL(1) (or not SLR).
- **Common bug.** Forgetting to continue past a nullable symbol, or forgetting ε when the whole right side is nullable.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
