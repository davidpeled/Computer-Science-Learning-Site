---
name: visualize-chomsky-hierarchy
description: Use when the user asks which level of the Chomsky hierarchy the input their code reads belongs to, or why one tool is not enough for it, for example "can this be done with a regex?", "why does my regex for nested brackets keep missing cases?", "does this format need a real parser?" or "show me why the tokenizer can't check this". Produces a self-contained HTML page in the CS learning site's style that names the lowest level the user's language needs, runs a machine one level lower failing on a real input, then the machine that is enough on the same kind of input. Typical for regexes asked to match nesting, hand-written validators, tokenizers next to parsers, template and markup checkers, and rules such as "declared before use" that a grammar alone cannot check.
---

# Visualize: The Chomsky hierarchy (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Chomsky hierarchy. The site's lesson ("Automata / The Chomsky hierarchy") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `The Chomsky hierarchy`, scenario `kind` = `"automaton"`.

## 1. Find the language and its level in the code

- **The language:** the set of inputs the user's code accepts (returns true for, or parses without an error). Write it in one plain sentence, and as a small formal pattern if one fits (`aⁿbⁿ` for "every opener closed", `aⁿbⁿcⁿ` for "three counts that must agree").
- **The tool the code uses**, which is the level it can reach:
  - **Type 3, regular:** a regex (without backreferences), a loop with a small fixed state (`mode`, `inString`), a DFA table. Memory: a fixed number of states.
  - **Type 2, context-free:** one stack (an array used with `push` and `pop`), a recursive-descent parser (the call stack), a parser generator. Memory: a stack that only looks at its top.
  - **Type 1, context-sensitive:** a pass that rewrites or marks the input in place, or a check after parsing that compares distant parts (a symbol table for "declared before use", matching start and end tag names, types that must agree). Memory: about as much as the input.
  - **Type 0, recursively enumerable:** arbitrary code that may loop: an interpreter, an evaluator, a search with no bound.
- **The level the language needs:** the lowest one that can recognize it. Separate it from the level below with one short input: nesting depth deeper than the states can count (for Type 3 vs 2), two or more counts that must agree or a repeated name (for 2 vs 1), "does this program stop" (for 1 vs 0). Regexes with backreferences (`\1`) are not regular at all: say so if the code uses them.
- **The mismatch, if there is one:** a regex asked to match nesting (Type 2 language in a Type 3 tool), a grammar asked to check names (Type 1 rule in a Type 2 tool), or the opposite: a full parser for something a regex does (more than it needs).

## 2. Scenario outline (two visualizers)

**The level below runs out** (the machine the user's code is, or the one it would need to be one level down):

1. The machine and a short input that is **in** the user's language, chosen to need more memory than the machine has (at most 12 symbols). The start state `focus`. Say what this machine can remember.
2. One step per symbol read. For a finite automaton, a `badge` on the current state with what it remembers (`"2 a's"`); mark the step where it has to reuse a state `change` (the arrow loops back: it forgot something). For a pushdown automaton, the stack beside it (bottom first); mark the step where the count it needs was already popped `change`.
3. The verdict, wrong, in words: `"result": { "accepted": false, "text": "Rejected, wrongly" }` (or `true` with `"Accepted, wrongly"`). Say why no version of this machine can be right: any fixed number of states runs out, or one stack can check one count against another, never two.

**The level that is enough** (the user's real code, read as a machine of the right level, or a sketch of the code they should have):

1. The same kind of input, at the start.
2. The run, one step per move (a PDA's push and pop; a bounded machine crossing symbols off on its own input, with the head moving both ways). If a run is long, show one full round and say the rest repeats.
3. The verdict, right, in words, with what the extra memory bought.

Use 6 to 14 steps for each. Missing arrows reject: say so in the first caption and leave the dead state out. Keep every label within the kit's limits (state 4 characters, arrow 7: `"a,ε→A"`, `"b,y,z→L"`).

## 3. Points to make

- The levels are nested and every step up is strict: each one recognizes everything below it, plus a language that proves it is more. Name the user's language's level and the separating language.
- Pick the lowest level that does the job. A lower tool than the language needs always misses a case (deeper nesting, a longer count); a higher one costs speed, clarity and sometimes termination.
- Real systems stack the levels: a regular tokenizer, a context-free parser, then a pass with a symbol table or a type checker for the context-sensitive rules. Show where the user's check belongs in that pipeline.
- Everything up to Type 1 always stops (a bounded tape has finitely many configurations). Type 0 is where "it may run forever" and undecidable questions (the halting problem, Rice's theorem) begin: if the user's check needs to run their language's programs, say so plainly.
- Link the reader to the site's lesson for each level the page touches: regular languages, context-free languages, Turing machines and computability.

## Finish

Validate the page and tell the user where it is, as the guide describes.
