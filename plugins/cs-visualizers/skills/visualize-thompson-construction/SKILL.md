---
name: visualize-thompson-construction
description: Use when the user asks to visualize or explain how a regular expression becomes an automaton in code you wrote or changed, for example "show me how the regex compiler builds its NFA", "what does this pattern turn into?" or "visualize Thompson's construction for (a|b)*b". Produces a self-contained HTML page in the CS learning site's style that builds the user's real pattern's NFA piece by piece (symbol, choice, repeat, sequence), with the part of the regex being built highlighted on a tape, then runs it. Typical for regex engines and compilers, lexer generators, glob and wildcard translators, and search tools that compile patterns.
---

# Visualize: Regex to NFA: Thompson's construction (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Thompson's construction. The site's lesson ("Automata / Regex to NFA: Thompson's construction") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Regex to NFA: Thompson's construction`, scenario `kind` = `"automaton"`.

## 1. Find the construction in the code

- **A parser** that turns the pattern into a tree, or postfix order (shunting-yard, recursive descent, `parse`).
- **A fragment** type with one start and one end (or a list of dangling arrows to patch, as in Russ Cox's `Frag` with `out` lists).
- **One builder per operator**: a symbol (one arrow), concatenation (join end to start), alternation (a new start with ε-arrows into both, ε-arrows from both ends to a new end), star (skip, enter, loop back), and the shorthands built from them (`+`, `?`, character classes).
- The **final fragment**: its start is the NFA's start, its end the only accepting state.

Variants that merge states (concatenation without an ε-arrow, star without new states) draw fewer states; follow the user's code exactly, because the page shows what it builds.

## 2. Scenario outline (automaton)

Pick a short pattern from the user's code or tests (5 to 8 symbols, giving at most 12 states), and put the pattern on the tape with `"label": "Regex"` and no `head`. Place the states in the shape of the regex: alternatives one above the other, sequence left to right, a star's loop back (`bend` negative, over the top) and skip (under the bottom). Every state and arrow starts `hidden`.

1. The regex on the tape, nothing built: read it as a tree of operators, innermost first.
2. One step per builder call, in the order the code makes them: the new states and arrows appear `change`, the cells of the regex this piece covers `focus` on the tape, badges `"start"` and `"end"` on the fragment's ends, and the builder's lines as `line`.
3. The finished NFA: every state `settled`, badges on the start and the accepting end, the count of states and arrows (at most 2 states per symbol and operator).
4. A second visualizer (optional): the NFA run on a short input, following the set of states with ε-closures, as the NFA skill describes.

## 3. Points to make

- Every regex becomes an NFA of size linear in the pattern, so compiling is fast and safe.
- Simulating it (or turning it into a DFA) matches in time linear in the input: no catastrophic backtracking.
- Features with no piece, such as backreferences and some lookarounds, cannot be built this way; engines that support them backtrack. Say whether the user's patterns use any.

## Finish

Validate the page and tell the user where it is, as the guide describes.
