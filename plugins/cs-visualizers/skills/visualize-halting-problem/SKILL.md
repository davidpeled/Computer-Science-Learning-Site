---
name: visualize-halting-problem
description: Use when the user asks why a check their code (or a tool) wants to make about other programs cannot be exact, or asks to visualize the halting problem or undecidability in their code, for example "why can't the analyzer you wrote just tell whether this script finishes?", "show me why this dead-code check has false alarms", or "is detecting infinite loops in user scripts possible?". Produces a self-contained HTML page in the CS learning site's style that plays the halting problem's proof by contradiction against the user's real checker, and places the question outside every decidable class on the class map. Typical for linters, static analyzers, sandbox and script runners with timeouts, workflow or rule engines that accept user logic, and checks of program equivalence or reachability.
---

# Visualize: Halting problem (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the halting problem and undecidability. The site's lesson ("Complexity / Halting problem") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Halting problem`, scenario `kind` = `"diagram"` for the proof against the user's checker, `"classes"` to place the question on the map.

## 1. Confirm the question is really undecidable

The user's code (or the question they ask) is undecidable when it must answer, **for every program it could be given**, a yes or no question about what that program **does** when it runs: whether it stops, reaches a line, returns a value, throws, or behaves like another program (Rice's theorem). Look for:

- a function that takes code, a script, a rule set or a workflow as **input** and inspects it (`analyze(source)`, `willTerminate(script)`, `isReachable(node)`),
- user-supplied logic that is **Turing-complete**: loops with arbitrary conditions, recursion, unbounded memory,
- a **timeout**, step budget or watchdog that stands in for an answer the code cannot compute.

It is **decidable** after all when:

- the input language is restricted so every program stops (loops of a fixed count, no recursion, a finite state machine, SQL without recursion): then say so, and use a complexity skill instead,
- the question is about how the code is **written** (does it contain `eval`, is it longer than 100 lines), not what it does,
- the program has a fixed, small, finite memory: in principle decidable by trying every state, though usually far too slow.

If the user's checker is an approximation, the page should say which way it errs: false alarms (it rejects some safe programs) or misses (it accepts some bad ones). One of the two must happen.

## 2. Scenario outline (diagram)

Use the user's real checker as `halts` (or the property it decides). Nodes: `main` (`client`), the paradox program (`class`), the user's checker (`interface`, with its real name and signature as a member), and the two outcomes as `object` nodes. Edges: main runs paradox, paradox asks the checker, paradox goes to each outcome. Paste a short paradox written in the user's language next to the checker's real signature as the code.

1. The checker, assumed perfect, `accent`. Name what it promises.
2. The paradox: ask the checker about the program run on its own text, then do the opposite.
3. main runs paradox on its own source (`message` on the edge).
4. paradox asks the checker about itself (`message`).
5. Case 1: the answer is yes (`message` with `"reverse": true`), then the opposite happens (`change`), and the checker is wrong (`dim`).
6. Case 2: the answer is no, the opposite happens, the checker is wrong again.
7. The conclusion: no perfect checker exists, `settled` on the program and both outcomes.

For a property other than halting (reachability, returning null, equivalence), keep the same shape: paradox asks the checker "does this program have the property?" and then makes sure it does not, or does.

## 3. Scenario outline (classes)

Show `primes`, `sat` and a hard decidable problem inside the map, every class visible with `expspace` in `accent`. Then the user's question as a chip in the `undecidable` region (`change`), with an arrow **from** `halting` to it when the page explains the reduction ("if you could answer mine, you could answer halting"). End on the reduction's caption.

## 4. Points to make

- Undecidable is about every input at once. The user's checker can be right on all the programs they care about; it just cannot be right on all programs.
- Name the trade the code makes: a timeout (calls slow programs stuck), a conservative analysis (false alarms), a heuristic (misses), or a restricted language (some programs cannot be written).
- If the checker is used for safety, say which errors are acceptable here and which are not.

## Finish

Validate the page and tell the user where it is, as the guide describes.
