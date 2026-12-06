---
name: visualize-template-method
description: Use when the user asks to visualize, diagram, animate or explain how the Template Method pattern works in code you wrote or changed, for example "show me how the base importer you wrote calls each format", "explain which steps the subclasses fill in" or "animate what runs when I call run()". Produces a self-contained HTML page in the CS learning site's style that plays a base class's fixed sequence of steps calling out to a subclass for the steps that vary, against the user's real classes and code. Typical for importers and exporters per file format, report generators, base controllers or jobs with setUp / execute / tearDown, game loops with overridable turns, and framework base classes with lifecycle hooks.
---

# Visualize: Template Method (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Template Method pattern. The site's lesson ("Design Patterns / Template Method") is the reference for the idea itself. It tells it with contact importers: `Importer.run()` parses, validates, saves and reports, and `CsvImporter` and `JsonImporter` only write `parse()`. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Template Method`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **base class** (often `abstract`) with one public method that calls **several other methods of its own, in a fixed order** (`this.parse()`, `this.isValid()`, `this.save()`).
- At least one of those steps is **abstract** (or throws "not implemented") and is written by subclasses.
- **Subclasses** that override only those steps, never the template method itself.
- Optionally, **hooks**: steps with a default body that subclasses may override (`beforeSave() {}`).

It is probably something else when:

- the varying step is an **object passed in** (a constructor argument or a parameter) rather than a subclass: that is **Strategy** (use `visualize-strategy`),
- the overridden method **creates an object** for the base class to use: that is **Factory Method** (use `visualize-factory-method`), which is a special case; say so if both apply,
- the subclass overrides the whole public method and calls `super` somewhere: that is plain inheritance, not a template; say which part is shared.

## 2. Map the change onto the roles

| Role in Template Method | What to look for in the change |
| --- | --- |
| Abstract class | The base class. Quote the template method and list its steps in order. |
| Abstract steps | The methods subclasses must write. |
| Hooks | Steps with a default; say which subclass overrides one, if any. |
| Concrete classes | Each subclass and the step(s) it fills in. Show two at most. |
| Client | The caller that holds a base-class reference and calls the template method. |

## 3. Scenario outline

Put the client on the left, the base class in the middle near the top with its steps as `members`, and the subclasses below or to the right with `implements` edges to the base. A call from the base class into a subclass step travels the `implements` edge with `reverse: true`. 8 to 11 steps:

1. The base class `accent`: the template method and its fixed order.
2. The subclasses `focus`: the steps they must supply, and only those.
3. The client calls the template method on a subclass instance (`message`).
4. One step per step of the template, in order: a step the subclass writes (subclass `change`, message along its edge), a hook using its default (base `change`), a fixed step (base `change`).
5. The result back to the client (`reverse` message).
6. The second subclass running the same template, with only its own step differing.
7. The payoff: the base `accent`; a new variant is one small subclass and cannot get the order wrong.

Use real sample input and say what each step produced, as the user's code really computes it.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- The order of the steps, a rule in itself, is written once and enforced for every variant.
- Variants contain only what really differs; a new one is small.

Costs (keep the ones that are true for this code):

- It is built on inheritance: a class can extend only one base, and the subclass is tied to the base's internals.
- The flow is split across classes, so reading what runs means jumping between files.
- Nothing in TypeScript stops a subclass from overriding the template method itself.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
