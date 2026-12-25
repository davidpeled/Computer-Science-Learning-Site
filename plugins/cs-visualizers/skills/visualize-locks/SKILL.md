---
name: visualize-locks
description: Use when the user asks to visualize or explain a lock or mutex you added or changed, for example "show me how the lock you added works", "does this lock cover enough?", "who waits for whom here?" or "why is this so slow with the lock?". Produces a self-contained HTML page in the CS learning site's style that plays callers taking, holding and waiting for the user's real lock, shows which lines it covers, and what it costs. Typical for Mutex, async-mutex, synchronized, lock statements, sync.Mutex, threading.Lock, RwLock, SELECT … FOR UPDATE, advisory locks and Redis locks.
---

# Visualize: Locks (concurrency)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to locks. The site's lesson ("Concurrency / Locks") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `100`, `{{FIELD_NAME}}` = `Concurrency`, `{{CONCEPT_NAME}}` = `Locks`, scenario `kind` = `"trace"`.

## 1. Find the lock and what it guards

- **The lock**: where it is created, and how many there are (one for everything, or one per id).
- **What it guards**: the data, by name. Find **every** place that reads or writes that data, and check that each one takes the same lock. One that does not is the most important thing on the page.
- **The critical section**: the lines between taking and releasing. Is the read that the write depends on inside?
- **The release**: in a `finally`, a `with` block, a `defer`, or missing on some path?
- **Where it lives**: memory (one process), the database (ends with the transaction) or another service (usually ends after a time limit).

It is something else when two locks are held at the same time and the question is whether it can hang (`visualize-deadlock`), or when more than one may be inside (`visualize-semaphores`).

## 2. Scenario outline

**Who is inside** (6 to 9 steps). An `input` ("Waiting line"), a small `table` ("busy", "inside") and an `output` ("What happened"). Three callers are enough: one gets in, two wait, each release lets in the next.

**What it covers** (6 to 9 steps). A `table` with a row for each actor and each guarded value and a column per turn. Play the order that would go wrong without the lock, and show the turn in which the second actor waits (`dim`). If the lock is too small, show the damage that is still possible.

**What it costs** (5 to 7 steps). A `table` with a row for each caller and a column for each stretch of time, cells "waits" and "works". Use it when the change is about one lock against many.

End with a `verdict` in the user's numbers.

## 3. Points to make

- A lock protects lines of code, and only from others that take the same lock.
- Name the first and the last covered line, and why neither can move inward.
- What is slow inside it: a network call or a query under a lock makes everyone wait that long.
- Whether a lock was needed: one atomic update or a unique index is often enough. Say so if it is.
- With an in-memory lock, say plainly that a second server is not covered. With a lock that expires, say what happens when the holder is slower than the limit.

## Finish

Validate the page and tell the user where it is, as the guide describes.
