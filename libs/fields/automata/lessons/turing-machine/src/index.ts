import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const turingMachine = /* @__PURE__ */ defineTopic({
  slug: "turing-machine",
  title: "Turing machines",
  summary: "Give a finite automaton a tape it can write on and a head that moves both ways, and it can compute anything a computer can. Run one in the simulator.",
  category: "turing-machines",
  difficulty: "core",
  minutes: 12,
  tags: ["Turing machine", "tape", "head", "Church–Turing thesis", "computability", "simulator", "0ⁿ1ⁿ", "Turing complete"],
  load: () => import("./lesson"),
});
