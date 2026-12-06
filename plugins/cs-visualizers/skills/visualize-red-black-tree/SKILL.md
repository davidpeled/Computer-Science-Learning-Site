---
name: visualize-red-black-tree
description: Use when the user asks to visualize, animate or explain how a red-black tree keeps itself balanced in code you wrote or changed, for example "show me how the ordered map you added rebalances", "animate the recolors and rotations in this insert" or "why does this node turn black here". Produces a self-contained HTML page in the CS learning site's style that draws the tree with each node's color and plays inserts, a recolor, a single rotation and a double rotation with the user's real keys and lines. Typical for hand-written sorted maps and sets, interval or order-statistic trees, schedulers and indexes built on a red-black tree, and any code with a color bit, an uncle check and rotateLeft / rotateRight.
---

# Visualize: Red-black tree (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a red-black tree. The site's lesson ("Data Structures / Red-black tree") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Red-black tree`, scenario `kind` = `"binary-tree"`, with `labels` for the keys and `badges` for the colors.

## 1. Confirm it is really a red-black tree

Look for all of these:

- a **binary search tree**: smaller keys left, larger keys right,
- a **color** in every node (`red: boolean`, `color: RED | BLACK`, or a bit packed into a pointer), with new nodes created **red**,
- an insert fix-up loop that runs **while the parent is red** and looks at the **uncle** (the parent's sibling),
- **recoloring** (parent and uncle black, grandparent red) and **rotations**, and a final line that paints the root black.

It is probably something else when:

- nodes store a height or a balance factor instead of a color: that is an AVL tree (use `visualize-avl-tree`),
- only left children can be red and the fix is three tiny rules (rotate left, rotate right, flip colors): that is a **left-leaning** red-black tree; the same picture works, but use the code's own three rules as the cases and say so in the lead sentence,
- nodes hold up to three keys and split when full: that is a 2-3-4 tree (a red-black tree is its binary encoding; mention it if the user asks why),
- the code only calls a library map (`TreeMap`, `std::map`, `SortedDictionary`): draw the idea once and say the balancing is the library's.

## 2. Pick the sample

Draw **at most 11 places** and keys of at most 3 characters. Choose 5 to 7 of the user's real keys (or keys of the same kind) in an order that triggers **all three cases**: a straight-line rotation, a red-uncle recolor, and a bend (double rotation). The lesson's order, 10, 20, 30, 15, 25, 27, does it in six inserts. Run the user's own insert (or trace it line by line) to get every intermediate tree and every color. Never guess which case fires.

The kit's tree shape is fixed, so draw **places, not nodes**: number them like an array-shaped tree (root 1, children of i at 2i and 2i + 1), list only the places the run ever uses, and give each step the key in each place with `labels` and the empty places in `hidden`. A rotation then shows as keys changing places, and the in-order layout keeps keys sorted left to right in every step. Label each place with its number in the shape (the kit needs a label); every step's `labels` overrides it for every filled place, so the numbers never show.

**The node's color is a badge, not a mark.** Write `red` or `black` under every node. Never use a mark to mean "red": the marks keep their shared meaning (below), and a page that paints red nodes with `focus` or `change` teaches the wrong thing.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Node | Key, left, right, parent (usually), and the color |
| Plain insert | The search-tree walk that hangs the new red node under a leaf |
| Fix-up loop | `while (parent is red)`: two reds in a row is the only rule an insert can break |
| Uncle check | The parent's sibling, and a `direction` or `isLeft` flag that picks the mirror case |
| Recolor | Parent and uncle black, grandparent red, then the loop moves up two levels |
| Rotation | `rotateLeft` / `rotateRight`: the child moves up, its inner subtree changes hands, parent pointers are fixed |
| Root rule | The last line that paints the root black |

## 4. Scenario outline

9 to 12 steps. Badges show each node's color. Colors: `change` = the new key, `focus` = the red parent of a red node (the clash), `accent` = the keys a recolor or rotation touches, `settled` = every rule holds.

1. The first insert: a red root painted black. Say what the badge means and that new nodes start red.
2. An insert under a black parent: nothing to fix.
3. A clash with a black (or empty) uncle in a straight line: the parent marked `focus`. Say that an empty spot counts as black.
4. The rotation at the grandparent and the color swap, three keys `accent`. Point at the rotation's lines.
5. A clash with a **red uncle**.
6. The recolor: parent, uncle and grandparent `accent`, no keys move. Say that the check repeats two levels up if needed.
7. If the recolor reached the root, the root painted black again.
8. A clash with a black uncle and a **bend**.
9. The first half of the double rotation: the bend straightened.
10. The second half: the rotation at the grandparent and the color swap.
11. The payoff: every node `settled`, the black count on every path from the root named, and the height compared with the chain a plain search tree would build from the same keys.

If the code also has a delete fix-up, add at most two steps for it and say that delete has more cases (the "double black") but still at most three rotations.

## 5. Trade-offs to cover

- Gains: search, insert and delete are O(log n) in the worst case; an insert makes at most two rotations and a delete at most three, so writes are cheap; one bit per node; the keys stay sorted, so range queries and "next key after x" stay cheap.
- Costs: up to about twice as tall as a perfect tree (an AVL tree is shorter, so its lookups are a little faster); the delete fix-up is notoriously fiddly; parent pointers cost memory and must be kept right in every rotation.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
