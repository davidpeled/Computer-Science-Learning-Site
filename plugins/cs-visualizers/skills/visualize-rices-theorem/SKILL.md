---
name: visualize-rices-theorem
description: Use when the user asks whether a static analysis, linter rule or code check can be exact, or to visualize Rice's theorem, for example "can the analyzer prove this variable is never null?", "why does this dead-code check have false positives?" or "is there a tool that tells whether two functions do the same thing?". Produces a self-contained HTML page in the CS learning site's style that plays Rice's proof against the user's real check, then sorts the questions their code asks into decidable and undecidable. Typical for static analyzers, linters, type and null checkers, dead-code and reachability checks, equivalence checks for refactors, and policy checks on user-supplied code.
---

# Visualize: Rice's theorem (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Rice's theorem. The site's lesson ("Automata / Rice's theorem") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Rice's theorem`, scenario `kind` = `"diagram"`.

## 1. Check that Rice's theorem applies

Write the user's check as a yes-or-no question about a program. Rice's theorem makes it undecidable when **both** hold:

- **It is about behavior** (what the program accepts, returns or does), not about the text: two programs that behave the same always get the same answer. "Is it ever null here?", "Is this line ever reached?", "Do these two functions return the same values?" are about behavior. "Does it call `eval`?", "Is it longer than 100 lines?", "Does it run more than 1000 steps on this input?" are not, and are decidable.
- **It is not trivial**: some programs have the property and some do not. A property every program has (or none has) is decidable: always answer the same.

Also check the programs are general: if the user's input language always terminates (no unbounded loops or recursion, a finite state machine, SQL without recursion), Rice does not apply and the check may be exact. Say so instead.

## 2. Scenario outline

Nodes: the question (`client`, member `⟨M, w⟩`), `accepts` (`class`, the acceptance decider being built), `M′` (`object`, members "run M on w" and "then run MP on x"), and the user's check (`interface`, its real name and signature, plus a member saying which program MP has the property and that the empty behavior lacks it). Edges: the question asks `accepts`, `accepts` `creates` M′, `accepts` asks the check. Paste the proof as code in the user's language, with the user's check as the declared function.

1. The user's check, `accent`, and what it claims to answer.
2. Set-up: a program MP that has the property, and the empty behavior (accepts nothing, does nothing) that lacks it. If the empty behavior has the property, use its negation and say so.
3. The plan: build `accepts` from the check; acceptance is undecidable (`visualize-reductions`).
4. The question arrives; `accepts` builds M′ (`change`): it runs M on w first, then behaves like MP.
5. Ask the check about M′.
6. Case M accepts w: M′ behaves like MP, the check says true (`reverse` message), `accepts` is right.
7. Case M does not: M′ does nothing, the check says false, `accepts` is right again.
8. Conclusion: the check cannot exist as an exact decider.

Then, in prose or a short list on the page, sort the questions the user's code actually asks into decidable (about the text, trivial, or bounded) and undecidable (Rice).

## 3. Points to make

- Rice's theorem says no tool can answer any non-trivial question about behavior for every program. It does not say the user's check is useless.
- Every real analyzer picks which way to be wrong: sound tools (type checkers) reject some good programs; bug finders miss some bugs. Name which one the user's check is, and where its false alarms or misses come from.
- The ways around it: restrict the language so every program terminates, ask about the text instead of the behavior, add annotations the programmer must supply, or check at run time with a timeout.

## Finish

Validate the page and tell the user where it is, as the guide describes.
