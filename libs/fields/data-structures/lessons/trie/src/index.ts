import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const trie = /* @__PURE__ */ defineTopic({
  slug: "trie",
  title: "Trie",
  summary: "A tree of letters where words that start the same share a path, so finding every word with a prefix is one walk down.",
  category: "trees",
  difficulty: "core",
  minutes: 10,
  tags: ["trie", "prefix tree", "autocomplete", "prefix", "dictionary", "spell check", "search suggestions", "strings"],
  load: () => import("./lesson"),
});
