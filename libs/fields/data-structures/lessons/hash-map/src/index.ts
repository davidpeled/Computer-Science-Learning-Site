import { defineTopic } from "@cs/data-structures-shared";

export const hashMap = defineTopic({
  slug: "hash-map",
  title: "Hash map",
  summary: "Find a value by its key in one step: turn the key into a number and go straight to its bucket.",
  category: "basics",
  difficulty: "core",
  minutes: 7,
  tags: ["dictionary", "hash table", "hash", "key value", "collision", "bucket", "Map", "object"],
  load: () => import("./lesson"),
});
