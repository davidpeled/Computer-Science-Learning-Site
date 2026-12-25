---
name: visualize-hoare-logic
description: Use when the user asks to visualize or explain why code you wrote or changed is correct, with preconditions, postconditions or a loop invariant, for example "prove that this loop is right", "show me the invariant of this function", "what must be true before I call this?" or "explain these requires and ensures clauses". Produces a self-contained HTML page in the CS learning site's style that puts a true fact between every two lines of the user's real code and shows the rule that allows each one. Typical for loops that build a result, swaps and in-place updates, binary search, assertions and contracts, Dafny, Verus, Frama-C or SPARK code, and boundary bugs.
---

# Visualize: Hoare logic (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Hoare logic. The site's lesson ("Formal Verification / Hoare logic") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Hoare logic`, scenario `kind` = `"trace"`.

## 1. Find the claim and the facts

- **The precondition**: what callers must give: the checks at the top, the types, `requires`, `assert`, a comment such as "sorted".
- **The postcondition**: what the function promises, from its name, its tests or `ensures`. Write it about the **result and the old inputs** ("total = 0 + 1 + … + n"), not as "it works".
- **The loop invariant**: true before the first round and after every round. Take the postcondition and replace what is finished by what is finished *so far*: `n` becomes `i`. It nearly always needs the range of the counter as well (`i <= n`).
- **The variant**, for a loop that must end: a whole number that gets smaller each round and never drops below zero, such as `n - i`.
- Pick **one** small function. If it calls others, use only what they promise.

It is probably something else when the invariant is only wanted as an explanation of an algorithm (`visualize-loop-invariants`), or when a tool computes the conditions by itself (`visualize-weakest-preconditions`).

## 2. Scenario outline (6 to 12 steps)

An `output` panel labelled `"Proof"`: the code lines and, between them, the facts in braces, one per line. At most 14 lines of 32 characters, so shorten names and say how in the lead. Lines keep their place from step to step; a fact not found yet is `"{ ? }"`. `action` names the rule ("assignment", "while", "consequence").

**Straight code**: work from the last line to the first.

1. The precondition, the code and the postcondition.
2. For each assignment `x := e`: take the fact below it and write `e` where it says `x`. The fact it used is `focus`, the new one `change`.
3. The top: does the precondition give the fact you ended with? The `verdict` says so in words.

**A loop**: four checks.

1. The invariant, and where it stands: before the loop, at the start and end of the body, after the loop.
2. **It starts true**: put in the start values.
3. **Each round keeps it**: assume the invariant and the loop's test, go through the body backwards, and arrive at something the assumptions give.
4. **It is enough**: the invariant together with the test being false gives the postcondition.
5. **It ends**: the variant.

If a check fails, stay on it. Show the values that break it: this is a bug, or an invariant that says too little. Say which.

## 3. Points to make

- **Assignment reads backwards.** `{ x = 1 } x := 2 { x = 1 }` is the mistake people make when they go forwards.
- **The invariant is the hard part.** Everything else can be done by a tool.
- **Partial or total**: without a variant, the proof only says "if it ends, the answer is right".
- **The proof is as good as the claim.** A sort that returns an empty list keeps "the output is in order".
- **What to keep in the code**: the pre and postcondition as a comment, a type or an assertion, and the invariant as one line above the loop.

## Finish

Validate the page and tell the user where it is, as the guide describes.
