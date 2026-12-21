---
name: visualize-code-generation
description: Use when the user asks to visualize or explain how code you wrote or changed turns an intermediate form into machine or VM instructions, chooses registers, spills or emits loads and stores, for example "show me how the backend you added generates code for this block", "why is this value spilled" or "explain the register allocator". Produces a self-contained HTML page in the CS learning site's style that generates code for a real block one instruction at a time, with the register and address descriptors after every choice. Typical for compiler back ends, JITs, bytecode-to-native translators, register allocators, assemblers for toy machines and course assignments on code generation.
---

# Visualize: Code generation (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to code generation. The site's lesson ("Compilation / Code generation") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `192`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `Code generation`, scenario `kind` = `"trace"`.

## 1. Find the generator

Look for a loop over IR instructions that emits target instructions (`LD`, `ST`, `ADD`, `mov`, `add`), and for the state it keeps about registers: a map from register to what it holds (register descriptor), a map from variable to where its current value is (address descriptor), a free list, or a linear-scan or graph-coloring allocator that assigns registers before emitting. Find the function that picks a register (often called `getReg`, `allocate`, `pickRegister`) and its rules, in order.

| Role | What to look for in the code |
| --- | --- |
| Register descriptor | What each register holds now |
| Address descriptor | Where each variable's current value is: memory, registers, both |
| getReg rules | Already in a register; an empty one; one whose values are safe to lose; spill |
| Next use / liveness | Whether a value is read again; what is live when the block ends |
| Load / store | Where `LD` and `ST` are emitted |
| Spill | Storing a register's values to free it |
| Instruction selection | The mapping from an IR operation to target instructions |

If the user's allocator is graph coloring or linear scan, the trace is the assignment step: table rows are the virtual registers, the column their assigned register or `spill`, and each step one interval or one node colored.

## 2. Pick the input

One basic block of 4 to 6 instructions with a copy and a value used twice, on 2 or 3 registers so that choices matter, for example the textbook's `t = a - b; u = a - c; v = t + u; a = d; d = v + u` with `a`, `b`, `c`, `d` live at the end.

## 3. Scenario layout

- `input` `{ "label": "Block" }`: the IR instructions as cells (at most 8 characters each, so write `t=a-b`), `head` on the one being translated, done ones `dim`.
- `table` `{ "label": "Descriptors", "corner": "" }`: rows the registers, then the variables (at most 12), one column `Contents`: `a, d` for a register, `mem, R1` for a variable, `–` for nothing. Cells that just changed `change`.
- `output` `{ "label": "Machine code" }`: one line per emitted instruction, newest `change`, all `settled` at the end.
- `action`: the instruction emitted (`LD R1, a`), or `a = d: no code` for a copy handled in the descriptors.

## 4. Scenario outline (10 to 14 steps)

1. Empty registers, every variable in memory.
2. One step per load, saying which getReg rule chose the register.
3. One step per operation: which register gets the result and why (often an operand's register whose value is not needed again), and that the result now lives only there.
4. A copy: no instruction, only the descriptors change.
5. A register taken because what it holds is still in memory; or a spill, with the store first.
6. The end of the block: store the live variables whose memory copy is stale; temporaries are dropped.
7. Verdict with the counts: so many instructions, so many of them memory moves.

## 5. Points to make

- **Memory moves are the cost.** The descriptors exist to avoid loading what is already in a register and storing what nobody needs.
- **Liveness drives the choices**: a value that is not needed again can be overwritten for free.
- **Block-local versus global.** This kind of generator starts each block with empty registers; global allocation keeps values in registers across a loop.
- **Correctness check.** At the end, every live variable's value must be in memory (or wherever the convention says).

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
