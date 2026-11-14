import { defineField } from "@cs/kernel";
import { dataStructuresCategories } from "@cs/data-structures-shared";
import { dataStructuresTopics } from "./topics";

export const dataStructures = defineField({
  slug: "data-structures",
  title: "Data Structures",
  tagline: "Ways to organize data so it is quick to use.",
  description:
    "A data structure is a way of arranging information in memory. The right arrangement makes the operations you care about fast.",
  hue: 160,
  categories: dataStructuresCategories,
  topics: dataStructuresTopics,
});
