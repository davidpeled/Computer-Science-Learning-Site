---
name: visualize-transition-systems
description: Use when the user asks to visualize or explain the states code you wrote or changed can get into, or to check that a bad state can never happen, for example "show me every state this checkout can be in", "can two workers ever both hold this lock?" or "how does this model checker find the bug?". Produces a self-contained HTML page in the CS learning site's style that draws the reachable states of the user's real code, grows them step by step with a breadth-first search, and ends with the shortest path to a bad state or with none left to look at. Typical for locks and protocols, reducers and state machines, workflow and order statuses, TLA+ or Alloy models, invariant checks, and small explorers that try every move.
---

# Visualize: Transition systems (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to transition systems and searching their states. The site's lesson ("Formal Verification / Transition systems") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Transition systems`, scenario `kind` = `"automaton"`.

## 1. Find the state, the moves and the rule

- **The state**: the smallest set of values that decides what can happen next. For concurrent code that includes where each actor is ("A is about to write"). Leave out what never changes a decision, such as names and timestamps.
- **The start**: the values before anything has happened.
- **The moves**: one per action in the code, with its guard and its update: a reducer case, a transition table entry, a line a thread runs. If two actors can both move, both moves are drawn.
- **The rule** (the invariant): a yes or no question about **one** state, such as "not both inside". A question about what must happen *later* is not an invariant: use `visualize-safety-and-liveness`.
- **The search**, if the code has one: the queue, the set of states seen, and the map that remembers where each state came from.

It is probably something else when the machine reads an input to accept or reject it (`visualize-dfa`), or when two machines are combined into pairs (`visualize-product-construction`).

## 2. Scenario outline (6 to 14 steps)

Place the start at the left or the top and each layer of the search further away. A state's `label` is a short code (at most 4 characters: `"tn"` for "A trying, B not"). Explain the code in the lead sentence and list the full states in the "What changed in your code" table. At most 12 states and 22 arrows: keep two actors and small numbers, and say what you left out.

1. The start state, `change`, and the rule in the caption. All others in `hidden`.
2. One step per state or per layer taken from the queue: the state being looked at `focus`, new states and arrows `change`, finished ones `settled`. Point `line` at the code of the move.
3. When a move leads to a state already seen, say so: this is why the search ends.
4. The end, one of two:
   - **A bad state**: mark it `focus`, mark the path back to the start `change`, put the moves on the `tape` (label `"Run"`), and give the `result` (`"accepted": false`, `"Rule broken"`). That path is a bug report anyone can replay.
   - **None**: every state `settled`, the `result` says `"Rule holds"`, and the caption gives the number of states.

## 3. Points to make

- **It is a graph search.** Breadth first finds a *shortest* bad run, which is the easiest one to read.
- **Reachable, not possible.** Compare the number of reachable states with the product of all the values. The bug is usually in a state nobody thought was reachable.
- **It grows fast.** Every new variable multiplies the states and every new actor multiplies them again. Do the sum for the user's code.
- **Steps must be as small as the real ones.** If the model checks and takes the lock in one move but the code does it in two, the model hides the bug.
- **The answer is about the model.** Name the limits you chose (two workers, three items).

## Finish

Validate the page and tell the user where it is, as the guide describes.
