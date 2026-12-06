---
name: visualize-memento
description: Use when the user asks to visualize, diagram, animate or explain how the Memento pattern works in code you wrote or changed, for example "show me how the undo history you added restores the editor", "explain what this snapshot captures and who reads it" or "animate save, edit and undo". Produces a self-contained HTML page in the CS learning site's style that plays an object saving sealed snapshots of its own state, a history keeping them without looking inside, and a restore putting an earlier state back, against the user's real classes and code. Typical for undo and redo stacks, drafts and autosave, checkpoints and rollback, game save slots, time-travel debugging, and transaction savepoints.
---

# Visualize: Memento (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Memento pattern. The site's lesson ("Design Patterns / Memento") is the reference for the idea itself. It tells it with a photo editor: `PhotoEditor.save()` returns a frozen `Snapshot`, a `History` stacks them, and Undo pops one and calls `restore()`. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Memento`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- An object (the originator) with a method that **returns a copy of its own state** (`save()`, `snapshot()`, `createMemento()`, `toJSON()` used for restore) and one that **takes such a copy back** (`restore()`, `load()`).
- The copy is **not changed** after it is made (frozen, `readonly`, a deep copy, a serialized string).
- Something else (the caretaker) **stores** the copies (a stack, a list, local storage) and **does not read their fields**.

It is probably something else when:

- undo works by running the **reverse of each action** (`undo()` on each action object): that is **Command** (use `visualize-command`); if both are used, show the one the user asked about and mention the other,
- copies are made to **start new working objects**, not to go back: that is **Prototype** (use `visualize-prototype`),
- the history stores the object's fields by reading them directly: it is a snapshot without the encapsulation; draw it, and say that the history now depends on every field.

## 2. Map the change onto the roles

| Role in Memento | What to look for in the change |
| --- | --- |
| Originator | The class whose state is saved, and the fields that make up that state. |
| Memento | The snapshot type, and how it is sealed (freeze, readonly, serialization). |
| Caretaker | The history or storage, and its push/pop (or list and index for redo). |
| Client | The code that decides when to save (before each change, on a timer) and when to restore. |

## 3. Scenario outline

Put the client on the left, the originator next, the caretaker after it, and the snapshots on the right (hidden until made), with `creates` edges from the originator and `uses` edges from the caretaker. Show the originator's state and the caretaker's count as `members`, and update them. 8 to 10 steps:

1. The originator `focus` and its state.
2. A save: a snapshot appears (`change`), with the state it captured.
3. The snapshot pushed to the caretaker.
4. An edit changes the originator's state.
5. A second save and push, and a second edit.
6. Undo: the caretaker gives back the latest snapshot.
7. The originator restores from it; its state is back to what that snapshot holds.
8. The payoff: only the originator read its own fields; the cost of full copies.

Every state shown must be what the user's code really holds at that moment.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Undo is simple and always correct: put the old state back.
- The originator's state stays private; new fields are saved without changing the caretaker.

Costs (keep the ones that are true for this code):

- Memory: a full copy per snapshot; long histories or big states need a limit or a diff.
- A shallow copy shares nested data, so a later edit can change an old snapshot.
- Things outside the object (a sent email, a file on disk) are not undone by restoring it.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
