---
name: visualize-state
description: Use when the user asks to visualize, diagram, animate or explain how the State pattern or a state machine works in code you wrote or changed, for example "show me how the order status classes you added work", "explain the state machine for the connection", or "make a visual of how the player switches states". Produces a self-contained HTML page in the CS learning site's style that plays events arriving at an object, being handled by its current state, and moving it to the next state, against the user's real classes and code. Typical for order or document workflows, connection and session lifecycles, media players, game characters, UI modes, and any status field with transitions.
---

# Visualize: State (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the State pattern. The site's lesson ("Design Patterns / State") is the reference for the idea itself. It tells it with a music `Player` whose one button is handled by `Stopped`, `Playing` and `Paused` state classes. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `State`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **context** object that holds a **current state** object (or a status value) and **delegates** its methods or events to it.
- **One class (or object) per state**, all with the same methods, each handling the events its own way.
- **Transitions**: a state (or the context) replaces the current state with the next one.

It is probably something else when:

- the held object is chosen by the caller and **never replaces itself**: that is **Strategy** (use `visualize-strategy`),
- the code is a `switch` on a status string in each method: that is the problem this pattern solves; show the transitions it implements and say the pattern would move each case into a class,
- the machine is a **transition table** or a library (XState, a `transitions` map): still use this skill; map each state to a node and say the transitions live in the table.

## 2. Map the change onto the roles

| Role in State | What to look for in the change |
| --- | --- |
| State interface | The methods every state has (one per event). |
| Concrete states | Each state class, and what it does for each event. |
| Context | The object that holds the current state and forwards events. Quote the delegation line. |
| Transitions | Where the next state is set, and by whom (the state or the context). |
| Client | Who sends events (a user, a network callback, a timer). |

## 3. Scenario outline

Client on the left, the context in the middle, the states in a column on the right (at most 5 states; group the rest in a caption). Mark the **current state and its edge `accent`** and the other states `dim` in every step, and write the current state into the context's `members` (`state: Paused`). Two steps per event, 8 to 12 steps in all:

1. The context in its starting state: the states share one interface.
2. For each event in a realistic run: (a) the client sends it (`message`), and the context forwards it without checking its status; (b) the current state handles it (`change`, a `message` on its edge) and moves the context to the next state, so the `accent` moves.
3. Include an event that means **different things in different states** (the same button), and one the current state **ignores or rejects**, if the code has one.
4. The payoff: the context has no switch on its status; a new state is one new class plus the transitions into it.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- No repeated switch on status; each state's behavior is in one place.
- Invalid actions in a state are explicit (the method does nothing or throws).
- New states are added without editing the others' code.

Costs (keep the ones that are true for this code):

- The transitions are spread across classes, so the whole machine is hard to see at once.
- More classes than a small switch would need.
- States that need shared data reach back into the context, which couples them.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
