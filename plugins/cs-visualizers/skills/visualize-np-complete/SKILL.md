---
name: visualize-np-complete
description: Use when the user asks to visualize, explain or prove that a problem their code solves is NP-complete, or how a reduction between two problems works, for example "why can't the scheduler you wrote be made fast?", "show me how this problem is SAT in disguise", or "visualize the reduction you used to encode this as SAT". Produces a self-contained HTML page in the CS learning site's style that plays the reduction step by step (building one problem's instance from another's) and places the problem among the NP-complete problems on the class map, tied to the user's real code. Typical for timetabling, packing, coloring, routing with constraints, and code that encodes a problem into SAT or ILP for a solver.
---

# Visualize: NP-complete (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to NP-complete. The site's lesson ("Complexity / NP-complete") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `NP-complete`, scenario `kind` = `"graph"` to play a graph-shaped reduction, `"classes"` to show where the problem sits and the chain of reductions.

## 1. Check both halves

A problem is NP-complete only with **both**:

1. **In NP**: a polynomial-time checker for a certificate (often the code already has one: `isValid`).
2. **NP-hard**: a polynomial-time reduction **from** a known NP-complete problem **to** the user's problem. Pick the closest: 3-coloring for conflicts and slots, Clique or Independent set for compatibility, Hamiltonian cycle for tours, Subset sum or Partition for amounts, 3-SAT for anything with boolean choices.

If the code encodes the user's problem **into** SAT or ILP, that is the opposite direction: it shows the problem is no harder than SAT (in NP), not that it is hard. Say so.

## 2. Scenario outline

With the `graph` kind, for a graph-shaped reduction:

1. The source instance (a formula, a graph), everything not built yet `dim`.
2. One step per part of the construction (one gadget or clause at a time, `accent`), `line` on the code or the rule.
3. The missing edges or forbidden pairs (`change`): where the constraints went.
4. A solution of the target instance (`settled`, `visited` strip), and the same solution read back in the source.

With the `classes` kind: the user's problem as a chip in `npc` (`change`), an arrow from the known problem, then (`settled`) the chain back to SAT, and P marked `focus` for "if any of these is in P, P = NP".

## 3. Points to make

- The reduction does no solving: it only translates, in polynomial time.
- One fast algorithm for any NP-complete problem would make P = NP.
- What to do instead: heuristics, approximation, SAT or ILP solvers, fixed-parameter algorithms, or limiting the input. Real instances are often easier than the worst case.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
