---
name: visualize-semaphores
description: Use when the user asks to visualize or explain a limit on how many things run at the same time in code you wrote or changed, for example "show me how the concurrency limit you added works", "why only five at a time?", "how does this worker pool share the list?" or "what happens to the sixth request?". Produces a self-contained HTML page in the CS learning site's style that plays the user's real jobs taking and returning permits on a time line, or workers taking from one list. Typical for Semaphore, p-limit, mapLimit, worker and thread pools, connection pools, asyncio.Semaphore, buffered channels used as a limit, and Promise.all over a long list.
---

# Visualize: Semaphores (concurrency)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to semaphores and other limits on parallel work. The site's lesson ("Concurrency / Semaphores") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `100`, `{{FIELD_NAME}}` = `Concurrency`, `{{CONCEPT_NAME}}` = `Semaphores`, scenario `kind` = `"trace"`.

## 1. Find the limit, the jobs and the reason

- **The limit**: the number, and where it comes from (a constant, a setting, the size of a pool).
- **The jobs**: what one job is, how many there are, and roughly how long one takes.
- **Taking and returning a permit**: the two lines. Is the return in a `finally`? With a library, it is hidden in the wrapper.
- **The reason**: a rate limit of the other side, memory, connections, processor cores. If neither the code nor the user says, say that the number looks like a guess.
- **Nested use**: does a job that holds a permit start another job that needs one? That can hang (`visualize-deadlock`).

It is a lock when the limit is 1 and it guards data (`visualize-locks`). It is a queue when items keep arriving and the question is where they wait (`visualize-producer-consumer`). A limit per second is a rate limiter, not a semaphore: explain it with `visualize-concept`.

## 2. Scenario outline

**Permits over time** (6 to 10 steps). A `table` with one row per job, a last row "Free permits", and one column per stretch of time (at most 9). Use 5 to 8 jobs of different lengths, more than the limit, and say that they stand for the real ones.

1. All jobs ask at once.
2. As many as the limit start (`change`), the rest wait (`dim`).
3. One step for each moment in which a job ends: its permit goes straight to the next in line.
4. The `verdict`: the time it took, and the most that ran at once. Compare with one at a time.

**Workers and a list** (5 to 8 steps). An `input` with the items and the `head` on the next one, and a `table` with one row per worker. Use it when the code has workers that loop.

Work out the times with a small script and do not draw them by hand.

## 3. Points to make

- What would happen without the limit, with the user's real number of jobs.
- A free place is filled at once. That is the difference to handling the list in groups with `Promise.all`.
- What one failing job does: does it stop the others, and does its permit come back?
- The limit counts one process. Multiply by the number of servers.
- With more than one permit, jobs still run together, so shared data needs its own protection.

## Finish

Validate the page and tell the user where it is, as the guide describes.
