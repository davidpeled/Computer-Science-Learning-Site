---
name: visualize-class-co-np
description: Use when the user asks to visualize, explain or prove why confirming that no solution exists (no clash, no counterexample, always true) is harder than finding one, for example "why does the 'no valid schedule' case take so long?", "show me why the property checker you wrote has to try everything", or "is checking that this formula is always true in NP?". Produces a self-contained HTML page in the CS learning site's style that runs the user's exhaustive search for a counterexample step by step and places the problem in co-NP on the class map, tied to the user's real code. Typical for validators that must prove a universal property: every input passes, no assignment works, a config can never deadlock.
---

# Visualize: co-NP: easy to refute (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to co-NP. The site's lesson ("Complexity / co-NP: easy to refute") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `co-NP: easy to refute`, scenario `kind` = `"graph"` for a search over a graph (colorings, paths), otherwise `"classes"`.

## 1. Recognize the shape

A co-NP problem asks "is it true for **every** candidate?" or, equivalently, "does **no** solution exist?". In code that is a search that only answers yes after exhausting all candidates, and answers no as soon as it finds a counterexample:

- `for (const setting of allSettings()) if (!formula(setting)) return false; return true;` (tautology),
- a backtracking search whose "no solution" case is the expensive one,
- model checkers, exhaustive property tests, "prove no two rules conflict".

The counterexample is the short proof of **no**. Say which problem in NP it is the complement of.

## 2. Scenario outline (graph kind)

1. The instance and the universal claim, `line` on the search loop.
2. One step per dead end of the search (partial assignment `settled`, the stuck part `change`, the constraints that block it `focus`), `line` on the check that fails.
3. All branches failed: the claim holds, and the proof was the whole search.

For other shapes use the `classes` kind: co-NP with the user's problem in `conp`, its complement in `npc` or `np`, and NP ∩ co-NP with P inside.

## 3. Points to make

- Finding one counterexample is fast; confirming none exists is not known to be.
- NP = co-NP is open; P is inside both.
- In practice, SAT solvers and model checkers handle many real instances well despite the worst case.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
