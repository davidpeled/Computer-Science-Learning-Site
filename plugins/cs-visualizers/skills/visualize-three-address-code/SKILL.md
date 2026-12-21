---
name: visualize-three-address-code
description: Use when the user asks to visualize or explain how code you wrote or changed lowers expressions or control flow to an intermediate representation, three-address code, quadruples, bytecode or an SSA-like IR, for example "show me how the compiler you added translates this expression", "why are these temporaries created" or "explain how the if becomes jumps and how the targets get filled in". Produces a self-contained HTML page in the CS learning site's style that emits the user's real instructions one at a time for a real input, including jump targets patched later. Typical for compilers, bytecode emitters, query planners, template and DSL compilers, LLVM and Cranelift front ends, and course assignments on intermediate code.
---

# Visualize: Three-address code (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to intermediate code. The site's lesson ("Compilation / Three-address code") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `215`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `Three-address code`, scenario `kind` = `"trace"`.

## 1. Find the lowering

Look for a walk over the tree that returns where a value ends up (a temporary name, a register number, a stack slot) and appends instructions to a list as it goes: `const t = newTemp(); emit(t + " = " + l + op + r); return t;`. For control flow, look for labels (`newLabel()`), conditional jumps, and either labels placed later or instruction numbers left blank and filled in (`backpatch(list, target)`, `jumps[i].target = here`).

| Role | What to look for in the code |
| --- | --- |
| Address | What a translated node returns: a name, a constant or a temporary |
| Temporary | `newTemp()`, `t1`, `%3`, a fresh register |
| Emit | The function that appends one instruction; its format |
| Quadruple | The record `{ op, arg1, arg2, result }`, if the IR is stored that way |
| Label or jump | `goto L`, `if x < y goto L`, `br`, `jmp` |
| Backpatching | A list of jumps with no target yet, and the place where it is filled |
| Short circuit | `&&`, `||` translated as jumps instead of computed values |

## 2. Pick the input

- **An expression** with a repeated part and a unary operator, like `a = b * -c + b * -c`: about 6 instructions.
- **A condition** with `&&` and `||`, like `if (x < 100 || x > 200 && x != y) x = 0`, if the change touches control flow, numbered from 100 as the textbook does (`output.start`).

## 3. Scenario layout

- `input` `{ "label": "Input" }` with the tokens, or a `stack` of pending tree nodes, whichever the user's code walks.
- `table` `{ "label": "Quadruples", "corner": "" }` with columns `op`, `arg1`, `arg2`, `result` when the IR is quadruples; or no table.
- `output` `{ "label": "Code" }`: one line per instruction, newest `change`. For backpatching, `"start": 100` and blank targets written `goto _`, filled later (`change` on the line that got its target).
- `action`: `emit t1 = minus c`, `new temp t2`, `backpatch {102, 104} := 106`.

## 4. Scenario outline

Expression (8 to 13 steps): the tree in the caption; the walk reaches the innermost operation first; each emit is a step (`change` on the new line, the address it returns in the caption); the final copy into the target; verdict with the instruction count. Say that the repeated part is computed twice, and a later pass may share it.

Condition with backpatching (8 to 12 steps): each comparison emits two jumps with no target (true and false lists in the caption); `&&` patches the left side's true list to the start of the right side; `||` patches the left's false list; the body's start fills the true list; the end fills the false list. End with every target filled, `settled`.

## 5. Points to make

- **At most one operator per instruction** is what makes it easy to optimize and to map to a machine.
- **Temporaries are free** here; the code generator decides later which ones get registers.
- **Backpatching** emits code in one pass, even though a jump's target is not known when the jump is written.
- **Cost.** Linear in the tree; each node emits a constant number of instructions.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
