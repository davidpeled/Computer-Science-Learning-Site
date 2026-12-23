---
name: visualize-__SLUG__
description: Use when the user asks to visualize, diagram or explain __TITLE__ in code they wrote or changed (a lock, a protocol, a state machine, a loop with an invariant, a contract or a check), for example "show me how the __TITLE_LOWER__ you added works". Produces a self-contained HTML page in the CS learning site's style that checks the user's real code or a model of it, one step at a time. TODO: add the code shapes where this concept usually shows up.
---

# Visualize: __TITLE__ (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to __TITLE__. The site's lesson ("__FIELD_TITLE__ / __TITLE__") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `__HUE__`, `{{FIELD_NAME}}` = `__FIELD_TITLE__`, `{{CONCEPT_NAME}}` = `__TITLE__`, scenario `kind` = `"automaton"` for states and moves, `"trace"` for proofs line by line and tables of facts, or `"tree"` for derivations.

## 1. Find the claim and the model in the code

TODO: what in the user's code is the rule being checked, what the states and moves are (or the precondition, invariant and postcondition), and what the model leaves out.

## 2. Scenario outline

1. TODO: the system and the rule.
2. TODO: one step per state explored or proof rule applied.
3. TODO: the verdict, in words: the run that breaks the rule, or why there is none.

## 3. Points to make

TODO: the trade-offs and what this means for the user's code.

## Finish

Validate the page and tell the user where it is, as the guide describes.
