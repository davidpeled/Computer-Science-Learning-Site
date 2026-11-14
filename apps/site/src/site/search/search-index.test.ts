import { describe, expect, it } from "vitest";
import { createCatalog, createTopicFactory, defineCategories, defineField } from "@cs/kernel";
import { buildSearchIndex } from "./search-index";

const categories = defineCategories([{ slug: "basics", title: "Basics", summary: "The basics." }]);
const defineTopic = createTopicFactory<"basics">();
const load = async () => ({ default: () => null });

const withLessons = defineField({
  slug: "alpha",
  title: "Alpha",
  tagline: "First field.",
  description: "Has a lesson.",
  hue: 100,
  categories,
  topics: [defineTopic({ slug: "one", title: "One", summary: "s", category: "basics", difficulty: "intro", minutes: 5, tags: ["x"], load })],
});

const comingSoon = defineField({
  slug: "beta",
  title: "Beta",
  tagline: "Second field.",
  description: "No lessons yet.",
  hue: 200,
  categories,
  topics: [],
});

describe("buildSearchIndex", () => {
  const entries = buildSearchIndex(createCatalog([withLessons, comingSoon]));

  it("lists the field, its categories and its lessons", () => {
    const ids = entries.filter((e) => e.group === "Alpha").map((e) => e.id);
    expect(ids).toEqual(["field:alpha", "category:alpha/basics", "topic:alpha/one"]);
  });

  it("lists a field without lessons only as itself, since category anchors would lead nowhere", () => {
    expect(entries.filter((e) => e.group === "Beta").map((e) => e.id)).toEqual(["field:beta"]);
  });

  it("makes lesson tags searchable", () => {
    expect(entries.find((e) => e.id === "topic:alpha/one")?.keywords).toContain("x");
  });
});
