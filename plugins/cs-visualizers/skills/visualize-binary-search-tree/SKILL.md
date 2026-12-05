---
name: visualize-binary-search-tree
description: Use when the user asks to visualize, animate or explain step by step how a binary search tree works in code you wrote or changed, for example "show me how the search tree you added finds a key", "animate the insert", or "walk me through deleting a node with two children". Produces a self-contained HTML page in the CS learning site's style that draws the tree and plays search, insert or delete (leaf, one child, two children with the successor) with the user's real keys and lines. Typical for sorted maps and sets, ordered indexes, range queries, interval or event lookups, and hand-written or self-balancing trees (AVL, red-black, treap).
---

# Visualize: Binary search tree (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a binary search tree. The site's lesson ("Data Structures / Binary search tree") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Binary search tree`, scenario `kind` = `"binary-tree"`.

## 1. Confirm it is really a binary search tree

Look for all of these:

- A **node with a key** (or a key and a value) and **two links**, `left` and `right`.
- A **comparison that picks the side**: `key < node.key ? node.left : node.right`, or a comparator such as `compareTo` or `cmp`.
- A **search** loop or recursion that goes down one side per step, and an **insert** that walks the same way and attaches a new leaf where it falls off.
- Often a **delete** with the three cases (no child, one child, two children with a successor or predecessor), and sometimes in-order iteration, `min`, `max`, `floor`, `ceiling` or range queries.

It is probably something else when:

- there is no ordering rule and the code walks every node: that is a plain **binary tree** (use `visualize-binary-tree`),
- the tree is stored in an array and only the root is ever read: that is a **heap** (use `visualize-heap`),
- the code calls a library map (`TreeMap`, `std::map`, `SortedDictionary`, `BTreeMap`): use this skill to show what the lookup does, and say in the lead sentence that the library keeps the tree balanced.

If the code rotates nodes after inserts or deletes (`rotateLeft`, `rotateRight`, colours, heights, balance factors), it is a self-balancing tree. Show the search or insert path as here, and say in the lead sentence that the rebalancing is not drawn.

## 2. Pick the sample tree

Use the user's real keys, at most 11 nodes and labels of at most 3 characters. Pick the operation the user asked about (search, insert or delete) and a tree that shows every case the code handles: for delete, a leaf, a node with one child, and a node with two children whose successor is a leaf. Build the shape as inserting the keys in some order would, and say in the lead sentence that the tree is a sample. In `children` write `[left, right]` with `null` for an empty side, so a missing left child stays a gap on the left.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Key | The field compared, and the comparator if there is one |
| Root | The field that holds the top node |
| Search | The loop or recursion that picks left or right, and its two exits (found, fell off) |
| Insert | Where the new node is attached, and what happens to a duplicate key |
| Delete | The three cases, and whether it uses the successor (smallest on the right) or the predecessor (largest on the left) |
| Balancing | Rotations or recolouring, if any |

## 4. Scenario outline

8 to 14 steps for one operation. Describe the **whole final tree** once as the nodes; keys not inserted yet go in `hidden`. Use `strip` and `visited` for the **path** of a search (`"Path"`) or for the keys in **in-order** (`"In order"`), which shows that the tree keeps them sorted.

- **Search**: one step per comparison. The path so far `accent`, the node being compared `focus`, and the caption names the side and what is ruled out. Found: the node `settled`. Not found: say where it fell off.
- **Insert**: one step per key (or per comparison for the one key the user asked about). The path `accent`, the new node leaving `hidden` and marked `change`, and the caption lists the turns (smaller than 8, go left; larger than 4, go right).
- **Delete**: one step to find the node (path `focus`), then the case:
  - a leaf: it joins `hidden`,
  - one child: the child moves up. Places in the picture never move, so draw this honestly only when the child is a leaf: give the deleted node's place the child's key with **`labels`** and hide the child's old place. For a child with its own subtree, describe the relink in the caption and keep the shape as it is,
  - two children: mark the successor walk (one right, then left as far as possible) `change`, then copy its key into the node with **`labels`**, then hide the successor's old place.
- The payoff: the in-order strip still sorted, and how many nodes each operation touched (one per level).

Point each step's `line` at the comparison, the step to a child, the attach, and each delete case.

## 5. What to say about the code

Name the real node class, its key field and the comparator. Say what happens to a **duplicate** key (ignored, replaced, counted, or sent to one side). Say whether delete uses the successor or the predecessor. If the code is recursive, say that each call returns the new root of its subtree.

## 6. Cost to mention

Every operation costs the **height**: O(log n) while the tree is balanced, O(n) when keys arrived sorted and it became a chain. Say whether this code balances itself; if it does not and the keys come from ids, timestamps or other sorted sources, that is the main risk to name. In-order iteration is O(n). A hash map is faster for exact lookups but cannot answer ordered or range questions.

## 7. Finish

Validate the page and tell the user where it is, as the guide describes.
