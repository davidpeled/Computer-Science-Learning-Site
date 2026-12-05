---
name: visualize-tree
description: Use when the user asks to visualize, animate or explain step by step how a tree works in code you wrote or changed, for example "show me how the category tree you built works", "animate how the folder structure is walked", or "visualize the component hierarchy". Produces a self-contained HTML page in the CS learning site's style that builds the tree level by level and walks it with the user's real classes and lines. Typical for file and folder structures, nested menus and categories, org charts, comment threads, DOM and component trees, nested JSON or config, routes, and any node that holds a list of child nodes of its own type.
---

# Visualize: Tree (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a tree. The site's lesson ("Data Structures / Tree") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Tree`, scenario `kind` = `"tree"`. If every node has at most two children and left and right mean something, use `visualize-binary-tree` instead.

## 1. Confirm it is really a tree

Look for all of these:

- A **node type that contains a list of nodes of the same type** (`children: Node[]`, `subfolders`, `replies`, `items` that can hold more items), or ids with a `parentId` that point to one parent.
- **One root**: a single node that nothing else contains.
- **One parent per node**: nothing is contained twice.
- Code that **walks it**, usually a recursive function, or a loop with an explicit stack or queue.

It is probably something else when:

- a node can have several parents or cycles back to an ancestor: that is a **graph** (use `visualize-graph`),
- every node has at most one child: it is a **linked list**,
- nodes have at most two children and left versus right matters (ordering, comparison, an expression): use `visualize-binary-tree`.

A `parentId` column in a table or a flat array of `{ id, parentId }` rows is a tree stored flat. Draw the tree it describes and say in the lead sentence that the code keeps it flat.

## 2. Pick the sample tree

Use the user's real names for the labels: folder names, category names, component names. At most 16 nodes, at most 7 leaves, labels of at most 6 characters (shorten with an initial or a short word and say what it stands for in a caption). If the real tree is bigger, draw one branch that shows every kind of node (the root, an inner node, a leaf, one deep path) and say what you left out. Write the whole tree once in `nodes`, **root first**.

## 3. Roles to look for

Use them in the "What changed in your code" table, named after the user's real code.

| Role | What to look for in the code |
| --- | --- |
| Root | The variable or entry point that holds the top node |
| Children | The field that lists a node's contained nodes |
| Leaf | The check or the case where the list is empty |
| Subtree | The recursive call that handles one child as if it were the whole tree |
| Path or walk | The function that goes down from the root, or visits every node |

## 4. Scenario outline

8 to 12 steps. Build the tree with `hidden`, then use it:

1. The root alone: the one node nothing else contains. Mark it `accent`.
2. Add the root's children (`change`, the rest hidden). Name them siblings.
3. Add the next level, and the one after, until the whole sample is drawn. Point `line` at the real code that creates them.
4. One parent with its children marked (`focus` parent, `accent` children).
5. The leaves, marked `settled` with the badge `leaf`, pointing at the check for an empty list.
6. One subtree kept and the rest `dim`: it is a smaller tree of its own, which is why the code is recursive.
7. What the user's code actually does with the tree: a walk, a search, a path, a render. Use `visited` with a `strip` title (`"Path"`, `"Visited"`) and `focus`/`change`/`settled`/`accent` as the guide explains.
8. The payoff: the one path from the root to the node the code looks for, or the total the walk computed.

Badges with depth or height are worth one step each if the code uses them (`"0"`, `"1"`, `"2"`). Say in the caption what the number means.

## 5. What to say about the code

Name the real node type and the field that holds the children. Say what the hierarchy **means** here: contains, reports to, replies to, renders. Say what is the same at every level (the recursive function handles a leaf and a big subtree with one rule).

## 6. Cost to mention

Walking down to one node costs its depth. Visiting every node is O(n). Searching for a value with no ordering rule means visiting all of them, unless the code keeps an index (a map from id to node). Say what happens with a very deep tree if the code recurses (stack overflow) and with a node that is added to two parents (the tree rule breaks).

## 7. Finish

Validate the page and tell the user where it is, as the guide describes.
