---
name: visualize-repository
description: Use when the user asks to visualize, diagram or explain how a DDD repository works in code you wrote or changed, for example "show me how the repository you added works" or "explain how the use case loads and saves the aggregate". Produces a self-contained HTML page in the CS learning site's style that plays the repository step by step against the user's real code. Typical for an interface with find and save for one aggregate, plus one or more storage adapters.
---

# Visualize: Repository (domain-driven design)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Repository. The site's lesson ("Software Design / Repository", told with an OrderRepository) is the reference for the idea itself. For the layers around it, see the Structure lesson. Use the **user's own domain names** on the page, not the lesson's.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Repository`, scenario `kind` = `"diagram"`.

## 1. Confirm the concept is really in the change

Look for all of these:

- An **interface** in domain language (`find`, `save`, `nextId`) for **one aggregate root**.
- One or more **implementations** (SQL, in-memory, an API), kept out of the domain.
- A **use case** that loads the whole aggregate, changes it through its root, and saves it.
- Business code that does not mention tables, queries or connections.

It is probably something else when:

- the class just wraps one ORM call with no domain language and returns rows: it is a data-access object,
- it has many report-style query methods: say so in the lead sentence. A read model may fit better.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Repository | What to look for in the change |
| --- | --- |
| Use case | Loads, changes and saves. Use `kind: "client"`. |
| Repository interface | The contract. Show `find` and `save` in `members`. Use `kind: "interface"`. |
| Adapter | Each implementation. Show the in-memory one and, if it exists, the real one. Dim the one not used in the run. |
| Aggregate root | What is loaded and saved. The use case calls it directly. |

## 3. Scenario outline

Adapt to the real flow, 6 to 12 steps. Each step's `line` must point at the real code that does what the caption says.

1. The use case needs an aggregate and treats storage like a collection.
2. It asks the interface (`find`, message with a real id).
3. The adapter looks it up.
4. The whole aggregate root comes back (reverse message).
5. The use case changes it through the root.
6. It saves through the interface, and the adapter stores the whole aggregate.
7. Payoff: a different adapter plugs in and nothing above it changes.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Business code does not know about storage.
- Easy to test with an in-memory adapter.
- Whole aggregates are loaded and saved as one unit.

Costs (keep the ones that are true for this code):

- One more interface and mapping layer to maintain.
- Queries across many aggregates do not fit it well.
- A leaky repository (returning rows, or exposing the ORM) defeats its purpose.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
