---
name: visualize-entity
description: Use when the user asks to visualize, diagram or explain how a DDD entity works in code you wrote or changed, for example "show me how the Customer entity you added works" or "explain identity and equality in this class". Produces a self-contained HTML page in the CS learning site's style that plays the entity step by step against the user's real code. Typical for classes with an id whose other fields change over time.
---

# Visualize: Entity (domain-driven design)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Entity. The site's lesson ("Software Design / Entity", told with a Customer whose email changes) is the reference for the idea itself. Use the **user's own domain names** on the page, not the lesson's.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Entity`, scenario `kind` = `"diagram"`.

## 1. Confirm the concept is really in the change

Look for all of these:

- A class with a stable **identifier** set once (`readonly id`, a UUID, a database key).
- **Other fields that change** over time through methods on the class.
- Equality or lookup **by id**, not by comparing every field.

It is probably something else when:

- the class has no id and is compared by its values: that is a **value object**,
- every field is public and nothing guards a change: say so in the lead sentence, and map only what is there.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in Entity | What to look for in the change |
| --- | --- |
| Entity | The class with the id. Show the id and one changing field in `members`. |
| Identity | The id and the `equals` (or lookup) that uses it. Make it the focus of the equality steps. |
| Second copy | The same entity loaded again, or a copy. Show it as a second node with the same id. |
| Different entity | One with a different id but the same details, to prove identity wins. |
| Client | The service that changes the entity. |

## 3. Scenario outline

Adapt to the real flow, 6 to 12 steps. Each step's `line` must point at the real code that does what the caption says.

1. The entity with its id and its details.
2. The client changes a detail through a method (message, with a real argument).
3. The detail changed and it is still the same entity.
4. The entity is loaded again: a second object with the same id.
5. Compare them: equal by id (reverse message "true").
6. Compare with a different id but equal details: not equal.
7. Payoff: identity stays, details change. Mark the nodes `accent`.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Its history can be followed over time.
- Equality is simple and cheap to check.
- Changes go through methods that can refuse bad values.

Costs (keep the ones that are true for this code):

- Two objects for one thing can disagree if they are changed separately.
- A new id has to be created and kept unique.
- Not every object needs an identity. A value object is simpler.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
