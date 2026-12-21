---
name: visualize-compiler-phases
description: Use when the user asks to visualize, diagram or explain the pipeline of a compiler, transpiler, interpreter or build tool in code you wrote or changed, for example "show me how the template compiler you added turns a template into code", "draw the stages of this DSL" or "explain what each pass of the bundler plugin does". Produces a self-contained HTML page in the CS learning site's style that follows one real input through the user's real stages, from text to output. Typical for DSL and template compilers, query languages, transpilers and Babel or SWC pipelines, schema and code generators, config languages and toy compilers.
---

# Visualize: The phases of a compiler (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to compiler pipelines. The site's lesson ("Compilation / The phases of a compiler") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `215`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `The phases of a compiler`, scenario `kind` = `"diagram"`.

## 1. Confirm there is a pipeline

Look for a chain of functions or classes where each one takes what the previous one made: `tokenize(text)` → `parse(tokens)` → `check(ast)` → `lower(ast)` → `emit(ir)`, a list of passes run in order (`passes.forEach((p) => (ir = p(ir)))`), or a plugin pipeline (Babel's parse, transform, generate). The data between stages changes kind: text, tokens, a tree, a typed or annotated tree, an intermediate form, the output (code, SQL, bytecode, HTML).

It is probably something else when the code only parses and then interprets the tree directly (`visualize-abstract-syntax-tree`, story B), or when one stage is the whole change (use that stage's skill: `visualize-lexical-analysis`, `visualize-ll1-parsing`, `visualize-lr-parsing`, `visualize-type-checking`, `visualize-three-address-code`, `visualize-code-generation`).

## 2. Map the stages onto the roles

Draw one `class` node per stage the user has, in order, left to right or top to bottom, and an `object` node for each thing handed on when it helps (the token list, the tree). Add the symbol table, or any shared state every stage reads, as one more node with `uses` edges to the stages that touch it. Skip roles the code does not have, and say so in a caption.

| Role | What to look for in the change |
| --- | --- |
| Lexer / scanner | Text in, a list or stream of tokens out; drops spaces and comments |
| Parser | Tokens in, a tree out; reports syntax errors with a position |
| Semantic analysis | Walks the tree to resolve names, check types, insert conversions |
| Intermediate code | A flat or simpler form: three-address code, a stack machine's bytecode, an IR or a lowered tree |
| Optimizer | Passes from IR to IR: constant folding, dead code removal, inlining |
| Code generator / emitter | IR in, the target text or bytes out |
| Symbol table | The map from names to declarations, types and locations, filled early and read late |

`members` on each node: the stage's function name and, in a second line, what it hands on for the example input (`["tokenize(src)", "7 tokens"]`).

## 3. Scenario outline

Pick one short real input (one statement or one template line). 8 to 12 steps:

1. The whole pipeline, all stages plain, and the input in the caption.
2. The lexer (`focus`) reads the text; its hand-off (`change`) shows what it made, in the caption: the tokens.
3. The name goes into the symbol table (`change` on the table node), if the code has one.
4. The parser (`focus`) builds the tree; caption names its root.
5. Semantic analysis (`focus`): what it checked and what it added, such as a conversion or a resolved name. A failing input stops here: say so.
6. The intermediate form, if any, and one line of it in the caption.
7. Optimization, if any: what it removed or folded.
8. The emitter (`focus`) and the final output (`change`).
9. End: every stage `settled`, the stage the change added `accent`. Say which half is the front end (depends on the source language) and which is the back end (depends on the target).

## 4. Points to make

- **Why phases.** Each stage is small and testable on its own, and a new target needs only a new back end.
- **Passes versus phases.** Phases are logical; an implementation may fuse them (a parser that calls the lexer on demand, a single pass that emits code while parsing). Say how the user's code does it.
- **Errors belong to a phase.** Lexical errors (a stray character), syntax errors (a missing bracket), semantic errors (an undeclared name, a type mismatch). Say which stage reports what in the user's code.
- **Cost.** Each stage is typically linear in its input; an optimizer that iterates to a fixpoint is the exception.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
