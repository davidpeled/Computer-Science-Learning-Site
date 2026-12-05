---
name: visualize-command
description: Use when the user asks to visualize, diagram, animate or explain how the Command pattern works in code you wrote or changed, for example "show me how the undo you added works", "explain the action objects and the history", or "make a visual of how commands are queued and run". Produces a self-contained HTML page in the CS learning site's style that plays commands being created, run by an invoker, stored, and undone, against the user's real classes and code, with the receiver's state shown as it changes. Typical for undo and redo, editor actions, Redux-style actions, job and task queues, migrations with up and down, macros, and command palettes.
---

# Visualize: Command (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Command pattern. The site's lesson ("Design Patterns / Command") is the reference for the idea itself. It tells it with a text editor: `InsertText` and `DeleteText` commands change a `TextDocument`, and a `History` runs them and undoes them from a stack. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Command`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **command interface**: `execute()` (or `run`, `do`, `apply`, `up`), often with `undo()` (or `down`, `revert`).
- **Concrete commands** that each hold what one action needs (a target, arguments, and whatever they must save to undo).
- An **invoker** that runs commands without knowing what they do, and often **stores** them: a history stack, a queue, a log.
- A **receiver** that the commands change and that knows nothing about commands.

It is probably something else when:

- actions are plain data (`{ type: "add", payload }`) handled by one big reducer: that is a message or event; say the reducer plays the role of every command's `execute`, and map what is there,
- the stored thing is a **snapshot of state** rather than an action: that is a **Memento**-style undo; say so,
- the object chooses one of several algorithms and keeps it: that is **Strategy**.

## 2. Map the change onto the roles

| Role in Command | What to look for in the change |
| --- | --- |
| Command | The interface or base type. Quote `execute` and `undo`. |
| Concrete commands | Each class, and what it saves when it runs. |
| Receiver | The object that really changes. |
| Invoker | What runs and stores commands (history, queue, scheduler). |
| Client | Where commands are created from user input or events. |

## 3. Scenario outline

Client on the left, invoker next, the command objects (kind `object`) in a column, the receiver on the right. Show changing state **inside the boxes**: set the receiver's `members` to its current value (`"Hello"`) and the invoker's to its stack (`done: [Insert, Delete]`) in each step. Hide commands until they are created. 8 to 10 steps:

1. The receiver and the invoker, empty. Commands `hidden`.
2. The client **creates** a command with real arguments: it appears, `change`.
3. The client hands it to the invoker (`message`): the invoker knows only the interface.
4. The invoker calls `execute`; the command calls the receiver (`message` with the real call); the receiver's members update; the invoker's stack grows.
5. A second command, if the code has one, especially one that **saves state to undo** (the deleted text, the old value).
6. **Undo**: the invoker pops the last command and calls `undo`; the receiver goes back. Undo again if the sample allows.
7. The payoff: the commands `accent`. A new action is one new class; the invoker and receiver do not change.

If the code **queues** commands instead of undoing them, replace 6 with the queue being drained later or elsewhere.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Undo, redo, history and audit logs come almost for free.
- Actions can be queued, delayed, retried or sent elsewhere.
- The invoker and the UI do not change when a new action is added.

Costs (keep the ones that are true for this code):

- A class per action, which is a lot of small files.
- Each command must save enough state to undo itself, and getting that wrong corrupts the history.
- Some actions cannot be undone (an email sent), whatever the interface says.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
