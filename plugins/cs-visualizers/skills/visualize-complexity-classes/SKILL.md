---
name: visualize-complexity-classes
description: Use when the user asks where a problem their code solves sits among the complexity classes, or what P, NP, PSPACE and the rest mean for it, for example "is the scheduler you wrote solving an NP problem?", "what complexity class is this?", or "show me the map of P, NP and PSPACE for my problem". Produces a self-contained HTML page in the CS learning site's style that builds the map of complexity classes and places the user's problem on it, next to known problems, tied to the user's real code. For one specific class prefer that class's skill, such as visualize-np-complete or visualize-class-pspace.
---

# Visualize: What a complexity class is (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to What a complexity class is. The site's lesson ("Complexity / What a complexity class is") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `What a complexity class is`, scenario `kind` = `"classes"`.

## 1. Name the problem, not the code

A class holds **problems**, not programs. Read the user's code and write down the yes/no question it answers ("can these exams fit in k slots with no clash?"). If the code computes something (a cheapest route, a schedule), turn it into the decision version ("is there a route of cost at most k?") and say so in the lead sentence. The code is one algorithm for the problem; its own cost is only an **upper bound** on the problem's class.

## 2. Find where it sits

- An algorithm in the code that is polynomial in the input's **length** (not in the value of a number in it) puts the problem in P. Watch for pseudo-polynomial loops such as `for (let w = 0; w <= capacity; w++)`.
- A fast checker for a proposed answer puts it in NP; a fast checker for a counterexample puts it in co-NP.
- A reduction from a known hard problem (SAT, 3-coloring, Hamiltonian cycle, subset sum, QBF) shows it is at least that hard. Only claim hardness you can show.
- If you cannot settle it, place it by the best upper bound you can prove and say what is open.

## 3. Scenario outline

1. The map with most classes `hidden`, the question in plain words, `line` on the function that answers it.
2. Build the map outward one class per step (P, then NP and co-NP, then PSPACE and up), each with one familiar problem.
3. The user's problem as a chip in its region, marked `change`, with `line` on the code that proves the membership (the polynomial loop, the checker).
4. If there is a reduction, an arrow from the known problem to the user's (`change`), then the conclusion (`settled`).
5. End on what it means for this code: keep the exact algorithm, add a heuristic, or bound the input.

## 4. Points to make

- P ⊆ NP ⊆ PSPACE ⊆ EXPTIME ⊆ EXPSPACE is proven; only P ≠ EXPTIME, L ≠ PSPACE, NL ≠ PSPACE and PSPACE ≠ EXPSPACE are proven separations. The map draws what is expected, not proven.
- "NP" does not mean hard; NP-complete and NP-hard do.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
