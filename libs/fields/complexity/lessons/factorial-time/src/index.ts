import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const factorialTime = /* @__PURE__ */ defineTopic({
  slug: "factorial-time",
  title: "Factorial time O(n!)",
  summary: "Trying every order of n things: worse than exponential, and out of reach past about a dozen.",
  category: "time",
  difficulty: "core",
  minutes: 7,
  tags: ["O(n!)", "permutations", "brute force", "traveling salesman"],
  load: () => import("./lesson"),
});
