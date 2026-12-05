---
name: visualize-np-hard
description: Use when the user asks to visualize, explain or prove that a problem their code solves is NP-hard, especially an optimization problem or one outside NP, for example "why is finding the cheapest delivery route so slow?", "is the optimizer you wrote solving an NP-hard problem?", or "show me why this is at least as hard as TSP". Produces a self-contained HTML page in the CS learning site's style that plays a reduction from a known NP-complete problem into the user's problem step by step and places it in the NP-hard band of the class map, tied to the user's real code. Typical for optimizers (routing, packing, scheduling, layout), planners and solvers, and anything that searches for the best answer rather than any answer.
---

# Visualize: NP-hard (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to NP-hard. The site's lesson ("Complexity / NP-hard") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `NP-hard`, scenario `kind` = `"graph"` to play a graph-shaped reduction (weights allowed), `"classes"` to show where the problem sits.

## 1. Find the reduction

NP-hard needs only one half: a polynomial-time reduction **from** a known NP-complete problem **to** the user's problem. Common pairs:

- Hamiltonian cycle → traveling salesperson (graph roads cost 1, other pairs 2, budget n),
- Subset sum or Partition → bin packing, knapsack, load balancing,
- 3-coloring → register allocation, timetabling, frequency assignment,
- Set cover → facility location, test-suite minimization.

Optimization versions ("find the cheapest", "find the most") are NP-hard when their decision version is NP-complete: an optimizer answers "is there one under k?" for free. They are not in NP, since their answer is not yes or no.

## 2. Scenario outline (graph kind)

1. The source instance and its question, `line` on the code the user wrote if it is involved.
2. The construction: priced edges (`weight`), new nodes or the budget, one step each, `change` for what the reduction adds.
3. A solution of the user's problem within the bound (`settled`, `visited` strip), and the same solution as an answer to the source question.
4. The conclusion: the user's problem is at least as hard.

With the `classes` kind: the band (`nphard`, `accent`), the user's problem as a chip where it really sits (`npc` for a decision problem in NP, `pspace` or beyond otherwise), and arrows from SAT or the source problem.

## 3. Points to make

- NP-hard is a lower bound only; the problem can be far harder (the halting problem is NP-hard).
- The direction of the arrow is everything: a reduction **to** SAT is good news (use a solver), **from** SAT is bad news.
- Name the way out that fits the code: an approximation with a guarantee, a heuristic, an exact solver with a time limit, or a special case that is easy.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
