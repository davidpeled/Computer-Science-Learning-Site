---
name: visualize-pushdown-automata
description: Use when the user asks to visualize, diagram or explain a pushdown automaton, or code you wrote or changed that walks input once while pushing and popping a stack, for example "show me how the bracket matcher you wrote works", "visualize the stack in this tag validator" or "draw the PDA behind this parser". Produces a self-contained HTML page in the CS learning site's style that runs the user's real machine on a real input, one symbol at a time, with its stack beside it and the verdict in words. Typical for bracket and quote matchers, HTML or XML tag balancing, expression evaluators (shunting-yard), undo stacks driven by input, and hand-written or table-driven LL and LR parsers.
---

# Visualize: Pushdown automata (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to pushdown automata. The site's lesson ("Automata / Pushdown automata") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Pushdown automata`, scenario `kind` = `"automaton"`.

## 1. Find the machine in the code

A PDA is a finite automaton plus one stack. Find each part in the user's code and name it in the "What changed in your code" table:

- **The stack:** an array used with `push` and `pop` (or `at(-1)` / `peek`), a `Stack` or `Deque`, or the call stack of a recursive-descent parser (each pending call is one stack entry: write the function's name or the variable it parses).
- **Stack alphabet:** what gets pushed: the opening bracket, a tag name, an operator, a marker. A value longer than 3 characters needs a short name on the page (`div` is fine, `section` becomes `sec`); say so in the table.
- **States:** the few values of the "where am I" variable, as for a DFA (`"text"`, `"inTag"`). Many stack-based functions have only one state that loops; that is fine: one state with loops is a PDA.
- **Transitions:** each branch that reads one input symbol and then pushes, pops (when the top matches) or does neither. Write each as `"read,pop→push"` with ε for nothing: `"(,ε→("`, `"),(→ε"`. A check of an empty stack at the end (`return stack.length === 0`) is an ε-move to an accepting state; a bottom marker `$` makes that explicit.
- **Accepting:** what the function returns at the end of input (usually "stack empty" or "top is $").

It is a PDA only if the code keeps **one** stack and otherwise a fixed amount of memory, and only looks at the top. Code that indexes deep into the stack, keeps two stacks, or rewrites the input is more than a PDA; say so in the lead sentence and show only the part that is one stack. If the stack can only grow to a fixed depth, it is really a finite automaton; mention it.

## 2. Scenario outline (automaton, with a stack)

Place the states left to right in the order a typical input reaches them (at most 6), start on the left. One rule per pair of states, because a label is at most 7 characters: put a second kind of bracket on its own loop by adding a state only if you must, otherwise show one bracket kind and say the others work the same. Pick an **accepted** input that pushes at least twice (nesting), at most 12 symbols, and keep the stack at most 8 cells.

1. The machine, the input on the tape (`head` 0), the start state `focus`, and `"stack": { "cells": [] }`. Say what the stack will remember.
2. One step per move: the new state `focus`, the arrow taken `focus` in `edgeMarks`, the tape advanced (an ε-move leaves `head` where it is). For a push, the new top `change`; for a pop, the new top `focus`. Say what the move matched, with the code line.
3. The end: the whole input read, the final state `settled`, `"result": { "accepted": true }`. Say what the stack proved (every opener closed, in order).
4. Then a **rejected** input: either the input ends with something left on the stack (that cell `change`), or the machine gets stuck (no arrow fits the next symbol and the top: mark the next tape cell `change`). `"result": { "accepted": false }`.

Use 8 to 14 steps. The stack is listed **bottom first** in every step; each step lists all of it again.

## 3. Points to make

- The stack is what a regex or a DFA lacks: it remembers an unbounded nesting depth, so it can match pairs in order.
- Each move looks only at the top, so the run is still one pass, linear in the input; the stack can grow as large as the input.
- Grammars and PDAs describe the same languages, and a recursive-descent parser is a PDA whose stack is the call stack: if the user's code recurses, show that correspondence.
- What one stack cannot do: check two independent counts or a repeated name (`aⁿbⁿcⁿ`, "declared before use"); that needs a symbol table or a second pass.
- If the code ever needs to guess (where the middle of a palindrome is, which rule to use), a deterministic PDA is not enough: say what the code does instead (backtracking, lookahead).

## Finish

Validate the page and tell the user where it is, as the guide describes.
