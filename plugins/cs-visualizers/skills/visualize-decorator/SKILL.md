---
name: visualize-decorator
description: Use when the user asks to visualize, diagram, animate or explain how the Decorator pattern works in code you wrote or changed, for example "show me how the decorator you added works", "explain the wrapper chain you built", or "make a visual of how the middleware layers call each other". Produces a self-contained HTML page in the CS learning site's style that plays the pattern step by step against the user's real classes and code. Typical for code that added logging, caching, retries, auth, validation or metrics around an existing object by wrapping it in a class with the same interface, including middleware chains and higher-order functions.
---

# Visualize: Decorator (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Decorator pattern. The site's lesson ("Design Patterns / Decorator") is the reference for the idea itself. It tells it twice: a coffee (`Espresso` wrapped in `Milk`, `Sugar`, `Whip`, where each layer adds to the answer on the way out) and an HTTP client (auth, logging and retry layers, where layers act on the way in and out and one decides from the result). Use the **user's own domain names** on the page (`CachingRepository`, `MetricsHandler`), not `Drink` or `HttpClient`.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Decorator`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- One **interface** (or abstract class, or function type) that the callers use.
- A **core** implementation that does the real work.
- One or more **wrapper** classes (or functions) that implement the **same** interface, **receive another instance of it** (constructor argument or parameter), do something before and/or after, and call the inner one.
- Somewhere, the wrappers being **stacked**: one wrapper's inner is another wrapper.

It is probably something else when:

- the wrapper has a **different** interface from what it wraps, so it translates between them: that is **Adapter** (use `visualize-adapter`),
- the wrapper controls **access** to the inner object (lazy creation, permissions, remote call) and is usually built with it, not stacked: that is **Proxy**,
- the object holds one replaceable behavior it calls for its own decisions: that is **Strategy**,
- there is only a single wrapper that is always applied: it is plain delegation. Say so in the page's lead sentence instead of forcing the mapping.

Functional forms count: a middleware chain (`app.use`), a higher-order function (`withRetry(fn)`), a Python `@decorator` or a React HOC is a Decorator. Map each layer to a node.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Decorator | What to look for in the change |
| --- | --- |
| Component (interface) | The shared contract. Show its method in every node's `members`. Without a separate node, mention it in the first caption. |
| Concrete component | The core object at the end of the chain. It knows nothing about the wrappers. |
| Decorators | Each wrapper. Say in one line what each one adds and whether it acts before the call, after it, or both. |
| Client | Whatever builds the stack (a composition root, a factory, `app.use` calls) and then makes the call. |

## 3. Scenario outline

Chain the nodes in the order the call travels: client, outermost decorator, ..., core. Use `uses` edges between them. With more than four nodes, zigzag the `y` values (like 25 and 75) so boxes do not collide on a phone. Adapt to the real flow, 8 to 12 steps:

1. Introduce the stack: every box has the same method, and the core is at the center.
2. The client makes one call to the outermost layer (`message` on the client edge). It does not know there are layers.
3. Go inward, one step per layer that matters. Mark the layer `change` and name what it does on the way in (log, check, change the argument). A layer that only passes the call along can share a step.
4. The core does the real work (`focus`), and its answer comes back (`message` with `"reverse": true`).
5. Go outward through the layers, in reverse order, naming what each does on the way out (log, cache, wrap the result). Use the real values from the code.
6. If the code has a layer that **acts on the result** (retry, fallback, cache), show that decision as its own step, including a second pass through the inner layers when it repeats.
7. The client gets the final answer and never saw the layers.
8. The payoff: adding a behavior is one more small class (or one more line where the stack is built). Mark the client and core `settled`, the decorators `accent`.

If every layer only adds to the result (a price, a string, a list), the page is a coffee: the question goes inward, the value grows on the way out, and one caption per layer shows its part. If layers also change the input or decide from the result, it is the HTTP shape described above.

If the **order** of the layers changes behavior in this code (logging inside or outside a retry, cache before or after auth), say it in a caption. It is the most useful thing the diagram can show.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Behavior is added without editing the core class or its callers.
- Each concern lives in its own small class and is tested on its own.
- Layers combine in any order and can be chosen at runtime. No class per combination.

Costs (keep the ones that are true for this code):

- Many small objects, and a stack trace that is deeper than the real work.
- The order matters, and a wrong order is a quiet bug.
- Every decorator has to forward every method, so a wide interface makes it tedious.
- A wrapper is not the same object as what it wraps: `instanceof` checks and identity comparisons break.
- If there is one fixed combination that never changes, putting it in the class is simpler.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
