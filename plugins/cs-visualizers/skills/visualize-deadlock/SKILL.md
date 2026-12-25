---
name: visualize-deadlock
description: Use when the user asks to visualize or explain a deadlock, a hang, or why code that takes two or more locks cannot get stuck, for example "why does this hang under load?", "what does this deadlock detected error mean?", "show me why you sort the ids before locking" or "can these two transactions block each other?". Produces a self-contained HTML page in the CS learning site's style that draws who holds what and who waits for whom with the user's real names, or a map of every situation with the one that has no way out. Typical for nested locks, transfers between two rows, transactions that update rows in different orders, a function that calls another one that takes the same lock, and jobs that wait for a place in the pool they run in.
---

# Visualize: Deadlock (concurrency)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to deadlocks. The site's lesson ("Concurrency / Deadlock") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `100`, `{{FIELD_NAME}}` = `Concurrency`, `{{CONCEPT_NAME}}` = `Deadlock`, scenario `kind` = `"diagram"` for the circle of waiting, or `"automaton"` for every situation two callers can be in.

## 1. Find the locks and the order they are taken in

- **The things that are held**: locks, database rows, places in a pool, permits. A place in a pool counts, even though nobody calls it a lock.
- **The callers**: for each, list what it takes, in order, with the line. Follow the calls: a lock may be taken two functions deeper.
- **The circle**: is there a caller that holds X and wants Y, and one that holds Y and wants X? It can also be one caller that wants what it already holds, or three in a ring.
- **What prevents it**, if something does: one order for everybody, one lock for both, a time limit, a database that cancels one of them.
- For a database error, read the two statements in the server's log. Do not guess which rows were involved.

If there is no circle, the hang is something else: a promise that never settles, a lock that is not released on an error, or a slow query. Say so.

## 2. Scenario outline

**The circle** (`diagram`, 5 to 7 steps). Callers are `client` nodes, locks are `object` nodes, placed on the corners of a square so that the circle is visible. An arrow from a lock to a caller means that the caller holds it (say so in the lock's `members`, such as "held by A"), one from a caller to a lock is labeled "waits for". Put arrows that do not exist yet in `hidden`.

1. Both callers start, nothing is held.
2. Each takes its first lock (`change`).
3. Each asks for its second one and waits. It keeps the first.
4. The whole circle in `change`: nobody can move.

**Every situation** (`automaton`, 4 to 6 steps, at most 12 states). A state says who holds each lock. Count "takes the last lock, works, releases everything" as one move, so that two callers with two locks make 9 states.

1. The start, then the first moves.
2. A run that ends well, `settled`.
3. The state with no arrow out, `change`, and a `result` in words.
4. With the fix: the same map without that state.

## 3. Points to make

- **It needs an unlucky moment**, so passing tests say little. Say how small the moment is in the user's code.
- **The rule that breaks the circle**, on the real line: for example "ids are sorted before the first lock". Name every place that has to follow it.
- If the fix is a retry, say how often it tries, that it waits a random time, and that the whole transaction starts again.
- What the fix costs: one lock for both is simple but lets fewer callers run together, and a time limit can also hit a caller that was only slow.

## Finish

Validate the page and tell the user where it is, as the guide describes.
