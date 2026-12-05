---
name: visualize-trie
description: Use when the user asks to visualize, animate or explain step by step how a trie (prefix tree) works in code you wrote or changed, for example "show me how the autocomplete you built finds suggestions", "animate inserting words into the trie", or "why does this prefix lookup stop early". Produces a self-contained HTML page in the CS learning site's style that draws the trie letter by letter, plays inserts that reuse shared prefixes, lookups that hit a word, a prefix or a dead end, and collecting every word under a prefix, with the user's real code. Typical for autocomplete and search suggestions, spell checkers and word games, command or route matching by path segment, and longest-prefix matching.
---

# Visualize: Trie (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to a trie. The site's lesson ("Data Structures / Trie") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Trie`, scenario `kind` = `"tree"` (a node can have any number of children).

## 1. Confirm it is really a trie

Look for all of these:

- A **node with a map or array of children keyed by one symbol**: `children: Map<string, Node>`, `Record<string, Node>`, `Node[26]`, or children keyed by a path segment or a bit.
- A **word-end marker** on the node: `isWord`, `isEnd`, `terminal`, a stored `value`, or a count.
- An **insert** that walks the symbols of a key and creates missing children, and a **lookup** that walks the same way and stops when a child is missing.
- Often a **prefix query**: `startsWith`, `wordsWithPrefix`, `suggest`, `autocomplete`, which walks to a node and collects its subtree.

It is probably something else when:

- the code keeps a sorted list of strings and binary-searches it for a prefix: say so, and use `visualize-binary-search` if that is the point,
- one node holds a whole string and compares it with smaller or larger keys: that is a **binary search tree** (use `visualize-binary-search-tree`),
- the structure is a `Set` or a hash map of whole words: that is a **hash map** (use `visualize-hash-map`).

A **radix tree** (compressed trie) stores several letters on one edge. Use this skill, put the whole chunk in the node's label (up to 6 characters), and say in the lead sentence that the code compresses single-child chains.

## 2. Pick the sample

Use 4 to 7 of the user's real keys (or keys shaped like them), chosen so that **some share a prefix**, **one key is a prefix of another** (`do` and `dog`), and one branch has nothing in common with the rest. Keep within the tree limits: at most 16 nodes and 7 leaves, labels of 6 characters. Give each node the id of the prefix that leads to it (`"p:ca"`), label it with its last symbol, and call the root `root`. List children in the order the code would iterate them (a `Map` keeps insertion order; an array of 26 is alphabetical), because that is the order a prefix query returns words in.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Node | The class with the children map and the word-end marker |
| Root | The empty-prefix node the trie starts from |
| Insert | The loop that creates missing children, and the line that sets the marker |
| Lookup | The loop that follows children, and its early exit when one is missing |
| Prefix query | The walk to the prefix node, and the recursion or stack that collects its subtree |
| Payload | Anything stored on word nodes: a count, a rank, a value, a handler |

## 4. Scenario outline

8 to 14 steps. Describe the **finished trie** once as the nodes, and hide the nodes that do not exist yet with `hidden`. Put the **whole word** in the `badge` of the node it ends at (`"cart"`, at most 8 characters), so the word-end marker is visible. For lookups, use `strip` (`"Path"`) and `visited` for the nodes walked so far: the chips spell the prefix.

1. The empty trie: only the root. Explain that a path spells a prefix and a badge marks a whole word.
2. **Insert**, one step per word: the reused path `accent`, the new nodes leaving `hidden` and marked `change`, the badge appearing. Say how many nodes were new. Include a word that adds **no** node (a prefix of a word already there), if the sample has one.
3. The built trie: how many letters were stored versus how many the words have in total.
4. **Lookup**, one step per symbol: the path `accent`, the current node `focus`. Show the three outcomes: a word (last node `settled`), a prefix only (found but not marked), and a dead end (stops at the missing child).
5. **Prefix query**: the prefix node `focus`, its subtree `settled`, the collected words in the caption in the code's order, and how many words were never touched.

Point each step's `line` at the child lookup, the creation of a child, the marker, the early exit and the collecting loop.

## 5. Cost to mention

Insert and lookup are O(k) for a key of length k, independent of how many keys are stored. A prefix query is O(k) plus the size of the subtree it returns. Memory is the weak spot: one map (or array) per node, so it is large for few, unrelated keys; say whether this code uses a map (sparse, slower per step) or a fixed array (fast, wasteful). If the code only ever checks whole keys, a hash set would do the same job with less memory.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
