---
name: visualize-builder
description: Use when the user asks to visualize, diagram, animate or explain how the Builder pattern works in code you wrote or changed, for example "show me how the builder you added works", "explain the query builder you wrote", or "make a visual of how that fluent chain assembles the object". Produces a self-contained HTML page in the CS learning site's style that plays the pattern step by step against the user's real classes and code. Typical for code that replaced a long constructor or a pile of optional parameters with chained calls ending in build(), such as query, request, config, email, test-data or UI-component builders.
---

# Visualize: Builder (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Builder pattern. The site's lesson ("Design Patterns / Builder") is the reference for the idea itself. It tells it with a product search query: a `SearchQueryBuilder` collects filters, a sort and a limit one call at a time, and `build()` checks them and returns a read-only `SearchQuery`. Use the **user's own domain names** on the page (`RequestBuilder`, `HttpRequest`), not `SearchQueryBuilder`.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Builder`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **product** class whose construction has many parts, most of them optional (or that must be valid before use).
- A separate **builder** class that holds the parts while they are collected.
- **Step methods** that each set one detail and **return the builder** (`return this`), so calls chain.
- A **terminal method** (`build()`, `create()`, `toRequest()`) that returns the product, usually after checking it.

It is probably something else when:

- there is a single call that picks **which class** to create from an input: that is **Factory Method** (or a plain factory function),
- a class just has setters and is used directly, with no separate product: that is a **mutable object**, not a Builder. Say so in the lead sentence,
- the chain returns a **new copy** each step and there is no `build()` (`withX()` methods): that is an **immutable "with" API**. It is Builder-like, so map it, but point out that each step makes a new object,
- the "builder" only forwards to a constructor with the same arguments: it adds nothing. Say so.

Functional forms count: an options object with defaults, or a fluent query API like `db.from("t").where(...).limit(5).toSql()`. Map the object that collects state to the builder node.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Builder | What to look for in the change |
| --- | --- |
| Builder | The class with the chained step methods. Put its step methods and `build()` in `members` (1 to 3 lines). Say what defaults it keeps. |
| Product | What `build()` returns. Give it kind `"object"` and `hidden` it until `build()` runs, so the page shows that it does not exist yet. |
| Client | The code that makes the chain of calls (a handler, a test, a service). |
| Director (optional) | A function or class that holds a **recipe**, a fixed sequence of calls such as "a default admin user". Only add a node if the change really has one. |
| Validation | The checks in `build()`. Name the real rule and the real error. |

## 3. Scenario outline

Lay out the client low on the left, the builder high in the middle and the product low on the right, with edges client to builder (`uses`), builder to product (`creates`) and client to product (`uses`). Adapt to the real flow, 8 to 12 steps:

1. The problem: the client needs an object with many optional parts. Show the product's shape, with only the client visible (`hidden` the builder and product). Use real field names.
2. The client starts a builder (`message` on the client edge). Reveal the builder.
3. One step per call that matters. Mark the builder `change` and send the call as a `message` with its real argument. Calls of the same kind can share a step.
4. A step for `return this`, as a reverse `message`, so the viewer sees why calls chain.
5. A step for **what was skipped**: the builder keeps a default. Name the real default value.
6. `build()` is called, and the builder **checks** the details. Name the real rule, and the error it throws if it fails.
7. The builder creates the product from its notes (`message` on the creates edge, reveal the product `change`). Mention copying a list or array if the code does, so later calls cannot change the product.
8. The client receives a complete product and uses it. Mark it `settled`.
9. The payoff: a new option is one new method on the builder, and callers that do not need it do not change. Mark the client and product `settled`, the builder `accent`.

If the user's code has a Director or several builders that make different products from the same steps, add a step that shows a recipe being replayed.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Call sites read like a sentence: every argument has a name, and skipped parts do not need placeholders.
- A new optional part is one new method. Existing callers do not change.
- The product can be immutable and always valid, because it only comes out of `build()` after the checks.
- Defaults live in one place.

Costs (keep the ones that are true for this code):

- A second class to write and keep in step with the product, for every part you add.
- Nothing forces the caller to call a required step. The error appears at `build()` at runtime instead of at compile time, unless the types enforce the order.
- A builder is mutable and easy to reuse by mistake: building twice from the same builder shares its state unless `build()` copies.
- For an object with two or three fields, a constructor, named arguments or an object literal is simpler.
- If the product becomes query text (SQL, a URL, a shell command), check that values are passed as parameters and not pasted into the string. The site's lesson writes them in directly only because it is a demo. If the user's code does paste them in, say so on the page.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
