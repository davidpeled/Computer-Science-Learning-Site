import { describe, expect, it } from "vitest";
import { createCatalog, CatalogError } from "./catalog";
import { createTopicFactory, defineCategories, defineField } from "./define";
import type { Field } from "./types";

const lesson = async () => ({ default: () => null });

function makeField(overrides: Partial<Field> = {}): Field {
  const categories = defineCategories([
    { slug: "first", title: "First", summary: "First group." },
    { slug: "second", title: "Second", summary: "Second group." },
  ]);
  const defineTopic = createTopicFactory<"first" | "second">();
  return defineField({
    slug: "example",
    title: "Example",
    tagline: "An example field.",
    description: "Used in tests.",
    hue: 200,
    categories,
    topics: [
      defineTopic({ slug: "b", title: "B", summary: "b", category: "second", difficulty: "core", minutes: 5, load: lesson }),
      defineTopic({ slug: "a", title: "A", summary: "a", category: "first", difficulty: "intro", minutes: 5, load: lesson }),
      defineTopic({ slug: "wip", title: "WIP", summary: "w", category: "first", difficulty: "intro", minutes: 5, status: "draft", load: lesson }),
    ],
    ...overrides,
  });
}

describe("createCatalog", () => {
  it("orders reading by category, then authoring order", () => {
    const catalog = createCatalog([makeField()]);
    const field = catalog.getField("example")!;
    expect(catalog.neighbors(field, "a")).toMatchObject({ prev: undefined, next: { slug: "b" } });
    expect(catalog.neighbors(field, "b")).toMatchObject({ prev: { slug: "a" }, next: undefined });
  });

  it("hides drafts unless asked", () => {
    expect(createCatalog([makeField()]).getTopic("example", "wip")).toBeUndefined();
    expect(createCatalog([makeField()], { includeDrafts: true }).getTopic("example", "wip")).toBeDefined();
  });

  it("builds hrefs and static params", () => {
    const catalog = createCatalog([makeField()]);
    expect(catalog.staticTopicParams()).toEqual([
      { field: "example", topic: "b" },
      { field: "example", topic: "a" },
    ]);
    expect(catalog.summaries()[0]?.href).toBe("/example/b");
  });

  it("rejects topics in unknown categories", () => {
    const broken = makeField();
    const topics = [{ ...broken.topics[0]!, category: "nope" }];
    expect(() => createCatalog([{ ...broken, topics }])).toThrow(CatalogError);
  });

  it("rejects duplicate field slugs and bad slugs", () => {
    expect(() => createCatalog([makeField(), makeField()])).toThrow(/Duplicate field/);
    expect(() => createCatalog([makeField({ slug: "Bad Slug" })])).toThrow(/Invalid slug/);
  });

  it("knows whether a field has anything to show", () => {
    const catalog = createCatalog([makeField(), makeField({ slug: "empty", topics: [] })]);
    expect(catalog.hasTopics(catalog.getField("example")!)).toBe(true);
    expect(catalog.hasTopics(catalog.getField("empty")!)).toBe(false);
  });

  it("does not count drafts as something to show", () => {
    const base = makeField();
    const draftsOnly = makeField({ slug: "drafty", topics: base.topics.filter((t) => t.status === "draft") });
    expect(createCatalog([draftsOnly]).hasTopics(draftsOnly)).toBe(false);
    expect(createCatalog([draftsOnly], { includeDrafts: true }).hasTopics(draftsOnly)).toBe(true);
  });
});
