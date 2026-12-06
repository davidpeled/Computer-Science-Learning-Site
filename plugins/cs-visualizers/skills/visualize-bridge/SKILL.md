---
name: visualize-bridge
description: Use when the user asks to visualize, diagram, animate or explain how the Bridge pattern works in code you wrote or changed, for example "show me how the notifications and channels you split up fit together", "explain why each report takes an exporter instead of subclassing it" or "animate a message going through this transport". Produces a self-contained HTML page in the CS learning site's style that plays two independent class hierarchies joined by one reference, with the same abstraction sent through different implementations and a new variant on one side working with every variant on the other, against the user's real classes and code. Typical for notifications and delivery channels, loggers and transports, shapes and renderers, reports and export formats, remote controls and devices, and APIs over interchangeable drivers.
---

# Visualize: Bridge (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Bridge pattern. The site's lesson ("Design Patterns / Bridge") is the reference for the idea itself. It tells it with notifications: `Notification` (with `PasswordReset` and `OrderShipped`) holds a `Channel` (`EmailChannel`, `SmsChannel`) and calls `send`. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Bridge`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- **Two hierarchies**: an abstraction with variants (subclasses or implementations), and an implementor interface with its own implementations.
- The abstraction **holds a reference** to an implementor (a constructor argument or field), and its methods **call through it**.
- Any abstraction variant works with **any** implementor: there are no classes named after a pair (`SmsPasswordReset`).

It is probably something else when:

- only one side has variants and it is passed in to change behavior: that is **Strategy** (use `visualize-strategy`); say a bridge is two strategies' worth of variation,
- the wrapper exists to make an existing class fit an interface it does not match: that is **Adapter** (use `visualize-adapter`),
- the held object has the same interface as the holder: that is **Decorator** or **Proxy**.

## 2. Map the change onto the roles

| Role in Bridge | What to look for in the change |
| --- | --- |
| Abstraction | The base class or interface callers use, and the field that holds the implementor. |
| Refined abstractions | Its variants. Show two. |
| Implementor | The interface on the other side, and its method(s). |
| Concrete implementors | Its implementations. Show two. |
| Client | Where a pair is put together (often a single line choosing the implementor). |

## 3. Scenario outline

Put the client on the far left, the abstraction hierarchy in the left-middle column (base on top, variants below), and the implementor hierarchy on the right (interface on top, implementations below). Draw the abstraction-to-implementor reference as a `uses` edge with the label `bridge`. 7 to 9 steps:

1. The abstraction side `focus`: the variants, and the count of classes one subclass per pair would need.
2. The implementor side `focus` and the bridge edge `accent`.
3. The client calls a variant (`message` with real arguments).
4. The variant hands its work across the bridge (`message` on the bridge edge).
5. One implementation does it (`change`), quoted from the real output.
6. The same variant with the other implementation.
7. A second variant with an implementation already shown.
8. The payoff: both bases `accent`; count classes now versus one per pair, and what a new class on either side gives.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Classes add up instead of multiplying: n + m instead of n × m.
- Each side changes and is tested on its own; the implementation can be chosen or swapped at run time.

Costs (keep the ones that are true for this code):

- More indirection and more types than a single class; overkill when only one side varies.
- The implementor interface must suit every abstraction, which is hard to get right up front.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
