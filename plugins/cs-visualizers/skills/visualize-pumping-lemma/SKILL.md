---
name: visualize-pumping-lemma
description: Use when the user asks why a regular expression or a finite state machine cannot do what their code needs (match balanced brackets, pair opening and closing tags, check that two counts are equal), or asks to visualize the pumping lemma, for example "why can't a regex validate nested parentheses?", "prove this needs a parser" or "show me why my state machine can't count". Produces a self-contained HTML page in the CS learning site's style that shows a DFA going round a loop on a long string, then plays the pumping game on the user's language until the pumped string falls out of it. Typical for regex-based validators of nested or paired syntax (HTML, JSON, brackets, quotes with escapes), and protocol checks that need to count.
---

# Visualize: The pumping lemma (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the pumping lemma. The site's lesson ("Automata / The pumping lemma") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `The pumping lemma`, scenario `kind` = `"automaton"`.

## 1. Find the language and check it is really not regular

Write down, in one line, the set of strings the user's code must accept: "strings of ( and ) where every ( is closed", "a tag name followed later by the same tag name", "n a's then n b's". It is **not regular** when accepting it needs to remember something that can grow without limit: a nesting depth, a count, an arbitrary earlier substring.

It **is regular** after all (and the page must say so instead) when the growth is bounded: nesting at most 3 deep, counts up to a fixed limit, a fixed set of tag names. Then a DFA exists; it may just be large. Never use the lemma to claim a language is regular: it can only show that one is not.

## 2. Scenario outline (two visualizers)

**Why long strings loop** (states drawn): a small DFA from the user's code or a simple stand-in (at most 5 states), and an accepted input longer than its number of states p.

1. The DFA, the input on the tape (`"label": "s"`), the start state `focus`, a badge counting symbols read.
2. One step per symbol until a state repeats: that state `change`, with a badge listing both times it was visited (`"after 0,3"`). Name the pigeonhole principle.
3. The split: `groups` on the tape for x (before the loop), y (around it, `"mark": "focus"`) and z (the rest), leaving out an empty x or z; the loop's arrows `accent`.
4. Pump: the tape x y y z (`"label": "xy²z"`), `"result": { "accepted": true, "text": "In L" }`; then x z the same way.

**The game** (no states: `"states": []`, every step shows a tape):

1. Suppose the language is regular with pumping length p (pick p = 4 or so). You pick s in L with |s| ≥ p, chosen so that the first p symbols are all the same kind (p opening brackets, p a's). Result "In L".
2. The first p cells `focus`: any split with |xy| ≤ p puts y inside them.
3. One concrete split with groups x, y, z.
4. Pump with i = 2 (and i = 0): the pumped string on the tape with its groups, `"result": { "accepted": false, "text": "Not in L" }`, and the counts in the caption.
5. Conclusion: every split fails the same way, so the language is not regular.

Keep every tape at most 16 cells: with p = 4 a pumped aᵖbᵖ is 10.

## 3. Points to make

- A regex or a DFA has a fixed number of states, so it cannot keep an unbounded count; that is the whole reason.
- What to use instead: a counter or a stack (a pushdown automaton, a recursive-descent parser, a real HTML or JSON parser).
- If the input really is bounded (nesting depth capped), a regex can work but grows with the bound; say how much.

## Finish

Validate the page and tell the user where it is, as the guide describes.
