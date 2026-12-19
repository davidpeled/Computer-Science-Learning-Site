import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const logicCategories = defineCategories([
  {
    slug: "propositional",
    title: "Propositional logic",
    summary: "Statements that are either true or false, the connectives that join them, and truth tables that settle what a formula means.",
  },
  {
    slug: "reasoning",
    title: "Automated reasoning",
    summary: "How a program decides whether a formula can be true: equivalences and normal forms, the DPLL search inside SAT solvers, and resolution proofs.",
  },
  {
    slug: "first-order",
    title: "First-order logic",
    summary: "Predicates and quantifiers: statements about every element, or some element, of a domain, and why the order of quantifiers matters.",
  },
]);

export type LogicCategory = CategorySlugOf<typeof logicCategories>;
