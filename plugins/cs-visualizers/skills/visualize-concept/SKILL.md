---
name: visualize-concept
description: Use when the user asks you to visualize, diagram, animate or explain step by step how code you wrote or changed works (for example "show me how this works", "make a visual of the change you just made", "explain what you built with a diagram"), and no more specific visualize-<concept> skill matches the concept. Produces one self-contained HTML page in the CS learning site's style, with a step-by-step player tied to the real code. If a concept skill such as visualize-factory exists for the concept in the change, use that skill instead.
---

# Visualize a concept in the code you wrote

Follow `../../kit/GUIDE.md` for the whole process: the page, the scenario format and the writing rules. This skill only covers choosing what to show when there is no concept-specific skill.

## 1. Check for a more specific skill

If the change clearly uses a concept that has its own `visualize-<concept>` skill (a design pattern, a data structure, an algorithm from the CS learning site), use that skill. It knows the roles and the scenario outline for that concept.

## 2. Decide what the page explains

Pick **one idea** from the change, the one a developer reading the diff would find hardest to see:

- objects or modules talking to each other, or the shape of an architecture → scenario `kind` `"diagram"`, field name `Architecture`, hue `262`
- a procedure working over a list or collection → scenario `kind` `"array"`, field name `Algorithms`, hue `262`
- a collection that hands items out in a fixed order, last in first out or first in first out → scenario `kind` `"stack"` or `"queue"`, field name `Data Structures`, hue `160`
- a hierarchy: one root whose nodes contain other nodes, such as folders, menus, a parsed expression or a search tree → scenario `kind` `"tree"` (any number of children) or `"binary-tree"` (a left and a right), field name `Data Structures`, hue `160`
- a state machine that reads input one symbol at a time, such as a tokenizer, a regex, or a protocol or UI state machine → scenario `kind` `"automaton"`, field name `Automata`, hue `300`

If the change contains several unrelated ideas, make one page per idea, or ask the user which one they want.

## 3. Map the code onto the picture

- Callers become `client` nodes; the modules they call become `class`, `interface` or `object` nodes. Name each after the real class or function.
- Draw only what the idea needs, at most 8 nodes.
- The steps follow one real run through the code: the situation, each hand-off, the result. Use `message` for calls and `hidden` for things that do not exist yet.
- Mark the part that varies or is new with `accent`, and the parts that stay stable with `settled` at the end.

## 4. Finish

Build, fill and validate the page exactly as the guide says, then tell the user where it is and how to open it.
