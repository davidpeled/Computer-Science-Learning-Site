---
name: visualize-product-construction
description: Use when the user asks to visualize or explain how code you wrote or changed runs two state machines together, combines two checks into one pass, or searches the combined states of a system for a bad one, for example "show me how these two state machines interact", "can this component ever be loading and failed at once?" or "how does this check find the double lock?". Produces a self-contained HTML page in the CS learning site's style with the user's two machines, the machine of pairs growing beside them, and the path to a bad pair if there is one. Typical for intersecting or comparing automata and regexes, UI or protocol state kept in two variables, monitors and safety checks, and small model checkers.
---

# Visualize: Running two automata at once: the product construction (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the product construction. The site's lesson ("Automata / Running two automata at once: the product construction") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Running two automata at once: the product construction`, scenario `kind` = `"automaton"`.

## 1. Find the two machines and what is asked of the pair

- **Two machines** that see the same events: two DFAs, two state variables or enums in one component, a system and a monitor for a rule. List the states and events of each from the code.
- **The pair**: a tuple, a joined key, or simply two fields that are always read together.
- **Moving together**: one event moves both halves. If an event moves only one of them (two threads, two independent widgets), the other half stays where it is; say so, and draw only what the code allows.
- **What makes a pair interesting**: both accept (intersection), at least one does (union), they disagree (comparison), or it contains a bad state (a check).

It is probably something else when one machine turns a *set* of its own states into one state: that is the subset construction (`visualize-subset-construction`).

## 2. Scenario outline (6 to 14 steps)

One picture: the two machines on the left (x up to about 42), one above the other, and the pairs on the right (x from about 55), each machine with its own `"start": true`. At most 12 states and 22 arrows in all, so shorten: keep 2 or 3 states per machine, and only the reachable pairs. A pair's label joins its halves (`"EN"`, at most 4 characters); list the full names in the "What changed in your code" table. Pairs and their arrows start in `hidden`.

1. The two machines and the question, with no pairs yet.
2. The start pair, `change`, with its halves `focus`.
3. One step per arrow: the pair being worked on and its halves `focus`, the arrows the halves take `focus`, the new arrow and a new pair `change`. Say where each half goes. Finished pairs are `settled`.
4. The end, one of two:
   - **Combining**: which pairs accept, and the language or condition that gives.
   - **Checking**: if a bad pair is reached, mark the path to it `change`, put the events on the `tape` (label `"Run"`), and give the `result` in words ("Rule broken"). That path is the bug report. If none is reached, say that every reachable pair was looked at, so the rule holds on every run of this model.

## 3. Points to make

- **Only the accepting pairs depend on the question.** The pairs and arrows are the same for "and", "or" and "but not".
- **Reachable pairs are what matters.** Count them against n × m, and name a pair that looks possible but cannot happen, or one that can and should not.
- **It multiplies.** Every further machine multiplies the states again (state explosion).
- **A check is only as good as the model.** Say what you left out of the code when you drew it as a machine.

## Finish

Validate the page and tell the user where it is, as the guide describes.
