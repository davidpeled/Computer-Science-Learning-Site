---
name: visualize-stack
description: Use when the user asks to visualize, animate or explain step by step how a stack works in code you wrote or changed, for example "show me how the undo stack you added works", "animate the push and pop", or "visualize the call stack of this recursion". Produces a self-contained HTML page in the CS learning site's style that plays items going onto and coming off a pile of pancakes, tied to the user's real code. Typical for undo and redo history, back navigation, expression and bracket matching, depth-first search with an explicit stack, parsers, and any array used with push and pop at the same end.
---

# Visualize: Stack (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a stack. The site's lesson ("Data Structures / Stack") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Stack`, scenario `kind` = `"stack"`.

## 1. Confirm it is really a stack

Look for all of these:

- A collection where **items are added and removed at the same end** (`push` and `pop` on an array, `append` and `pop` on a Python list, `addFirst` and `removeFirst` on a deque, `Stack<T>`).
- A **`pop` that returns the newest item**, so the order of leaving is the reverse of the order of arriving.
- Optionally a **`peek`** or `top` that reads the newest item without removing it.

It is probably something else when:

- items are added at one end and removed at the other (`push` and `shift`): that is a **queue**, use `visualize-queue`,
- items leave by priority and not by arrival: that is a **priority queue** or heap (use `visualize-heap`),
- the code reads or removes items from the middle or by index: it is a list, and only the part that uses the end like a stack is a stack.

Language forms count: the **call stack** (recursion depth), a history array that only uses `push` and `pop`, and an explicit stack replacing recursion in depth-first search. If the stack is implicit (recursion), draw each pending call as a pancake and say so in the lead sentence.

## 2. Pick the sample run

Use 4 to 8 items (at most 8), and 8 to 10 steps. Use the user's real values: edit names, page URLs, brackets, node names. A short label of one to three characters goes on each pancake, so say in the captions what each label stands for. The run should contain at least two pushes in a row, one `peek` if the code has one, two pops in a row (to show the reverse order), and one more push after a pop. If the code can pop from an empty stack, mention what it does (return `undefined`, throw) in the last step or the lead sentence.

## 3. Record the run

Every item is in exactly one place in each step: `waiting` (not pushed yet, the next one to push first), `items` (the stack, **bottom first**, so the last one is the top) or `done` (popped, in the order they came off). Keep item `id`s the same and move an item by taking it out of one list and putting it in another.

1. The starting state: everything in `waiting`, an empty stack. Point `line` at the declaration of the stack.
2. One step per `push`: the new item goes to the end of `items`, marked `change`. Point `line` at the call and at the line of the real push.
3. One step per `peek`: nothing moves, the top item is marked `focus`.
4. One step per `pop`: the last item moves to `done`, marked `change`. The caption says which item came off and that it was the newest.
5. One push after the pops, to show that new items land where the popped one was.
6. The payoff: the oldest item is still at the bottom and cannot be reached until everything above it is gone. Mark the item the code cares about `accent`.

## 4. What to say about the code

Name the real class or variable that holds the stack and what each item is (an edit, a page, an open bracket, a stack frame). Say what the last-in-first-out order is **for** in this code: Undo must reverse the newest edit first, Back must return to the last page, a closing bracket must match the latest opening one.

## 5. Cost to mention

Push, pop and peek are all O(1), since they only touch the top. Reaching or searching an item in the middle is not what a stack is for (O(n)). Say what happens when the stack is empty or has a limit (a call stack overflows, a bounded history drops its oldest edit).

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
