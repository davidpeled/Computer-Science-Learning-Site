---
name: visualize-cfl-pumping-lemma
description: Use when the user asks why a grammar, a parser generator or a stack-based parser cannot check what their code needs (that a name is declared before use, that three counts match, that two parts of the input are identical), or asks to visualize the pumping lemma for context-free languages, for example "why can't my grammar check that every variable is declared?", "prove aⁿbⁿcⁿ needs more than a parser" or "show me why one stack is not enough". Produces a self-contained HTML page in the CS learning site's style that shows a repeated variable in a parse tree, then plays the pumping game on the user's language until the pumped string falls out of it. Typical for grammar rules that try to enforce declarations, matching tag names, equal lengths or repeated keys.
---

# Visualize: The pumping lemma for context-free languages (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the pumping lemma for context-free languages. The site's lesson ("Automata / The pumping lemma for context-free languages") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `The pumping lemma for context-free languages`, scenario `kind` = `"automaton"`.

## 1. Find the language and check it is really not context-free

Write down, in one line, the set of strings the user's grammar or parser would have to accept: "a list of declarations, then uses of only those names", "an opening tag and a closing tag with the same name", "n a's, n b's and n c's". It is **not context-free** when it needs two independent unbounded matches at once (three equal counts), or an arbitrary earlier substring repeated later (a name used again: the language ww).

It **is context-free** after all (and the page must say so instead) when one stack is enough: nested pairs, two matched counts (aⁿbⁿ), palindromes, tags from a fixed set of names. Then write the grammar rather than using the lemma, which can only show that a language is not context-free.

## 2. Scenario outline (two visualizers, strings only)

Both use `"states": []` and show a tape in every step; keep every tape at most 16 cells.

**Why long strings pump:** a small grammar for a context-free language close to the user's (aⁿbⁿ with S → a S b | a b works for most), and a string of 6 to 8 symbols.

1. The string on the tape (`"label": "s"`), one group `"S"` over all of it, `"result": { "accepted": true, "text": "In L" }`: the root makes the whole string.
2. One step per level down one path of the parse tree: the group `"S"` over what that variable makes, the cells outside it `dim`. Stop when a variable has repeated.
3. The split: groups u, v (`"mark": "focus"`), x, y (`"mark": "focus"`), z, leaving out empty parts. The upper copy makes v x y, the lower makes x. Name the pigeonhole principle: finitely many variables, so a tall enough tree repeats one.
4. Pump: the tape u v² x y² z (`"label": "uv²xy²z"`), still "In L"; then u x z the same way.

**The game:**

1. Suppose the user's language is context-free with pumping length p (pick p = 3). You pick s in L with |s| ≥ p, chosen so that any window of p symbols misses a whole block (aᵖbᵖcᵖ, or for ww: aᵖbᵖaᵖbᵖ only if it fits in 16 cells, else explain with p = 2).
2. The block that separates the ends `accent`: a window v x y of at most p symbols cannot touch both sides.
3. One concrete split with groups u, v, x, y, z.
4. Pump with i = 2 (and i = 0): the pumped string with its groups, `"result": { "accepted": false, "text": "Not in L" }`, and the counts in the caption.
5. Conclusion: every window fails the same way, so the language is not context-free.

## 3. Points to make

- One stack can match one thing against another, but once it pops it forgets: that is why three counts, or a name used twice, are out of reach.
- What to do instead: parse with a grammar for the structure, then check the rest in a second pass with a symbol table or counters. Compilers do exactly this for declarations and types.
- v and y pump **together**, on both sides of x, and the window v x y can sit anywhere: unlike the regular lemma, s must make every short window bad, not just the first p symbols.
- The lemma proves "not context-free" only; it never proves a language is context-free.

## Finish

Validate the page and tell the user where it is, as the guide describes.
