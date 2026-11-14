---
name: visualize-__SLUG__
description: Use when the user asks to visualize, diagram, animate or explain how the __TITLE__ pattern works in code you wrote or changed, for example "show me how the __TITLE_LOWER__ you added works". Produces a self-contained HTML page in the CS learning site's style that plays the pattern step by step against the user's real classes and code. TODO: add the situations where this pattern usually shows up.
---

# Visualize: __TITLE__ (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the __TITLE__ pattern. The site's lesson ("Design Patterns / __TITLE__") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `__HUE__`, `{{FIELD_NAME}}` = `__FIELD_TITLE__`, `{{CONCEPT_NAME}}` = `__TITLE__`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

TODO: the telltale signs of __TITLE__ in code, and what to look for in the diff. If the change only resembles the pattern, say which parts differ in the page's lead sentence, and map only what is really there.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in __TITLE__ | What to look for in the change |
| --- | --- |
| TODO | TODO |

## 3. Scenario outline

Lay roles out left to right in the order they call each other. Adapt to the real flow, 6 to 12 steps:

1. TODO: the situation before the pattern helps (the problem), with the client focused.
2. TODO: the key hand-off between the participants, as a `message` along an edge.
3. TODO: the payoff: what is now easy to change. Mark the stable parts `settled` and the part that varies `accent`.

## 4. Trade-offs to cover

- Gains: TODO
- Costs: TODO

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
