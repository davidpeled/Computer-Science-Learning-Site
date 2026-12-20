---
name: visualize-incompleteness
description: Use when the user asks to visualize or explain an encoding of code or data as numbers or strings that the code you wrote or changed then reasons about, or a self-reference or diagonal argument behind a limit of their tool, for example "show me how the serializer you added numbers these expressions", "why can't this analyzer decide every case?" or "explain why a program can't check itself completely". Produces a self-contained HTML page in the CS learning site's style that encodes the user's real expression symbol by symbol into a number and back, or builds the diagonal table that defeats any complete checker. Typical for serializers, hashing and content addressing of ASTs, quines and self-hosting compilers, static analyzers and verifiers, and questions about undecidability and the limits of testing.
---

# Visualize: Gödel's incompleteness theorem (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Gödel numbering and the diagonal argument. The site's lesson ("Logic / Gödel's incompleteness theorem") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Gödel's incompleteness theorem`, scenario `kind` = `"truth-table"`.

## 1. Find the encoding or the diagonal

- **Encoding**: a function from expressions, code or records to numbers or byte strings (an opcode table, a serializer, a hash of an AST). Find its symbol table and how it combines codes (appending digits, shifting bits, prime powers).
- **Decoding**: the inverse. An encoding is only useful for self-reference if a program can undo it.
- **The diagonal**: a list of programs, rules or formulas, each applied to an input; flipping the answer on the diagonal gives something not on the list. In the user's setting this is "a checker run on its own description" or "a rule set that talks about its own rules".

## 2. Scenario outline

### Numbering (a table, 6 to 12 steps)

Columns: `#` and `Symbol` (`input: true`), `Code`; `"noteLabel": "Number so far"` (at most 24 characters, so 24 digits at most: pick a short expression).

1. The expression and the symbol table.
2. One step per symbol: fill its code (`change`), `focus` the row, update the note with the number so far, then mark the row `settled`.
3. The `verdict` `⌜expression⌝ = number`, and the decoding back, to show nothing is lost.

### The diagonal (a table, 5 to 9 steps)

Rows: the first 3 to 6 items of the list (`input: true` labels of at most 6 characters) and a last row `D`; columns: the inputs `n = 0`, `n = 1`, …; cells: the answer of item k on input n; `"noteLabel": "Compared with D"`.

1. The list and what a cell means; the `D` row blank and `accent`.
2. One step per diagonal cell: `focus` it, fill `D`'s cell with the opposite (`change`), note "differs at n = k".
3. The `verdict` "D differs from every item", and the twist: if D could itself be written as an item of the list (it can, whenever the answers are computable or checkable), D applied to its own number contradicts itself.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Symbol table | Opcodes, token ids, an alphabet |
| Encoder / decoder | `serialize`/`parse`, `encode`/`decode`, a hash with a lookup |
| The list | All programs, all rules, all inputs a checker could get |
| The diagonal | Running a thing on its own description |

## 4. Points to make

- **Encodings make self-reference possible.** Once code is data, a program can be asked about itself.
- **The diagonal defeats every complete checker.** No analyzer decides every property of every program (the halting problem is the same argument); real tools give up completeness and still help.
- **Unprovable is not unknowable.** A stronger system proves G, and then has a G′ of its own.
- **Do not overstate it.** The theorem is about computable axiom systems strong enough for arithmetic, nothing more.

## Finish

Validate the page and tell the user where it is, as the guide describes.
