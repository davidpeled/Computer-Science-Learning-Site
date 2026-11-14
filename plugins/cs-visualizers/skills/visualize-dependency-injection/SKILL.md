---
name: visualize-dependency-injection
description: Use when the user asks to visualize, diagram or explain how dependency injection works in code you wrote or changed, for example "show me how the dependency injection you added works" or "explain how the service gets its repository". Produces a self-contained HTML page in the CS learning site's style that plays the injection step by step against the user's real classes and code. Typical for a class that takes an interface in its constructor, a composition root or DI container that picks the implementation, and a test that passes a fake.
---

# Visualize: Dependency Injection (application architecture)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Dependency Injection. The site's lesson ("Software Design / Dependency Injection", told with an OrderService and an OrderRepository) is the reference for the idea itself. For where the interfaces live in layers, see the Structure lesson. Use the **user's own domain names** on the page, not the lesson's.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Dependency Injection`, scenario `kind` = `"diagram"`.

## 1. Confirm the concept is really in the change

Look for all of these:

- A **consumer** (service, use case, component) that receives its collaborators through a constructor, a parameter, or a framework hook, instead of calling `new` on them.
- The collaborator is typed as an **interface or abstract type**, not a concrete class.
- A **composition root** (`main`, `bootstrap`, a module file, a container registration) that picks the implementations and builds the consumer.
- Ideally a second implementation, such as a fake in a test.

It is probably something else when:

- the consumer calls `container.get(...)` or a global `getService()` inside its own code: that is a service locator, so say so in the lead sentence,
- the constructor takes a concrete class and nothing else could ever replace it: it is passing a value, not inverting a dependency,
- a factory creates the object inside the consumer: see the factory method lesson.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Dependency Injection | What to look for in the change |
| --- | --- |
| Composition root | Where implementations are chosen and the consumer is built. Use `kind: "client"`. |
| Consumer | The class that receives the dependency. Show its method in `members`. |
| Dependency interface | The contract the consumer declares. Use `kind: "interface"`. |
| Implementation | Each adapter: the real one and, if it exists, the fake. Dim the one not used in the run. |

## 3. Scenario outline

Adapt to the real flow, 6 to 12 steps. Each step's `line` must point at the real code that does what the caption says.

1. The consumer needs a capability and depends on the interface, not a class.
2. Its constructor (or parameter) only declares the need. It never builds the dependency.
3. The composition root creates the real implementation.
4. The root hands it to the consumer (message on the root-to-consumer edge). That is the injection.
5. A call goes through the interface and the real implementation does the work.
6. In a test (or another environment) the root picks a different implementation.
7. The same consumer code runs unchanged against it.
8. Payoff: the consumer and interface are `settled`, the root and the implementations are `accent`.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- The consumer can be tested without a database, network or clock.
- Implementations can be swapped without editing the consumer.
- Dependencies are visible in the constructor.

Costs (keep the ones that are true for this code):

- One more interface and a wiring place to maintain.
- A container hides the wiring and can fail at startup instead of at compile time.
- Injecting everything, even plain helpers, adds noise.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
