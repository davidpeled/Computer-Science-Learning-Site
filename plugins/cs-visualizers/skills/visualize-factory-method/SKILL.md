---
name: visualize-factory-method
description: Use when the user asks to visualize, diagram, animate or explain how the Factory Method pattern works in code you wrote or changed, for example "show me how the factory method you added works". Produces a self-contained HTML page in the CS learning site's style that plays the pattern step by step against the user's real classes and code. Typical for code where a base class calls an overridable method that returns a new object, such as parsers, exporters, loggers, UI widgets, database connections or test doubles chosen by a subclass, plugin or framework hook, and for a `create...()` or `make...()` method that replaces a `new` in the middle of shared steps.
---

# Visualize: Factory Method (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Factory Method pattern. The site's lesson ("Design Patterns / Factory Method") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Factory Method`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **creator** (class or abstract class) with shared steps that need an object, and a method that returns that object (`createX()`, `makeX()`, `newX()`), abstract or with a default.
- One or more **subclasses** that override that method to return different classes.
- A **product interface** (or base class) that the creator uses, so the creator never names a concrete product.
- The shared steps calling the factory method, not `new`.

It is probably something else when:

- there is **one function with a switch or a map** from a name to a class, and no subclassing: that is a **simple factory**. Say so in the lead sentence, and map the function to the creator,
- a **family** of products is created together so they match (`createButton()` and `createCheckbox()` on one factory): that is **Abstract Factory**,
- the object **builds one product in several steps**: that is **Builder**,
- the factory method **copies** an existing object: that is **Prototype**,
- there is only one product class and no sign of another. Say so, and map only what is really there.

Language forms count: a static `of()` or `create()` that subclasses or callers can replace, a constructor passed in as a parameter (`makeParser: () => Parser`), or a framework hook that asks your class for its component.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Factory Method | What to look for in the change |
| --- | --- |
| Product (interface) | The type the creator uses and the factory method returns. Show its methods in the nodes' `members`. |
| Concrete products | The real classes that get built. Name them after the user's classes. |
| Creator | The class with the shared steps. Show the shared method and the factory method in its `members`, and mark it `interface` when it is abstract. |
| Concrete creators | The subclasses that override the factory method. The only place that names a concrete product. Pick the one the real flow uses. |
| Client | Whatever picks the creator and calls the shared method. It names neither a concrete product nor `new`. |

## 3. Scenario outline

Lay roles out left to right in the order they call each other. Adapt to the real flow, 6 to 12 steps:

1. Introduce the roles: the creator knows the steps but not the product, one concrete creator knows the product, and all products share one interface. Use an `implements` edge from each subclass to the creator and from each product to the interface, and a `creates` edge from the concrete creator to its product.
2. The client calls the shared method on the creator. It holds the creator as its base type. Send a `message` along the client edge.
3. The shared method reaches the point where it needs the object. It does not know which. Show that the result will only be the product interface.
4. The call to the factory method, as a `message` with `"reverse": true` along the `implements` edge, because it lands in the subclass.
5. The subclass runs `new` for its product, as a `message` along the `creates` edge. Mark both `change`. Say that this is the only line that names a concrete product.
6. The product travels back as the interface type, and the shared method carries on with it, using only the interface.
7. The client gets the result and never named the product.
8. The payoff: a new kind of product is one new subclass. Mark the creator, interface and client `settled`, and the subclass that varies `accent`.

The site's lesson shows one creator in the diagram and a second in its showroom. If the real code has a **second** concrete creator, you may add it to the diagram and close with a short second pass through it, so the reader sees the same shared method produce a different product. Skip this when the change has only one. Use the user's real names and values.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- The creator and its callers never name a concrete product, so a new product means a new subclass and no edit to code that works.
- The shared steps live in one place and cannot drift apart between products.
- Tests can pass in a creator that returns a fake product.

Costs (keep the ones that are true for this code):

- A subclass per product can be a lot of classes when only one line differs. A parameter or a map from name to class is often enough (a simple factory).
- Choosing the creator is still a decision somewhere. The `new` moved, it did not vanish.
- Reading the flow means jumping between the base class and the subclass.
- Inheritance ties the product choice to the class hierarchy. If it must change at runtime on one object, use Strategy.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
