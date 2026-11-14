---
name: visualize-value-object
description: Use when the user asks to visualize, diagram or explain how a DDD value object works in code you wrote or changed, for example "show me how the Money class you added works" or "explain why this is immutable". Produces a self-contained HTML page in the CS learning site's style that plays the value object step by step against the user's real code. Typical for small immutable classes such as money, dates, addresses and email addresses.
---

# Visualize: Value object (domain-driven design)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Value object. The site's lesson ("Software Design / Value object", told with Money) is the reference for the idea itself. Use the **user's own domain names** on the page, not the lesson's.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Value object`, scenario `kind` = `"diagram"`.

## 1. Confirm the concept is really in the change

Look for all of these:

- **No id.** Equality compares the values.
- **Immutable**: `readonly` fields, no setters, and methods that return a **new** object.
- A **rule enforced in the constructor or a factory** (a valid format, one currency).

It is probably something else when:

- the class has an id and changes over time: that is an **entity**,
- it only wraps a primitive with no rule and no behavior: say so in the lead sentence, since it may not earn its place.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Value object | What to look for in the change |
| --- | --- |
| Value object | The immutable class. Show its values in `members`. |
| Equal copy | A second instance with the same values, to show equality by value. |
| Result | The new object returned by an operation. It appears (use `hidden`) only after the operation. |
| Rejected input | A value that violates the rule, shown as a node that the call throws on. |
| Client | Whatever builds and combines the values. |

## 3. Scenario outline

Adapt to the real flow, 6 to 12 steps. Each step's `line` must point at the real code that does what the caption says.

1. Two instances with the same values, made in different places.
2. Compare them: equal by value (reverse message "true").
3. An operation such as `plus`: the originals do not change.
4. A new object is returned (it appears).
5. An invalid call (wrong currency, bad format).
6. The object refuses, so it can never be in a wrong state.
7. Payoff: equal by value, immutable, its rules inside.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Safe to share and pass around, since nothing can change it.
- Rules live in one place and cannot be skipped.
- Code reads in domain words (`Money`) instead of bare numbers.

Costs (keep the ones that are true for this code):

- Every change allocates a new object.
- Too many tiny wrappers add noise when there is no rule to protect.
- Mapping to and from a database needs a little care.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
