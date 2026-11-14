---
name: visualize-componentization
description: Use when the user asks to visualize, diagram or explain how a UI was split into components in code you wrote or changed, for example "show me how the components you extracted fit together" or "explain how this screen is composed". Produces a self-contained HTML page in the CS learning site's style that plays the split step by step against the user's real components. Typical after extracting a component from a large one, adding a reusable component, or refactoring a page into a tree.
---

# Visualize: Componentization (frontend architecture)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Componentization. The site's lesson ("Software Design / Componentization", told with a product page split into PriceTag, BuyButton, ProductCard and ProductList) is the reference for the idea itself. Use the **user's own names** on the page, not the lesson's.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Componentization`, scenario `kind` = `"diagram"`.

## 1. Confirm the concept is really in the change

Look for all of these:

- A **parent component** that composes children instead of building all the markup itself.
- **Small components with one job**, each taking its data as props (or arguments), not reading it from somewhere global.
- At least one component **reused** in two places, or extracted from a bigger one.

It is probably something else when:

- the "components" only move code between files and pass every prop straight through: say so in the lead sentence, this is splitting without a real job per piece,
- state is shared through a store or context rather than props: map only the parts that really pass props.

## 2. Map the change onto the roles

Name each role after the user's real component, function or file, and use them in the "What changed in your code" table.

| Role in Componentization | What to look for in the change |
| --- | --- |
| Page or parent | The component that used to do everything, or now only composes. Show what it stopped doing in `members`. |
| Leaf component | A small piece with one job (a price, a button, an avatar). Show its props in `members`. |
| Composite | A component that assembles leaves for one item (a card, a row). |
| List or container | The component that repeats the composite for each item. |
| Second user | Another place that reuses a leaf, to show the reuse. |

## 3. Scenario outline

Adapt to the real flow, 6 to 12 steps. Each step's `line` must point at the real code that does what the caption says.

1. The big component that does everything (before).
2. The first leaf is pulled out, with its props.
3. A second leaf is pulled out.
4. The composite assembles the leaves (message: the props it passes).
5. The list repeats the composite.
6. The page shrinks to one job.
7. Another place reuses a leaf instead of copying it.
8. One change in the leaf shows up everywhere (mark the leaf `change`).
9. Payoff: one job per piece, data down as props. Mark the pieces `settled` and the reused leaves `accent`.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Each piece is easy to read, test and name.
- A leaf is reused instead of copied, so a fix or restyle happens once.
- Props make the data flow visible.

Costs (keep the ones that are true for this code):

- Many tiny components add indirection, and props can get passed through several levels.
- A wrong cut is harder to change than none: split where a piece has its own reason to change.
- A component used once may not need to exist yet.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
