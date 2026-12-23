---
name: visualize-program-semantics
description: Use when the user asks to visualize or explain what a program or a small language you wrote or changed means, rule by rule, for example "show me how this interpreter evaluates that expression", "what are the rules of my expression language?", "trace this evaluator step by step" or "are these two versions of the code really the same?". Produces a self-contained HTML page in the CS learning site's style that runs the user's real program by its rules, one small step at a time, or as one tree of results. Typical for interpreters and evaluators, template and query languages, rules engines, config expressions, operational semantics, reduction steps, and proofs that a refactoring keeps the meaning.
---

# Visualize: Program semantics (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to program semantics. The site's lesson ("Formal Verification / Program semantics") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Program semantics`, scenario `kind` = `"trace"` for small steps, or `"tree"` for a big-step derivation.

## 1. Find the language, the state and the rules

- **The program**: the smallest input that uses the rules that matter, such as one loop with one `if`.
- **The state**: what the evaluator carries: an environment, a store, variables with values. Small-step semantics also carries **what is left to run**.
- **The rules**: one per construct. In an interpreter this is one `case` or `visit` method each. A recursive `evaluate(node, env)` that returns a value is **big-step**. A loop that calls `step(state)` until nothing is left is **small-step**.
- **The choices a language makes**: the order arguments are evaluated in, whether `&&` stops early, what division by zero does, what an unknown name gives. These are what people get wrong.
- **How a run can end**: with a result, stuck (no rule fits, an error), or never.

It is probably something else when the work is turning text into a tree (`visualize-ll1-parsing`, `visualize-lr-parsing`) or turning a tree into instructions (`visualize-three-address-code`).

## 2. Scenario outline

**Small steps** (`"trace"`, 8 to 14 steps): a `table` with one row for each variable and a column for its value, and `output` with what is left to run or the steps so far. Put the rule's name in `action` ("while: the test is true").

1. The program and the start state.
2. One step per rule: the part that runs is `focus`, the variable it writes `change`. Group two or three steps of the same kind in later rounds and say so.
3. The end: nothing left to run, the state `settled`, and a `verdict` in words.

**One tree** (`"tree"`, 6 to 12 steps): each node is a piece of the program with its result. A loop's node has the body and *the loop again* as its children, so the tree is as deep as the number of rounds.

1. The question at the root: this program from this state gives what?
2. One step per child, from the first to the last, `change`. Its result travels up, `settled`.
3. The root's answer.

## 3. Points to make

- **Small steps can describe a run that never ends** or that is mixed with another program. A tree of results cannot: with no result there is no tree.
- **Same meaning** is a claim about every start state: the same result, and an end in the same cases. If you compare two versions of the user's code, look for a state that tells them apart, such as an empty list, an early error or a side effect in an argument.
- **Which rule is a decision**, and which one is copied from the host language by accident. Evaluating with the host's own `&&` or `+` brings in its rules too.
- **A test shows one start state.** The rules are what a proof is built on (`visualize-hoare-logic`).

## Finish

Validate the page and tell the user where it is, as the guide describes.
