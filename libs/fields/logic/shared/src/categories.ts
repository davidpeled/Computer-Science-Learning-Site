import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/**
 * Order here is reading order on the field page and in prev/next navigation. It follows the units of the Open
 * University of Israel's course 20466, Logic for Computer Science: the propositional language and its calculus,
 * the predicate language and its calculus, model theory and Herbrand structures, then Gödel's incompleteness
 * theorem, many-sorted and second-order logic, and definability.
 */
export const logicCategories = defineCategories([
  {
    slug: "propositional",
    title: "Propositional logic",
    summary: "The language of propositions and what its formulas mean, then the calculus: formal proofs, why they prove exactly the tautologies, and compactness.",
  },
  {
    slug: "first-order",
    title: "Predicate logic",
    summary: "Predicates, quantifiers and structures, then proofs with quantifiers and the completeness and compactness of the predicate calculus.",
  },
  {
    slug: "models",
    title: "Model theory",
    summary: "Theories and the structures that satisfy them, and Herbrand structures, where every element has a name, as in a database.",
  },
  {
    slug: "limits",
    title: "Limits and extensions",
    summary: "What first-order logic cannot do: Gödel's incompleteness theorem, many-sorted and second-order logic, and which properties a formula can define.",
  },
]);

export type LogicCategory = CategorySlugOf<typeof logicCategories>;
