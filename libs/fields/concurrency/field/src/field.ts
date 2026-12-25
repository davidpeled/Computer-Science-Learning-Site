import { defineField } from "@cs/kernel";
import { concurrencyCategories } from "@cs/concurrency-shared";
import { concurrencyTopics } from "./topics";

export const concurrency = defineField({
  slug: "concurrency",
  title: "Concurrency",
  tagline: "What happens when several things run at once, and how to keep them out of each other's way.",
  description: "Two clicks, two requests, two servers: almost every program does several things at the same time, and the bugs that come from it hide from tests. This section shows who gets a turn and when, starting with the event loop behind async and await. Then it covers race conditions, the locks that prevent them, the deadlocks that locks can cause, and the semaphores and queues that keep a busy system from drowning. The code is TypeScript, and the ideas are the same in every language with threads.",
  hue: 100,
  categories: concurrencyCategories,
  topics: concurrencyTopics,
});
