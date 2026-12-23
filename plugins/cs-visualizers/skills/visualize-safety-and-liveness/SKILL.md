---
name: visualize-safety-and-liveness
description: Use when the user asks to visualize or explain what code you wrote or changed promises about its runs: that something bad never happens, or that something good always happens in the end, for example "can a request wait forever here?", "is this lock fair?", "show me how this can starve or deadlock" or "what do these TLA+ properties mean?". Produces a self-contained HTML page in the CS learning site's style that draws the states of the user's real code and shows the run that breaks each promise: a path to a bad state, or a loop that goes round forever. Typical for locks and queues, retries and timeouts, schedulers, polling loops, starvation, deadlock and livelock, and temporal properties in a specification.
---

# Visualize: Safety and liveness (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to safety and liveness. The site's lesson ("Formal Verification / Safety and liveness") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Safety and liveness`, scenario `kind` = `"automaton"`.

## 1. Find the promises

- **Write each promise as one sentence**, then sort it:
  - **Safety**, "never": if it is broken, there is a moment when it breaks, and a finite log shows it. Two holders of one lock, a negative balance, an answer before the question.
  - **Liveness**, "in the end": no finite log can break it, because the good thing could still come. Every request is answered, every waiting worker gets a turn, the retry stops.
- **"Within 5 seconds" is safety**: after 5 seconds you can point at the failure. Timeouts turn liveness into safety, which is why logs and alerts can check them.
- **The states and moves** of the code, as small as the real steps, with who is waiting in each state.
- **What could go round forever**: an actor that takes the lock again and again, a retry that always fails, two sides that keep backing off for each other. Also look for a state with no way out (deadlock).
- **What the code assumes about fairness**: that the scheduler runs everybody, that the network lets some message through. Write it down, because liveness almost always needs it.

It is probably something else when the promise mixes several "always" and "until" (`visualize-temporal-logic`), or when only a bad state is looked for (`visualize-transition-systems`).

## 2. Scenario outline (6 to 12 steps)

One picture of the reachable states (at most 12 states, 22 arrows), with the actor that moves on each arrow.

1. The picture and the two promises, in words.
2. **Safety**: walk through the states, or the ones that matter, and check the rule in each. End with "no bad state", or with the path to one.
3. **Liveness**: mark the states where somebody waits `accent`. Ask whether you can keep moving for ever and stay among them.
4. If there is such a loop, walk to it, mark its states and arrows `change`, and go round it twice on the `tape` (label `"Run"`), so that the reader sees it repeat. `result`: `"accepted": false`, `"Never ends"`.
5. Say whether the loop is **fair**. If it needs the scheduler to ignore somebody who could move all the time, it is not a real bug under a fair scheduler.
6. After a fix: the same question, and the arrow that now leaves every loop, `settled`.

## 3. Points to make

- **A lock can keep the first promise and break the second.** A program that does nothing is perfectly safe, so one promise without the other says little.
- **The evidence has a different shape**: a path for safety, a path and a loop (a lasso) for liveness.
- **Fairness is an assumption.** Name the smallest one that is enough, and say who provides it in the user's system.
- **What costs what**: a fair lock or a ticket queue removes starvation and is often slower.

## Finish

Validate the page and tell the user where it is, as the guide describes.
