---
name: visualize-interleavings
description: Use when the user asks to visualize or explain a race condition, or how code you wrote or changed behaves when two threads, requests, async functions or processes run at the same time, for example "show me how two requests can lose an update here", "what order of events breaks this?" or "why does this lock fix it?". Produces a self-contained HTML page in the CS learning site's style that plays the bad order against the user's real lines, or draws every order as one graph and shows whether any of them breaks the rule. Typical for read-then-write code on shared data, check-then-act, an await between a read and a write, database counters without a transaction, missing locks, and any "it only fails sometimes" bug.
---

# Visualize: Introduction to formal verification (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to interleavings and why they are checked instead of tested. The site's lesson ("Formal Verification / Introduction to formal verification") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Introduction to formal verification`, scenario `kind` = `"trace"` for one order of events, or `"automaton"` for every order at once.

## 1. Find the actors, the shared data and the rule

- **The actors**: two is enough. Two calls of the same handler, two workers, a timer and a click. Name them as the user would ("request A", "request B").
- **The shared data**: a row, a file, a module variable, a cache key, a React ref. Everything else is private to one actor, such as the value it has already read.
- **The steps**: split the code only where the other actor can get in: around each `await`, each query, each read and write of shared memory. In single-threaded JavaScript, code between two `await`s is **one** step. `count++` on memory shared by threads is a read and a write, so it is two.
- **The rule**: one sentence that must be true in the end or all the time ("two visits add two", "at most one holds the lock"). If the code does not say it, take it from a test, a comment or the name, and say that you did.
- **The protection**, if there is one: a lock, a transaction, an atomic update, a unique index. It removes orders, it does not make the steps faster.

It is something else when the user wants one race explained together with its fix (`visualize-race-conditions`), when the question is how to search the states with a program (`visualize-transition-systems`), or whether a waiting actor ever gets its turn (`visualize-safety-and-liveness`).

## 2. Scenario outline

**One order** (`"trace"`, 6 to 12 steps). A `table` with one row per actor and shared value and the columns the reader needs ("next step", "has read"), and `output` with the events so far, one line per step ("A reads 0"). Point `line` at the real line that runs.

1. The start: both actors ready, the shared value, and the rule.
2. The lucky order, in a few steps: A finishes, then B. The rule holds.
3. The same start again, now the bad order. The actor that moves is `focus`, the value it writes `change`. Stop on the moment a value becomes out of date and say so.
4. The `verdict`, in words: what was lost, with the real numbers. Then name the change that rules this order out, or the one that is already there.

**Every order** (`"automaton"`, 6 to 12 steps). One circle per situation, one arrow per step, `A` or `B` on the arrow. Two orders that lead to the same situation share the circle. Two actors that each read and then write make 12 situations, which is exactly the limit, so leave out steps that touch nothing shared.

1. The start, everything else in `hidden`.
2. One step per layer: what can happen next, `change`, from the situations in `focus`.
3. The end states: good ones `settled`, bad ones `focus`, with the final value in the `badges`.
4. With the protection: the same picture with the ruled-out arrows and states `dim`, and no bad end left.

## 3. Points to make

- **A test runs one order.** The bug can stay hidden for years and then appear under load. That is why the page looks at the order, not at the input.
- **Count the orders.** Two actors with n steps each have (2n)! / (n! · n!) orders: 2 for one step, 6 for two, 20 for three, 184,756 for ten. Do this for the user's code.
- **Situations are fewer than orders**, because orders meet. This is what makes checking possible at all.
- **What the fix costs**: a lock makes others wait, and it must cover both the read and the write. An atomic update (`SET n = n + 1`) is often simpler.
- **Say what the model leaves out**: more than two actors, a crash in the middle, a second server. Never write "this code is correct" when you looked at two actors and one rule.

## Finish

Validate the page and tell the user where it is, as the guide describes.
