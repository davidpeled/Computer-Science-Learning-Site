import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const classP = /* @__PURE__ */ defineTopic({
  slug: "class-p",
  title: "P: solvable in polynomial time",
  summary: "The problems a program can answer in n^k steps: why that is the theorist's line for 'efficient', and where it hides surprises.",
  category: "time",
  difficulty: "intro",
  minutes: 10,
  tags: ["P", "polynomial time", "tractable", "2-coloring", "bipartite", "pseudo-polynomial"],
  load: () => import("./lesson"),
});
