---
name: visualize-dfa-minimization
description: Use when the user asks to visualize or explain minimizing a state machine in code you wrote or changed, or merging states that behave the same, for example "show me why these two states could be one", "how does the minimizer in our lexer generator work?" or "visualize the partition refinement you added". Produces a self-contained HTML page in the CS learning site's style that splits the user's states into groups until every group agrees, with each state's group named in words, then runs the merged machine. Typical for lexer and regex table compression, equivalence checks of two DFAs, and simplifying hand-written UI or protocol state machines with duplicate states.
---

# Visualize: DFA minimization (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to minimization. The site's lesson ("Automata / DFA minimization") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `DFA minimization`, scenario `kind` = `"automaton"`.

## 1. Find the algorithm in the code

- **Moore's algorithm** (partition refinement): start with two groups (accepting, not accepting) and repeatedly split a group whose members' arrows on some symbol land in different groups, until a whole round splits nothing.
- **Hopcroft's algorithm**: the same groups, reached faster with a worklist of "splitters" (always the smaller half). Draw it as the same splits; mention the worklist in the caption.
- **Table filling** (mark distinguishable pairs): the same result as pairs; draw the final groups and explain a few marked pairs in captions.
- **Hand-written merging** of a state machine: two states with the same outgoing behavior for every event and the same "is final" flag are merged. The same idea, applied once.

Before refining, unreachable states are dropped. If the code does that, give it a step.

Two states are **equivalent** when every possible rest of the input leads both to acceptance or neither. Colors never name a group: put the group in a badge (`"group A"`).

## 2. Scenario outline (automaton)

Draw the user's DFA (at most 12 states) with each state's `badge` side chosen to keep the badge off the arrows.

1. The machine alone: say what it accepts and that some states may do the same job.
2. The first split: accepting against not accepting, badges `"group A"` and `"group B"`.
3. One step per check (a group and a symbol): the group's states `focus` and their arrows on that symbol `focus`, the caption listing where each arrow lands ("q0 → q3 (A)"). On a split, the states moved to a new group `change`, with new badges.
4. The end: a whole round without a split, every state `settled`, the groups listed in the caption with how many states are saved.
5. A second visualizer (optional) for the merged machine: one state per group, a badge with the old states it stands for (`"{q0,q3}"`), and a short run on an input showing it accepts the same way.

## 3. Points to make

- The result is the unique smallest DFA for the language (Myhill–Nerode): minimizing two machines and comparing them tells whether they accept the same inputs.
- Fewer states means smaller tables, fewer code paths and fewer tests; duplicated states in hand-written machines usually mean duplicated handlers.
- Moore's version is simple but can take n rounds; Hopcroft's is O(n log n) and is what generators use.

## Finish

Validate the page and tell the user where it is, as the guide describes.
