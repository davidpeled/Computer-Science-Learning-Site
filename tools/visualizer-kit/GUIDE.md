# Visualization kit guide

You are making one **self-contained HTML page** that explains, in the look of the CS learning site, how a concept works **in the code you wrote or changed for this user**. The reader is a developer who wants to understand your work, so the page shows their classes, their files and their lines, not a textbook example.

Files in this kit (the folder this guide is in):

| File | What it is |
| --- | --- |
| `template.html` | The page. Copy it, never edit it in place. |
| `examples/factory-dashboard.html` | A finished page (a diagram). Open it and match its tone, length and level of detail. |
| `examples/bubble-sort.html`, `examples/bucket-sort.html` | Finished pages for the `array` (bubbles) and `buckets` kinds. |
| `examples/stack.html`, `examples/queue.html` | Finished pages for the `stack` (pancakes) and `queue` (people in a line) kinds. |
| `examples/tree.html`, `examples/binary-tree.html` | Finished pages for the `tree` and `binary-tree` kinds. |
| `examples/dijkstra.html` | A finished page for the `graph` kind, with weighted roads. |
| `examples/bfs.html`, `examples/dfs.html` | Finished pages for the `graph` kind without weights. |
| `examples/growth.html` | A finished page for the `growth` kind: the cost of a duplicate check, counted and plotted. |
| `examples/classes.html` | A finished page for the `classes` kind: a shift planner shown to be NP-complete by a reduction from 3-coloring. |
| `examples/automaton.html` | A finished page for the `automaton` kind: a number tokenizer read as a four-state DFA. |
| `examples/truth-table.html` | A finished page for the `truth-table` kind: a rewritten condition checked against the old one, row by row. |
| `examples/trace.html` | A finished page for the `trace` kind: a search filter tokenizer splitting `age>=18` by longest match. |
| `recap-template.html` | The page for a **PR recap deck**: several slides, each with its own player. See "Recap decks" below. |
| `examples/pr-recap.html` | A finished recap deck (a fictional PR with a factory and a decorator). |
| `validate-scenario.cjs` | Checks a page before you hand it over. Needs Node 16+. |

## Before you write anything

1. **Find the change.** Use `git diff` or the files you edited in this conversation. If the user named a specific change, use that one.
2. **One concept per page.** If the change uses two concepts (a factory and an observer), make two pages.
3. **Read the concept skill that sent you here.** It lists the roles to look for and a scenario outline. This guide covers everything common to all concepts.
4. **Do not change the user's code** while doing this. The page only explains it.

## Steps

1. **Copy `template.html`** to the user's repo as `docs/visualizations/<concept>-<what-it-is-for>.html` (for example `docs/visualizations/factory-dashboard-sources.html`). Create the folder if needed. If the repo already has a place for docs or visualizations, use that instead. If there is no repo, use the current directory.
2. **Fill every `{{PLACEHOLDER}}` and every `REPLACE`.** Leave the `<style>` block and the last `<script>` alone.
   - `{{FIELD_HUE}}`, `{{FIELD_NAME}}` and `{{CONCEPT_NAME}}` come from the concept skill.
   - `{{TITLE}}` says what the change does for them, for example "Dashboard data sources with a Factory". Not just the concept name.
   - `{{FILES}}` and `{{FILE_PATH}}` are real paths from the user's repo.
3. **Paste the real code** into the `id="code-main"` block: the relevant excerpt, copied exactly, at most about 40 lines, in its original order. Line numbers in the scenario refer to **this excerpt**, not to the file. Code goes in as plain text, so no escaping is needed. Never paste secrets, tokens or internal URLs; replace them with placeholders, because the page is easy to share.
4. **Write the scenario** (formats below).
5. **Fill the "What changed in your code" table.** One row per role, naming the user's real class or function and what it does.
6. **Fill "Why it is shaped this way".** Two or three honest points each for gains and costs. Include costs that are real for *this* code.
7. **Validate:** `node <this folder>/validate-scenario.cjs <your page>.html`. Fix everything it reports. If Node is not available, re-read the scenario against the rules below.
8. **Hand it over.** Tell the user the file path and how to open it (`open <file>` on macOS, `xdg-open <file>` on Linux, `start <file>` on Windows). Mention the one or two things in the page they should look at first. Do not open it for them unless they ask.

## Scenario: `"kind": "diagram"`

Use for patterns, architecture, and anything where objects talk to each other.

```json
{
  "kind": "diagram",
  "nodes": [
    { "id": "client", "label": "DashboardService", "kind": "client", "x": 13, "y": 48, "members": ["load(kind)"] }
  ],
  "edges": [
    { "id": "client-factory", "from": "client", "to": "factory", "kind": "uses", "label": "asks" }
  ],
  "steps": [
    {
      "caption": "One plain sentence about what happens now.",
      "line": [20, 21, 22],
      "marks": { "client": "focus", "client-factory": "focus" },
      "message": { "edge": "client-factory", "label": "create(\"rest\")", "reverse": false },
      "hidden": ["sql"]
    }
  ]
}
```

- **node `kind`:** `client` (the caller), `class`, `interface`, `object` (a created instance).
- **edge `kind`:** `uses` (solid arrow), `implements` (dashed, hollow head), `creates` (dotted), `notifies` (solid).
- **`x`, `y`** are percents of the stage, 0 to 100. Put things in the order they call each other, left to right. Keep nodes at least 20 apart horizontally and 25 vertically. Use 8 nodes at most. A chain of 5 or more nodes fits on a phone when you zigzag it: alternate `y` between about 25 and 75 while `x` steps 20 apart.
- **`line`** is one line number, or an array that lists **every** line to highlight (`[20, 21, 22]`; it is not a from-to range). Numbers are 1-based and refer to the pasted excerpt.
- **`members`** are 1 to 3 short lines of the node's real API.
- **`marks`** colour nodes and edges for that step only. `hidden` lists nodes that do not exist yet in that step (their edges hide with them), and may also list edge ids: hide an edge on its own when a link appears later or moves, like a pointer that is redirected.
- **`message`** sends a pill along an edge: a call, or with `"reverse": true` a return value.
- Each step is **independent**: say again what is marked or hidden in every step.

## Scenario: `"kind": "array"`

Use for algorithms and anything about a list.

```json
{
  "kind": "array",
  "steps": [
    {
      "caption": "Compare the first two items.",
      "line": 3,
      "items": [{ "id": "a", "value": 5 }, { "id": "b", "value": 2 }],
      "marks": { "a": "focus", "b": "focus" },
      "pointers": [{ "label": "i", "index": 0 }],
      "range": [0, 1]
    }
  ]
}
```

Item `id`s must be the same in every step; to move an item, change its position in `items`. `range` dims everything outside `[start, end]`.

Add `"view": "bubbles"` at the top level (next to `"kind"`) to draw the items as bubbles instead of bars: bubble size is the value, and a bubble marked `focus` or `change` floats up while it is being carried. Use it when items travel past each other, as in bubble sort. The default is `"bars"`.

## Scenario: `"kind": "buckets"`

Use for algorithms that sort by sending items into containers (bucket sort, counting sort, one radix pass). Every item is in exactly one of three places: waiting in `input`, inside a bucket, or placed in `output`.

```json
{
  "kind": "buckets",
  "steps": [
    {
      "caption": "37 divided by 10 lands in bucket 30–39, so it drops in.",
      "line": 5,
      "input": [{ "id": "b", "value": 12 }],
      "buckets": [
        { "label": "0–9", "items": [] },
        { "label": "30–39", "items": [{ "id": "a", "value": 37 }] }
      ],
      "output": [],
      "marks": { "a": "change" }
    }
  ]
}
```

- Every step lists the **same items and the same buckets** (same count, same labels). To move an item, take it out of one list and put it in another. Item `id`s never change.
- Items in a bucket are listed **bottom of the pile first**. Reorder them to show a bucket being sorted.
- Use 4 to 8 buckets, and at most about 12 items in total. Label each bucket with the range or key it owns.

## Scenario: `"kind": "stack"` and `"kind": "queue"`

Use for a stack (last in, first out, drawn as a pile of pancakes) and a queue (first in, first out, drawn as people in a line at a counter). Both kinds take the same data, only the picture differs. Every item is in exactly one of three places: `waiting` (not added yet), `items` (inside the structure) or `done` (taken out again).

```json
{
  "kind": "stack",
  "steps": [
    {
      "caption": "push(\"B\") puts B on top of A.",
      "line": [19, 5],
      "waiting": [{ "id": "c", "label": "C" }],
      "items": [{ "id": "a", "label": "A" }, { "id": "b", "label": "B" }],
      "done": [],
      "marks": { "b": "change" }
    }
  ]
}
```

- Every step lists the **same items** (same `id`s, in any place). To move an item, take it out of one list and put it in another. Item `id`s never change.
- `label` is one to three characters drawn on the pancake or person (a letter, a number, an initial). Say in the caption what it stands for.
- `items` is listed **in order of arrival**. For a stack the last item is the top (shown with a "top" tag). For a queue the first item is the front and the last is the back (shown with "front" and "back" tags).
- `waiting` is listed in the order the items will be added, next first. `done` is listed in the order they were taken out.
- A pancake in `waiting` sits on a plate on the left and flies onto the stack on `push`. A popped one flies to the plate on the right. A person in `waiting` walks in from the right, and a served person leaves through the counter on the left.
- Use `focus` for a `peek`, `change` for the item being added or removed, and `accent` for the item the lesson is about.
- Use at most 8 items in total, and about 8 to 10 steps.

## Scenario: `"kind": "tree"` and `"kind": "binary-tree"`

Use for anything shaped like a hierarchy: folders, a menu, a parsed expression, a search tree. `tree` lets a node have any number of children and draws rounded boxes. `binary-tree` allows at most two children, `[left, right]`, and draws circles. Both take the same data.

```json
{
  "kind": "binary-tree",
  "strip": "Visited",
  "nodes": [
    { "id": "a", "label": "A", "children": ["b", "c"] },
    { "id": "b", "label": "B", "children": [null, "d"] },
    { "id": "c", "label": "C", "children": [] },
    { "id": "d", "label": "D", "children": [] }
  ],
  "steps": [
    {
      "caption": "Visit B, then the nodes below it.",
      "line": [14, 15],
      "marks": { "a": "accent", "b": "change" },
      "hidden": [],
      "visited": ["b"],
      "badges": { "b": "h 1" }
    }
  ]
}
```

- **`nodes`** describe the **whole tree once**, and the **first node is the root**. Every other node must be listed as the child of exactly one node. A leaf has `"children": []`. In a `binary-tree` write `[left, right]` and use `null` for an empty side (`[null, "d"]` is a node with only a right child), so left stays left.
- **Positions are computed.** You never give `x` and `y`. The layout uses the whole tree, so a node that appears later never moves the others. A general tree puts leaves left to right and centers each parent over its children. A binary tree puts every node at its in-order position.
- **Limits:** a `tree` has at most 16 nodes, 7 leaves and labels of 6 characters. A `binary-tree` has at most 11 nodes and labels of 3 characters. Draw the part of the real tree that matters, and say in the lead sentence what you left out.
- **`label`** is the short text inside the node: a folder name, an operator, a key. Say in captions what it stands for.
- **Steps only change what is shown, never the shape.** To build a tree up, list the not-yet-existing nodes in `hidden`: they keep their place and fade in when they leave the list. Each step is independent, so list `hidden` in every step.
- **`marks`** colour nodes. A line between two nodes with the same mark takes that colour too, so a marked path or subtree lights up as one piece. A `dim` node fades its lines.
- **`visited`** lists node ids in the order they were visited. It draws a row of chips under the tree and needs a top-level **`strip`** title (`"Visited"`, `"Path"`, `"Post-order"`). Chips take the colour of their node's mark. Leave both out when nothing is visited.
- **`badges`** put 1 to 8 characters under a node: a depth, a height, a computed value (`"= 5"`). Say in the caption what the number means.
- **`labels`** (optional) give a node different text **for that step only**, as an object of node id to text (same length limit as `label`). Use it when values move between fixed places: a heap swapping a child with its parent, or a search tree copying a successor's key into the node being deleted. The places stay put and the text changes. Chips in the strip use it too, so a heap's array can be the strip: list every slot in `visited` in index order and title the strip `"Array"`.
- Colour meanings for a walk: `focus` the node just arrived at, `change` the node being visited or computed, `settled` already visited, `accent` still waiting (open calls, a queue) or the part the lesson is about.
- Use about 8 to 12 steps.

## Scenario: `"kind": "graph"`

Use for anything shaped like a network with a cost on each link: roads, routes, dependencies with a price, links between services. Undirected, with a number on every edge.

```json
{
  "kind": "graph",
  "strip": "Final, in order",
  "nodes": [
    { "id": "a", "label": "A", "x": 10, "y": 50 },
    { "id": "b", "label": "B", "x": 50, "y": 14 }
  ],
  "edges": [{ "from": "a", "to": "b", "weight": 7 }],
  "steps": [
    {
      "caption": "Take the closest unfinished node.",
      "line": [6, 7],
      "marks": { "a": "settled", "b": "accent" },
      "edgeMarks": { "a-b": "focus" },
      "badges": { "a": "0", "b": "7" },
      "visited": ["a"]
    }
  ]
}
```

- **`nodes`** describe the whole graph once. **You place every node** with `x` (8 to 92) and `y` (12 to 88), in percent of the stage, because a graph has no natural layout. Place them so no two roads cross if you can, and keep roads from passing through other nodes.
- **`edges`** list each link once (`from`, `to`, `weight` 0 to 999, optional). The weight is drawn on the line; leave it out for an unweighted graph such as BFS and DFS use. An edge's id is `"from-to"`, written exactly as you listed it.
- **Limits:** at most 8 nodes, 14 edges and labels of 3 characters. Draw the part of the real graph that matters, and say in the lead sentence what you left out.
- **Steps only change what is shown, never the shape.** Each step is independent: list every mark again.
- **`marks`** colour nodes and **`edgeMarks`** colour edges (a marked edge also colours its weight). **`badges`** put 1 to 8 characters under a node, usually its best known cost (`"∞"` for unknown). **`visited`** lists node ids in the order they were finished and needs a top-level **`strip`** title.
- Colour meanings for a shortest-path run: `accent` reached but not final, `focus` the node or road being looked at, `change` a cost that just improved, `settled` final, `dim` a road not used by any best route.
- Use about 10 to 18 steps: one to start, one per node finished, one per road checked, one to finish.

## Scenario: `"kind": "growth"`

Use for the cost of code: how its running time or its memory grows with the input. The page runs the user's code (on paper) at a few input sizes, counts one unit of work per run, and plots each run as a dot against the curves of the complexity classes. Two panels: the **work grid** (one cell per unit of work or memory in the current run) and the **chart** (cost against n).

```json
{
  "kind": "growth",
  "chart": {
    "xLabel": "n (rows)",
    "yLabel": "comparisons",
    "xMax": 16,
    "yMax": 130,
    "curves": [
      { "id": "exact", "label": "n(n−1)/2", "terms": [{ "fn": "n^2", "coef": 0.5 }, { "fn": "n", "coef": -0.5 }] },
      { "id": "quadratic", "label": "n²", "terms": [{ "fn": "n^2", "coef": 1 }] }
    ]
  },
  "steps": [
    {
      "caption": "Compare row 1 with row 3: different.",
      "line": 4,
      "marks": { "n4": "focus" },
      "hidden": ["exact", "quadratic"],
      "points": [{ "id": "n4", "n": 4, "cost": 6 }],
      "threshold": { "n": 8, "label": "n₀ = 8" },
      "grid": { "title": "n = 4: 2 comparisons", "cols": 4, "cells": [{ "mark": "dim" }, { "label": "1-2", "mark": "settled" }, { "label": "1-3", "mark": "focus" }, {}] }
    }
  ]
}
```

- **`chart`** is fixed for the whole page. A curve is a sum of `terms`, each a `coef` times one of `"1"`, `"log n"` (base 2), `"n"`, `"n log n"`, `"n^2"`, `"n^3"`, `"2^n"`, `"n!"`. Write `3n + 8` as `[{ "fn": "n", "coef": 3 }, { "fn": "1", "coef": 8 }]`. A curve that leaves the top of the chart stops there with its label above it.
- **Pick `xMax` and `yMax`** so the class of the user's code stays mostly inside the chart and its dots are not squashed at the bottom. Neighbors that shoot off the top are fine: that is the point.
- **Limits:** at most 8 curves (labels of 12 characters), 12 points, and 64 grid cells (labels of 4 characters, `cols` 1 to 16). For a run too big to draw, give the grid an empty `cells` list and say the count in its `title` ("n = 16: 120 comparisons, too many to draw").
- **Each step is independent:** list `points`, `marks` and `hidden` again in every step. Points keep their ids from step to step. `hidden` hides curves (or points) that are not part of the story yet.
- **`marks`** colour curves and points. Use `accent` for the class of the user's code, `settled` for the exact count curve, `focus` for the dot just added, `dim` for neighbors shown for contrast. In grid cells, `focus` is the unit of work happening now, `settled` work done, `accent` memory in use, `change` memory just taken, `dim` cells that are never used (such as the pairs below the diagonal).
- **`threshold`** draws a dashed vertical line, for an n₀ from which a bound holds.
- **Count, do not guess.** Every `cost` must be what the user's code really does at that n: trace it, or count the loop rounds exactly. Say which case you are counting (worst, best, a typical input) in the lead sentence, and which unit (comparisons, calls, stack frames, slots).
- Use about 10 to 16 steps: one to set up, one per unit of work for the first small run, one per bigger run, then the curves.

## Scenario: `"kind": "classes"`

Use for **where a problem sits among the complexity classes** (P, NP, NP-complete, NP-hard, PSPACE and the rest) and for **reductions**: the code translates one problem into another, or the user's problem turns out to be a known hard one in disguise. The map is fixed: the classes nested the usual way (L in NL in P, P in NP and co-NP, those in PSPACE, then EXPTIME and EXPSPACE), with NP-complete as a dashed strip at the far side of NP and NP-hard as a dashed band from that strip out through every bigger class to the undecidable. You place **problems** on it as chips, and steps draw **arrows** between them.

```json
{
  "kind": "classes",
  "problems": [
    { "id": "threeCol", "label": "3-COL", "region": "npc" },
    { "id": "shifts", "label": "Shifts", "region": "npc" },
    { "id": "twoCol", "label": "2-COL", "region": "p" }
  ],
  "steps": [
    {
      "caption": "planShifts turns every 3-coloring question into a shift question, so Shifts is at least as hard as 3-COL.",
      "line": [12, 13],
      "marks": { "npc": "accent", "threeCol": "focus", "shifts": "change" },
      "hidden": ["expspace", "exptime"],
      "arrows": [{ "from": "threeCol", "to": "shifts", "mark": "change" }]
    }
  ]
}
```

- **Class ids** (for `marks` and `hidden`): `l`, `nl`, `p`, `np`, `conp`, `npc` (the NP-complete strip), `nphard` (the band; hiding it also hides the "Undecidable" note), `pspace`, `exptime`, `expspace`.
- **`problems`** are listed once. `label` is 1 to 8 characters. `region` says where the chip sits, which is a claim, so be exact: `l`, `nl`, `p`, `npconp` (in NP and co-NP, not known to be in P, like factoring), `np` (in NP, not known to be in P or NP-complete), `npc` (proven NP-complete), `conp` (in co-NP, such as tautology), `pspace`, `exptime`, `expspace` (complete for that class, so also NP-hard), `undecidable`. Chips fill fixed slots in the order listed, so they never move. Room: 2 each in `l`, `nl` and `npconp`, 4 in `p`, 6 in every other region.
- **Ids** of problems must differ from each other and from the class ids.
- **`arrows`** are reductions, at most 6 per step: an arrow from A to B means "a fast solver for B would solve A", so B is at least as hard as A. Hardness flows along the arrow. Each step is independent: list the arrows again in every step.
- **`hidden`** builds the map up: list classes and problems that are not part of the story yet.
- Colour meanings: `accent` the class the page is about, `focus` the known problem being compared, `change` the user's problem or the reduction being built, `settled` a fact that is proven (a class membership, a finished reduction), `dim` classes that do not matter here.
- **Truth first, again.** Put the user's problem in `npc` only if the page shows both halves: a reduction **from** a known NP-complete problem, and a polynomial-time checker that puts it in NP. With only the reduction it is NP-hard, but its exact class is not shown: place it in the smallest class you can justify (most search problems that store one candidate at a time are in `pspace`) and say in the lead sentence what is proven and what is not.
- Use about 6 to 10 steps: the known problem, the user's problem, the translation in the code (one step per part of the reduction, with `line`), and the conclusion.

## Scenario: `"kind": "automaton"`

Use for **state machines that read input one symbol at a time**: DFAs and NFAs, regexes and the automata they compile to, tokenizers and lexers, protocol or UI state machines, constructions that build one machine from another (subset construction, minimization, Thompson's construction), **pushdown automata** and stack-based parsers (an optional **stack** beside the machine), and **CYK parsing** (an optional **chart**: a table of every substring). States are circles, transitions are arrows with their symbols on them, and an optional **tape** under the machine shows the input with the reading head.

```json
{
  "kind": "automaton",
  "states": [
    { "id": "q0", "label": "q0", "x": 20, "y": 56, "start": true },
    { "id": "q1", "label": "q1", "x": 50, "y": 56 },
    { "id": "q2", "label": "q2", "x": 80, "y": 56, "accept": true, "badge": "above" }
  ],
  "transitions": [
    { "from": "q0", "to": "q0", "label": "a, b" },
    { "from": "q0", "to": "q1", "label": "a" },
    { "from": "q1", "to": "q2", "label": "b" }
  ],
  "steps": [
    {
      "caption": "Read a: q0 stays and also guesses this a starts the ending. Now in {q0, q1}.",
      "line": [12, 13],
      "marks": { "q0": "focus", "q1": "focus" },
      "edgeMarks": { "q0>q0": "focus", "q0>q1": "focus" },
      "badges": { "q1": "guess" },
      "tape": { "label": "Input", "cells": ["a", "b"], "head": 1, "marks": { "0": "focus" } }
    },
    {
      "caption": "The input is used up and q2 is accepting: ab is accepted.",
      "marks": { "q2": "settled" },
      "tape": { "label": "Input", "cells": ["a", "b"], "head": 2, "marks": { "0": "dim", "1": "dim" } },
      "result": { "accepted": true }
    }
  ]
}
```

- **`states`** are listed once. **You place every state** with `x` (9 to 94) and `y` (14 to 86), in percent of the stage. `label` is 1 to 4 characters, drawn in the circle. `accept: true` draws the double ring, `start: true` the arrow in from the left (one start per machine; leave room on its left). `badge` (`"above"`, `"below"`, `"left"`, `"right"`) picks the side of the state its badge sits on, to keep it off the arrows; by default it is below (above when a loop hangs below).
- **`transitions`**: one arrow per ordered pair of states, with every symbol that takes it in `label` (1 to 7 characters: `"a"`, `"0, 1"`, `"0-9"`, `"ε"`). An arrow from a state to itself is a loop; `loop` picks its side (above by default). Two arrows between the same states in opposite directions bow apart on their own. `bend` (-45 to 45, percent of the stage height) bows a long arrow around the states in its way: positive bows to the left of the direction of travel (up, for an arrow going right). An arrow's id is `"from>to"`.
- **Limits:** at most 12 states and 22 transitions. Draw the part of the machine that matters and say in the lead sentence what you left out (often the dead state: leave it out and say "missing arrows reject").
- **Steps only change what is shown, never the shape.** Each step is independent: list every mark again.
- **`marks`** colour states and **`edgeMarks`** colour arrows (and their labels). **`hidden`** lists states and `"from>to"` arrows not drawn yet, so a construction can build the machine up; a hidden state hides its arrows. **`badges`** put 1 to 10 characters by a state: the set of NFA states a DFA state stands for (`"{q0,q1}"`), a group name, a count.
- **`tape`**: `cells` (at most 16, each 1 to 3 characters; an empty array is the empty string ε), an optional `label` (`"Input"`, `"Regex"`), `head` (the next cell to read; the number of cells once everything is read), `marks` by cell index, and `groups`: brackets under runs of cells (`{ "from": 1, "to": 2, "label": "y", "mark": "focus" }`), for splits such as the pumping lemma's x, y, z.
- **`stack`** (a pushdown automaton, a parser with a stack): `cells` **bottom first**, so the last one is the top (at most 8, each 1 to 3 characters; an empty array is an empty stack), an optional `label` (`"Stack"` by default) and `marks` by cell index (0 is the bottom). It is drawn as a column beside the machine, top at the top. Write a PDA's arrows as `"read,pop→push"` with ε for nothing (`"a,ε→A"`, `"b,A→ε"`, `"ε,$→ε"`): that fits the 7 characters, so give each pair of states one rule. Mark the symbol just pushed `change`, and the new top after a pop `focus`.
- **`chart`** (CYK and other parsing tables): `word` (the symbols, 1 to 8, each 1 to 3 characters), an optional `label` (`"Table"`), and `rows`: `rows[len - 1][start]` is the cell for the `len` symbols from `start`, so row `len` has `word.length - len + 1` cells. A cell is a short text (at most 7 characters, such as `"S, T"`), `""` for a cell filled with no variable (drawn ∅), or `null` for one not filled yet. Leave out rows not started, or fill them with `null` so the pyramid keeps its shape. `marks` are keyed `"len:start"` (`"2:1"` is the cell for the 2 symbols from position 1). The chart is drawn as a pyramid over the word; with no tape, the verdict sits beside it. Mark the cell being filled `focus`, the two smaller cells a rule combined `accent`, and the top cell `settled` when it holds the start variable.
- **`result`** says the verdict **in words**: `{ "accepted": true }` shows "Accepted", `false` shows "Rejected", and `text` replaces the words (`"In L"`, `"Not in L"`). Never let colour alone say accept or reject.
- **`states` may be empty** for a page about strings alone (listing a language, the pumping game, a CYK table); then every step must show a tape or a chart.
- Colour meanings: `focus` the current state (every state of the current set, for an NFA) and the arrow just taken, and the symbol just read; `change` what this step adds (a new DFA state, a split-off group, a state reached by ε-moves); `settled` an accepting end, or a finished part; `accent` the machine's loop, when the page is about it; `dim` symbols already read, states out of play.
- Use about 6 to 14 steps: the machine and the input, one step per symbol read (or per piece built), and the verdict.

## Scenario: `"kind": "truth-table"`

Use for **conditions and logic**: a boolean expression and its truth table, two conditions compared row by row (a refactoring, a simplification), a rule read off as DNF or CNF, the clauses of a SAT problem under a partial assignment, and **quantifiers over a small domain** (one row per user, item or element, checking "every" or "some"). The table is drawn as a grid of cells: input columns on the left of a rule, computed columns on its right, an optional column of notes, and a verdict in words underneath.

```json
{
  "kind": "truth-table",
  "columns": [
    { "id": "v", "label": "verified", "input": true },
    { "id": "b", "label": "banned", "input": true },
    { "id": "old", "label": "¬(v ∧ ¬b)" },
    { "id": "new", "label": "¬v ∨ b" }
  ],
  "rows": 4,
  "steps": [
    {
      "caption": "Row 3, verified = T and banned = F: neither guard denies.",
      "line": 5,
      "values": [[false, false, true, true], [false, true, true, true], [true, false, false, false], [true, true, null, null]],
      "rowMarks": { "2": "focus" },
      "cellMarks": { "0:old": "settled", "0:new": "settled" },
      "columnMarks": { "old": "accent", "new": "accent" }
    },
    {
      "caption": "The two columns agree in every row: the rewrite is equivalent.",
      "values": [[false, false, true, true], [false, true, true, true], [true, false, false, false], [true, true, true, true]],
      "verdict": { "holds": true, "text": "Equivalent: same answer in every row" }
    }
  ]
}
```

- **`columns`** are listed once, left to right: at most 8. `label` is 1 to 18 characters, written as the formula (`"p → q"`, `"Admin(x)"`) or the name from the code (`"verified"`). `input: true` puts a column left of the rule: the variables, or the element `x` of a domain. Put each part of a formula in its own column, inner parts first, and the whole formula last; when there is no room, drop inner parts, never the whole.
- **`rows`** is how many rows the table has: at most 16 (four variables). Order the rows by counting in binary from all F to all T, the first variable changing slowest. For a domain, one row per element.
- **`values`** is required in every step: every row, every cell, in column order. A cell is `true` (drawn T), `false` (drawn F), a short text of at most 6 characters (a domain element such as `"Ana"`, a literal such as `"¬p"`) or `null` for a blank cell not filled yet. To build the table up, fill rows or cells step by step and leave the rest `null`.
- **Marks:** `rowMarks` by row number (from 0) colour every filled cell of a row, `cellMarks` keyed `"row:columnId"` (`"2:new"`) colour one cell and win over the row's mark, and `columnMarks` colour column titles. A blank cell never takes a row's colour.
- **`hiddenColumns`** and **`hiddenRows`** keep a column or row in its place but do not draw it yet.
- **`noteLabel`** (top level) adds a column of notes after the last one, titled with it (`"Reads as"`, `"Clause says"`). Each step's **`notes`** put at most 24 characters at the end of a row: the term a true row adds to the DNF (`"¬p ∧ q"`), what a clause says now (`"forces r"`, `"false: conflict"`), the witness of an ∃.
- **`verdict`** says the answer **in words**: `{ "holds": true, "text": "A tautology: true in all 4 rows" }`. `holds: false` draws it plain with ✕ (`"Not equivalent: they differ in row 2"`, `"False: Cy is a counterexample"`). Never let colour alone say true or false.
- Colour meanings: `focus` the row being worked out; `change` the cell just filled, or the two cells that disagree (a counterexample); `settled` a cell that is final and agrees (a true row of the whole formula, a passed element, a witness); `accent` the columns being compared or the whole formula's column; `dim` rows or literals out of play (a false literal in a clause, rows a pass skips).
- Use about 6 to 12 steps: the empty table and what it will decide, one step per row (or per cell for the first row, to show the order), and the verdict. For a comparison, stop at the first row where the two differ: one counterexample is enough.

## Scenario: `"kind": "trace"`

Use for **compiler and interpreter passes**, traced the way a compiler textbook traces them: a lexer reading characters and emitting tokens, a parser with its stack, its input and its table (recursive descent, LL(1), shift-reduce, precedence climbing), sets computed round by round (FIRST and FOLLOW, live variables, reaching definitions), a symbol table filling up, code emitted one instruction at a time, and the run-time stack of calls. It has up to four parts, each optional, and which parts the page has never changes; the action on top and a verdict underneath are per step.

```json
{
  "kind": "trace",
  "stack": { "label": "Stack" },
  "input": { "label": "Input" },
  "table": {
    "label": "Parse table",
    "corner": "",
    "columns": [{ "id": "num", "label": "num" }, { "id": "plus", "label": "+" }, { "id": "end", "label": "$" }],
    "rows": [{ "id": "E", "label": "E" }, { "id": "Ep", "label": "E'" }]
  },
  "output": { "label": "Productions" },
  "steps": [
    {
      "caption": "E is on top and the next token is num: the table says expand E with E → num E'.",
      "line": 7,
      "action": { "text": "expand E → num E'", "mark": "change" },
      "stack": { "cells": [{ "text": "$" }, { "text": "E" }], "marks": { "1": "focus" } },
      "input": { "cells": ["num", "+", "num", "$"], "head": 0, "marks": { "0": "focus" } },
      "table": { "values": [["E → num E'", null, null], [null, "E' → + E", "E' → ε"]], "cellMarks": { "E:num": "focus" } },
      "output": { "lines": ["E → num E'"], "marks": { "0": "change" } }
    }
  ]
}
```

- **Parts** are declared once at the top level, and then every step must fill each declared part (and only those):
  - **`stack`** `{ "label": "Stack" }`, drawn left to right with the top at the right, as in a parser's trace. Add `"vertical": true` for a stack that grows upwards, such as activation records. Each step gives `"stack": { "cells": [{ "text": "E" }, ...], "marks": { "1": "focus" } }`, **bottom first**: at most 12 cells, `text` 1 to 8 characters, and an optional `note` of at most 22 (`"n = 2, ret ?"`).
  - **`input`** `{ "label": "Input" }`: each step gives `"cells"` (at most 16, each 1 to 8 characters: characters for a lexer, tokens for a parser, with `"$"` at the end), `"head"` (the next cell to read; the number of cells means all of it is read), `"marks"` by index and `"groups"`: brackets under runs of cells, `{ "from": 0, "to": 2, "label": "id", "mark": "settled" }`, for lexemes and their token (label at most 8 characters). A space is drawn as ␣.
  - **`table`** with `columns` and `rows`, each `{ "id", "label" }` (at most 9 columns and 12 rows; ids are letters, digits, `_` and `-`; labels at most 12 characters, written as in the textbook: `"id"`, `"E'"`, `"FIRST"`, `"B1"`). `corner` titles the row headers (`"State"`). Each step gives `"values"`, every row with one cell per column, a text of at most 18 characters or `null` for a cell not filled yet; `cellMarks` keyed `"rowId:columnId"`, `rowMarks` and `columnMarks`.
  - **`output`** `{ "label": "Tokens" }`: each step gives `"lines"` (at most 14, each at most 32 characters) and `"marks"` by index. Lines are numbered on the page from 1, or from `"start"` (`{ "label": "Code", "start": 100 }`, as the textbook numbers three-address code), so a jump can say `goto 104`.
- **`action`** `{ "text": "reduce by T → F", "mark": "change" }` (at most 40 characters) says what the pass does in this step, in the textbook's words: shift, reduce, match, expand, emit, push, pop. Leave it out on the first and last steps.
- **`verdict`** says the answer **in words** at the end: `{ "holds": true, "text": "Accepted" }`, or `holds: false` for an error (`"Syntax error: no entry for E', *"`). Never let colour alone say accept or reject.
- Colour meanings: `focus` what the pass looks at (the top of the stack, the next token, the table cell it consults); `change` what it just did (the cell it filled, the line it emitted, the cells it pushed); `settled` what is final (a finished token, a set that will not grow, the accepted input); `accent` the part that is new in the user's change; `dim` what is consumed or out of play (input already read).
- Use about 8 to 14 steps: one step per move of the pass, not per character, when the run is long; group moves that are the same kind ("shift three tokens") and say so in the caption. Show the stack and input *before* the move, with the move in `action`, as the textbook's trace does.

## Recap decks (a whole PR as slides)

A recap deck explains **one pull request** (or branch) to a reviewer: what it does, which files changed, how the new parts fit into the code that was already there, and one slide per concept it uses. It is one HTML file made from `recap-template.html`, with the same player, colors and validator. Which concepts to look for, and how to run the whole job, is in the `pr-recap` skill.

- **Copy `recap-template.html`**, not `template.html`, to `docs/visualizations/pr-<number-or-branch>-recap.html`.
- **Slides** are `<section class="kit-slide" data-slide data-title="...">` inside `<main data-kit="deck">`. The page shows one at a time with a bar at the bottom (buttons, PageUp / PageDown, and the arrow keys while no player has focus). The address keeps `#slide-N`. Printing shows every slide. Order: summary, change map, flow, one slide per concept, review.
- **One visualizer per slide.** Each has its own scenario script, its own code block and a matching pair of attributes: `data-scenario="scenario-1"` points at `<script type="application/json" id="scenario-1">`, and `data-code="#code-1"` points at `<script ... data-kit="code" id="code-1">`. Ids must be unique, and every scenario id must start with `scenario`. The validator checks every scenario on the page. Line numbers in a step refer to **that slide's** excerpt.
- **The flow slide is the one that is new.** It draws one real run through the code **the PR touches and the code around it**, so the reader sees where the change sits. Show unchanged callers and callees as plain nodes (marked `focus` only while the run is inside them, `settled` at the end), the PR's new parts as `accent`, and the parts it changed as `change` when they act. A step may leave out `line` when the code for it is not in the excerpt. Use at most 8 nodes, so show the path of one request, not the module graph.
- **Concept slides** follow the concept skill's roles and scenario outline (`visualize-<concept>`), shortened to 5 to 8 steps, because the flow slide already told the story around it. Use the field hue and name from that skill for the kicker line. The deck's own `{{FIELD_HUE}}` is the hue of the main concept, or `262` when there is no main one.
- **A concept without a skill** gets a slide from the `visualize-concept` skill's rules.
- **Truth first, still.** Every file, class and line must exist in the PR. Say in the footer what the deck leaves out (tests, migrations, generated files). Never paste secrets or internal URLs.

## The colour language (same on every page and on the site)

| Mark | Meaning |
| --- | --- |
| `focus` (amber) | What the idea is looking at right now |
| `change` (coral) | What is being created or modified |
| `settled` (teal) | Final, proven or found. It will not change again |
| `accent` (field colour) | The part that varies, or the key participant |
| `dim` | Out of play for this step |

## Writing rules

- **Truth first.** Every class, function and line number must exist in the user's code. If the code only partly follows the concept, say which part does not in the lead sentence, and map only what is really there.
- **Plain sentences.** One sentence per step, active voice, naming real classes (`The factory builds a RestApiSource`, not `The creator instantiates a product`). Explain the idea in everyday words first.
- **6 to 12 steps.** Start with the problem the old code had, end on the payoff: what is now easy to change and what stays untouched.
- **Show the message, not the whole program.** Skip error handling and plumbing unless the concept depends on it.
- **No decoration.** Do not add images, charts or extra sections. The template is the design.
- **Say what you did not show** if the change is bigger than the page (for example "retry and logging are not shown").

## Finishing checklist

- [ ] `validate-scenario.cjs` prints a tick.
- [ ] No `{{...}}` or `REPLACE` left (the validator checks).
- [ ] Every `line` points at the line you mean in the pasted excerpt.
- [ ] Every name in the table exists in the user's code.
- [ ] You told the user where the file is.
