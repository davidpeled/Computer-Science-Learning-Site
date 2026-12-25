---
name: visualize-dafny-typescript
description: Use when the user asks to visualize or explain how code that you or another AI assistant wrote was formally verified, above all TypeScript checked with Dafny or LemmaScript, for example "show me what Dafny proved about the function you wrote", "why did your first version fail verification?", "what do these //@ ensures comments guarantee?" or "is this contract strong enough?". Produces a self-contained HTML page in the CS learning site's style that puts the user's real promises next to each version of the code, with what was proved, what was not, and an input that shows why. Typical for //@ requires and //@ ensures annotations, .dfy files next to .ts files, lsc or dafny in a build, and pure logic for money, permissions, limits or state changes.
---

# Visualize: Dafny for LLM-written TypeScript (formal verification)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to verifying code that an assistant wrote. The site's lesson ("Formal Verification / Dafny for LLM-written TypeScript") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `324`, `{{FIELD_NAME}}` = `Formal Verification`, `{{CONCEPT_NAME}}` = `Dafny for LLM-written TypeScript`, scenario `kind` = `"trace"` for versions checked against promises or for one proof, or `"diagram"` for how the files and tools hand work to each other.

## 1. Find the promises, the versions and the real answers

- **The promises**: the `//@ requires` and `//@ ensures` lines (or `requires` and `ensures` in a `.dfy` file). Give each a name of one or two words, such as "adds up".
- **The versions**: what was tried, from the conversation, `git log` or `git diff`. One version is fine. Never invent a failed attempt to make a better story.
- **The answers**: run the tool and use its output.
  - LemmaScript: `lsc check --backend=dafny <file>.ts` (`lsc regen` after an edit keeps the proof additions in the `.dfy`).
  - Dafny alone: `dafny verify <file>.dfy`.
  - If neither is installed, or you did not run them, say on the page that nothing was proved. Never write "proved" for something you only tested or reasoned about.
- **An input that shows a failure**: Dafny names the promise, not the input. Search small inputs with the real function. If you find none, say so: the invariant may be too weak while the code is right.
- **What is trusted**: `//@ assume`, `{:axiom}`, `//@ extern`, `//@ havoc` and `//@ skip` in the files.

It is probably something else when the user asks how a condition was worked out (`visualize-weakest-preconditions`), why one loop invariant holds (`visualize-loop-invariants`) or how the solver decides (`visualize-smt-solving`).

## 2. Scenario outline

**Versions against promises** (`trace`, 6 to 12 steps). A `table` with one row for the tests, one for each promise, and one column for each version. Cells say `pass`, `proved` or `not proved`. An `output` panel holds the body of the current version (lines of at most 32 characters). The code excerpt is the contract, and `line` points at the promise being discussed.

1. The contract alone, with an empty table.
2. For each version: its code (`change`), then the tests, then the proof (`settled` for proved, `change` for not proved).
3. After a failure: the input that breaks it in `action`, the consequence in the `verdict` ("1 cent is missing").
4. The last version with every promise proved, and a `verdict` that says for which inputs.

**The round trip** (`diagram`, 6 to 8 steps): the person, the assistant, the TypeScript file, the generated Dafny file, the verifier and the app that imports the TypeScript. Show one trip that fails, one that succeeds, and that the app does not import the Dafny file.

**One proof** (`trace`): one row for each case (start, each branch of a round, finish) with "we know", "show" and "answer", next to one small example in the `stack`.

## 3. Points to make

- **The promise is what a person reviews.** For each `ensures`, say in plain words what it rules out. Then try a silly function against it (zeros, an empty list, its own input). If that would be verified too, the contract is too weak: say so on the page.
- **Name any promise that got weaker** between versions, and every `assume`.
- **Passing tests and a proof are different claims.** Show an input that the tests missed.
- **What the proof leaves out**, for this code: whole numbers are exact in the proof but not above 2^53 in JavaScript, callers may break `requires` with data from outside, and I/O is not in the model.
- "Verified" goes with a function and its promises. Never write that the app is verified.

## Finish

Validate the page and tell the user where it is, as the guide describes.
