---
name: visualize-chain-of-responsibility
description: Use when the user asks to visualize, diagram, animate or explain how the Chain of Responsibility pattern works in code you wrote or changed, for example "show me how the validator chain you added works", "explain the handler chain you built", or "make a visual of how the request moves through the middleware". Produces a self-contained HTML page in the CS learning site's style that plays the pattern step by step against the user's real classes and code. Typical for code that split a long if/else of checks into small handlers linked together, such as validators, middleware, approval or escalation flows, event bubbling and log levels.
---

# Visualize: Chain of Responsibility (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Chain of Responsibility pattern. The site's lesson ("Design Patterns / Chain of Responsibility") is the reference for the idea itself. It tells it with a signup validator: `EmailValidator`, `PasswordValidator` and `AgeValidator` are linked with `setNext`, and the first one that finds a problem answers, so the rest are never called. Use the **user's own domain names** on the page (`AuthMiddleware`, `RateLimitHandler`), not `PasswordValidator`.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Chain of Responsibility`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- One **handler interface** (or base class, or function type) that every link implements, with a single method that takes the request.
- Several **concrete handlers**, each dealing with one concern.
- Each handler holds a **reference to the next one** (`setNext`, a `next` argument, a constructor parameter, a `next()` callback).
- A handler **decides**: it either handles the request (and may stop there) or passes it on.
- The **client** sends the request to the first link only, and does not know how many there are.

It is probably something else when:

- every layer **always** calls the next and adds to the result on the way out: that is **Decorator**, even if it looks like a chain,
- the code loops over a **list of rules and collects every failure**: that is a plain list of checks. Say so in the lead sentence, and map only if the links really do stop or skip,
- one handler is picked from a **map** by the request's type: that is a lookup (or **Strategy**), not a chain,
- the request goes to **many listeners** that all get it: that is **Observer**.

Functional forms count: Express or Koa middleware (`(req, res, next) => …`), a list of functions reduced into one, a DOM event bubbling through parents, or a `try` handler list. Map each function to a node.

## 2. Map the change onto the roles

Name each role after the user's real class or function, and use them in the "What changed in your code" table.

| Role in the chain | What to look for in the change |
| --- | --- |
| Handler (interface or base class) | The shared contract and the line that passes the request on. Quote that line in a caption: it is the whole pattern. |
| Concrete handlers | Each link. Say in one line what each one checks and what it does when it is satisfied or not. |
| Client | The code that builds the chain (the order is a decision, so name it) and sends the request in. |
| The request | What travels along. Use real values from the code, so the viewer sees the same data move. |
| End of the chain | What happens when nobody handles it: a default answer, an error, or silence. Show it if it matters. |

## 3. Scenario outline

Lay the links out left to right in the order the request travels, with the client first. With more than four nodes, zigzag the `y` values (like 25 and 75) so boxes do not collide on a phone. Use `uses` edges between the links and label them `next`. Adapt to the real flow, 8 to 12 steps:

1. The idea: the problem is a pile of checks, now one small class each with the same shape.
2. The client **builds the chain**. Mark the `next` edges `change`, and name the order the client chose.
3. The client sends the request to the first link only (`message` on the client edge).
4. The first link checks, with the **real value** in the caption. Mark it `settled` if it passes the request on, `change` if it handles it.
5. If it passes it on: a step for the hand-off (`message` on the next edge), quoting the line that forwards.
6. Repeat for the next links that matter. A link that only passes should share a step.
7. The link that **handles** the request (stops the chain, answers, or rejects). Mark it `change`.
8. The links after it are **never called**. Mark them `dim`. This is the part viewers most need to see.
9. The answer travels back to the client (`message` with `"reverse": true`). The client never learned which link answered.
10. The payoff: a new rule is one new class and one more link, and the others do not change. Mark the others `settled`, the new link `accent`.

If the **order** changes the outcome in this code (the cheap check before the costly one, authentication before authorization), say it in a caption. It is the most useful thing the diagram can show. If a request can fall off the end unhandled, give that its own step.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Each rule is its own small class: easy to test alone and to reuse in another chain.
- The set and the order of links can differ per case (per form, per customer, per route) without a new if/else.
- The sender is coupled to one handler, not to all the rules.
- Adding a rule does not edit the existing ones.

Costs (keep the ones that are true for this code):

- Nothing guarantees the request is handled: it can fall off the end silently.
- The order is a hidden rule, and a wrong order is a quiet bug.
- To see what happens you have to follow several classes, and a stack trace gets deep.
- If every rule must run (to report all the problems at once), a chain is the wrong shape: a list you loop over is simpler.
- For two or three checks that never change, one function with early returns is plainer.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
