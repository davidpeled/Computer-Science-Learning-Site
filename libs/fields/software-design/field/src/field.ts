import { defineField } from "@cs/kernel";
import { softwareDesignCategories } from "@cs/software-design-shared";
import { softwareDesignTopics } from "./topics";

export const softwareDesign = defineField({
  slug: "software-design",
  title: "Software Design",
  tagline: "How to shape code so it stays easy to change.",
  description: "Patterns tell you how to build one class. Software design is about the bigger shape: where the business rules live, where the boundaries are, and how the parts talk to each other. Start with domain-driven design for the business side, or frontend architecture for components, design systems and localization.",
  hue: 40,
  categories: softwareDesignCategories,
  topics: softwareDesignTopics,
});
