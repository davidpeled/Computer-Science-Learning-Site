---
name: visualize-turing-machine
description: Use when the user asks to visualize, trace or explain a Turing machine, or code that works like one (an interpreter or virtual machine with a tape or memory array and a head or pointer, a cellular automaton, a Brainfuck-style interpreter, a string rewriting loop that moves back and forth over a buffer and marks it), for example "show me how the tape machine you wrote checks this input" or "visualize this interpreter running step by step". Produces a self-contained HTML page in the CS learning site's style that runs the user's real machine on a real input, one move at a time: the state, the tape, what the head writes and which way it moves, and the verdict.
---

# Visualize: Turing machines (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Turing machines. The site's lesson ("Automata / Turing machines") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Turing machines`, scenario `kind` = `"automaton"`.

## 1. Find the machine in the code

A Turing machine is a finite control plus a tape it can read, write and move along both ways. In the user's code look for:

- **the states**: an enum, a `state` variable switched on in a loop, or the labels of a jump table (an interpreter's opcodes play this role only when the program is fixed; otherwise the *interpreter* is the machine and the program is part of the input);
- **the tape**: an array or buffer that the loop both reads and writes (`tape[head] = …`), growing at an end when needed, with a blank value for cells never written;
- **the head**: one index into it that moves by one cell per step (`head++`, `head--`);
- **the transition function**: the table or `switch` that maps (state, symbol under the head) to (symbol to write, move, next state);
- **halting**: the accept and reject states, or the `return true` / `return false` that end the loop. A missing rule usually means reject; say so.

If the loop reads its input once, left to right, without writing, it is a finite automaton: use `visualize-dfa` instead. If it only pushes and pops, it is a pushdown automaton. If the head can jump to any index, it is a random-access machine: say so in the lead sentence and still draw it, one move per step, with the jump in the caption.

## 2. Scenario outline

Draw the states (at most 12) with arrows labeled by their rules, 1 to 7 characters each: `0→x,R` (on 0, write x, move right) and `0,y→R` when the symbols are left as they are. One arrow per pair of states, so rules that share an arrow must move the same way and write the same symbol (or leave theirs alone). Do not draw arrows into the reject state; draw the reject state itself with no arrows when the machine can reject, and say "missing rules reject" in the lead sentence. Write blanks as `␣`.

The tape: `cells` is the stretch of tape the machine has touched (at most 16; pick a short input), with `␣` for blanks; `head` is the index of the cell **under** the head (never `cells.length`); mark the cell just written `change`. Keep the `label` `"Tape"`.

1. The machine, the input on the tape, the head on the first cell, the start state `focus`. The caption says what the machine is for and its plan in one sentence.
2. One step per move: the new state `focus`, the arrow taken `focus`, the written cell `change`; the caption names the symbol read, what was written, the move and what the new state is for ("now run back left to the last x"). For a long run, keep the first full pass, then show only the moves where the state changes and say how many moves were skipped.
3. The verdict in words: `"result": { "accepted": true }` (or `false`), the accept state `settled` (the reject state `change`). For a machine that computes a value, `"text"` says what is left on the tape ("Tape: 1100").
4. If the machine can run forever on some input, end on that case: a few moves into the blanks, then `"result": { "accepted": false, "text": "Still running" }` and a caption saying no amount of watching settles it.

## 3. Points to make

- The tape is what a finite automaton lacks: memory as large as the input needs, readable more than once. That is why this machine can do what no regex can (count, match, compare).
- A run ends in one of three ways: accept, reject, or never. If the user's loop has no step limit, say which inputs could make it run forever.
- Church–Turing thesis: anything computable can be computed by such a machine, so an interpreter for a Turing-complete language inherits the halting problem; mention `visualize-halting-problem` when the code needs a timeout.
- Cost: one move per step makes Turing machines slow (often quadratic where a RAM program is linear); they are a model for what is computable, not how fast.

## Finish

Validate the page and tell the user where it is, as the guide describes.
