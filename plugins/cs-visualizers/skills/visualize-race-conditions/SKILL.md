---
name: visualize-race-conditions
description: Use when the user asks to visualize or explain one concrete race condition in code you wrote, changed or fixed, and which fix fits, for example "how can this seat be sold twice?", "why does the search show old results?", "show me the race you just fixed" or "is this check safe?". Produces a self-contained HTML page in the CS learning site's style that plays the order that goes wrong against the user's real lines, then the same order after the fix. Typical for check-then-act with an await in between, double booking, double submit, stale responses in search boxes and React effects, caches that load twice, and atomic updates, unique indexes, version columns or AbortController added as a fix. To draw every possible order as one graph, use visualize-interleavings instead.
---

# Visualize: Race conditions (concurrency)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to race conditions. The site's lesson ("Concurrency / Race conditions") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `100`, `{{FIELD_NAME}}` = `Concurrency`, `{{CONCEPT_NAME}}` = `Race conditions`, scenario `kind` = `"trace"`.

## 1. Find the gap

- **What is read**, and on which line: a row, a cache entry, a ref, "the latest request".
- **What is done with it**, and on which line: a write, an insert, showing a result.
- **What can happen in between**: name the `await`, the query or the thread switch. If there is nothing in between, there is no race. Say so instead of drawing one.
- **Who else gets in**: a second user, a double click, a retry after a timeout, a second server, an older request from the same user.
- **The rule that breaks**, in one sentence with the user's words ("one seat, one ticket").

| Shape | What to look for |
| --- | --- |
| Check, then act | `if (!exists) create()`, `if (free > 0) take()` with an await in between |
| Read, change, write back | `set(get() + 1)`, saving a whole object that was loaded earlier |
| The late answer | `const data = await fetch…; setState(data)` with no check that it is still wanted |
| Two loads of one thing | a cache filled after the await |

## 2. Scenario outline

A `table` with one row for each actor and each shared value, and one column per turn (at most 9). Cells hold at most 18 characters, such as "sees 1" or "writes 0".

1. The start: the shared values, and both actors about to run the same lines.
2. The harmless order, quickly. This is what the user sees when they try it.
3. The bad order, one turn at a time. Reads are `focus`, writes are `change`. Stop at the moment a value goes out of date and say so.
4. The `verdict` with the real numbers ("1 seat, 2 tickets").
5. In a second page, or in the steps after it: the same order with the fix, and where the second actor is turned away.

Try the bad order for real if you can: a small script with stand-ins that answer late. Say on the page if you did not.

## 3. Points to make

- **Which fix, and why this one**: an atomic statement, a unique index, a version number, no await in the gap, a check after the wait, or a lock. Name one that was not chosen, and why.
- A second check does not close the gap, and a delay only makes the bug rarer.
- A fix in memory covers one process. With two servers, the database has to enforce the rule.
- Say what remains: a crash between two writes needs a transaction.

## Finish

Validate the page and tell the user where it is, as the guide describes.
