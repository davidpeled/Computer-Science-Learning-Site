---
name: visualize-reductions
description: Use when the user asks to visualize a reduction, or why a check, analysis or feature their code needs is impossible or at least as hard as a known problem, for example "prove this analysis can't be exact", "show me how the halting problem makes this undecidable" or "explain how you reduced our scheduling problem to SAT". Produces a self-contained HTML page in the CS learning site's style that plays the translation from a known problem to the user's one, follows each case of the answer, and shows which way the conclusion flows. Typical for program analyzers and validators of user-supplied logic, equivalence or reachability checks, and solvers that encode a problem into SAT, SMT or integer programming.
---

# Visualize: Reductions (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to reductions. The site's lesson ("Automata / Reductions") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Reductions`, scenario `kind` = `"diagram"`.

## 1. Find the two problems and the translation

A reduction A ≤ B is a program f that always stops and turns every instance w of A into an instance f(w) of B with the same answer. In the user's code or question, identify:

- **B**: the problem the user's code solves or wants to solve (its checker, analyzer or solver, with its real name and signature);
- **A**: the known problem. For "this is impossible", A is the halting problem or acceptance (does M accept w). For "this is at least as hard as" (complexity), A is SAT or another NP-complete problem. For "we solve it with a SAT solver", the direction is the other way: the user's problem is A and SAT is B;
- **f**: the translation, as code. For undecidability it builds a new program from M and w, usually "run M on w, then do the thing B asks about". f must never run M itself: it only writes text.

Check the direction before drawing anything. To prove B impossible or hard, the arrow goes **from** the known problem **to** B. Reducing the user's problem to the halting problem proves nothing about it.

## 2. Scenario outline

Nodes: the question (`client`, with the instance of A as a member, `⟨M, w⟩`), the decider for A being built (`class`), the object f builds (`object`, with what it does in one or two members), and the supposed decider for B (`interface`, the user's real checker). Edges: question asks the A-decider, the A-decider `creates` the built object, the A-decider asks B. Paste the translation, written in the user's language, as the code.

1. The supposed decider for B, `accent`: say what it would answer.
2. The plan: build a decider for A from it. A is known impossible (or hard), so B must be too.
3. The instance of A arrives (message on the first edge).
4. f builds the new instance (`change`, message "build"); the caption says it only writes text and always finishes.
5. Ask B about it (message with the built instance).
6. One step per case of A's answer (M stops or not; M accepts w or not): the answer B gives travels back (`reverse`), and the caption checks it is A's right answer.
7. Conclusion: the A-decider would always be right, which is impossible, so B's decider cannot exist. Write the arrow: `HALT ≤ B`.

For a chain (several problems the user cares about), draw the problems as `object` nodes and each reduction as an edge labeled `≤`, adding one per step with what f builds as the message, from the halting problem outward.

## 3. Points to make

- Impossibility flows along the arrow: if A ≤ B and A is undecidable, so is B. Decidability flows backwards: if B is decidable, so is A.
- The translation must always finish; one that runs M would not be a reduction.
- The same arrow with a polynomial-time f gives NP-hardness, and in the other direction it is how real tools use SAT and SMT solvers.
- An impossible check is not a useless one: say which way the user's approximation errs (false alarms or misses).

## Finish

Validate the page and tell the user where it is, as the guide describes.
