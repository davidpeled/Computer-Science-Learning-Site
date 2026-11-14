import { describe, expect, it } from "vitest";
import { createCatalog, createTopicFactory, defineCategories, defineField } from "@cs/kernel";
import { buildNavModel } from "./nav-model";

const categories = defineCategories([
  { slug: "first", title: "First", summary: "The first group." },
  { slug: "second", title: "Second", summary: "The second group." },
]);
const defineTopic = createTopicFactory<"first" | "second">();
const load = async () => ({ default: () => null });

const withLessons = defineField({
  slug: "alpha",
  title: "Alpha",
  tagline: "Has lessons.",
  description: "d",
  hue: 100,
  categories,
  topics: [defineTopic({ slug: "one", title: "One", summary: "s", category: "second", difficulty: "intro", minutes: 5, load })],
});
const empty = defineField({ slug: "beta", title: "Beta", tagline: "Nothing yet.", description: "d", hue: 200, categories, topics: [] });

describe("buildNavModel", () => {
  const [alpha, beta] = buildNavModel(createCatalog([withLessons, empty]));

  it("gives a dropdown only to fields that have lessons", () => {
    expect(alpha?.hasMenu).toBe(true);
    expect(beta?.hasMenu).toBe(false);
  });

  it("lists every category in order, including ones with no lessons yet", () => {
    expect(alpha?.groups.map((g) => g.slug)).toEqual(["first", "second"]);
    expect(alpha?.groups[0]?.lessons).toEqual([]);
    expect(alpha?.groups[1]?.lessons).toEqual([{ title: "One", href: "/alpha/one" }]);
  });

  it("links categories to their section on the field page", () => {
    expect(alpha?.groups[1]?.href).toBe("/alpha#second");
    expect(alpha?.href).toBe("/alpha");
  });

  it("carries the field's accent hue", () => {
    expect(alpha?.hue).toBe(100);
  });
});
