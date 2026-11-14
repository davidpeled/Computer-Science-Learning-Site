import { defineField } from "@cs/kernel";
import { patternCategories } from "@cs/design-patterns-shared";
import { patternTopics } from "./topics";

export const designPatterns = defineField({
  slug: "design-patterns",
  title: "Design Patterns",
  tagline: "Proven shapes for code that has to keep changing.",
  description:
    "Design patterns are named solutions to problems that show up again and again in software. Each lesson starts from the pain, shows the participants talking to each other, and ends with when not to bother.",
  hue: 348,
  categories: patternCategories,
  topics: patternTopics,
});
