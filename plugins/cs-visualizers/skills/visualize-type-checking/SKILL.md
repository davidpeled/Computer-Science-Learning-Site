---
name: visualize-type-checking
description: Use when the user asks to visualize or explain a type checker, type inference, implicit conversions or name resolution through scopes in code you wrote or changed, for example "show me how the checker you added types this expression", "why does it insert a conversion here", "where does this type error come from" or "which declaration does this name refer to". Produces a self-contained HTML page in the CS learning site's style that types the user's real tree bottom-up, or looks names up through their real chain of scopes. Typical for compilers and interpreters, DSL and query validators, schema checkers, linters, TypeScript compiler API and Babel plugins, and course assignments on semantic analysis.
---

# Visualize: Type checking (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to type checking. The site's lesson ("Compilation / Type checking") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `215`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `Type checking`, scenario `kind` = `"tree"` to type an expression, or `"trace"` to resolve names through scopes.

## 1. Find the checker

- **Typing an expression.** A recursive `check(node)` or `typeOf(node)` with a `switch` on the node kind that returns a type, a table of operators and the types they accept, a `widen` or `coerce` function, and errors thrown or collected (`errors.push(message)`).
- **Resolving names.** A symbol table that is a stack or a chain of maps (`scope.parent`), `enter()`/`exit()` around blocks, `declare(name, info)` and `lookup(name)` that walks outward.

| Role | What to look for in the code |
| --- | --- |
| Type of a leaf | A literal's type from its form; a name's type from the symbol table |
| Operator rule | What an operator needs and gives (`int + float` gives `float`) |
| Conversion | Where a node is wrapped (`inttofloat`, a `Cast` node) or a coercion recorded |
| Assignment rule | The target's type must accept the value's type: widening allowed, narrowing an error |
| Error | The message and the node it points at |
| Scope | `enter`/`exit`, `parent`, a stack of maps |
| Lookup | Innermost scope first, then outward; not found is an error |

## 2. Typing an expression (tree)

Pick one statement that needs a conversion, like `pos = init + rate * 60` with `pos`, `init`, `rate` declared `float`, and if the change touches errors, one that fails (`count = total / 2.5` with `count: int`). Draw the expression tree (at most 16 nodes, labels at most 6 characters), the whole tree visible.

Outline (6 to 10 steps): 1. the tree and the declarations, in the caption. 2. Leaves: a name's type from the table, a literal's from its form (badge `float`, `int`, `change`). 3. An operator whose operands disagree: the narrower one is wrapped (say which node the code adds, the badge `int→float`, `accent`). 4. Up to the assignment. 5. The verdict: well typed, with the conversion it inserted, or the error, at the node that caused it (`change` on it, in the caption the exact message the user's code gives). Use `visited` with `strip: "Typed"`.

## 3. Resolving names (trace)

- `stack` `{ "label": "Scopes", "vertical": true }`: one cell per open scope, innermost on top, each with its names as `note`.
- `input` `{ "label": "Program" }`: the tokens of a short program with nested blocks (`{ int x; { float x; x } x }`), `head` on the current one.
- `output` `{ "label": "Lookups" }`: `x → float (block 2)`.
- `action`: `enter block`, `declare x: int`, `lookup x`, `exit block`.

Outline (8 to 12 steps): open the outer block, declare, open the inner block, declare the same name (it hides the outer one, `accent`), look it up (the inner scope is `focus`, found), close the block (the cell disappears), look up again (now the outer declaration), and a name that is not declared anywhere: verdict `holds: false` with the user's error message.

## 4. Points to make

- **Bottom-up.** A node's type needs its children's, so checking is a post-order walk, the same order as synthesized attributes.
- **Widening versus narrowing.** Converting to a type that holds every value is safe and can be inserted silently; the other way loses information and should be an error or need an explicit cast.
- **Static versus dynamic.** Say whether the user's check runs before the program does, or as it runs.
- **Scopes are a stack** because blocks nest; lookups are as cheap as the number of open scopes, or constant with one hash map per name holding a stack of declarations.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
