---
name: visualize-pub-sub
description: Use when the user asks to visualize, diagram, animate or explain how the Publish-Subscribe (pub/sub) pattern works in code you wrote or changed, for example "show me how the event bus you added works", "explain how the publisher reaches the subscribers", or "make a visual of the topics and handlers". Produces a self-contained HTML page in the CS learning site's style that plays the pattern step by step against the user's real classes and code. Typical for code with an event bus or message broker, topics or channels, a Redux-like dispatcher, domain events, and queues such as Kafka, RabbitMQ, SNS or Google Pub/Sub.
---

# Visualize: Publish-Subscribe (design pattern)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to the Publish-Subscribe pattern. The site's lesson ("Design Patterns / Publish-Subscribe") is the reference for the idea itself. It tells it with a `Checkout` that publishes `order.placed` to an `EventBus`, which hands the order to `EmailService` and `Analytics`, while `Warehouse`, subscribed to a different topic, is skipped. Use the **user's own domain names** on the page, not those.

Page settings: `{{FIELD_HUE}}` = `348`, `{{FIELD_NAME}}` = `Design Patterns`, `{{CONCEPT_NAME}}` = `Publish-Subscribe`, scenario `kind` = `"diagram"`.

## 1. Confirm the pattern is really in the change

Look for all of these:

- A **broker** (event bus, dispatcher, message queue client, topic) that sits **between** the sender and the receivers.
- A **publish** (`emit`, `dispatch`, `send`) that takes a **topic or event name** and a message.
- A **subscribe** (`on`, `listen`, `consume`) that takes the same topic and a handler.
- The publisher and subscribers **do not import or call each other**. Only the broker is shared.

It is probably something else when:

- listeners subscribe **directly on the object that changes**, with no broker and no topics: that is **Observer**. Say so in the lead sentence,
- the sender needs a **reply** from the receiver (request and response): that is a plain call or an RPC, even if a bus carries it,
- a message goes to **one** handler that may stop it: that is **Chain of Responsibility**,
- a **queue with one consumer** and work being shared out: that is a work queue. Map it, but say that each message goes to one consumer, not all.

Real brokers count: Kafka, RabbitMQ, SNS or Google Pub/Sub, Redis channels, a framework's event bus. Map the broker to one node, and show only the real topics from the user's code.

## 2. Map the change onto the roles

Name each role after the user's real class, service or topic, and use them in the "What changed in your code" table.

| Role in Publish-Subscribe | What to look for in the change |
| --- | --- |
| Broker | The bus, queue or dispatcher. Quote its `publish` loop or lookup line in a caption: it is the whole pattern. |
| Topic | The event name or channel. Show the exact string on the edges or in the node's `members`. |
| Message | What is sent. Use a real payload, so the viewer sees the same data move. |
| Publisher | The code that sends. Note that it imports nothing from the subscribers. |
| Subscribers | Each handler and the topics it registered for. Use `members` to list them. |

## 3. Scenario outline

Put the publisher on the left, the broker in the middle and the subscribers on the right, with `uses` edges from the publisher to the broker and from the broker to each subscriber. Spread the subscribers' `y` values. Adapt to the real flow, 7 to 10 steps:

1. The problem: the publisher would have to know every service that cares. Now it only knows the broker.
2. Subscribers **register** their handlers for topics. Mark the broker edges `change`, and list the topics in the captions.
3. The publisher **publishes** a message to a topic (`message` on the publisher edge, with the real topic and payload) and moves on.
4. The broker **looks up** the handlers for that topic. Mark subscribers of other topics `dim`.
5. The message goes to the first subscriber (`message` on its edge), which reacts. Use the real payload.
6. The same message goes to the next subscriber.
7. The publisher never learned who reacted. Mark the publisher `settled`.
8. The payoff: a new subscriber is one subscribe call, and neither the publisher nor the broker changes. Mark the new subscriber `accent`.

If a message can have **no subscribers** (it vanishes) or the delivery is **asynchronous** (the publisher continues before handlers finish), give that its own step. It is what viewers get wrong.

## 4. Trade-offs to cover

Gains (keep the ones that are true for this code):

- Publishers and subscribers do not depend on each other, so each can change, move or be tested alone.
- New reactions are added by subscribing, without editing the sender.
- Subscribers hear only the topics they chose.

Costs (keep the ones that are true for this code):

- Topic names are strings, so a typo is silent: nothing fails and nobody is called.
- No direct call means no stack to follow: it is hard to see who reacts to what.
- The publisher gets no reply and cannot know whether anything was handled.
- Ordering, retries and failed handlers become your problem (with a real queue, also duplicates).
- For one sender and one receiver in the same module, a function call is simpler.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
