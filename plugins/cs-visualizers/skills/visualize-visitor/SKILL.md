---
name: visualize-visitor
description: Use when the user asks to visualize, diagram, animate or explain how the Visitor pattern works in code you wrote or changed, for example "show me how the visitor you added works", "explain how the exporter walks the syntax tree", or "make a visual of how the new operation was added without changing the node classes". Produces a self-contained HTML page in the CS learning site's style that plays the pattern step by step against the user's real classes and code. Typical for code with a stable family of node classes (syntax tree, document, shapes, AST, file system entries) and `accept(visitor)` / `visitX(node)` methods, or a new operation added as its own class.
---

# Visualize: Visitor (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Visitor pattern. The site's lesson ("Design Patterns / Visitor", told with a document of paragraphs, images and tables) is the reference for the idea itself. Use the **user's own domain names** on the page (`Expression`, `PrettyPrinter`), not Paragraph or HtmlExporter.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Visitor`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **family of element classes** that each have an `accept(visitor)` method (also called `visit`, `apply`, `dispatch`), whose body only calls back one visitor method named for that class: `visitor.visitX(this)`.
- A **visitor interface** with one method per element class (`visitNumber`, `visitAdd`), or an abstract class with the same shape.
- **Concrete visitors**, each one a whole operation (evaluate, print, type check, export) over every element kind.
- A client that picks a visitor and starts the walk, often over a tree or a list.

It is probably something else when:

- a single function branches with `instanceof`, `switch (node.type)` or pattern matching: that is a plain type switch. Visitor's point is that the compiler forces every visitor to handle every kind. If the language has exhaustive pattern matching, say that this is the lighter alternative,
- one object is told about changes it did not ask for: that is **Observer**,
- the elements pick their behavior from a swappable object they hold: that is **Strategy**.

If the structure is walked by a visitor that also **recurses** (the visitor, or `accept` in a composite, calls `accept` on the children), show that as a loop in the steps. It is how most real visitors are used.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Visitor | What to look for in the change |
| --- | --- |
| Element | One of the classes being visited. Show its `accept(visitor)` in the node's `members`. Show 1 node, plus one node saying "and N more" if there are many. |
| Visitor (interface) | The contract with one `visitX` per element class. Show 2 or 3 of the methods in `members`. |
| Concrete visitors | Each operation. Show 2: the one the code uses, and one more (or the one the change added). |
| Client | Whatever creates the visitor and calls `accept`, often a function walking a tree. |

## 3. Scenario outline

Lay the nodes out left to right: client, element, visitor interface, then the concrete visitors stacked on the right (`implements` edges into the interface, as in the site's lesson). Adapt to the real flow, 6 to 12 steps:

1. The problem: a set of classes that keeps getting new jobs, with the element focused.
2. The client calls `accept(visitor)` on an element, as a `message` along the client to element edge, with the real visitor.
3. The element does not know what the visitor does. It calls back the method for its own class (`message` along the element to interface edge, label `visitX(this)`). Name it **double dispatch** in one plain sentence.
4. The concrete visitor method runs. Mark it `focus` and the others `dim`.
5. The result goes back (`message` with `"reverse": true`).
6. If the code **recurses** into children, show one more `accept` on a child, then the combined result.
7. A second visitor over the same element: `change` on the new visitor, with the element's code unchanged.
8. The payoff: a new operation is one new class. Mark the elements and client `settled`, the interface or the new visitor `accent`.
9. The cost, as a final step: a new element class needs a new method in the interface and in every visitor (`change` on the interface).

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- A new operation is a new class. The element classes do not change.
- All the code for one operation is in one place, not spread over every element.
- The model stays free of export, validation or reporting logic.
- A visitor can carry state while it walks (a running total, a symbol table).
- The compiler flags every visitor that forgets a new element kind.

Costs (keep the ones that are true for this code):

- A new element class means editing the interface and every visitor. The pattern bets that elements are stable.
- Elements must expose enough of their data for visitors to work. This can weaken encapsulation.
- Two hops (`accept`, then `visitX`) make the flow harder to read and to step through.
- With one operation, or with pattern matching in the language, a plain method or a `switch` is simpler.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
