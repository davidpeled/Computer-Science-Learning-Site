---
name: visualize-flyweight
description: Use when the user asks to visualize, diagram, animate or explain how the Flyweight pattern works in code you wrote or changed, for example "show me how the shared styles you added save memory", "explain why all these markers point at one icon object" or "animate the cache that hands out shared glyphs". Produces a self-contained HTML page in the CS learning site's style that plays many small objects being created against a factory that builds each shared, read-only part only once, against the user's real classes and code. Typical for map markers and icons, glyphs and text runs in editors, tiles, sprites and particles in games, instanced meshes, interned strings or symbols, and caches of immutable configuration objects keyed by value.
---

# Visualize: Flyweight (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Flyweight pattern. The site's lesson ("Design Patterns / Flyweight") is the reference for the idea itself. It tells it with a city map: a `StyleFactory` hands out one `MarkerStyle` (the icon) per kind, and each `Marker` keeps only its position. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Flyweight`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **shared object** holding the heavy, common part (an image, a font glyph, a mesh, a parsed config), ideally **read-only** (`readonly`, `Object.freeze`, no setters).
- A **factory or cache keyed by that common part** (`Map<kind, Style>`) that returns the existing object and creates one only on a miss.
- **Many small objects** that keep their own unique data (position, owner, count) and a **reference** to a shared object, or pass their unique data into its methods.
- A **large number** of those small objects, which is why it matters.

It is probably something else when:

- there is exactly **one** shared object for the whole program: that is **Singleton** (use `visualize-singleton`),
- the cache stores **results of calls** to avoid repeating work, not shared parts of objects: that is memoization or a caching **Proxy** (use `visualize-proxy`),
- objects are **copied** from a template, each with its own data: that is **Prototype** (use `visualize-prototype`).

## 2. Map the change onto the roles

| Role in Flyweight | What to look for in the change |
| --- | --- |
| Flyweight | The shared class and its intrinsic fields. Say whether it is really read-only. |
| Factory | The cache and the lookup that creates on a miss. |
| Context | The many small objects and their extrinsic fields. |
| Client | The code that creates the small objects through the factory. |

Find the real numbers if you can (how many objects, how big the shared part) and use them in the first and last captions. If you have to estimate, say so.

## 3. Scenario outline

Put the client on the left, the factory next, the flyweights in the middle column (hidden until created) and a few context objects on the right, each with a `uses` edge to its flyweight. Show the factory's contents as a `members` line and update it. 7 to 9 steps:

1. The client `focus`: how many objects, and the memory cost if each carried its own copy.
2. The split: intrinsic versus extrinsic state, the factory `accent`.
3. The first request for a key: a flyweight is **created** (`change`, `creates` edge).
4. The first context object, pointing at it.
5. A second request for the **same key**: the factory returns the existing flyweight; nothing new is created; a second context points at the same one.
6. A different key: a second flyweight.
7. A method call where the context passes its own data to the shared object (`message`).
8. The payoff: flyweights `accent`, with the before and after memory, and the rule that a flyweight must never change.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Memory grows with the number of kinds, not the number of objects.
- Creation is faster after the first of each kind.

Costs (keep the ones that are true for this code):

- State is split across two objects, which is harder to read and to pass around.
- Shared objects must be immutable; one mutation changes every user.
- The factory is shared state; it needs care with threads, and may need eviction if keys are unbounded.
- Not worth it for a few hundred objects.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
