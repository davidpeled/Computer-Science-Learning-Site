---
name: visualize-abstract-syntax-tree
description: Use when the user asks to visualize, diagram or explain an abstract syntax tree (AST), a parser that builds one, or code that walks one, in code you wrote or changed, for example "show me how the expression parser you added builds its tree", "visualize what this ESLint rule visits" or "explain how the interpreter evaluates this AST". Produces a self-contained HTML page in the CS learning site's style that builds the user's real tree node by node from a real input, or walks it with their real visitor, evaluator or transform. Typical for recursive descent and Pratt parsers, expression evaluators and calculators, template and query languages, interpreters and compilers, linter rules and Babel or codemod plugins, formatters, and the TypeScript, Babel, Python ast or tree-sitter APIs.
---

# Visualize: Abstract syntax trees (automata)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to abstract syntax trees. The site's lesson ("Automata / Abstract syntax trees") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `300`, `{{FIELD_NAME}}` = `Automata`, `{{CONCEPT_NAME}}` = `Abstract syntax trees`, scenario `kind` = `"tree"`. Use `"tree"` even for a purely binary expression tree: operators and keywords need more than the 3 characters a `binary-tree` node holds, and statement nodes (an `if` has three children) do not fit two sides.

## 1. Find the tree in the code

Look for these, and decide which of two stories the page tells:

- **The node types.** A union or class hierarchy with a `kind`/`type` tag: `{ type: "BinaryExpression", operator, left, right }`, `class IfStmt`, `ast.BinOp`, `ts.SyntaxKind`. Each kind and its child fields is a row in your table.
- **The builder (story A: how the tree is made).** A parser: one function per grammar rule (`parseExpr`, `parseTerm`, `parsePrimary`), a precedence table and a loop (Pratt or precedence climbing), or a generated parser (yacc, ANTLR, PEG) whose actions return nodes. Before it, a tokenizer that cuts the text into tokens.
- **The walker (story B: what is done with the tree).** A recursive `evaluate`/`compile`/`print` with a `switch` on the node kind, a visitor object (`visitBinaryExpression`, ESLint's `{ BinaryExpression(node) {…} }`, Babel's `visitor`), or `ts.forEachChild`/`ast.NodeVisitor`.

If the user's code only uses a library's parser (Babel, TypeScript, `ast.parse`), the builder is not theirs: tell story B with their visitor, and draw the tree the library produces for a short real input (check the node names with the library's own docs or a quick run).

It is probably something else when the "tree" is a menu, a folder structure or a DOM the code builds by hand (`visualize-tree`), when the code decides whether a string fits a grammar without building nodes (`visualize-cyk-parsing`, `visualize-pushdown-automata`), or when the user asks about the class structure of the node types rather than one tree (`visualize-interpreter` or `visualize-composite` from the design patterns).

## 2. Pick the input

Choose one short real input that exercises the interesting part: two precedence levels and one pair of brackets (`2 * (3 + 4) - 5`), or a statement with one branch (`if (x > 3) y = x * 2; else y = 0;`). The tree must fit: at most 16 nodes, 7 leaves, labels of at most 6 characters. Label a node with what the code shows: the operator (`+`, `==`, `&&`), the keyword (`if`, `call`, `return`), the name (`x`, `total`) or the literal (`3`, `"a"` shortened). Long kind names become short labels (`BinaryExpression` → its operator, `CallExpression` → `call`), and the first caption says how you shortened them.

Write the whole finished tree once in `nodes`, root first, children in source order (left operand first, then right; condition, then, else).

## 3. Roles to look for

Use them in the "What changed in your code" table, named after the user's real code.

| Role | What to look for in the code |
| --- | --- |
| Tokenizer | The function or regex that turns text into tokens; the AST never sees spaces or comments |
| Grammar rule | One parse function per precedence level, or the precedence table; lower levels bind tighter |
| Node constructor | Where a node object is created from its operator and the operands already parsed |
| Grouping | Where brackets are skipped: they leave no node, the shape of the tree remembers them |
| Associativity | The loop that folds left (`left = node(op, left, right)`) or the recursion that nests right |
| Walker | The `switch` on node kind, or the visitor method per kind |
| Result per node | What a node hands its parent: a value, a type, generated code, a report |

## 4. Scenario outline

### Story A: building the tree (10 to 14 steps)

Every node starts in `hidden` and appears when the code creates it. Point `line` at the real line.

1. The input and its tokens, written in the caption. Nothing drawn yet.
2. The first leaf appears (`change`): the first number or name the lowest rule reads.
3. An operator is read: the left side so far is `focus`. Say which rule read it and which rule it asks for the right side.
4. Brackets open: the parser starts again from the lowest precedence. Nothing new is drawn.
5. Leaves and inner operator nodes appear one by one. When a node is made, it is `change` and its two operands are `accent`.
6. Brackets close: what they wrapped is `focus`, and no node is made for them.
7. A tighter operator's node is made before a looser one even reads its operator: say this is precedence, decided by which function made the node.
8. The root appears last: the operation done last.
9. The whole tree `settled`: so many tokens, so many nodes, no brackets.

### Story B: walking the tree (8 to 12 steps)

The whole tree is visible. Use `badges` for what each node hands its parent, `visited` with `strip` `"Done"` or `"Post-order"` for the order nodes finish.

1. The tree and the input it came from.
2. The walker enters the root (`focus`): it needs its children first, so it stays `accent` while waiting.
3. Down to the first leaf: its result is its own value or name (`change`, then `settled` with a badge).
4. A node whose children are all done computes its result (`change`, badge), then is `settled`.
5. A branch the walker skips (the other side of an `if`, the right of a short-circuit `&&`) is `dim`: say this is how the code avoids running it.
6. The root's result: the answer, the generated code or the reports, and the post-order in the strip.

For a linter or transform, the badge is what the rule decides about a node (`ok`, `warn`, `fix`), and only the kinds the visitor handles are `focus`; the others are walked through without stopping.

## 5. Points to make

- **Parse tree versus AST.** A grammar's parse tree has a node per rule applied and a leaf per token. The AST drops chains of one child, brackets and punctuation, and turns operator tokens into nodes. If the user's tree keeps brackets or `Paren` nodes, say why (formatters keep them to print the code back).
- **Precedence and associativity live in the parser, not in the tree.** The tree just has a shape; `1 - 2 - 3` is `(1 - 2) - 3` because the loop folds left. A bug where `a - b - c` computes `a - (b - c)` is a recursion that should be a loop.
- **Positions.** Real nodes keep `start`/`end` or line and column, so errors can point at the source. Say whether the user's nodes do.
- **Cost.** Recursive descent parses in O(n) tokens. Walking is O(nodes). A deeply nested input (thousands of brackets, a long `a + a + … + a` built right-nested) can overflow the stack in a recursive parser or walker: say whether the user's input can be that deep.
- **Immutability.** Transforms that return new nodes (Babel's `replaceWith`, a codemod) are easier to reason about than ones that mutate in place while walking.

## Finish

Validate the page and tell the user where it is, as the guide describes.
