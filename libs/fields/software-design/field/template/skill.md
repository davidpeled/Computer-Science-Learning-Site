---
name: visualize-__SLUG__
description: Use when the user asks to visualize, diagram, animate or explain how __TITLE__ works in code you wrote or changed, for example "show me how the __TITLE_LOWER__ you added works". Produces a self-contained HTML page in the CS learning site's style that plays the concept step by step against the user's real classes and code. TODO: add the situations where this concept usually shows up.
---

# Visualize: __TITLE__ (domain-driven design)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to __TITLE__. The site's lesson ("__FIELD_TITLE__ / __TITLE__") is the reference for the idea itself. Use the **user's own domain names** on the page, not the lesson's.

Page settings: `{{FIELD_HUE}}` = `__HUE__`, `{{FIELD_NAME}}` = `__FIELD_TITLE__`, `{{CONCEPT_NAME}}` = `__TITLE__`, scenario `kind` = `"diagram"`.

## 1. Confirm the concept is really in the change

TODO: the telltale signs of __TITLE__ in code, what to look for in the diff, and what it is probably something else when. If the change only partly follows it, say which parts do not in the page's lead sentence, and map only what is really there.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in __TITLE__ | What to look for in the change |
| --- | --- |
| TODO | TODO |

## 3. Scenario outline

Adapt to the real flow, 6 to 12 steps. Each step's `line` must point at the real code that does what the caption says.

1. TODO: the situation before the concept helps (the problem).
2. TODO: the key hand-off or comparison.
3. TODO: the payoff, with the stable parts marked `settled` and the part that varies marked `accent`.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- TODO

Costs (keep the ones that are true for this code):

- TODO

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
