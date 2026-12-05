---
name: visualize-facade
description: Use when the user asks to visualize, diagram, animate or explain how the Facade pattern works in code you wrote or changed, for example "show me how the service class you added coordinates everything", "explain the checkout facade", or "make a visual of what happens behind this one call". Produces a self-contained HTML page in the CS learning site's style that plays one simple call fanning out to the subsystem classes in order, against the user's real classes and code. Typical for service layers, SDK clients with one-call helpers, orchestration of several modules (payments, inventory, shipping, email), and simplified entry points to legacy code.
---

# Visualize: Facade (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Facade pattern. The site's lesson ("Design Patterns / Facade") is the reference for the idea itself. It tells it with a shop: `CheckoutFacade.placeOrder` runs `Inventory`, `Payments`, `Shipping` and `Mailer` in order. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Facade`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- One class (or module) with a **few high-level methods** (`placeOrder`, `uploadFile`, `startSession`).
- Behind each method, calls to **several other classes** (the subsystem), usually in a fixed **order**, sometimes with early exits.
- The subsystem classes **do not know** the facade, and can still be used directly.

It is probably something else when:

- it wraps **one** class to change its interface: that is **Adapter** (use `visualize-adapter`),
- it wraps one object with the **same** interface and adds behavior: that is **Decorator** (use `visualize-decorator`),
- the classes call each other in a chain, each deciding whether to pass on: that is **Chain of Responsibility**,
- it only forwards each call to one other class unchanged: say it is a pass-through layer, not a facade.

## 2. Map the change onto the roles

| Role in Facade | What to look for in the change |
| --- | --- |
| Facade | The class with the high-level method. Quote the method. |
| Subsystem classes | Each class it calls, with the one method it uses. Keep to 4 or 5; group the rest in a caption. |
| Order and rules | The sequence of calls and any early exit (out of stock, not authorized). |
| Clients | The callers that now make one call instead of many. |

## 3. Scenario outline

Put the client on the left, the facade in the middle, and the subsystem classes in a column on the right, in call order from top to bottom (spread `y` at least 25 apart; at most 8 nodes in all). 8 to 10 steps:

1. The subsystem classes `focus`, the facade `dim`: what the caller would have to do without it, step by step.
2. The facade `accent`: the one method it offers.
3. The client calls it with real arguments (`message`).
4. One step per subsystem call, in order: the facade `focus`, the edge `focus`, the part `change`, with a `message` of the real call. Parts already done stay `settled`.
5. If the code has an **early exit**, say in the step for that call what happens when it fails (and that later parts are not called).
6. The facade returns one result to the client (`reverse` message).
7. The payoff: the facade `accent`. Other callers use the same method; changing the sequence is one edit; the parts are still there for anyone who needs them.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Callers depend on one class instead of several, and cannot get the order wrong.
- The sequence (a business rule) is written down in one place.
- The subsystem can change behind the facade without touching callers.

Costs (keep the ones that are true for this code):

- It can grow into a god object that knows everything.
- It hides detail some callers need; they will reach around it to the parts.
- One more layer to read through and to test.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
