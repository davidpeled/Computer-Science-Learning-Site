import { defineField } from "@cs/kernel";
import { algorithmCategories } from "@cs/algorithms-shared";
import { algorithmTopics } from "./topics";

export const algorithms = defineField({
  slug: "algorithms",
  title: "Algorithms",
  tagline: "Step-by-step recipes, played out one move at a time.",
  description:
    "An algorithm is a precise recipe for solving a problem. Here you watch each one work on real data, step by step, and see why some recipes finish in a blink while others crawl.",
  hue: 262,
  categories: algorithmCategories,
  topics: algorithmTopics,
});
