---
name: visualize-temporal-logic
description: Use when the user asks to visualize or explain a rule about the order of events in code you wrote or changed, or a temporal logic formula, for example "what does G (request -> F response) say about this?", "can the user always get back to the home screen?", "check this TLA+ or LTL property on my state machine" or "does every opened file get closed?". Produces a self-contained HTML page in the CS learning site's style that checks the rule on the user's real states, from the inside of the formula to the outside, and shows where it fails. Typical for navigation and workflow graphs, protocols, event logs and traces, TLA+, SPIN, NuSMV or Alloy properties, and rules with always, eventually, until and next.
---

# Visualize: Temporal logic: LTL and CTL (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to temporal logic. The site's lesson ("Formal Verification / Temporal logic: LTL and CTL") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Temporal logic: LTL and CTL`, scenario `kind` = `"automaton"` for a map of states, or `"trace"` for one run.

## 1. Find the rule and what it is about

- **The rule in one plain sentence** first. Then the formula, from these words:
  - `G p` always, `F p` in the end, `X p` in the next state, `p U q` p until q
  - for branching time, `A` on every way from here, `E` on at least one way: `AG`, `EF`, `AF`, `EG`
- **One run or all ways?** "Every request is answered" is about each run: LTL. "You can always get back home" is about what is still *possible* from a state: `AG EF home`, which LTL cannot say.
- **The states** from the code: screens, statuses, protocol phases, or the entries of a log. For each one, which of the small facts (`request`, `home`) are true.
- **Runs go on forever.** If the system stops, let the last state repeat.
- **What the code uses today**: an assertion, a log query, a test of one path. Compare it with the rule.

It is probably something else when the rule only says "never this state" (`visualize-transition-systems`), or when the checking is done with an automaton for the opposite (`visualize-buchi-automata`).

## 2. Scenario outline (6 to 12 steps)

Always work **from the inside of the formula to the outside**, and say so.

**A map of states** (`"automaton"`): at most 12 states, 22 arrows. For `AG EF home`:

1. The map, and the rule in words.
2. Mark the states where the small fact is true, `settled`.
3. `EF`: go backwards. Every state with an arrow into the marked set joins it, `change`. One step per round, until nothing new joins.
4. The states that never joined: `focus`. These are the traps.
5. `AG`: is every reachable state in the set? The `result` in words, with the state and the way into it if not.
6. The fix: the missing arrow, and the same check again in one step.

**One run** (`"trace"`): a `table` with one row per part of the formula and one column per moment, with the last columns repeating. Fill `F` and `U` from the right to the left, `G` last. The first column of the last row is the answer.

## 3. Points to make

- **Read the formula back in words** for the user's own code. Most wrong formulas are fine formulas that say something else.
- **`G (p -> F q)` is true when p never happens.** Check that p can happen.
- **`F G p` and `G F p` are different**: from some point on it stays true, or it keeps coming back.
- **`AG EF home` says that a way back exists**, not that anybody takes it.
- **In the user's system**: a rule on finished runs can be checked in logs. Only a check of the whole map says something about the runs that have not happened.

## Finish

Validate the page and tell the user where it is, as the guide describes.
