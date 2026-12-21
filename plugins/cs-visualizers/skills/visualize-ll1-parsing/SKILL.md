---
name: visualize-ll1-parsing
description: Use when the user asks to visualize or explain a top-down parser in code you wrote or changed, a recursive descent parser, a predictive parser or an LL(1) parse table, for example "show me how the parser you added reads this expression", "why does it pick this rule" or "explain where this syntax error comes from". Produces a self-contained HTML page in the CS learning site's style that runs the user's real parser on a real input with its stack, its remaining input and the table entry it uses at every step. Typical for hand-written recursive descent parsers, expression and query parsers, config and DSL parsers, ANTLR or LL parser generators, and course assignments on predictive parsing.
---

# Visualize: LL(1) parsing (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to top-down parsing. The site's lesson ("Compilation / LL(1) parsing") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `215`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `LL(1) parsing`, scenario `kind` = `"trace"`.

## 1. Find the parser

Two shapes are common:

- **Table-driven.** A stack of grammar symbols, a table `M[nonterminal][terminal]` holding productions, and a loop: if the top is a terminal, match it; if it is a nonterminal, pop it and push the right side of `M[top][next token]` in reverse.
- **Recursive descent.** One function per nonterminal (`parseExpr`, `parseTerm`), each choosing what to do by looking at the next token (`if (peek() === "+")`). The call stack is the parser's stack, and each `if` on the next token is a table entry. Draw it as the table-driven trace anyway, and say so in the first caption: the stack cells are the pending functions and symbols.

| Role | What to look for in the code |
| --- | --- |
| Lookahead | `peek()`, `current`, `tokens[pos]`: the one token the parser decides on |
| Expand | Choosing an alternative for a nonterminal by the lookahead (the table cell, or the `if`) |
| Match | `expect("+")`, `eat(")")`: consuming a terminal that must be next |
| ε choice | The branch that consumes nothing (`E' → ε`), taken when the lookahead is in FOLLOW |
| Left recursion removed | `E → T E'` style rules, or a `while (peek() === "+")` loop instead |
| Error | `throw new SyntaxError("expected … at …")`, or an empty table cell |

## 2. Pick the input

One input of about 5 to 7 tokens with two precedence levels, like `id + id * id`, using the user's real token kinds. A second, failing input is worth a second player when the change touches error handling (`id + * id`).

## 3. Scenario layout

- `stack` `{ "label": "Stack" }`: bottom first, `$` at the bottom, the top `focus`, what was just pushed `change`.
- `input` `{ "label": "Input" }`: the tokens and `$`, `head` on the lookahead, read tokens `dim`.
- `table` `{ "label": "Parse table", "corner": "" }`: rows nonterminals, columns terminals (at most 9), cells like `E → T E'` (at most 18 characters). The cell used is `focus`. For a recursive descent parser, fill only the entries the code really has.
- `output` `{ "label": "Productions" }`: the productions used, in order: a leftmost derivation.
- `action`: `expand E → T E'`, `match id`, `expand E' → ε`, `error`.

## 4. Scenario outline (12 to 17 steps, or group repeated moves)

1. Stack `$ E`, the whole input, nothing used yet.
2. Expand the start symbol: the table cell under the lookahead is `focus`, the right side pushed is `change`.
3. Expand again until a terminal is on top, then match it: the token turns `dim`, the head moves.
4. An ε expansion: say it was chosen because the lookahead is in FOLLOW, not FIRST.
5. The tighter operator's rule is expanded deeper in the stack: that is where precedence comes from.
6. End: stack `$`, input `$`, verdict `{ "holds": true, "text": "Accepted" }`. The output is the leftmost derivation.

For the error player: stop on the empty cell (`focus`) and give the verdict `{ "holds": false, "text": "Syntax error: no entry for T, *" }`, naming what was expected (the FIRST set of the top).

## 5. Points to make

- **One token decides.** That is what LL(1) means: left to right, leftmost derivation, one token of lookahead. Two productions in one cell is a conflict, and the grammar must be rewritten.
- **Left recursion and common prefixes** must be removed (`E → E + T` loops forever); say how the user's grammar did it.
- **Cost.** Linear in the input; every token is matched once.
- **Errors** are found at the first token that cannot start or continue anything, so messages can name what was expected.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
