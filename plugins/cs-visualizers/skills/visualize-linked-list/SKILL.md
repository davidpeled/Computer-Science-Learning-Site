---
name: visualize-linked-list
description: Use when the user asks to visualize, diagram, animate or explain how a linked list works in code you wrote or changed, for example "show me how the linked list you added works", "animate the insert and remove", or "why is removing a node cheap but finding one slow". Produces a self-contained HTML page in the CS learning site's style that draws the nodes and their next links and plays a find, an insert and a remove with the user's real classes and lines. Typical for singly or doubly linked lists, node-based stacks and queues, LRU caches, undo history, free lists, and any class with a `next` field pointing at its own type.
---

# Visualize: Linked list (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a linked list. The site's lesson ("Data Structures / Linked list") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Linked list`, scenario `kind` = `"diagram"` (nodes are `object` boxes, a `next` link is a `uses` edge).

## 1. Confirm it is really a linked list

Look for all of these:

- A **node type with a field pointing at another node of the same type** (`next`, and maybe `prev`).
- A **handle to the start**: `head` (and maybe `tail`).
- Operations that **change links instead of moving items**.

It is probably something else when:

- the node has several child links: that is a tree, use `visualize-tree` or `visualize-binary-tree`,
- the links can form loops or many-to-many connections: that is a graph (use `visualize-graph`),
- it is an array or `ArrayList`: items sit side by side with no per-item link.

A node-based stack or queue is a linked list wearing a stricter interface: say so in the lead sentence and use `visualize-stack` or `visualize-queue` if the interface is the point.

## 2. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Node | The class holding a value and `next` (and `prev` if doubly linked) |
| Head (and tail) | The field the list keeps to its first (and last) node |
| End marker | `null`, `None`, or a sentinel node |
| Walk | The loop that follows `next` until a value matches or the end is reached |
| Relink | The one or two assignments that make an insert or a remove: where they happen and which node they need in hand |

## 3. Scenario outline

6 to 12 steps, one `diagram` scenario. Use the user's real values as labels, at most 5 nodes in a row plus the end marker, `head` as a `client` node, and one extra node placed below the row for the inserted one. Put every link the story ever needs in `edges` up front; hide the node that does not exist yet with `hidden`, and draw a link that is not live yet `dim`.

1. The list as it is: head, the nodes, the end marker. Name the node class and its link fields.
2. A walk to the target (`find`, `get(i)`): one step per hop, visited nodes `settled`, the current one `focus`. The point is that there is no shortcut.
3. The payoff of the walk: found it, and say it cost one hop per node (O(n)).
4. Insert: create the new node and point it at what the previous node pointed at (the new link `change`, the old link still live). This order matters: say why.
5. Then point the previous node at the new one (old link `dim`). Say that only two links changed.
6. Remove: find the node before the target, then set its link to skip the target. The skipped node becomes `hidden`, and say what happens to it (garbage collected, freed, or leaked in a language without a collector).
7. If the code is doubly linked, one step for the `prev` links being fixed too. If it keeps a `tail`, one step for updating it at the ends.
8. The final list, everything `settled`, and the cost split: relinking is O(1), reaching the node is O(n).

## 4. What to say about the code

Name the real node class and its fields. Say which node each operation needs in hand (usually the **previous** one, for a singly linked list) and where the code gets it. Point out the order of assignments that keeps the rest of the list reachable, and any edge cases the code handles: an empty list, the head, the tail.

## 5. Trade-offs to cover

- Gains: insert and remove at a known node are O(1) with no shifting; the list grows one node at a time with no resize.
- Costs: no random access, finding anything is O(n); each node pays for its link(s) and its own allocation; poor cache locality compared with an array; a singly linked list cannot go backwards.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
