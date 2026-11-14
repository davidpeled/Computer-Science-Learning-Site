---
name: visualize-bounded-context
description: Use when the user asks to visualize, diagram or explain how DDD bounded contexts work in code you wrote or changed, for example "show me how the contexts you separated talk to each other" or "explain why Shipping has its own model". Produces a self-contained HTML page in the CS learning site's style that plays the boundary step by step against the user's real modules. Typical for separate modules or services that use the same word differently and exchange events or messages.
---

# Visualize: Bounded context (domain-driven design)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Bounded context. The site's lesson ("Software Design / Bounded context", told with Ordering, Shipping and Billing) is the reference for the idea itself. Use the **user's own domain names** on the page, not the lesson's.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Bounded context`, scenario `kind` = `"diagram"`.

## 1. Confirm the concept is really in the change

Look for all of these:

- **Separate modules or packages** that each own their model, with a word that means something different in each.
- Contexts that **do not import each other's domain classes**.
- A **small message, event or API** between them, and a **translation** into the receiver's own types.

It is probably something else when:

- the modules share one model class everywhere: they are layers or folders, not contexts. Say so in the lead sentence,
- it is only a folder split with direct imports across them: map only the boundary that really exists.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Bounded context | What to look for in the change |
| --- | --- |
| Context | One node per context. Put what its key word means in `members`. |
| Message | The published event or API contract between contexts. Use `kind: "interface"`. |
| Translation | The function or class that converts the message into the receiver's own type. Point the step's `line` at it. |

## 3. Scenario outline

Adapt to the real flow, 6 to 12 steps. Each step's `line` must point at the real code that does what the caption says.

1. One word, several meanings across the contexts.
2. Each context has its own model and rules (mark them `accent`).
3. One context publishes a small message.
4. Another receives it without importing the sender's classes.
5. It translates the message into its own words.
6. A second context receives and translates it differently.
7. Payoff: the sender can change its internals, because only the message is shared.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Each model stays small and clear.
- Teams can change one context without breaking the others.
- Words mean one thing in one place.

Costs (keep the ones that are true for this code):

- Translation code between contexts.
- Duplicated concepts that look similar but are not the same.
- Wrongly drawn boundaries are costly to move later.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
