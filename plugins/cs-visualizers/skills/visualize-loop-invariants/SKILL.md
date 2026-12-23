---
name: visualize-loop-invariants
description: Use when the user asks to visualize or explain why a loop you wrote or changed is correct, or where a wrong loop goes wrong, for example "how do we know this loop is right?", "what is the invariant of the partition you added?" or "why is this off by one?". Produces a self-contained HTML page in the CS learning site's style that runs the user's real loop on a sample input and shows the one sentence that stays true after every round, or the round that breaks it. Typical for searches with two bounds, two-pointer and sliding-window loops, in-place partitioning and compaction, merges, running totals and maximums, and off-by-one fixes.
---

# Visualize: Loop invariants (algorithms)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to loop invariants. The site's lesson ("Algorithms / Loop invariants") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Loop invariants`, scenario `kind` = `"array"`.

## 1. Find the loop and its invariant

- **The result**: what must be true when the loop ends. Take it from the return value and the caller.
- **The invariant**: that result, weakened until it is also true halfway. Usually "all items" becomes "the first `i` items", or "everything before `lo` … and everything after `hi` …". It must mention the loop variables.
- **The variant**: the whole number that gets smaller every round (`hi - lo`, items left). It shows that the loop ends.

Then check the three parts against the real code, line by line:

| Part | Question | Usual mistake |
| --- | --- | --- |
| Start | Is it true before the first round? | An empty list, a bound that starts one off |
| Keep | If it is true before a round, is it true after? | `mid` kept or dropped on the wrong side, an early `continue` |
| Finish | Does it give the result once the loop's condition is false? | `<` where `<=` is needed, an invariant that is true but too weak |

Say plainly if you wrote the invariant and the code does not state it. If a part fails, you have found a bug: show it (outline B).

## 2. Scenario outline (8 to 14 steps)

Use 6 to 12 items from the user's domain. Items keep their `id`. Put the bounds in `pointers` (join labels that share an index, such as `lo·hi`).

**A. The loop is right.**

1. Before the first round: state the invariant in the lead sentence of the page, and say here why it holds at the start.
2. Two steps per round. First what the round looks at (`focus`), and if the invariant is false for a moment, say so. Then the state after the round: say the invariant again with the current values. Use `range` for the part it speaks about, or marks for what it has proved (`settled` for one side, `accent` for the other).
3. The end: put the reason the loop stopped into the invariant and read off the result. Say that the argument did not depend on the numbers.

**B. The loop is wrong.** Check the invariant after every round. At the round that breaks it, mark the offending item `change` and point `line` at the line that just ran. Then show what the code returns next to the right answer, and the fix. If some inputs give a right answer by luck, name one: that is why a test can miss it.

## 3. Points to make

- **It only has to hold between rounds.** Inside a round it can be false for a moment.
- **Ending is a separate question.** The invariant says the answer is right if the loop ends; the variant says that it ends.
- **True is not enough.** The invariant must be strong enough to give the result at the end.
- **Leave it in the code**: suggest a one-line comment above the loop, and an `assert` in tests where it is cheap to check. Do not edit the user's code unless they ask.

## Finish

Validate the page and tell the user where it is, as the guide describes.
