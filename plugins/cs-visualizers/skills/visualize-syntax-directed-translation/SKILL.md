---
name: visualize-syntax-directed-translation
description: Use when the user asks to visualize or explain how attributes or values are computed over a parse tree in code you wrote or changed, semantic actions in a grammar, an attribute grammar, or a tree walk that passes information up and down, for example "show me how the calculator computes the value while parsing", "explain how the declared type reaches each variable" or "what do these $$ = $1 + $3 actions do". Produces a self-contained HTML page in the CS learning site's style that annotates the user's real tree node by node with what each rule computes. Typical for yacc and bison actions, ANTLR listeners and visitors, attribute grammars, evaluators, pretty printers and tree-to-code translators.
---

# Visualize: Syntax-directed translation (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to syntax-directed translation. The site's lesson ("Compilation / Syntax-directed translation") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `215`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `Syntax-directed translation`, scenario `kind` = `"tree"`.

## 1. Find the rules

A syntax-directed definition attaches a rule to each production. Look for:

- **Semantic actions in a grammar**: `expr: expr '+' term { $$ = $1 + $3; }`, ANTLR `{ … }` blocks, lalrpop's `=> …`.
- **A visitor or recursive walk** that returns a value per node (`visitBinary(node) { return visit(node.left) + visit(node.right) }`): each return is a synthesized attribute.
- **A parameter passed down** (`declare(node, type)` calling `declare(child, type)`), or a field set on children before visiting them: an inherited attribute.

| Role | What to look for in the code |
| --- | --- |
| Synthesized attribute | A value computed from the children and returned or stored on the node (`.val`, `.type`, `.code`) |
| Inherited attribute | A value handed from the parent or a left sibling to a child (a parameter, a context object) |
| Semantic rule | The action of one production; what it reads and what it writes |
| Evaluation order | Post-order for synthesized only (S-attributed, fits bottom-up parsing); left to right, parent first for L-attributed |
| Side effect | An action that prints, emits code or adds to a symbol table rather than computing a value |

## 2. Pick the input and the story

- **Synthesized (values flow up).** A short expression, `3 * 5 + 4`, parse tree with at most 16 nodes and 7 leaves (labels at most 6 characters: `E`, `T`, `F`, `digit`, the operator). Use `badges` for the attribute value (`val=15`).
- **Inherited (values flow down).** A declaration, `float a, b, c`: the type is read at the left and passed down the list to each name. Badges `inh=float`.

Draw the whole tree from the start (no `hidden`), since the parse is not the point; dim nodes whose attribute is not computed yet if it helps.

## 3. Scenario outline (8 to 12 steps)

Synthesized:

1. The tree and the rules, nothing annotated.
2. Leaves first: a `digit` gets its lexical value (`change`, badge).
3. A node whose children are all done applies its rule (`focus` on it, children `accent`, then the badge `change`).
4. Repeat up the tree; say which production's rule each step uses.
5. The root's value: the answer, everything `settled`. Say that this is post-order, which is why a bottom-up parser can do it while it reduces.

Inherited:

1. The tree of the declaration.
2. The type node synthesizes `float` (`change`).
3. The rule `L.inh = T.type` passes it to the list (`focus` on the edge's child, badge `inh=float`).
4. Down the list, each node passes it on; at each name, the action adds the name to the symbol table: say it in the caption.
5. All names typed, `settled`.

## 4. Points to make

- **Dependencies decide the order.** Any order that computes an attribute after the ones it reads works; a cycle means no order does.
- **S-attributed** definitions run during LR parsing (on each reduce); **L-attributed** ones run during LL or recursive descent parsing (inherited values are parameters, synthesized ones return values).
- **Side effects** (printing, emitting, symbol tables) depend on the order too, so say when the user's actions run.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
