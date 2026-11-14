---
name: visualize-binary-tree
description: Use when the user asks to visualize, animate or explain step by step how a binary tree works in code you wrote or changed, for example "show me how the expression tree you built is evaluated", "animate the in-order traversal", or "visualize the left and right subtrees". Produces a self-contained HTML page in the CS learning site's style that draws the tree with left and right children and walks it in pre-order, in-order, post-order or level-order with the user's real classes and lines. Typical for expression trees and ASTs, binary search trees, heaps drawn as trees, Huffman trees, decision trees, tournament brackets, and any node with a left and a right field.
---

# Visualize: Binary tree (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a binary tree. The site's lesson ("Data Structures / Binary tree") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Binary tree`, scenario `kind` = `"binary-tree"`. If nodes have any number of children, use `visualize-tree` instead.

## 1. Confirm it is really a binary tree

Look for all of these:

- A **node with two links to nodes of its own type**: `left` and `right` (or `lhs` and `rhs`, `yes` and `no`, `lo` and `hi`), each either another node or null.
- **One root**, and nothing reachable from two parents.
- Usually a **recursive function** that handles a node by calling itself on `left` and on `right`.

It is probably something else when:

- the node has a list of children of any length: use `visualize-tree`,
- the links also point up or sideways in a way that makes loops: that is a **graph**,
- the tree keeps an ordering rule (smaller values left, larger right) and the lesson is about searching and inserting: still draw it as a binary tree and say which rule the code keeps, because that is what makes it a search tree.

A heap stored in an array is a complete binary tree: node `i` has its children at `2i + 1` and `2i + 2`. Draw it as a tree and say in the lead sentence that the code stores it flat.

## 2. Pick the sample tree

Use the user's real values for the labels: operators and numbers, keys, answers. At most **11 nodes** and labels of **at most 3 characters**. If the real tree is larger, draw a subtree that shows every case the code handles (a leaf, a node with two children, a node with only one) and say what you left out. In `children` write `[left, right]` and use `null` for an empty side, so a missing left child stays a gap on the left.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Root | The variable or entry point that holds the top node |
| Left and right | The two fields, and which side means what (smaller, yes, the first operand) |
| Leaf | The base case: both sides are null, or the node is a plain value |
| Empty side | The `if (!node) return` or null check that ends the recursion |
| Walk | The function that visits nodes, and where in it the real work happens: before, between or after the two recursive calls |

## 4. Pick the walk

Decide which order the code really uses and say it in the lead sentence. It depends only on **where the work happens relative to the two recursive calls**:

- **Pre-order**: work, left, right. Copying a tree, printing a structure, serializing.
- **In-order**: left, work, right. In a binary search tree this reads the keys in sorted order.
- **Post-order**: left, right, work. Evaluating an expression, deleting a tree, adding up sizes: a node needs its children finished first.
- **Level-order**: a queue, row by row. Shortest distance from the root, printing level by level.

## 5. Scenario outline

8 to 14 steps. Use `strip` (`"Visited"`) and `visited` for a walk. Marks for a walk: `focus` for the node just arrived at, `change` for the node being visited or computed, `settled` for visited nodes, `accent` for nodes still waiting (the open calls up to the current node, or the queue).

1. The whole tree, nothing marked: the root, its two sides, which side is empty. Mention the order the code uses.
2. Go down the left side with one step per node that is not yet visited (`focus`), keeping the open calls `accent`.
3. One step per visit, pointing `line` at the call or at the line where the real work happens. A leaf is usually one step: arrive and visit.
4. Back up and across to the right side.
5. A node with an empty side if the code has one, showing the null check ending the recursion.
6. If the code computes something (a value, a size, a winner), put it in `badges` (for example `"= 5"`) once the node is done, and mark the children it used `focus`.
7. The payoff: the final `visited` order, and what that order is useful for in this code.

Leave the empty-call steps out (`preorder(null)` returning at once): mention the null check in one caption instead, so the page stays short.

## 6. What to say about the code

Name the real node class and its two fields, and what left and right mean **here**. Say where in the function the work happens and why that order is the right one (the parent needs its children first, a copy needs the parent first). Say what a null side means in the code.

## 7. Cost to mention

A walk of the whole tree is O(n). The recursive walks use memory proportional to the **height**: about log n when the tree is balanced, up to n when it leans to one side (a chain), which can overflow the call stack. Level-order uses a queue as wide as the widest row. If the code has an ordering rule, searching is O(height), and what keeps the height small (balancing) is worth a sentence.

## 8. Finish

Validate the page and tell the user where it is, as the guide describes.
