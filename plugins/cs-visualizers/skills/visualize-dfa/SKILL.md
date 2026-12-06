---
name: visualize-dfa
description: Use when the user asks to visualize, diagram or explain a deterministic finite automaton in code you wrote or changed, or code that walks a string once while keeping only a small "where am I" state, for example "show me how the tokenizer you wrote decides what a number is", "draw the state machine in this protocol handler" or "visualize the DFA behind this validator". Produces a self-contained HTML page in the CS learning site's style that runs the user's real machine on a real input, one symbol at a time, and says the verdict in words. Typical for lexers and tokenizers, input validators, protocol and connection state machines, UI flow states (idle, loading, error), game AI, and compiled regex tables.
---

# Visualize: Deterministic finite automata (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to DFAs. The site's lesson ("Automata / Deterministic finite automata") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Deterministic finite automata`, scenario `kind` = `"automaton"`.

## 1. Find the machine in the code

A DFA is five things. Find each in the user's code and name it in the "What changed in your code" table:

- **States (Q):** the values of the variable that says where the code is: an enum or union type (`type State = "start" | "int"`), string constants, or the cases of a `switch (state)`.
- **Alphabet (Σ):** what one step reads: a character, a token kind, an event (`"coin"`, `"push"`), a message type. Group characters into classes when the code does (`0-9`, `letter`), and use those as arrow labels.
- **Transitions (δ):** each `if (state === X && input is Y) state = Z`, each `case` of a `switch`, or each entry of a table `delta[state][symbol]`. One arrow per pair of states, with every symbol that takes it on the label.
- **Start state (q₀):** the initial value of the state variable.
- **Accepting states (F):** the states in which the function returns true, or in which the input may end (an `ACCEPT` list, a final `return state === "done"`).

It is a DFA only if, for every state and symbol, there is **exactly one** next state, and the code keeps no other memory that grows with the input (no stack, no counter without a bound, no list of what it has seen). A counter that can only take a few values (a remainder, a retry count up to 3) is fine: each value is a state. If the code has a stack or an unbounded counter, it is not a finite automaton; say so instead.

A branch that returns `false` immediately (no arrow for this input) is the dead state. Leave it out of the picture to save room and say "a missing arrow means reject" in the lead sentence.

## 2. Scenario outline (automaton)

Place the states left to right in the order a typical input reaches them, start state on the left (leave room for its arrow), accepting states with `"accept": true`. Use loops for symbols that keep the state. Pick an input that is **accepted** and visits most states, at most 16 symbols.

1. The machine and the input on the tape, `head` at 0, the start state `focus`. Name what the states mean.
2. One step per symbol: the new state `focus`, the arrow taken `focus` in `edgeMarks`, the symbol just read `focus` on the tape and the ones before it `dim`, `head` one further. Say why the arrow goes there in terms of what the state remembers, with the code line.
3. The end: `head` = the number of cells, the last state `settled` if it accepts, and `"result": { "accepted": true }`. Name the accepting state and why the input belongs.
4. Optional: one more step with a short **rejected** input on the tape (`"result": { "accepted": false }`), to show where the machine says no: a non-accepting final state, or a missing arrow.

If the user's states carry meaning that grows (a number read so far, a remainder), put it in `badges` on the current state, as the lesson does with "n = 6".

## 3. Points to make

- One step per symbol and a fixed amount of memory: the run is linear time and constant space on any input, and it never backtracks.
- The picture is the specification: every missing arrow is a rejected input. Ask whether each one is intended.
- What the machine cannot do: anything that needs to count without a limit (matching brackets, equal numbers of two things). If the user's next feature needs that, it needs a stack, not more states.
- If the transitions are an `if` chain, a table (`delta[state][symbol]`) keeps them in one place and makes the machine easy to draw and test.

## Finish

Validate the page and tell the user where it is, as the guide describes.
