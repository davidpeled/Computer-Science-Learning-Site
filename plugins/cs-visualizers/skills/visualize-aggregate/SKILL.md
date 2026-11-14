---
name: visualize-aggregate
description: Use when the user asks to visualize, diagram, animate or explain how a DDD aggregate works in code you wrote or changed, for example "show me how the aggregate you added works", "explain the order aggregate and its root", or "make a visual of how the invariant is protected". Produces a self-contained HTML page in the CS learning site's style that plays the aggregate step by step against the user's real classes and code. Typical for code with a root entity that guards a rule over its inner objects and is loaded and saved through a repository.
---

# Visualize: Aggregate (domain-driven design)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Aggregate. The site's lesson ("Software Design / Aggregate", told with an Order that never goes above $500) is the reference for the idea itself. Use the **user's own domain names** on the page (`Invoice`, `Cart`, `Booking`), not Order.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Aggregate`, scenario `kind` = `"diagram"`.

## 1. Confirm the aggregate is really in the change

Look for all of these:

- A **root** class (often an entity with an id) that owns a collection or a few inner objects.
- An **invariant**: a rule over the root and its inner parts together (a total, a maximum count, a state that forbids changes). Name it in one line.
- Changes go through **methods on the root** (`addLine`, `cancel`), not by setting fields on inner objects. Inner objects are private, or not exported.
- A **repository** that loads and saves the whole root, not the inner parts on their own.

It is probably something else when:

- there is no rule that needs several objects to agree: it is a plain data holder or a DTO,
- inner objects are edited directly from outside and the root checks nothing: it is a group of classes, not an aggregate. Say so in the page's lead sentence and map only what is really there,
- the class only creates other objects: that is a **Factory**.

If the aggregate references other aggregates, show those as ids on the root, not as arrows to their inner parts.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Aggregate | What to look for in the change |
| --- | --- |
| Aggregate root | The class the outside talks to. Show the rule in its `members`, for example `"total ≤ $500"`. |
| Inner entity | An object with an identity that only lives inside the root (a line item). Use `kind: "object"`. |
| Value object | An immutable object compared by value (`Money`, `Address`). Use `kind: "object"`. |
| Repository | Loads and saves the whole aggregate. Show `find(id)` and `save(root)` in `members`. |
| Client | The service, handler or controller that calls the root. Add one dimmed edge from it to an inner part, labeled "no way in". |

## 3. Scenario outline

Lay the nodes out left to right: client, then the repository (top) and root (below), then the inner parts on the right. Adapt to the real flow, 6 to 12 steps:

1. The problem: several objects and one rule over all of them. Show the root with its parts.
2. The boundary: mark the root and the inner parts `accent`.
3. The client asks the repository for the aggregate (`message`), and gets back the **root** only (`reverse`).
4. The client calls a method on the root (`message` along client to root, with a real argument).
5. The root checks the rule **before** changing anything (focus the root, and the value object if one is used).
6. The rule holds: the root changes its inner part (`change` on the inner node).
7. The temptation: the client tries to change an inner part directly. Mark the dimmed edge `change` and say there is no reference to it.
8. A call that would break the rule: the root refuses and the aggregate is unchanged. Show how the client handles the rejection before continuing to save. Include invalid numeric inputs when relevant: non-finite amounts and non-positive or fractional quantities must not bypass the invariant.
9. The client saves the whole aggregate. Describe only guarantees the adapter provides: the lesson uses a Map of live references, without persistence or transactions. A persistent adapter must save the aggregate atomically, using a transaction where needed.
10. The payoff: the rule lives in one place. Mark the client and repository `settled`, the root and its parts `accent`.

Each step's `line` must point at the real code that does what the caption says.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- The rule is checked in one place, so the parts cannot disagree.
- Outside code has one small surface to learn: the root's methods.
- Saving through one aggregate repository gives one persistence boundary. Only claim transactional behavior when the adapter actually provides it.

Costs (keep the ones that are true for this code):

- Everything goes through the root, so it can grow large. Keep aggregates small.
- Loading the whole aggregate to change one part can be slow when it is big.
- A rule that spans two aggregates cannot be enforced instantly. It becomes eventual consistency.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
