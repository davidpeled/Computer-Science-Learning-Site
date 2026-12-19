import { defineField } from "@cs/kernel";
import { logicCategories } from "@cs/logic-shared";
import { logicTopics } from "./topics";

export const logic = defineField({
  slug: "logic",
  title: "Logic",
  tagline: "The rules of true and false that every if statement, query and proof is built on.",
  description:
    "Logic is how a computer, or a person, decides what follows from what. Start with propositions and truth tables, rewrite formulas into the normal forms that solvers read, watch a SAT solver search and a resolution proof close, then add predicates and quantifiers to talk about every user, some row or each element of a list.",
  hue: 130,
  categories: logicCategories,
  topics: logicTopics,
});
