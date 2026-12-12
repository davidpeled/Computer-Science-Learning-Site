---
name: visualize-decidable-languages
description: Use when the user asks whether a check, search or validator in their code is guaranteed to finish, why it needs a timeout, or to visualize decidable versus recognizable (semi-decidable) problems, for example "why can this search say yes but never no?", "show me why the proof search you added needs a time budget" or "can we make this checker always terminate?". Produces a self-contained HTML page in the CS learning site's style that runs a recognizer that loops on a no, the decider that fixes it (when one exists), and two recognizers run in turns as one decider. Typical for searches over unbounded spaces (counterexample search, fuzzers, proof or plan search, retry-until-success loops, crawlers), and validators that wait for a program or service to answer.
---

# Visualize: Decidable and recognizable languages (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to decidability. The site's lesson ("Automata / Decidable and recognizable languages") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Decidable and recognizable languages`, scenario `kind` = `"automaton"` for a machine that runs on a tape, `"diagram"` for searches and for running two recognizers in turns.

## 1. Find the question and classify it

Write down the yes-or-no question the user's code answers, and look at how it answers:

- **A recognizer**: a loop that searches and returns `true` when it finds a witness (a counterexample, a proof, a path, a match), with no point at which it can return `false` except by giving up (a timeout, a step budget, `maxIterations`). It says yes to every yes, and may run forever on a no.
- **A decider**: every path returns, and there is a bound you can state (the input is finite, the search space is finite, each step shrinks a measure). Name the bound.
- **A co-recognizer**: it returns `false` when it finds a reason to say no, and loops otherwise.

If the code has both a yes-search and a no-search, it can be made a decider by running them in turns (dovetailing); say whether it already does. If the question is about what another program does (does it halt, accept, return), it is usually not decidable at all: mention `visualize-halting-problem` and `visualize-rices-theorem`. Do not claim a search is "undecidable" just because it is slow; a finite space is always decidable.

## 2. Scenario outline

**The recognizer** (`"automaton"`, or `"diagram"` when the search is not tape-shaped): the user's search running on an input whose answer is no.

1. The search and its input; the caption names what it looks for.
2. One step per candidate examined, with the candidate on the tape or as a message. Mark the current one `focus`, the ones ruled out `dim`.
3. A few steps past the end of anything finite (the blanks, the next batch of candidates), then `"result": { "accepted": false, "text": "Still running" }`: the caption says a long wait looks exactly like a yes not yet found.

**The decider** (when one exists): the same input, with the bound that lets it stop; the last step `"result": { "accepted": false }` and a caption naming the bound.

**Two recognizers in turns** (`"diagram"`): nodes `input` (`client`), the decider (`class`), the yes-recognizer and the no-recognizer (`interface`, each with what it accepts and its current position as members). Edges from the decider to each, labeled "one move". Alternate messages ("move 1", "move 2") to each, mark the one moving `focus`, and end when one accepts: that one `settled`, the other `dim`, and the caption says one of the two always accepts after finitely many moves.

Keep to 6 to 12 steps per visualizer.

## 3. Points to make

- Decidable means the program always stops with yes or no. Recognizable means it can confirm a yes; a no may never come.
- A timeout turns a recognizer into something that always stops, but its "no" now means "not found in time", not "no". Say which answers in the user's code can be wrong.
- Decidable is exactly recognizable plus co-recognizable: if both a yes-witness and a no-witness can be searched for, run the searches in turns and the check always finishes.
- Some questions are recognizable and nothing more (does this program halt?), and their complements are not even recognizable.

## Finish

Validate the page and tell the user where it is, as the guide describes.
