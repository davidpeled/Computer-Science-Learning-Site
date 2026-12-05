import { defineField } from "@cs/kernel";
import { complexityCategories } from "@cs/complexity-shared";
import { complexityTopics } from "./topics";

export const complexity = defineField({
  slug: "complexity",
  title: "Complexity",
  tagline: "How code slows down as its input grows, and how to tell before it does.",
  description:
    "Two programs can both finish in a blink on ten items and differ by hours on a million. Complexity is the tool for telling them apart without running them: count the steps, or the memory, and watch how the count grows with the input. Each lesson runs real code on bigger and bigger inputs and plots what it costs.",
  hue: 225,
  categories: complexityCategories,
  topics: complexityTopics,
});
