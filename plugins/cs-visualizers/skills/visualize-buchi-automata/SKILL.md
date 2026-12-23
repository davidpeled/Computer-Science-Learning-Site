---
name: visualize-buchi-automata
description: Use when the user asks to visualize or explain how a model checker looks for a run that breaks a rule forever, or how code you wrote or changed uses an automaton on endless runs, for example "how does SPIN check this LTL formula?", "explain this never claim", "show me the lasso in this counterexample" or "can this client wait for a reply forever?". Produces a self-contained HTML page in the CS learning site's style with the user's real system, a small automaton for the opposite of the rule, and the search for a loop through a double ring. Typical for SPIN, TLC, NuSMV or LTL model checkers, runtime monitors, never claims, nested depth-first search, and liveness counterexamples with a stem and a loop.
---

# Visualize: Büchi automata and model checking (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Büchi automata and automata-based model checking. The site's lesson ("Formal Verification / Büchi automata and model checking") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Büchi automata and model checking`, scenario `kind` = `"automaton"`.

## 1. Find the system, the rule and its opposite

- **The system**: its reachable states and moves, from the code: a client, a worker, a retry loop. Keep it to 2 to 5 states.
- **The rule**, usually "every request gets an answer": `G (request -> F answer)`.
- **The opposite**, as a story: "at some point there is a request, and from then on never an answer". This is what the automaton looks for.
- **The automaton for the opposite**: 2 or 3 states are enough. It waits, then *guesses* that this is the bad request, then stays in a state with a double ring as long as no answer comes. It accepts an endless run that passes a double ring **again and again, without end**.
- **The search**, if the code has one: the pairs of (system state, automaton state), and how it finds a loop: two nested searches, or strongly connected components.

It is probably something else when the runs are finite (`visualize-dfa`, `visualize-product-construction`), or when the user asks what a formula means (`visualize-temporal-logic`).

## 2. Scenario outline (8 to 14 steps)

One picture: the system and the automaton on the left, one above the other, each with its own `"start": true`, and the pairs on the right. At most 12 states and 22 arrows in all, so draw only reachable pairs. A pair's label joins its halves (at most 4 characters), and has the double ring (`accept`) when the automaton's half has it. Pairs start in `hidden`.

1. The system and the rule.
2. The opposite of the rule, as a story and then as the automaton. Say what the double ring means.
3. The start pair, then one step per arrow or two: both halves `focus`, the new pair `change`. When the automaton has no move, the pair is a dead end: the run did something good.
4. The question: is there a loop that passes a double ring?
5. **Yes**: the way in and the loop `change`, the `tape` (label `"Run"`) with the way in and the loop bracketed with `groups`, and the `result` in words (`"accepted": false`, `"Rule broken"`). Tell it as a story about the user's code.
6. **No**: the double rings are not on any loop, so no run tells the bad story, and the rule holds in this model.

## 3. Points to make

- **Why the opposite**: one bad run is enough to break the rule, and finding one run is a search. Showing that all runs are good is not.
- **A counterexample has two parts**: how to get in, and what repeats. Both belong in the bug report.
- **"Again and again" is not "at the end"**: an endless run has no last state.
- **The guess matters**: a deterministic Büchi automaton cannot say "from some point on, never again".
- **Fairness**: if the loop needs somebody to be ignored forever, say so. It may not be a bug.
- **Size**: the pairs are system states times automaton states, and the automaton can double with every part of the formula.

## Finish

Validate the page and tell the user where it is, as the guide describes.
