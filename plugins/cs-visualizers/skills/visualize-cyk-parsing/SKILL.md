---
name: visualize-cyk-parsing
description: Use when the user asks to visualize, diagram or explain CYK parsing, chart parsing or how a context-free grammar decides whether it can make a string, in code you wrote or changed, for example "show me how the CYK parser you added fills its table", "visualize why this grammar accepts (())" or "explain the dynamic programming in this parser". Produces a self-contained HTML page in the CS learning site's style that fills the user's real parsing table cell by cell, shortest substrings first, and says the verdict in words. Typical for CYK, Earley and other chart parsers, grammar checkers and NLP parsers, and dynamic programming over substrings (interval DP, matrix-chain style).
---

# Visualize: Parsing with CYK (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to CYK parsing. The site's lesson ("Automata / Parsing with CYK") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Parsing with CYK`, scenario `kind` = `"automaton"`.

## 1. Find the parser in the code

Find each part in the user's code and name it in the "What changed in your code" table:

- **The grammar:** the rules, as data (a list of `[head, left, right]` pairs, a map from terminal to variables) or as code. CYK needs **Chomsky normal form**: every rule is `A → B C` or `A → a`. If the user's grammar is not, show the normal form the code really uses, and list the rewriting (new variables for terminals, long right sides split in two) in the table.
- **The table:** `table[len][start]` or `table[i][j]` (often indexed by start and end; convert to "length and start" on the page, and say so). A cell holds a set of variables, or booleans per variable.
- **The loops:** length from 2 to n (outer), start (middle), split point (inner), then the rules. Map each to its line.
- **The answer:** whether the start variable is in the cell for the whole word.

A parser that keeps the same table but fills it in a different order (Earley, memoized recursive descent) can use the same page: say how the order differs in the lead sentence. Code that does dynamic programming over substrings without a grammar (palindromic substrings, optimal bracketing) also fits: a cell's text is its value.

## 2. Scenario outline (automaton, with a chart)

No states: `"states": []`, `"transitions": []`, and every step shows a `chart`. Pick a word of 4 or 5 symbols (at most 8) that the grammar accepts and that uses at least two different rules at the top; write cell texts as variables joined by ", " (at most 7 characters). Fill all rows with `null` from the start, so the pyramid keeps its shape.

1. The empty table over the word. Say that each cell will hold the variables that can make its substring.
2. Row 1 in one step: each symbol's variables from the `A → a` rules, all of row 1 `change`.
3. One step per longer cell, in the order the code fills them: that cell `focus`, the two smaller cells of every split that fired `accent`. The caption names the substring, the split that worked ("() + ) gives S R, and T → S R"), and how many splits gave nothing. A cell no split fills is `""` (drawn ∅). With the code line of the inner loop.
4. The verdict: the top cell `settled` if it holds the start variable, `"result": { "accepted": true, "text": "In L" }`.

That is n(n − 1)/2 + 3 steps: 9 for 4 symbols, 13 for 5. For a longer word, fill whole rows per step instead of single cells and say so. Optionally add a short rejected word as a second visualizer.

## 3. Points to make

- CYK is dynamic programming: every substring's answer is built from shorter ones, each computed once.
- The cost is O(n³ · |G|): fine for sentences and short inputs, too slow for source files, which is why compilers restrict the grammar so an LL or LR parser runs in linear time.
- Storing which split and rule filled each cell gives the parse tree back; a cell reached in two ways means the grammar is ambiguous.
- Chomsky normal form is a requirement of the algorithm, not of the language: any context-free grammar can be converted, apart from the empty string.

## Finish

Validate the page and tell the user where it is, as the guide describes.
