---
name: visualize-proof-by-induction
description: Use when the user asks to visualize or explain why recursive code you wrote or changed is right for every input, for example "why does this recursive function always work?", "show me the base case and the step in the tree walk you added" or "prove that this fold gives the right total". Produces a self-contained HTML page in the CS learning site's style that proves a claim about the user's real function case by case, the smallest input first and each larger one from the smaller ones. Typical for recursion over numbers, lists, trees, JSON or syntax trees, folds and reducers, and code that relies on a property of a recursive data type.
---

# Visualize: Proof by induction (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to proof by induction. The site's lesson ("Logic / Proof by induction") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Proof by induction`, scenario `kind` = `"tree"` (or `"binary-tree"`) for recursion over a structure, `"truth-table"` for recursion over a number or a list length.

## 1. Find the claim, the base case and the step

- **The claim**: one sentence that is true of the function's result for *every* input ("`count` returns one more leaf than inner nodes", "`total` is the sum of all line items"). Take it from the name, the doc comment, the tests or the caller. If the code does not say, state the claim you chose.
- **The base case**: the branch that returns without calling itself (`if (!node)`, `n === 0`, an empty list).
- **The step**: the line that combines the results of the recursive calls. Check that it is right *assuming* those results satisfy the claim.
- **Getting smaller**: why each call is on a smaller input. If one is not, say so: the proof fails, and the code may never end.

Which kind it is: **ordinary** (uses the case n − 1), **strong** (uses any smaller case, as in divide and conquer), **structural** (uses the parts of a tree, list or expression).

## 2. Scenario outline (6 to 14 steps)

**Over a structure (tree).** Use a small sample input of the user's own type, at most 16 nodes. Visit children before parents, `strip` = `"Proved"`.

1. The claim in words and the whole tree, unmarked.
2. One step per node: `focus` on the node, `accent` on its parts, whose claims are used. A leaf is the base case: checked directly. An inner node: say what the parts give and why combining them keeps the claim. Put the computed value in a badge (at most 8 characters). Proved nodes are `settled`.
3. The payoff: the argument never looked at the shape of the parts, so it holds for every input.

**Over a number or a length (truth-table).** One row per n from the smallest, 4 to 7 rows; columns for n, what this step adds, the result, the expected result, and the claim (T or F); a note column `"Why"` with `"base case"` and `"from P(2)"`. The row being proved is `focus`, the row it uses is `accent`. End with the general step in letters.

If the code is **wrong**, stop at the first case that fails, mark it `change`, and name the line.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Base case | An early `return` with no recursive call |
| Induction hypothesis | The value returned by a recursive call, trusted and used |
| Step | The expression that joins those values |
| Smaller input | `n - 1`, `node.left`, `rest`, half of a range |

## 4. Points to make

- **Examples are not a proof.** The rows or the sample tree only show the argument; the step is what covers every input.
- **Trusting the recursive call is not circular.** The step proves "if the parts are right, the whole is", and the base case starts the chain.
- **A claim can be too weak.** If the step does not go through, prove more: a stronger claim gives the step more to use. That is often why a recursive helper returns two values.
- **Common gaps**: an empty input not covered, a step that fails on the first case after the base, a call that does not get smaller.

## Finish

Validate the page and tell the user where it is, as the guide describes.
