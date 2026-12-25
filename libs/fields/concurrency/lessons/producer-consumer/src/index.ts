import { defineTopic } from "@cs/concurrency-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const producerConsumer = /* @__PURE__ */ defineTopic({
  slug: "producer-consumer",
  title: "Producer-consumer queues",
  summary: "One side makes work, the other side does it, and a queue between them takes up the difference. See why the queue needs a limit, and what happens when it is full.",
  category: "limits-and-queues",
  difficulty: "core",
  minutes: 11,
  tags: ["concurrency", "producer consumer", "bounded buffer", "bounded queue", "backpressure", "blocking queue", "channel", "stream", "pipeline", "job queue", "message queue", "worker", "Kafka", "RabbitMQ", "load shedding", "out of memory", "poison pill"],
  load: () => import("./lesson"),
});
