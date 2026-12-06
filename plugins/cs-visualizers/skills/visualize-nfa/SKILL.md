---
name: visualize-nfa
description: Use when the user asks to visualize or explain a nondeterministic finite automaton in code you wrote or changed, or code that tracks a set of possible states at once (a regex engine, a pattern matcher, a multi-pattern scanner), for example "show me how the matcher follows every alternative", "why does this keep a set of active states?" or "visualize the NFA for this pattern". Produces a self-contained HTML page in the CS learning site's style that runs the user's real NFA on an input, marking every state it could be in after each symbol, including ε-moves, and says the verdict in words. Typical for Thompson-style regex engines (RE2, Go regexp, Rust regex), glob and wildcard matchers, Aho-Corasick style scanners, and grammars of alternatives.
---

# Visualize: Nondeterministic finite automata (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to NFAs. The site's lesson ("Automata / Nondeterministic finite automata") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Nondeterministic finite automata`, scenario `kind` = `"automaton"`.

## 1. Find the machine in the code

The code simulates an NFA when it keeps a **set** (or list, or bitset) of current states and, for each input symbol, replaces it with every state reachable from any of them. Look for:

- a set of states or "threads" (`current`, `active`, `clist`/`nlist`) updated once per symbol,
- a transition table whose entries are **lists** of states, or arrows that can be missing,
- **ε-moves**: arrows taken without reading (`split`, `jump`, `epsilon`), and a closure function that follows them (`addThread`, `closure`, `followEpsilons`),
- acceptance when **any** state in the final set is accepting (`some`, `any`, `match` found in the list).

Not an NFA simulation: a **backtracking** matcher that tries one alternative at a time and backs up on failure (PCRE, JavaScript's `RegExp`, Java's `Pattern`). Its page is a search tree, not a set of states; say so, and point out that it can take exponential time where the set simulation is linear.

## 2. Scenario outline (automaton)

Draw the NFA itself: its states, its arrows (several per symbol where the NFA forks, `"ε"` labels for ε-moves). Pick an input where at least one guess dies and one survives, at most 16 symbols.

1. The start state `focus`, the input on the tape, `head` at 0.
2. If the start has ε-arrows: one step for the ε-closure. The states it adds `change`, the ε-arrows `change`. Name the set: "{s, p0, t0}".
3. One step per symbol: every state of the new set `focus`, every arrow taken on that symbol `focus`, states added by ε-moves `change`. A state of the old set with no arrow for the symbol gets a `"stuck"` badge: that guess dies. Write the set in the caption.
4. The end: the accepting states in the final set `settled`, the others `focus`, `"result": { "accepted": true }` (or false). Say that **at least one** guess worked, or that every guess failed.

## 3. Points to make

- Nondeterminism is a way to describe a language, not a way to run it: the simulation follows all guesses at once, so it is linear in the input times the number of states.
- NFAs are smaller and easier to build than DFAs (Thompson's construction makes one from any regex), and they recognize exactly the same languages: the subset construction turns any NFA into a DFA, at the risk of up to 2ⁿ states.
- If the code backtracks instead, name the risk: patterns like `(a|a)*b` take exponential time on a long run of a's. The set simulation does not.

## Finish

Validate the page and tell the user where it is, as the guide describes.
