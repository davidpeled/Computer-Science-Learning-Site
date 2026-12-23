---
name: visualize-binary-decision-diagrams
description: Use when the user asks to visualize or explain a binary decision diagram (BDD, ROBDD, ZDD), or how code you wrote or changed stores a big yes or no function or a big set of states in little memory, for example "show me the BDD for this condition", "how does this unique table share nodes?", "why does the variable order matter here?" or "how does symbolic model checking work?". Produces a self-contained HTML page in the CS learning site's style that starts from the decision tree of the user's real condition, merges what is equal, drops the questions that do not matter, and counts what is left. Typical for BDD libraries such as CUDD, feature flag and access rule engines, hash-consing, symbolic reachability, and circuit or configuration checks.
---

# Visualize: Binary decision diagrams (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to binary decision diagrams. The site's lesson ("Formal Verification / Binary decision diagrams") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Binary decision diagrams`, scenario `kind` = `"automaton"` for a decision tree shrinking to a diagram, or `"trace"` for a set of states growing round by round.

## 1. Find the function, the order and the sharing

- **The function**: a condition with 3 or 4 yes or no inputs from the user's code: flags, roles, bits. For a larger one, take a part and say so.
- **The order** of the questions. It is the same on every path from the top to the bottom.
- **The two rules that shrink it**: if both answers lead to the same place, the question is not needed; if two nodes ask the same question and go to the same places, keep one.
- **In code**: a `makeNode(variable, low, high)` that first returns `low` when `low === high`, and then looks into a table (`unique`, `cache`, a `Map` with a key made of the three parts). The combining function (`apply`, `ite`) goes down both diagrams together and remembers pairs it has already done.
- **If the diagram is a set of states**: each input is one bit of the state, and following the bits ends in 1 when the state is in the set. A round of the search is an "or" of the set with everything one move away.

It is probably something else when the user has a table of all cases to simplify (`visualize-truth-tables`), or asks for one input that makes the condition true (`visualize-sat-solving`).

## 2. Scenario outline

**A tree that shrinks** (`"automaton"`, 6 to 12 steps): one state per question, in layers from the top to the bottom, and the answers `0` and `1` at the bottom, with `accept` on `1`. Arrows are labelled `0` for no and `1` for yes, and no goes to the left. The shape is fixed for the whole page, so list the arrows of the tree and of the diagram, and use `hidden` for what is not there yet or not there any more. Three inputs give 7 questions, 2 answers and 14 arrows. That leaves room for 8 more arrows, so draw the answers merged from the beginning and say so in the lead.

1. The condition from the code and its full tree.
2. Follow one real input from the top to the bottom, `focus`.
3. One step per rule that applies, from the bottom up. The two equal nodes are `focus`, the one that stays `change`. Or: the question that does not matter is `focus`, and gone in the next step.
4. What is left, `settled`, with the count before and after. Follow the same input again: the same answer, with fewer questions.

**A set that grows** (`"trace"`, 6 to 12 steps): a `table` with one row per round and columns for the number of states and the number of nodes, computed by running the real code or a small script. Never make these numbers up.

## 3. Points to make

- **Same function, same order, same diagram.** So comparing two conditions is comparing two pointers. This is what the user gets for the trouble.
- **The big tree is never built.** The table stops the second copy when it is made.
- **The order decides the size.** Show the user's condition with a good and a bad order if they differ. Questions that belong together should be next to each other.
- **Some functions have no small diagram** in any order. The middle bits of a multiplication are the known example.
- **Diagram or solver?** For one answer, a SAT solver is usually better. For many questions about the same function, for counting solutions, or for whole sets of states, a diagram is.

## Finish

Validate the page and tell the user where it is, as the guide describes.
