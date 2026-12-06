---
name: visualize-mediator
description: Use when the user asks to visualize, diagram, animate or explain how the Mediator pattern works in code you wrote or changed, for example "show me how the form controller you added keeps the fields in sync", "explain why the widgets only talk to this dialog" or "animate what happens when this component reports a change". Produces a self-contained HTML page in the CS learning site's style that plays participants reporting changes to one coordinator and the coordinator applying its rules to the others, against the user's real classes and code. Typical for forms and dialogs whose fields depend on each other, parent components holding shared state, chat rooms and relays, orchestrators between services, game rooms or lobbies, and air-traffic or booking coordinators.
---

# Visualize: Mediator (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Mediator pattern. The site's lesson ("Design Patterns / Mediator") is the reference for the idea itself. It tells it with a checkout form: a `Checkbox`, a `TextField` and a `Button` each know only `CheckoutForm`, whose `changed(sender)` hides the field and enables the button. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Mediator`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- Several **participants** (colleagues) that hold a reference to **one coordinator** and report to it (`mediator.changed(this)`, `onChange` callbacks to a parent, `room.broadcast(msg)`).
- The participants **do not reference each other**.
- The coordinator **knows every participant** and contains the rules of how a change in one affects the others.

It is probably something else when:

- a subject broadcasts to subscribers it does not know, and each subscriber decides for itself: that is **Observer** (use `visualize-observer`), or **Pub/Sub** with a broker (use `visualize-pub-sub`),
- one object offers a simple interface over several classes that do not report back: that is **Facade** (use `visualize-facade`),
- the "mediator" only forwards events and holds no rules: say it is an event bus.

## 2. Map the change onto the roles

| Role in Mediator | What to look for in the change |
| --- | --- |
| Mediator | The interface or callback colleagues use to report. |
| Concrete mediator | The class with the rules. Quote each rule; there are usually 2 to 4. |
| Colleagues | The participants and the one piece of state each owns. Show 3 or 4. |
| Trigger | What starts a change (a user action, an incoming message). |

## 3. Scenario outline

Put the trigger (user, request) on the left, the colleagues around the mediator, and the mediator in the middle. Edges from colleagues to the mediator are `notifies`; edges from the mediator to colleagues it changes are `uses`. Show each colleague's state as a `members` line and update it. 8 to 11 steps:

1. The colleagues `focus`: their state and the rules that link them, and the web of links you would need without a mediator.
2. The mediator `accent`: everyone knows only it.
3. A trigger changes one colleague (`message`), which updates only its own state.
4. It reports to the mediator (`message` on its `notifies` edge).
5. One step per rule the mediator applies, with the affected colleague `change`.
6. A second trigger on a different colleague, going through the same report and rules.
7. The payoff: the mediator `accent`, colleagues `settled`. The rules are in one place; colleagues are reusable.

Every state shown must be what the user's code really produces for that sequence of triggers.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Colleagues are simple, independent and reusable; links grow with the number of colleagues, not its square.
- The interaction rules are in one place, easy to read and change.

Costs (keep the ones that are true for this code):

- The mediator can grow into a god object that knows too much.
- One indirection more: following a change means reading the mediator, not the colleague.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
