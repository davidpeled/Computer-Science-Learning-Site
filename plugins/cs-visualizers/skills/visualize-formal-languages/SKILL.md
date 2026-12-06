---
name: visualize-formal-languages
description: Use when the user asks what set of strings their validator, parser, regex or input format actually accepts, or asks to explain alphabets, strings, languages or the Chomsky hierarchy in terms of their code, for example "what inputs does this validator accept, exactly?", "is this format regular or does it need a parser?" or "show me the language this function decides". Produces a self-contained HTML page in the CS learning site's style that lists the shortest strings over the user's alphabet with a verdict for each, then runs a small machine that decides membership, and places the language on the Chomsky hierarchy. Typical for input validators, file and wire formats, command syntaxes, and config or query languages.
---

# Visualize: Alphabets, strings and languages (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to formal languages. The site's lesson ("Automata / Alphabets, strings and languages") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Alphabets, strings and languages`, scenario `kind` = `"automaton"`.

## 1. Find the language in the code

- **The alphabet Σ**: what the code reads one at a time: characters, bytes, tokens, events. If it is large (all of Unicode), group it into the classes the code distinguishes (`digit`, `letter`, `other`), and use 2 or 3 of them in the listing.
- **The language L**: the set of inputs for which the code returns true (or does not throw). Write it in one plain sentence; if you cannot, read the code again until you can.
- **The machine**: how the code decides membership: a loop with a small state (a DFA), a regex, a stack or recursion (context-free), or arbitrary code (Turing machine).

## 2. Scenario outline (two visualizers)

**All the strings, in order** (`"states": []`, every step a tape with `"label": "String"`):

1. The empty string (an empty `cells` array draws ε) and whether it is in L, with `"result": { "accepted": ..., "text": "In L" | "Not in L" }`.
2. One step per short string, shortest first and in dictionary order, at most about 8 steps, each with its verdict and the reason in the caption.
3. A last step: Σ* goes on forever, and L is the set of strings marked "in".

**A machine that decides** (states drawn): the user's decider as a DFA if it is one (see the DFA skill), reading one accepted input with one step per symbol and the verdict in words. If the decider is not finite-state, skip this visualizer and say which rung of the hierarchy it needs.

## 3. Points to make

- A language is a set of strings, usually infinite, and the code is a membership test for it. Edge cases (ε, very long inputs) are strings like any other: say whether each is in.
- Where the language sits on the Chomsky hierarchy decides the tool: regular (a regex or a DFA), context-free (a parser with a stack), beyond (general code). Name the user's.
- Operations on languages (union, concatenation, star) map onto regex operators and onto composing validators.

## Finish

Validate the page and tell the user where it is, as the guide describes.
