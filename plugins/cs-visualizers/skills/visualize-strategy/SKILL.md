---
name: visualize-strategy
description: Use when the user asks to visualize, diagram, animate or explain how the Strategy pattern works in code you wrote or changed, for example "show me how the pricing strategies you added work", "explain the strategy pattern you used", or "make a visual of how the payment methods are swapped". Produces a self-contained HTML page in the CS learning site's style that plays the pattern step by step against the user's real classes and code. Typical for code that replaced an if/else or switch on a type or flag with interchangeable classes behind one interface.
---

# Visualize: Strategy (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Strategy pattern. The site's lesson ("Design Patterns / Strategy", told with rock, paper, scissors) is the reference for the idea itself. Use the **user's own domain names** on the page (`PricingStrategy`, `CardPayment`), not rock, paper, scissors.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Strategy`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- One small **interface** (or abstract class, or function type) with usually a single method.
- **Several implementations** of it, each one a different way of doing the same job.
- A **context** class that holds one of them (constructor argument, field, or setter) and calls it, with no `if` or `switch` on which behavior to use.
- Often, an `if`/`switch` on a type or flag that this change **removed**.

It is probably something else when:

- the object swaps its own behavior as its internal state changes: that is **State** (use `visualize-state`),
- the code only creates the objects and never calls them through a shared interface: that is **Factory**,
- there is a single implementation, or a one-off callback: it is plain delegation. Say so in the page's lead sentence instead of forcing the mapping.

If strategies are chosen by a factory or a config lookup, show that as a client step. It is part of how this code uses the pattern.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Strategy | What to look for in the change |
| --- | --- |
| Context | The class that has the job and holds one strategy. It calls the interface and nothing else about the behavior. |
| Strategy (interface) | The shared contract. Show its method in the node's `members`. |
| Concrete strategies | Each implementation. Show 2 or 3; if there are more, add one node saying "and N more". |
| Client | Whatever picks or injects the strategy: a composition root, a factory, config, or the caller. |

## 3. Scenario outline

Lay the nodes out left to right: client, context, interface, then the concrete strategies stacked on the right (`implements` edges into the interface, as in the site's lesson). Adapt to the real flow, 6 to 12 steps:

1. The problem the old code had (the `if`/`switch` that had to grow), with the context focused.
2. The client asks the context to do its job, as a `message` along the client to context edge, with a real argument.
3. The context does not decide: it calls the interface (`message` along the context to interface edge).
4. One concrete strategy does the work. Mark it `focus` and the others `dim`.
5. The result goes back (`message` with `"reverse": true`), then to the client.
6. If the code **swaps strategies at runtime**, or passes a different strategy for the next call, show that swap (`change` on the new strategy) and one more run through. If the strategy is fixed at construction, show a second context instance wired to a different strategy instead.
7. The payoff: a new strategy is one new class and the context does not change. Mark the context and client `settled`, the interface or the new class `accent`.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- A new behavior is a new class. The context does not change.
- Each strategy can be tested on its own, and the context can be tested with a fake one.
- Behavior can be chosen or swapped at runtime.

Costs (keep the ones that are true for this code):

- More classes and one more level of indirection to read.
- The client has to know the strategies in order to pick one.
- If strategies need a lot of the context's data, the interface gets wide.
- With only two simple behaviors that never change, a boolean or a function argument is simpler.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
