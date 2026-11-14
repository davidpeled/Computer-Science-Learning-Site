---
name: visualize-observer
description: Use when the user asks to visualize, diagram, animate or explain how the Observer pattern works in code you wrote or changed, for example "show me how the observer you added works", "explain the listeners you wired up", or "make a visual of how the subscribers get notified". Produces a self-contained HTML page in the CS learning site's style that plays the pattern step by step against the user's real classes and code. Typical for code where an object keeps a list of listeners and calls them when it changes, such as event emitters, model and view updates, store subscriptions, DOM listeners and watchers.
---

# Visualize: Observer (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Observer pattern. The site's lesson ("Design Patterns / Observer") is the reference for the idea itself. It tells it with a `PriceTicker` (the subject) that notifies a `PriceChart` and a `PriceAlert` (the observers). Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Observer`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **subject** (also called observable, emitter, store or model) that holds a **collection of listeners**.
- A way to **register** (`subscribe`, `on`, `addListener`, `watch`) and usually to **remove** one.
- A **notify** step: when the subject's state changes, it loops over the listeners and calls each.
- The subject knows its listeners only through **one shared interface or function type**.

It is probably something else when:

- there is a **broker or bus** in the middle and publishers and subscribers never touch each other, with messages routed by topic: that is **Publish-Subscribe**. Say so in the lead sentence,
- the subject calls **one fixed collaborator** it was handed: that is a plain callback or **Strategy**,
- the request goes to **one handler** that stops the flow: that is **Chain of Responsibility**,
- a **component re-renders from state** with no list of listeners in the user's code (the framework does it): map only what the user wrote.

Functional forms count: `emitter.on("change", fn)`, a store with `subscribe(listener)`, a `Set` of callbacks, a signal or computed value. Map each registered callback to an observer node.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Observer | What to look for in the change |
| --- | --- |
| Observer (interface or function type) | The one method or callback type every listener has. Quote its signature in a caption. |
| Subject | The class that owns the list and the register, remove and notify methods. |
| Concrete subject's state change | The method that changes state and then calls notify. Quote the line: it is where the pattern fires. |
| Concrete observers | Each listener. Say in one line what each one does with the update. |
| Client / wiring code | The place that subscribes the observers, and the code that causes the change. |

## 3. Scenario outline

Put the client first, the subject in the middle and the observers on the right, with `uses` edges from subject to each observer labeled `observer`. With more than two observers, spread their `y` values so boxes do not collide on a phone. Adapt to the real flow, 7 to 10 steps:

1. The idea: the observers share one small interface, and the subject needs to know nothing else about them.
2. Observers **subscribe**. Mark those edges `change`. Show the list growing.
3. Something changes the subject's state (`message` on the client edge, with the real value).
4. The subject **notifies**: it walks its list. Mark the subject `change`.
5. First observer receives `update(value)` (`message`), and reacts. Use the real value in the caption.
6. Next observer receives the same call and reacts in its own way.
7. An observer **unsubscribes**. Mark it and its edge `dim`.
8. The next change reaches only the remaining observers, and nothing breaks.
9. The payoff: a new observer is one class and one subscribe call, and the subject does not change. Mark the subject `settled`, the new observer `accent`.

If the code has an **order** of notification that matters, or an observer that **changes the subject** while being notified, give it its own step. If observers are never removed in this code, say so in a caption (it can leak).

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- The subject does not know what its observers do, so it is easy to reuse and test alone.
- Observers can be added and removed at runtime, without editing the subject.
- One change reaches any number of listeners.

Costs (keep the ones that are true for this code):

- Observers that are never removed stay alive and keep running (a leak).
- The order observers run in is often unspecified, and a hidden dependency between them is a quiet bug.
- An observer that changes the subject can start a loop of updates.
- It is harder to follow than a direct call: you must find who subscribed to see what runs.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
