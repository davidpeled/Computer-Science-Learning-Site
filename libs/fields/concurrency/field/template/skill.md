---
name: visualize-__SLUG__
description: Use when the user asks to visualize, diagram or explain __TITLE__ in code they wrote or changed (async functions, threads, locks, limits, queues between two parts of a program), for example "show me how the __TITLE_LOWER__ you added works". Produces a self-contained HTML page in the CS learning site's style that plays the user's real callers turn by turn. TODO: add the code shapes where this concept usually shows up.
---

# Visualize: __TITLE__ (concurrency)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to __TITLE__. The site's lesson ("__FIELD_TITLE__ / __TITLE__") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `__HUE__`, `{{FIELD_NAME}}` = `__FIELD_TITLE__`, `{{CONCEPT_NAME}}` = `__TITLE__`, scenario `kind` = `"trace"` for callers and shared values over time, `"diagram"` for who holds what, or `"automaton"` for every situation at once.

## 1. Find the callers and what they share

TODO: who runs at the same time, what they share, where one can get in between the steps of another, and what protects them.

## 2. Scenario outline

1. TODO: the callers, the shared values and the rule.
2. TODO: one step per turn.
3. TODO: the verdict, in words and with real numbers.

## 3. Points to make

TODO: the trade-offs and what this means for the user's code.

## Finish

Validate the page and tell the user where it is, as the guide describes.
