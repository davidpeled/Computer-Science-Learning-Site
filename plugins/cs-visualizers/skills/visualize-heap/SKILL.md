---
name: visualize-heap
description: Use when the user asks to visualize, animate or explain step by step how a heap or priority queue works in code you wrote or changed, for example "show me how the priority queue you added orders the jobs", "animate the sift down in pop", or "how does this heap fit in an array". Produces a self-contained HTML page in the CS learning site's style that draws the heap as a tree with its array underneath and plays push (sift up) and pop (sift down) with the user's real values and lines. Typical for job and timer schedulers, Dijkstra or A* open lists, top-k and streaming medians, merging sorted streams, event simulations, and heapsort.
---

# Visualize: Heap and priority queue (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a heap. The site's lesson ("Data Structures / Heap and priority queue") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Heap and priority queue`, scenario `kind` = `"binary-tree"`, with `"strip": "Array"`.

## 1. Confirm it is really a heap

Look for all of these:

- An **array** (or list) of items, and index arithmetic: children at `2i + 1` and `2i + 2`, parent at `(i - 1) / 2` rounded down (or `2i`, `2i + 1` and `i / 2` when the array starts at 1).
- A **push** (`insert`, `add`, `offer`, `enqueue`) that appends at the end and **sifts up** (`bubbleUp`, `heapifyUp`, `swim`) while the item beats its parent.
- A **pop** (`extract`, `poll`, `dequeue`, `removeMin`) that takes slot 0, moves the last item there and **sifts down** (`heapifyDown`, `sink`), swapping with the better child.
- A **comparison** that decides what "better" means: smaller first (min-heap), larger first (max-heap), or a comparator on a field such as `priority`, `dueAt` or `cost`.

It is probably something else when:

- the code keeps a sorted array and inserts with a search and a shift: that is a **sorted list used as a priority queue**. Say so; push is O(n) there. Draw it with the `"array"` kind instead,
- the code only calls a library (`heapq`, `PriorityQueue`, `std::priority_queue`, `container/heap`): still use this skill, draw what the library does for the user's pushes and pops, and say the library does the sifting,
- nodes have `left` and `right` pointers and an ordering of left versus right: that is a **binary search tree** (use `visualize-binary-search-tree`).

## 2. Map the code onto the roles

| Role | What to look for in the code |
| --- | --- |
| Storage | The array field, and whether index 0 or 1 is the root |
| Priority | The comparison or comparator: what makes one item come out before another |
| Push and sift up | The method that appends, and the loop that swaps with the parent |
| Pop and sift down | The method that takes the root, moves the last item up and swaps with the better child |
| Peek | Reading the root without removing it, if the code has it |
| Caller | Who pushes and pops: the scheduler, the search, the merger |

## 3. Pick the sample

Use 5 to 7 items, so the tree is at most three rows (and never more than 11 places). Use the user's real priorities as the values, shortened to 3 characters, and say in the lead sentence what they stand for (a deadline, a cost, a job's priority). Choose the order of pushes so that **one push climbs all the way to the root**, and so a pop's last item has to **sink at least one row**.

## 4. Scenario outline

Describe the **places** once as the nodes: one node per array slot, ids `s0`, `s1`, … with children `[2i + 1, 2i + 2]` (leave out slots past the capacity you show). The places never move: **values move between them**, so every step gives each filled place its value in **`labels`**. Hide the places that are empty in that step with `hidden`. List every filled place in `visited`, in index order, so the strip under the tree is the array itself. Give each filled place a badge with its index (`"[3]"`).

1. The empty heap (or the heap as the code receives it). State the rule once: every parent is smaller than (or comes before) its children.
2. **Push**: the new value appears in the next free place, marked `change`, and the caption says it keeps the tree complete.
3. **Sift up**, one step per comparison: the value moving `change`, the parent it is compared with `focus`. A swap exchanges their `labels`. When it stops, mark it `settled` and say why (the parent is smaller, or it is the root).
4. Repeat for each push. After two or three plain pushes, make the remaining ones short (one step each) unless they climb.
5. **Pop**: the root marked `accent`, with the caption saying it is the smallest. Next step: the last place disappears (add it to `hidden`) and its value is the root's new label, marked `change`.
6. **Sift down**, one step per comparison: the sinking value `change`, its children `focus`, and the swap with the **better** child. When it stops, mark it `settled` and say why.
7. The payoff: what came out, in order, and that each operation walked one path, about `log n` rows.

Point each step's `line` at the push, the parent or child arithmetic, the comparison, the swap and the return.

## 5. Cost to mention

Push and pop are O(log n): one path through a complete tree. Peek is O(1). Building from n items at once (`heapify`) is O(n). Finding or re-prioritizing an arbitrary item is O(n) unless the code keeps a map from item to index beside the heap; say so if the code does a `decreaseKey` or removes items from the middle. A heap is not stable: items with equal priority can come out in any order, so mention it if the code relies on arrival order (the usual fix is a tie-breaking counter).

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
