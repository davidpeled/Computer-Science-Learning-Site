---
name: visualize-__SLUG__
description: Use when the user asks to visualize, diagram or explain __TITLE__ in code they wrote or changed (a regex, a tokenizer, a parser, a protocol or UI state machine), for example "show me how the __TITLE_LOWER__ you added works". Produces a self-contained HTML page in the CS learning site's style that runs the user's real machine on a real input, one symbol at a time. TODO: add the code shapes where this concept usually shows up.
---

# Visualize: __TITLE__ (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to __TITLE__. The site's lesson ("__FIELD_TITLE__ / __TITLE__") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `__HUE__`, `{{FIELD_NAME}}` = `__FIELD_TITLE__`, `{{CONCEPT_NAME}}` = `__TITLE__`, scenario `kind` = `"automaton"`.

## 1. Find the machine in the code

TODO: what in the user's code is the set of states, the alphabet, the transitions, the start and the accepting states.

## 2. Scenario outline

1. TODO: the machine and the input, the head on the first symbol.
2. TODO: one step per symbol read.
3. TODO: the verdict, in words.

## 3. Points to make

TODO: the trade-offs and what this means for the user's code.

## Finish

Validate the page and tell the user where it is, as the guide describes.
