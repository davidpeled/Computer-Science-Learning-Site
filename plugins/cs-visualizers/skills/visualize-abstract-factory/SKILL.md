---
name: visualize-abstract-factory
description: Use when the user asks to visualize, diagram, animate or explain how the Abstract Factory pattern works in code you wrote or changed, for example "show me how the theme kit you added builds matching components", "explain how the driver factory picks the right connection and query classes" or "animate what this provider factory creates". Produces a self-contained HTML page in the CS learning site's style that plays one client building a set of related parts through a factory interface, first with one family and then with another, against the user's real classes and code. Typical for UI themes and cross-platform widgets, database or storage drivers, cloud provider clients (queue, bucket, secrets from one vendor), test doubles that swap a whole family, and dependency containers that pick an implementation set per environment.
---

# Visualize: Abstract Factory (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Abstract Factory pattern. The site's lesson ("Design Patterns / Abstract Factory") is the reference for the idea itself. It tells it with a UI kit: `UiKit` declares `createButton` and `createDialog`, `WebKit` and `TerminalKit` each make a matching set, and `confirmDelete(kit)` builds through whichever it gets. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Abstract Factory`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- An **interface** (or abstract class) with **two or more creation methods**, one per kind of product (`createButton`, `createDialog`; `connect`, `createQuery`).
- **Two or more classes implementing it**, each returning products of **one family**.
- **Client code that receives the factory** (a parameter, a constructor argument, injection) and builds through it without naming concrete product classes.
- The family is **chosen once** (configuration, start-up, environment).

It is probably something else when:

- there is **one** creation method that subclasses override: that is **Factory Method** (use `visualize-factory-method`),
- one object is assembled **step by step** and returned at the end: that is **Builder** (use `visualize-builder`),
- a function picks a class with a `switch` on a string: that is a simple factory function; say so, and show it as a single node,
- there is only one family: say it is prepared for a second family but is a plain factory today.

## 2. Map the change onto the roles

| Role in Abstract Factory | What to look for in the change |
| --- | --- |
| Abstract factory | The interface and its creation methods. |
| Concrete factories | Each implementation. Show two at most. |
| Products | What each creation method returns, per family. Keep to 2 kinds of product so the diagram fits (4 product nodes). |
| Client | The code that receives one factory and builds through it. |
| Selection | Where the family is chosen (config, `isTTY`, environment variable). Name it in a caption. |

## 3. Scenario outline

Put the client on the left, the factory interface top-middle, the concrete factories below it, and each family's products in a column on the right (hidden until made). The client's `uses` edge to the factory it holds appears only in the steps where it holds that factory. 8 to 10 steps:

1. The interface `accent`: why the parts must match.
2. The concrete factories `focus` with their `implements` edges.
3. The client, holding the first factory, asks for the first product (`message`); the product appears (`change`).
4. The second product from the same factory.
5. The result of using the parts together, quoted from the real output.
6. The **same client code** holding the second factory: the first family `dim`, the second family's products appear one by one.
7. The second result.
8. The payoff: a new family is one class; a new kind of product means changing the interface and every factory.

Never show parts of both families made in the same step.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Parts always match; mixing families is impossible through the factory.
- Client code never names a concrete class, so switching families is one line at start-up.
- A new family is one new class.

Costs (keep the ones that are true for this code):

- A new kind of product touches the interface and every factory.
- More interfaces and classes than a direct `new`; with one family it is cost with no benefit yet.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
