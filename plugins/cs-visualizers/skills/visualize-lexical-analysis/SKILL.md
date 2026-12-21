---
name: visualize-lexical-analysis
description: Use when the user asks to visualize or explain a lexer, scanner or tokenizer in code you wrote or changed, for example "show me how the tokenizer you added splits this line", "why does the lexer read >= as one token" or "explain how keywords are told apart from names". Produces a self-contained HTML page in the CS learning site's style that runs the user's real tokenizer on a real input, character by character, with longest match and the tokens it emits. Typical for hand-written scanners, regex-based tokenizers, syntax highlighters, query and filter languages, template engines, config and markup parsers, and lex or flex specifications.
---

# Visualize: Lexical analysis (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to lexers. The site's lesson ("Compilation / Lexical analysis") is the reference for the idea itself, and `../../kit/examples/trace.html` is a finished page of exactly this kind.

Page settings: `{{FIELD_HUE}}` = `192`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `Lexical analysis`, scenario `kind` = `"trace"`.

## 1. Find the lexer

Look for a loop over the characters of a string with a position index (`while (pos < src.length)`), a `switch` on the current character or a character class (`isDigit`, `/[a-z_]/`), a list of regexes tried in order or one big alternation with named groups, or a lex/flex rule file. Its output is a list of `{ kind, text }` tokens, or a `next()` that returns one at a time.

Find these parts and name them in the "What changed in your code" table:

| Role | What to look for in the code |
| --- | --- |
| Character classes | `isDigit`, `isLetter`, a regex class; the table's column headers |
| States | The variable that remembers what is being read (`inNumber`, `state = "ident"`), or the regex alternative being matched |
| Transition | The `if`/`case` that moves from one state to the next on a character class |
| Accepting states | The states where a token may end, and the kind each one gives |
| Longest match | The loop that keeps reading while the next character still fits (`while (isDigit(peek()))`), or the code that remembers the last accepting position |
| Keywords | A set or map looked up after reading a name (`KEYWORDS.has(text)`) |
| Skipped text | Where spaces and comments are read and dropped |
| Lexical error | What happens on a character no state accepts |

A hand-written lexer often has no explicit states: each branch of the `switch` is one, and the inner `while` is the loop on that state. Draw them as table rows anyway and say so in the first caption.

## 2. Pick the input

One short line (at most 16 characters, every cell one character) that shows longest match and a keyword next to a name: `if ifx>=10`, `x1 <= y2`, `while w=0`. Use the user's own token kinds and keywords.

## 3. Scenario layout

- `input` `{ "label": "Input" }`: the characters, `head` on the next one, read ones `dim`, and `groups` under each finished lexeme with its token kind (`settled`), and under the lexeme being read (`focus`).
- `table` `{ "label": "Transitions", "corner": "State" }`: rows are states, columns character classes (at most 9), cells the next state or `null`. Mark the cell the lexer just used (`focus`).
- `output` `{ "label": "Tokens" }`: one line per emitted token, like `<id, ifx>` or `KEYWORD if`.
- `action`: `read i`, `emit <id, ifx>`, `skip space`, `error: unexpected #`.

## 4. Scenario outline (10 to 14 steps)

1. The input and an empty token list: the lexer starts in its start state.
2. A few characters read (group them in one step when they take the same branch): the current state's row and the used cell are `focus`.
3. The next character does not fit: the lexer goes back to the last accepting state and emits the token (`change` on the new output line, the group `settled`).
4. The keyword check: `if` is read as a name, then found in the keyword set, so it becomes a keyword token. Contrast with `ifx`, which is longer and stays a name: longest match wins before keywords are checked.
5. A two-character operator (`>=`): the lexer reads `>` and peeks at `=` before deciding.
6. A space is read and skipped: no token.
7. End of input: the last token is emitted; verdict `{ "holds": true, "text": "6 tokens" }`, or `holds: false` with the bad character for an input with a lexical error.

## 5. Points to make

- **Longest match** and **rule order** are the two rules that make tokenizing unambiguous. Say which line enforces each in the user's code.
- **Keywords after names**: reading every word as a name and then looking it up keeps the machine small.
- **Cost**: each character is read a constant number of times, so lexing is linear, unless backtracking after a failed longer match can reread a lot (rare; name it if the user's regexes can do it).
- **Errors**: a good lexer reports the position and goes on, so the parser can report more than one problem.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
