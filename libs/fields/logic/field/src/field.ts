import { defineField } from "@cs/kernel";
import { logicCategories } from "@cs/logic-shared";
import { logicTopics } from "./topics";

export const logic = defineField({
  slug: "logic",
  title: "Logic",
  tagline: "The rules of true and false that every if statement, query and proof is built on.",
  description:
    "Logic is how a computer, or a person, decides what follows from what. This section follows the Open University of Israel's course Logic for Computer Science (20466): the language of propositions and its meaning, formal proofs and why they prove exactly the tautologies, compactness, predicates and quantifiers with their own calculus, then model theory, Herbrand structures and databases, Gödel's incompleteness theorem, many-sorted and second-order logic, and definability.",
  hue: 130,
  categories: logicCategories,
  topics: logicTopics,
});
