---
name: visualize-singleton
description: Use when the user asks to visualize, diagram, animate or explain how the Singleton pattern works in code you wrote or changed, for example "show me how the config singleton you added works", "explain getInstance", or "why does every module see the same object". Produces a self-contained HTML page in the CS learning site's style that plays the first call creating the one instance, later calls receiving the same one, and a change made by one caller being seen by another, against the user's real classes and code. Typical for configuration, loggers, connection pools, caches, service registries, and module-level shared instances.
---

# Visualize: Singleton (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Singleton pattern. The site's lesson ("Design Patterns / Singleton") is the reference for the idea itself. It tells it with a `Config` class whose private constructor and static `get()` give `Checkout` and `Analytics` the same instance. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Singleton`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for one of these:

- A class with a **private (or hidden) constructor**, a **static field** for its instance, and a static accessor (`getInstance()`, `get()`, `shared`, `default`) that creates it on first use and returns it after.
- A **module-level instance** (`export const logger = new Logger()`) that the rest of the code imports: in JavaScript and TypeScript a module runs once, so this is a singleton without the class machinery. Say so.
- A dependency-injection container registering something as a **singleton lifetime**: say the container enforces it, not the class.

It is probably something else when:

- the static method builds a **new** object each time: that is a **static factory** (use `visualize-factory-method` if it chooses a class),
- there is a static cache keyed by an argument (one instance **per key**): that is a registry or multiton; say so and show one key,
- the class is only static methods and no instance: that is a utility module, not a singleton.

## 2. Map the change onto the roles

| Role in Singleton | What to look for in the change |
| --- | --- |
| Singleton class | The class with the static field and accessor. Quote the "create if missing" line. |
| The instance | The one object. Say when it is created (first use, or at load). |
| Clients | Every place that calls the accessor or imports the instance. Show two. |
| Shared state | What the instance holds that callers read and change. |

## 3. Scenario outline

Two clients on the left, the class in the middle, the instance (kind `object`) on the right with a `creates` edge. Keep the instance `hidden` until it is built, and write its key state into its `members` so changes show. 7 to 9 steps:

1. The class: private constructor, static accessor, no instance yet.
2. The first client calls the accessor (`message`).
3. The field is empty, so the instance is created (`change`, a `new` message on the `creates` edge).
4. The first client gets it and reads something.
5. The second client calls the accessor and gets the **same** instance; nothing is built.
6. One client changes the shared state; the instance's members update.
7. The other client reads it and sees the change: one truth, and a hidden coupling.
8. The payoff and the cost: exactly one instance; tests must reset it, and the clients' dependency on it is invisible in their constructors.

If the code is a module-level instance, replace 2 and 3 with "the module is loaded once, at the first import".

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Exactly one instance, created only when first needed.
- One shared point of truth for things that really are unique per process.

Costs (keep the ones that are true for this code; for a singleton they usually are):

- It is global state: any code can read and change it, and the dependency does not show in signatures.
- Tests share it, so they need a reset hook or they leak into each other.
- "One per process" is not one per cluster: several servers, workers or tabs each have their own.
- Passing the instance in (dependency injection) keeps it single without making it global.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
