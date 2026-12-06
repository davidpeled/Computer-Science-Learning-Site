---
name: visualize-iterator
description: Use when the user asks to visualize, diagram, animate or explain how the Iterator pattern works in code you wrote or changed, for example "show me how the paginated client you added walks every page", "explain what this generator yields and when it fetches" or "animate the for await loop over this collection". Produces a self-contained HTML page in the CS learning site's style that plays a caller asking for the next item again and again while the iterator keeps its position and fetches or computes only what it needs, against the user's real classes and code. Typical for paginated API clients, database cursors and streams, generators (function* and async function*), Symbol.iterator implementations, custom tree or graph traversals, and lazy pipelines.
---

# Visualize: Iterator (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Iterator pattern. The site's lesson ("Design Patterns / Iterator") is the reference for the idea itself. It tells it with a paged orders API: `Orders` hands out a `PagedIterator`, whose `next()` returns one order and fetches a page only when its buffer runs out. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Iterator`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for one of these shapes:

- A class with **`next()`** returning `{ value, done }` (or `hasNext()` / `next()`, or `moveNext()` / `current`), keeping **position state** of its own (an index, a stack, a buffer, a cursor).
- A **generator** (`function*`, `async function*`) that `yield`s items: the language builds the iterator, and the generator's local variables are its state. Draw it as one iterator object whose `members` show those variables.
- A collection with **`[Symbol.iterator]()`** or **`[Symbol.asyncIterator]()`** returning such an object, and callers using `for...of` / `for await`.

It is probably something else when:

- the code just loops over an array it already has: there is no pattern to show,
- the collection calls a function **for each** item it decides to visit (`tree.forEach(fn)`, `accept(visitor)`): that is an internal iteration; if it calls a different method per node type, it is **Visitor** (use `visualize-visitor`),
- items are **pushed** to subscribers as they arrive, not pulled: that is **Observer** or a stream (use `visualize-observer`).

## 2. Map the change onto the roles

| Role in Iterator | What to look for in the change |
| --- | --- |
| Aggregate | The collection, and the method that creates a fresh iterator. |
| Iterator | The object (or generator) with `next()`. List its position state; show it as `members` that change. |
| Source | Where items really come from, if anything is fetched or computed (an API, a database, a file). |
| Client | The loop that asks for items and what it does with each one. |

## 3. Scenario outline

Put the client on the left, the aggregate above, the iterator below it (hidden until it is created), and the source on the right. Update the iterator's `members` every time its state changes. 8 to 12 steps:

1. The setup: how the items are really stored or fetched, and what the client wants.
2. The client asks the aggregate for an iterator; the iterator appears (`change`).
3. The first `next()`: if the iterator must fetch or compute, show that call to the source, then what came back and the new state.
4. The item returned to the client (`reverse` message with the real value).
5. A `next()` answered **from the iterator's own state** with no fetch: the source `dim`.
6. The point where the iterator **fetches more on its own** (the next page, the next level of a tree).
7. The last item, then **done**, and the loop ending. Count items and fetches in the caption.
8. The payoff: aggregate and iterator `accent`. The client never saw the storage; stopping early fetches nothing more.

Use a small real sample (3 to 5 items over 2 pages or batches) and the values the user's code really yields, in order.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Callers do not depend on how items are stored or fetched; the paging or traversal logic is written once.
- Lazy: work happens only as items are asked for, and a loop that stops early saves the rest.
- Several independent walks can run at once, each with its own iterator.

Costs (keep the ones that are true for this code):

- Only forward, one at a time: no random access, no total count without walking everything.
- Changing the collection during a walk gives surprising results.
- An async iterator hides latency: a loop that looks cheap may make many requests.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
