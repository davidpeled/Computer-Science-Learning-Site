---
name: visualize-subset-construction
description: Use when the user asks to visualize or explain how code you wrote or changed turns an NFA into a DFA, or builds a DFA lazily from sets of NFA states, for example "show me how the lexer generator builds its table", "why does the DFA cache key on sets of states?" or "visualize the subset construction in this regex compiler". Produces a self-contained HTML page in the CS learning site's style that shows the user's NFA and the DFA it becomes side by side, growing one new set at a time, with each DFA state's set of NFA states on it. Typical for lexer generators, regex compilers and lazy DFA caches (RE2-style), and determinizing protocol or workflow models.
---

# Visualize: NFA to DFA: the subset construction (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the subset (powerset) construction. The site's lesson ("Automata / NFA to DFA: the subset construction") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `NFA to DFA: the subset construction`, scenario `kind` = `"automaton"`.

## 1. Find the construction in the code

Look for these parts and name each in the "What changed in your code" table:

- **A key for a set of NFA states**: a sorted list joined into a string, a bitset, a frozen set. Each distinct key is one DFA state.
- **The start set**: the ε-closure of the NFA's start state.
- **A to-do list (worklist)** of sets not processed yet, and a map from set keys to DFA states already made.
- **The step**: for a set and a symbol, move every member along that symbol, then take the ε-closure. A key not seen before becomes a new DFA state and joins the list.
- **Acceptance**: a set accepts if any member is an accepting NFA state.

A **lazy** construction (a DFA cache filled while matching, flushed when it grows too big) is the same step done on demand; the page shows the sets the input actually reached.

## 2. Scenario outline (automaton)

One picture with both machines: the NFA on the left (x up to about 40), the DFA on the right (x from about 55), each with its own `"start": true`. Name the DFA states A, B, C… in the order the construction finds them, and give each a badge with its set (`"{q0,q1}"`, at most 10 characters; shorten state names if needed). Every DFA state and arrow starts in `hidden`. Keep the NFA to at most 5 states so the DFA fits; at most 12 states in all.

1. Everything hidden on the right: say that each DFA state will stand for a set of NFA states.
2. The start set: its NFA states `change`, the first DFA state appears `change` with its badge. Code line: the closure of the start.
3. One step per (set, symbol): the NFA states of the resulting set `change`, the NFA arrows used `focus`, the DFA state being processed `focus`, the new DFA arrow `change`. If the set is new, the new DFA state appears `change`; if it contains an accepting NFA state, say so (it has the double ring).
4. A step when a set is finished (every symbol done): it turns `settled`.
5. The end: the to-do list is empty, every DFA state `settled`. Count the states built against 2ⁿ possible sets.

Use `"badge": "above"`, `"left"` or `"right"` on states whose badge would sit on an arrow.

## 3. Points to make

- The DFA does in one table lookup what the NFA simulation does with a whole set, so matching becomes one step per symbol with no sets at run time.
- The cost moves to build time and memory: up to 2ⁿ DFA states for n NFA states. Name a language of the user's that might blow up (patterns like "the 10th character from the end is x").
- The empty set is a dead state; say whether the code builds it or treats a missing entry as reject.
- Lazy construction (build sets only as the input reaches them, cap the cache) is the usual compromise in regex engines.

## Finish

Validate the page and tell the user where it is, as the guide describes.
