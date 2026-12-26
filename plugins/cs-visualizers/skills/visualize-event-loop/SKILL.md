---
name: visualize-event-loop
description: Use when the user asks to visualize or explain in which order async code you wrote or changed runs, for example "why does this log before that?", "what happens at this await?", "are these requests sent in parallel or one by one?" or "why does the page freeze here?". Produces a self-contained HTML page in the CS learning site's style that plays the user's real lines on the call stack, the microtask and task lines and the console, or draws their requests on a time line. Typical for async/await, promises, setTimeout, Promise.all, awaits inside a loop, React effects that fetch, Node.js handlers and Python asyncio.
---

# Visualize: The event loop and async/await (concurrency)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the event loop. The site's lesson ("Concurrency / The event loop and async/await") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `100`, `{{FIELD_NAME}}` = `Concurrency`, `{{CONCEPT_NAME}}` = `The event loop and async/await`, scenario `kind` = `"trace"`.

## 1. Find what runs, what waits and who starts it

- **The entry**: the click handler, the request handler, the script or effect that starts everything.
- **The awaits**: at each one, note what is being waited for (network, timer, file, or a promise that is already done). Code between two awaits is one piece that nobody can interrupt.
- **The callbacks**: `then`, `queueMicrotask` and the rest of an async function are microtasks. Timers, clicks, messages and network events are tasks. Node.js also runs `process.nextTick` before promise callbacks.
- **What needs what**: for each request, does it use the answer of an earlier one? If not, it can start at the same time.
- **Work that keeps the thread**: long loops, `JSON.parse` of something big, `readFileSync`.

It is something else when the order changes the result (`visualize-race-conditions`), or when the point is a limit on how many run together (`visualize-semaphores`).

## 2. Scenario outline

**The order of lines** (6 to 12 steps). A vertical `stack` ("Call stack"), a `table` with the rows "Microtasks" and "Tasks", and an `output` ("Console" or "What happened"). `line` points at the line that runs.

1. The entry on the stack.
2. One step for each line that prints, starts a timer or adds a callback. What it adds is `change`.
3. The stack is empty: the loop chooses. Microtasks first, all of them, then one task.
4. The real order as the `verdict`.

**One by one or together** (6 to 8 steps). A `table` with one row per request and one column per stretch of time. First the code as it is, then the other way, with both totals in the `verdict`. Use measured times if there are any, and otherwise say that the times are examples.

Run the code, or a small copy of it, and check that the order on the page is the real one.

## 3. Points to make

- `await` stops the function, not the thread. Name what gets a turn meanwhile in the user's program.
- A request starts when the function is called, not when it is awaited.
- `async` does not make heavy work lighter. If something keeps the thread busy, say for how long and who has to wait.
- With `Promise.all`, one failure rejects at once while the others go on. Say whether the user's code can live with that.
- If two awaits could run together but the code is clear and fast enough as it is, say so.

## Finish

Validate the page and tell the user where it is, as the guide describes.
