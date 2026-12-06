---
name: visualize-proxy
description: Use when the user asks to visualize, diagram, animate or explain how the Proxy pattern works in code you wrote or changed, for example "show me how the caching client you added works", "explain why the second call never reaches the API" or "animate the lazy loader". Produces a self-contained HTML page in the CS learning site's style that plays callers reaching a real object through a stand-in with the same interface, showing which calls the proxy answers itself and which it forwards, against the user's real classes and code. Typical for caching clients, lazy-loaded resources and ORM relations, permission checks in front of a service, request logging or metering, remote stubs, and JavaScript Proxy objects.
---

# Visualize: Proxy (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Proxy pattern. The site's lesson ("Design Patterns / Proxy") is the reference for the idea itself. It tells it with a shop: `CachingCatalog` stands in front of a slow `RemoteCatalog`, and both implement `Catalog`. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Proxy`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- An **interface** (or a base class, or a structural type) that the real object implements.
- A second class that **implements the same interface** and **holds a reference to the real object** (or knows how to create it).
- Methods that decide **whether and when** to forward: a cache lookup, a "create on first use", a permission check, a counter, a log line.
- Callers that are **given** the proxy (by a factory, a container or a constructor argument) and are typed against the interface.

Name the kind in the lead sentence: **caching**, **virtual** (lazy), **protection** (access check), **remote** (a local stub for a network object), or **logging / metering**.

It is probably something else when:

- the wrapper's purpose is to add behavior that callers **choose and stack** (retry around timing around logging): that is **Decorator** (use `visualize-decorator`); say both share a shape,
- the wrapper **changes the interface** to fit what callers expect: that is **Adapter** (use `visualize-adapter`),
- it fronts **several** classes with a new, simpler interface: that is **Facade** (use `visualize-facade`),
- it is a JavaScript `Proxy` used only for reactivity (Vue, MobX): it is a proxy, but the story is observers; draw the trap that fires and the subscribers it notifies.

## 2. Map the change onto the roles

| Role in Proxy | What to look for in the change |
| --- | --- |
| Subject | The shared interface and the method(s) the proxy intercepts. |
| Real subject | The class doing the real work, and why it is costly or sensitive (network, size, permissions). |
| Proxy | The stand-in, its state (cache, the lazily created object, the user's role) and its forwarding rule. |
| Clients | The callers, and where they are handed the proxy instead of the real object. |

## 3. Scenario outline

Put clients on the left, the proxy in the middle, the real subject on the right and the interface above them, with `implements` edges from both. Show the proxy's state as a `members` line and change it when it changes. 7 to 10 steps:

1. The real subject `focus`: why calling it directly hurts (time, money, risk).
2. The proxy `accent` with its `implements` edge: same interface, holds the real one.
3. A client calls the proxy (`message` with the real method and argument).
4. The case where the proxy **forwards** (a cache miss, first use, an allowed user): the real subject `change`, then the answer back, the proxy's state updated.
5. The case where the proxy **answers or refuses itself** (a cache hit, an already created object, a denied user): the real subject `dim`, and the caption says what was saved or blocked.
6. The payoff: the proxy `accent`, clients and real subject `settled`; neither changed.

Use two clients if the code has them, so the second one shows the saving.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Callers and the real object stay unchanged; the policy lives in one place.
- Saves time or money (caching, lazy creation), or enforces a rule every caller would otherwise have to remember.

Costs (keep the ones that are true for this code):

- It hides behavior: a caller cannot tell a cached or stale answer from a fresh one, or why a call is slow the first time.
- A cache needs an expiry rule and a size limit, or it serves old data and grows forever.
- One more object between caller and work, which can surprise someone debugging.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
