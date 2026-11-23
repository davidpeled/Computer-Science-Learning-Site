import { defineTopic } from "@cs/data-structures-shared";

export const linkedList = defineTopic({
  slug: "linked-list",
  title: "Linked list",
  summary: "A chain of nodes where each one points to the next: cheap to insert and remove, slow to search.",
  category: "basics",
  difficulty: "intro",
  minutes: 6,
  tags: ["pointers", "nodes", "next", "head", "insert", "delete"],
  load: () => import("./lesson"),
});
