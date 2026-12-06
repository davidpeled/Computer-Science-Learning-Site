---
name: visualize-prototype
description: Use when the user asks to visualize, diagram, animate or explain how the Prototype pattern works in code you wrote or changed, for example "show me how the preset registry you added creates copies", "explain why the clone needs its own list" or "animate what clone() copies and what it shares". Produces a self-contained HTML page in the CS learning site's style that plays a ready-made object being copied into independent clones, one clone changing, and the original and other clones staying the same, against the user's real classes and code. Typical for presets and templates (documents, emails, game objects, form layouts), registries of configured objects, undo snapshots built by copying, Object.create and structuredClone, and any class with a clone() or copy() method.
---

# Visualize: Prototype (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Prototype pattern. The site's lesson ("Design Patterns / Prototype") is the reference for the idea itself. It tells it with a game: a designer's configured orc captain is registered with a `Spawner`, which clones it for every captain in a level. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Prototype`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **`clone()`**, `copy()` or `duplicate()` method (or `structuredClone`, `Object.create(proto)`, a copy constructor) that returns a **new object of the same kind** filled from an existing one.
- A **ready-made instance** used as the starting point: a preset, a template, a default, often kept in a **registry** keyed by name.
- Callers that **copy, then adjust** a few fields, instead of constructing from scratch.

Check **how deep** the copy goes, field by field. That is the heart of the page.

It is probably something else when:

- objects are built with `new` and settings passed each time: that is a constructor or a **Factory Method** (use `visualize-factory-method`),
- the copy is taken to **restore later**, not to create a new working object: that is **Memento** (use `visualize-memento`); say both copy,
- one shared object is handed out instead of a copy: that is **Flyweight** or **Singleton**.

## 2. Map the change onto the roles

| Role in Prototype | What to look for in the change |
| --- | --- |
| Prototype | The class with `clone()`. List which fields are copied deeply and which are shared. |
| Registry | The map of named prototypes, if any, and where it is filled. |
| Clones | The copies made in the sample run, with the fields that differ. |
| Client | The caller that asks for a copy by name or from an instance. |

## 3. Scenario outline

Put the client on the left, the registry next to it, the prototype top-right, and the clones below and to the right (hidden until made), with `creates` edges from the prototype. Show the fields that matter as `members` and update them when they change. 8 to 10 steps:

1. The prototype `accent`: what makes it costly or special to set up.
2. Registering it (if there is a registry).
3. The client asks for a copy (`message` with the real call).
4. `clone()`: the first copy appears (`change`). The caption says which fields are copied and which are shared.
5. The copy adjusted (position, id, owner) and handed back.
6. A second copy.
7. **One copy changes** a field that holds a list or an object. The prototype and the other copy keep theirs (`settled`), or, if the user's code copies shallowly, **they change too** (`change`): show what the code really does, and say plainly when that is a bug.
8. The payoff: new kinds are new registered instances, not new classes.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Costly setup happens once; copies are cheap.
- Kinds of object become data (presets) instead of classes, and callers do not need to know concrete classes.

Costs (keep the ones that are true for this code):

- Deep versus shallow copying must be decided field by field; a shallow copy shares state by accident.
- Some things cannot be copied sensibly: connections, file handles, listeners, back references.
- Every new field must be added to `clone()`, or copies silently lose it.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
