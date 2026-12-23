import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const formalVerificationCategories = defineCategories([
  {
    slug: "foundations",
    title: "Foundations",
    summary: "Why tests miss what a proof finds, how a program becomes a system of states, and the two kinds of promise you can check.",
  },
  {
    slug: "program-proofs",
    title: "Program proofs",
    summary: "Reasoning about code for every input at once: what a program means, Hoare logic, weakest preconditions, the solvers that finish the proof, and a verifier checking code that an AI assistant wrote.",
  },
  {
    slug: "model-checking",
    title: "Model checking",
    summary: "Searching every run of a system: temporal logic to state the rule, Büchi automata to look for a run that breaks it, and decision diagrams to hold huge sets of states.",
  },
]);

export type FormalVerificationCategory = CategorySlugOf<typeof formalVerificationCategories>;
