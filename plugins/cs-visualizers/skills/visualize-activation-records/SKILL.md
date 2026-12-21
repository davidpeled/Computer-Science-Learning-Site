---
name: visualize-activation-records
description: Use when the user asks to visualize or explain the call stack in code you wrote or changed, how recursion uses stack frames, what a frame holds, or how an interpreter or VM implements calls and returns, for example "show me what the stack looks like while this recursive function runs", "why does this overflow the stack" or "explain how the VM you added handles a call". Produces a self-contained HTML page in the CS learning site's style that runs the user's real function on a real argument and shows each activation record pushed, filled and popped. Typical for recursive algorithms, interpreters and bytecode VMs, compilers' calling conventions, closures and stack traces.
---

# Visualize: Activation records (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the run-time stack. The site's lesson ("Compilation / Activation records") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `215`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `Activation records`, scenario `kind` = `"trace"`.

## 1. Find the calls

Two cases:

- **The user's own recursive or nested calls** (`fact(n)`, a tree walk, a parser): the frames are the language's own. Show what each frame holds for this function: its parameters, its locals, where it returns to in the caller, its result.
- **An interpreter or VM the user wrote**: look for a `frames` array or a `CallFrame` class with `ip`/`pc`, `locals`, `base`/`fp`, `returnAddress`, and the code for `CALL` and `RET`. Those fields are the record.

| Role | What to look for in the code |
| --- | --- |
| Record / frame | The parameters and locals of one call, or the `CallFrame` object |
| Return address | Where execution resumes in the caller: the expression waiting for the result, or a saved `ip` |
| Control link | The caller's frame (`fp` saved, `frames[i - 1]`) |
| Returned value | Where the result goes: a register, the caller's frame, the operand stack |
| Calling sequence | Who pushes what: the caller the arguments, the callee its locals |
| Base case | The test that stops the recursion; the deepest frame |

## 2. Pick the input

A small argument that gives 3 or 4 frames below the entry point (`fact(3)`, a tree of depth 3). The stack holds at most 12 cells, the table at most 9 columns.

## 3. Scenario layout

- `stack` `{ "label": "Run-time stack", "vertical": true }`: one cell per live activation, `text` the call (`fact(2)`), `note` its key fields (`n = 2, result ?`). The running one `focus`, a new one `change`.
- `table` `{ "label": "Activation records", "corner": "" }`: one column per activation in the run (popped ones stay, `dim`), rows the fields: result, parameters, locals, control link, return to.
- `output` `{ "label": "Calls and returns" }`: `main calls fact(3)`, `fact(1) returns 1`.
- `action`: `call fact(2)`, `test n <= 1`, `return 2`, `pop fact(2)`.

## 4. Scenario outline (10 to 14 steps)

1. Only the entry point's record.
2. Each call pushes a record (`change`): the parameter is filled, the control link names the caller, the return address says what the caller will do with the result.
3. The base case: the deepest record, the test that stops.
4. Each return writes the result (`change` cell), the record is popped (its column `dim`), and the caller resumes where its return address says.
5. Back to the entry point; verdict with the result and "the stack is back to main".

## 5. Points to make

- **Last in, first out.** A call always finishes before its caller does, so a stack fits; the depth is the recursion depth, which is why deep recursion overflows.
- **What the compiler decides.** The layout of a record and the calling sequence are fixed at compile time; only the values are run time.
- **When a stack is not enough.** A closure that outlives its call, or a coroutine or generator that suspends, needs its record on the heap. Say whether the user's code does this.
- **Tail calls** can reuse the caller's record; say whether the user's language does it (most JavaScript engines do not).

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
