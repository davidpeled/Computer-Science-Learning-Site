---
name: visualize-basic-blocks
description: Use when the user asks to visualize or explain basic blocks, leaders or a control-flow graph in code you wrote or changed, for example "show me how the compiler pass you added splits this function into blocks", "draw the CFG of this bytecode" or "explain how it finds the loops". Produces a self-contained HTML page in the CS learning site's style that cuts the user's real instruction list at its leaders and then joins the blocks into a flow graph, edge by edge. Typical for compiler and JIT passes, bytecode analyzers, decompilers, coverage and profiling tools, static analyzers and course assignments on code optimization.
---

# Visualize: Basic blocks and flow graphs (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to basic blocks. The site's lesson ("Compilation / Basic blocks and flow graphs") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `215`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `Basic blocks and flow graphs`, scenario `kind` = `"trace"` for finding the leaders, `"diagram"` for the flow graph. Make two pages, or one page with the part the change is about.

## 1. Find the pass

Look for a list of instructions (three-address code, bytecode, assembly, an IR) and code that marks where blocks start: a set of leaders seeded with the first instruction, the target of every jump, and the instruction after every jump; then blocks from each leader to the next, and edges from each block to its jump's target and, if it can fall through, to the next block. Libraries do this too (LLVM's `BasicBlock`, a decompiler's CFG builder); then the user's code walks the blocks rather than finding them.

| Role | What to look for in the code |
| --- | --- |
| Leader rule 1 | The first instruction starts a block |
| Leader rule 2 | Every jump target starts a block |
| Leader rule 3 | The instruction after a jump starts a block |
| Block | From a leader up to the instruction before the next leader |
| Fall-through edge | A block that does not end in an unconditional jump flows into the next |
| Jump edge | To the block that starts at the target |
| Back edge / loop | An edge to a block that dominates its source |

## 2. Pick the input

A short function with one loop and one branch inside it, 8 to 12 instructions (the trace table holds 12 rows), that gives 4 to 6 blocks. Number the instructions as the user's IR does.

## 3. Finding the leaders (trace)

- `table` `{ "label": "Three-address code", "corner": "" }`: one row per instruction (row labels the numbers), columns `Instruction` (at most 18 characters, shorten operands if needed and say so), `Leader`, `Block`.
- Outline (8 to 12 steps): the code; rule 1 (`change` on the first Leader cell); one step per jump, with the jump `focus` and the two leaders it adds `change`; one step per block, its rows `change` and the block name filled in; the end, every row `settled`, verdict with the block count.

## 4. The flow graph (diagram)

- One `class` node per block, `label` the block name, `members` its instructions (at most 3 lines; shorten long blocks to first, "…", last). Lay the blocks out top to bottom in program order, the exit to the side, the loop body below its test.
- Edges `uses`, `label` `true`, `false` or `goto`; all `hidden` at first.
- Outline (8 to 10 steps): the blocks; one step per block showing its edges out (`focus` on the block, `change` on its edges); the back edge (`change`) and the loop's blocks (`accent`); the end, `settled`.

## 5. Points to make

- **One way in, one way out.** Once a block starts, all of it runs, which is what lets an optimizer treat it as straight code.
- **Loops are found from the graph**, not from source syntax: a back edge, and the blocks that reach its source without passing its target.
- **Cost.** Linear in the number of instructions.
- **Where it is used next**: local optimization inside blocks, register allocation, data-flow analysis over the graph, coverage counters per block.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
