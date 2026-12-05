---
name: visualize-queue
description: Use when the user asks to visualize, animate or explain step by step how a queue works in code you wrote or changed, for example "show me how the job queue you added works", "animate enqueue and dequeue", or "visualize the order messages are processed in". Produces a self-contained HTML page in the CS learning site's style that plays people joining the back of a line and being served at the front, tied to the user's real code. Typical for task and job queues, print or email queues, message and event queues, buffers and rate limiters, breadth-first search, and any array used with push and shift.
---

# Visualize: Queue (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a queue. The site's lesson ("Data Structures / Queue") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Queue`, scenario `kind` = `"queue"`.

## 1. Confirm it is really a queue

Look for all of these:

- A collection where **items are added at one end and removed at the other** (`push` and `shift` on an array, `append` and `popleft` on a Python deque, `add` and `poll` on a Java `Queue`, a channel, a linked list with head and tail).
- A **dequeue that returns the oldest item**, so the order of leaving is the order of arriving.
- Optionally a **`peek`** or `front` that reads the oldest item without removing it.

It is probably something else when:

- items are added and removed at the same end (`push` and `pop`): that is a **stack**, use `visualize-stack`,
- items leave by priority or by a key, not by arrival: that is a **priority queue** or heap (use `visualize-heap`),
- items are removed from the middle or by index: it is a list, and only the part that uses its ends like a queue is a queue.

Language forms count: a message broker topic, a task queue, an event loop's callback queue, the frontier of a breadth-first search, and a ring buffer. If the queue lives in a library or service (a broker, a job system), draw the contract the user's code relies on (items leave in the order they arrived), and say in the lead sentence that the internals are not shown.

## 2. Pick the sample run

Use 4 to 8 items (at most 8), and 8 to 10 steps. Use the user's real values: job names, message types, request ids, node names. A short label of one to three characters goes on each person, so say in the captions what each label stands for. The run should contain at least two enqueues in a row, one `peek` if the code has one, a dequeue, an enqueue after it, and a second dequeue, so that the reader sees the front change while the back keeps growing. If the code can dequeue from an empty queue, mention what it does (return `undefined`, block, throw) in the last step or the lead sentence.

## 3. Record the run

Every item is in exactly one place in each step: `waiting` (not arrived yet, the next to arrive first), `items` (the line, **front first**, so the last one is the back) or `done` (served, in the order they were served). Keep item `id`s the same and move an item by taking it out of one list and putting it in another.

1. The starting state: everything in `waiting`, an empty line. Point `line` at the declaration of the queue.
2. One step per `enqueue`: the new item goes to the end of `items`, marked `change`. Point `line` at the call and at the line of the real enqueue.
3. One step per `peek`: nothing moves, the front item is marked `focus`.
4. One step per `dequeue`: the first item moves to `done`, marked `change`. The caption says who was served and that they waited longest.
5. An enqueue after a dequeue, and a second dequeue, to show the line moving forward.
6. The payoff: the longest-waiting item is now at the front. Mark the item the code cares about `accent`.

## 4. What to say about the code

Name the real class or variable that holds the queue and what each item is (a job, a message, a request). Say what first-in-first-out order is **for** in this code: jobs must run in the order they were submitted, a slow consumer must never lose messages, no request may starve behind newer ones.

## 5. Cost to mention

Enqueue and dequeue are O(1) in a well-built queue. An array with `shift()` moves every remaining item, so dequeue is O(n): fine for short queues, but a long one wants a linked list or ring buffer. Say what happens when the queue is empty or full (return nothing, block, drop, reject), because that is where real queues differ.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
