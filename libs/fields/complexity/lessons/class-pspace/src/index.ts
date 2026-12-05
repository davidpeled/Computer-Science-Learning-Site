import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const classPspace = /* @__PURE__ */ defineTopic({
  slug: "class-pspace",
  title: "PSPACE: polynomial space",
  summary: "Problems a program answers with a polynomial amount of memory, however long it runs: formulas with 'for all' and 'exists', and two-player games.",
  category: "space",
  difficulty: "core",
  minutes: 12,
  tags: ["PSPACE", "polynomial space", "QBF", "TQBF", "games", "depth-first search", "Savitch's theorem"],
  load: () => import("./lesson"),
});
