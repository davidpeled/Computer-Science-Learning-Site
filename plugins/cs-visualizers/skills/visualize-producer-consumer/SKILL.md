---
name: visualize-producer-consumer
description: Use when the user asks to visualize or explain a queue between code that makes work and code that does it, and what happens when one side is faster, for example "show me how the job queue you added works", "what happens when the queue is full?", "why does memory keep growing here?" or "what is backpressure in this pipeline?". Produces a self-contained HTML page in the CS learning site's style that plays the user's real producer, queue and consumer moment by moment. Typical for bounded queues, channels, Node.js streams and pipeline(), background workers, BullMQ, Celery, SQS, RabbitMQ or Kafka consumers, log and event buffers, and arrays used as a queue with push and shift.
---

# Visualize: Producer-consumer queues (concurrency)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to producers, consumers and the queue between them. The site's lesson ("Concurrency / Producer-consumer queues") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `100`, `{{FIELD_NAME}}` = `Concurrency`, `{{CONCEPT_NAME}}` = `Producer-consumer queues`, scenario `kind` = `"trace"`.

## 1. Find the two sides, the queue and the limit

- **The producer**: what makes items, and whether it can be slowed down. A file can wait, a user's click cannot.
- **The consumer**: what one item costs, and how many consumers there are.
- **The queue**: an array, a channel, a stream's buffer, a table, a broker.
- **The limit**: its size, and what the code does when it is reached: wait, refuse, or drop. **No limit** is the finding to report first.
- **The brake**: is the result of `put`, `write` or `send` awaited? A bounded queue without that `await` does not hold anybody back.
- **The end**: how consumers learn that nothing more will come, and what happens to an item when its consumer dies.

It is something else when every receiver gets a copy (`visualize-pub-sub`), when the question is only how a queue stores its items (`visualize-queue`), or when a fixed list is worked off by a few workers (`visualize-semaphores`).

## 2. Scenario outline

8 to 12 steps. An `input` with the items in the queue, front first, and a `table` with the rows "Producer", "Consumer" and "In the queue" and one column per moment (at most 9). Pick a small size, such as 2 or 3, and say what the real one is.

1. Both sides, their speeds and the size of the queue.
2. The first items go through. The queue takes up the difference.
3. The queue is full: what the real code does now (`dim` while the producer waits, `change` for an item that is dropped).
4. The consumer takes one, and there is room again.
5. The `verdict`: the longest the queue ever gets, or "and growing" when nothing stops it.

Work out the moments with a small script that follows the user's rules and do not draw them by hand.

## 3. Points to make

- A queue helps with bursts. If the consumer is slower on average, no size is big enough.
- With no limit, work out when it hurts: items per second in, minus items per second out, times an hour.
- With more consumers, items finish out of order. Say whether that matters for this code.
- Queues between servers may deliver an item twice. Say whether handling it twice does harm.
- What to watch: the length of the queue and the age of the oldest item.

## Finish

Validate the page and tell the user where it is, as the guide describes.
