import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still a draft.
export const queue = /* @__PURE__ */ defineTopic({
  slug: "queue",
  title: "Queue",
  summary: "A line where the first item to arrive is the first one served, like people waiting at a counter.",
  category: "basics",
  difficulty: "intro",
  minutes: 6,
  tags: ["queue", "FIFO", "enqueue", "dequeue", "line", "buffer"],
  load: () => import("./lesson"),
});
