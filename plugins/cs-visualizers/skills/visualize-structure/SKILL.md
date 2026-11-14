---
name: visualize-structure
description: Use when the user asks to visualize or explain DDD layer structure, domain/application/infrastructure boundaries, or dependency inversion in code you wrote or changed, such as "show how this request crosses the layers". Produces a standalone HTML walkthrough using the real modules and imports.
---

# Visualize: Structure

Follow `../../kit/GUIDE.md` for the page, validation and writing rules. Reference lesson: Software Design / Structure.

Page settings: `{{FIELD_HUE}}` = `40`, `{{FIELD_NAME}}` = `Software Design`, `{{CONCEPT_NAME}}` = `Structure`, scenario `kind` = `"diagram"`.

## Identify the boundaries

Inspect imports and behavior, not just directory names. Find a business rule, its domain owner, a coordinating use case, an inward-owned port, a concrete infrastructure adapter and an entry point. Find the composition root that injects the adapter. Never invent missing layers or claim dependency inversion where the use case imports a concrete SQL adapter. Explain any actual coupling plainly.

## Map roles

- Domain entity or aggregate: class node with the real invariant in its members.
- Application use case: class node with its load/change/save orchestration.
- Repository or gateway port: interface node; name its owning layer. Aggregate repositories may live in domain; use-case-specific gateways may live in application.
- Infrastructure adapter: class node with its external tool and mapping responsibilities.
- Presentation entry point: client node for a controller, job or command.

Use `uses` edges for source dependencies and `implements` for adapter-to-port relationships. Explicitly distinguish these arrows from runtime call order. Do not draw a domain-to-infrastructure import that does not exist.

## Interface placement and DI

Explain ownership in the folder tree: domain/interfaces/ (or domain/ports/) holds domain contracts such as aggregate repositories; application/interfaces/ holds use-case-specific gateways such as notification ports. Colocation is also valid. Infrastructure implements these inward-owned contracts and may keep private technical interfaces. Avoid a global interfaces folder across bounded contexts. Show constructor injection or actual container registration at the composition root. TypeScript interfaces are erased at runtime, so container bindings may use explicit tokens; do not invent a token scheme when the code uses direct construction. Keep the domain independent of the DI framework.

## Scenario

Use 6–9 steps, real arguments and code line references:

1. Show the dependency structure and explain the arrows.
2. The entry point translates input and calls the use case.
3. The use case loads through its injected port.
4. The concrete adapter performs external I/O and reconstructs the domain object. Highlight it without animating a call along the implementation edge.
5. The domain object checks its rule before mutation. Explain the rejection path if supported by the code.
6. The use case saves through the port; the adapter maps and persists.
7. End on the payoff: rules can be tested independently and adapters replaced through composition.

Use focus/change/settled/accent/dim marks from the kit. Keep node positions fixed through playback. Show a folder tree and a role-to-file table using actual paths, alongside the player.

## Trade-offs

Explain independent domain testing, use-case tests with fake ports and integration tests for adapters. Mention interface, mapping and wiring costs. Folders alone do not enforce imports, guarantee transactions or prevent concurrent lost updates. Describe the actual transaction and concurrency strategy if present; do not invent one. Layered architecture is a useful convention rather than a requirement of DDD, and simpler CRUD may not need it. Prefer boundaries within a bounded context over a global collection of unrelated business models.

Validate the HTML using the kit guide and return its location.
