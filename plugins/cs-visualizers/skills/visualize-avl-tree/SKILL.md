---
name: visualize-avl-tree
description: Use when the user asks to visualize, animate or explain how an AVL tree, or another self-balancing search tree, keeps itself balanced in code you wrote or changed, for example "show me how the ordered index you added rebalances", "animate the rotations in this insert" or "why does this tree rotate here". Produces a self-contained HTML page in the CS learning site's style that draws the tree with each node's balance and plays inserts, single rotations and a double rotation with the user's real keys and lines. Typical for hand-written sorted maps and sets, in-memory indexes, interval or order-statistic trees built on an AVL tree, and any code with rotateLeft and rotateRight.
---

# Visualize: AVL tree (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to an AVL tree. The site's lesson ("Data Structures / AVL tree") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `AVL tree`, scenario `kind` = `"binary-tree"`, with `labels` for the keys and `badges` for the balances.

## 1. Confirm it is really an AVL tree

Look for all of these:

- a **binary search tree**: smaller keys left, larger keys right,
- a **height** (or a balance factor) stored in every node and updated on the way back up after an insert or delete,
- a check that the two sides differ by **more than one** (`balance > 1`, `< -1`, or a stored factor of ±2),
- **rotations** (`rotateLeft`, `rotateRight`, `rotateLL`, `rotateRL` or swaps of `left` and `right` pointers), including a double rotation for the bent case.

It is probably something else when:

- nodes have a **color** and the fix recolors before it rotates: that is a red-black tree; the same picture works (show the color in the badge instead of the balance), but say so and use the code's own cases,
- there are no rotations and nothing tracks height: that is a plain binary search tree (use `visualize-binary-search-tree`),
- nodes hold many keys and split when full: that is a B-tree,
- the code only calls a library sorted map: draw the idea once and say the balancing is the library's.

## 2. Pick the sample

Draw **at most 11 places** and keys of at most 3 characters. Choose 5 to 7 of the user's real keys (or keys of the same kind) in an order that triggers **one single rotation and one double rotation**; nearly sorted input does it, for example 10, 20, 30, 40, 50, 35. Run the user's own insert (or trace it line by line) to get every intermediate tree. Never guess which case fires.

The kit's tree shape is fixed, so draw **places, not nodes**: number them like an array-shaped tree (root 1, children of i at 2i and 2i + 1), list only the places the run ever uses, and give each step the key in each place with `labels` and the empty places in `hidden`. A rotation then shows as keys changing places, and the in-order layout keeps keys sorted left to right in every step. Label each place with its number in the shape (the kit needs a label); every step's `labels` overrides it for every filled place, so the numbers never show.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Node | Key, left, right, and the stored height or balance |
| Height update | The `1 + max(height(left), height(right))` line, run after every change below a node |
| Balance check | Where the code compares the two heights and picks a case |
| Single rotation | `rotateLeft` / `rotateRight`: the child moves up, its inner subtree changes hands |
| Double rotation | Rotating the child first, then the node: the left-right and right-left cases |
| Entry point | The public insert or delete that returns the possibly new root |

## 4. Scenario outline

8 to 12 steps. Badges show each node's balance (`+1`, `0`, `-2`), and the caption says which sign means which side is taller in the user's code. Colors: `change` = the new key, `focus` = a node out of balance, `accent` = the keys a rotation moves, `settled` = balanced again.

1. The first insert: one root. Say what the badge means.
2. An insert that leans but stays legal (balance ±1).
3. An insert that breaks the rule in a straight line: the lowest node at ±2 marked `focus`. Point at the balance check.
4. The single rotation: the three keys `accent`, the subtree one level shorter. Point at the rotation's lines.
5. If the sample has one, a second straight-line case lower in the tree, to show only the lowest unbalanced node is fixed.
6. An insert that breaks the rule with a **bend** (right then left, or left then right).
7. The first half of the double rotation: the child rotated, the bend straightened.
8. The second half: the node rotated, the subtree balanced.
9. The payoff: every balance −1, 0 or +1, the height compared with the chain a plain search tree would build from the same keys.

If the code also rebalances on delete, add one delete step and say that a delete may need fixes at several levels on the way up.

## 5. Trade-offs to cover

- Gains: search, insert and delete are O(log n) in the worst case, whatever order keys arrive in; the tree stays sorted, so range queries and "next key after x" stay cheap; a rotation is O(1).
- Costs: a height or balance in every node; more code than a plain search tree, with mirror-image cases that are easy to get wrong; more rotations on inserts and deletes than a red-black tree, which is why libraries often prefer red-black trees for write-heavy maps.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
