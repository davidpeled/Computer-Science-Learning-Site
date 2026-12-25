# Concurrency

What happens when several things run at once. Three kinds of Nx projects: `shared/` (`@cs/concurrency-shared`), `field/` (`@cs/concurrency`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: Taking turns (the event loop, race conditions), Keeping others out (locks, deadlock) and Limits and queues (semaphores, producer-consumer queues)
- `field/src/field.ts`: the manifest (hue 100)

The field has no renderer of its own. Callers and shared values over time use the **trace**, who holds and waits for what uses the **diagram**, and every situation at once uses the **automaton**, all from `@cs/visualization`.

Code the lessons share:

- `domain/turns.ts`: `runTurns` gives workers their turns in an order the lesson chooses. A step is what runs between two awaits. An order that is not a whole run throws.
- `domain/jobs.ts`: `runJobs` runs jobs that take a while with a limit on how many go at once, for all of them or per key. A limit of 1 is a lock.
- `domain/time-table.ts`: `timeTable`, a trace table with one column per moment.
- `domain/source-lines.ts`: `lineOf`, so that a step finds its line in the code beside it.

`components/fact-table.tsx` has `FactTable`. `field/template/` is what `pnpm new:topic concurrency ...` copies.

Each lesson records its steps from a model it runs, and its test runs the code shown on the page and checks that both end the same way: the same order on the console, the same seat sold twice, the same transfers that hang. Classes that readers may copy (`mutex.ts`, `semaphore.ts`, `map-limit.ts`, `bounded-queue.ts`) are real files, shown with `?raw`.
