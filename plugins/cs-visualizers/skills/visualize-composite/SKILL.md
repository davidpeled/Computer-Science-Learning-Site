---
name: visualize-composite
description: Use when the user asks to visualize, diagram, animate or explain how the Composite pattern works in code you wrote or changed, for example "show me how the menu tree you built renders", "explain how a group and a single shape both get drawn" or "animate how this folder adds up its size". Produces a self-contained HTML page in the CS learning site's style that plays one call on the top of a tree fanning down through groups to leaves and the answers coming back up, against the user's real classes and code. Typical for file and folder models, nested menus, UI component trees, drawing apps with groups of shapes, org charts, and price or permission rules that combine sub-rules.
---

# Visualize: Composite (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Composite pattern. The site's lesson ("Design Patterns / Composite") is the reference for the idea itself. It tells it with a disk-usage tool: `FolderEntry.size()` sums its children's `size()`, `FileEntry.size()` returns its own. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Composite`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- **One interface** (or base class) shared by single items and groups, with the operation the tree supports (`size()`, `render()`, `price()`, `isAllowed()`).
- A **leaf** class that does the work itself.
- A **composite** class that holds a list of children typed as **the shared interface**, and implements the operation by calling it on each child and combining the results.
- Callers that use only the shared interface, so they never check "is this a group?".

It is probably something else when:

- the wrapper holds **one** object of the same interface and adds behavior: that is **Decorator** (use `visualize-decorator`),
- the tree is walked by an outside function with type checks (`if (node.type === ...)`): it is a plain recursive walk; if the operations live in a separate class per operation, that is **Visitor** (use `visualize-visitor`),
- the children are all of one concrete type with no shared interface with the parent: it is just a tree data structure (use `visualize-tree`).

## 2. Map the change onto the roles

| Role in Composite | What to look for in the change |
| --- | --- |
| Component | The shared interface and its operation. Quote the method. |
| Leaf | Each class that answers alone. Show one or two. |
| Composite | The class with `children` and the loop that combines answers (a sum, an `every`, a concatenation). |
| Client | The caller that makes one call on the top of the tree. |

## 3. Scenario outline

Draw the tree as **object nodes** from left (root) to right (deepest), with the client at the far left; at most 8 nodes in all, so use a small real sample of 2 levels and 3 or 4 leaves. Edges go from each composite to its children (`uses`). 8 to 11 steps:

1. The tree: composites `accent`, leaves `focus`. Say that all of them implement the shared interface.
2. The client calls the root (`message` with the real method).
3. The root asks its first child the same question; a leaf answers (`change`, then a `reverse` message with the real value).
4. The root asks a child that is itself a composite: say it now does what the root did, one level down.
5. One step per leaf below it, then the composite returns its combined answer (`reverse`).
6. The root returns the final answer to the client: everything `settled`.
7. The payoff: composites `accent`. Deeper nesting or a new kind of item needs no change in the client.

Every value on a `reverse` message must be what the user's code really returns for that sample.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Callers treat one item and a whole tree the same way; the recursion is written once.
- New kinds of item fit anywhere in the tree without changing callers.

Costs (keep the ones that are true for this code):

- The shared interface can get too general: leaves end up with `add()` or other methods that make no sense for them.
- It is harder to restrict what a group may contain (only images in a gallery): the type system no longer helps.
- One call can do a lot of work on a big tree, hidden behind a simple method.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
