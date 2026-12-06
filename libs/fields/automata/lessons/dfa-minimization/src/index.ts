import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const dfaMinimization = /* @__PURE__ */ defineTopic({
  slug: "dfa-minimization",
  title: "DFA minimization",
  summary: "Find the states of a DFA that do the same job, by splitting groups of states until every state in a group agrees, then merge each group into one state.",
  category: "regular",
  difficulty: "core",
  minutes: 10,
  tags: ["DFA minimization", "partition refinement", "Moore's algorithm", "Hopcroft", "equivalent states", "Myhill-Nerode", "state machine"],
  load: () => import("./lesson"),
});
