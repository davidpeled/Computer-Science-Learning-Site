import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SearchWorkshop } from "./arena";
import { profile, record } from "./scenario";
import { DEFAULT_OPTIONS, buildSearch } from "./search-options";
import { SearchQueryBuilder } from "./search-query";
import source from "./search-query.ts?raw";
import { toSql } from "./sql";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("builder lesson code", () => {
  it("defaults fill in everything that was skipped", () => {
    expect(new SearchQueryBuilder("products").build()).toEqual({
      table: "products",
      filters: [],
      sortBy: undefined,
      direction: "ASC",
      limit: 50,
    });
  });

  it("calls chain and the order of unrelated calls does not matter", () => {
    const a = new SearchQueryBuilder("products").orderBy("price", "DESC").limit(5).build();
    const b = new SearchQueryBuilder("products").limit(5).orderBy("price", "DESC").build();
    expect(a).toEqual(b);
  });

  it("filters pile up in the order they are added", () => {
    const query = new SearchQueryBuilder("products").where("price", "<", 50).where("stock", ">", 0).build();
    expect(query.filters.map((f) => f.field)).toEqual(["price", "stock"]);
  });

  it("build() refuses an invalid limit", () => {
    expect(() => new SearchQueryBuilder("products").limit(0).build()).toThrow("limit must be at least 1");
  });

  it("the finished query is a copy: more calls on the builder do not change it", () => {
    const builder = new SearchQueryBuilder("products").where("price", "<", 50);
    const query = builder.build();
    builder.where("stock", ">", 0);
    expect(query.filters).toHaveLength(1);
    expect(builder.build().filters).toHaveLength(2);
  });
});

describe("sql and playground", () => {
  it("writes the SQL in clause order and quotes text values", () => {
    const query = new SearchQueryBuilder("products").where("name", "LIKE", "%it's%").orderBy("price").limit(10).build();
    expect(toSql(query)).toBe("SELECT * FROM products\nWHERE name LIKE '%it''s%'\nORDER BY price ASC\nLIMIT 10");
  });

  it("with nothing switched on it is a plain select with the default limit", () => {
    const built = buildSearch(DEFAULT_OPTIONS);
    expect(built.expression).toBe('new SearchQueryBuilder("products")\n  .build()');
    expect(built.sql).toBe("SELECT * FROM products\nLIMIT 50");
  });

  it("each switch adds exactly one call, in the shown order", () => {
    const built = buildSearch({ cheap: true, shoes: true, inStock: false, sort: "price-asc", limit: "10" });
    expect(built.expression).toBe(
      ['new SearchQueryBuilder("products")', '.where("price", "<", 50)', '.where("name", "LIKE", "%shoe%")', '.orderBy("price", "ASC")', ".limit(10)", ".build()"].join("\n  "),
    );
    expect(built.sql).toContain("WHERE price < 50 AND name LIKE '%shoe%'");
  });

  it("an invalid limit shows the builder's own error and no SQL", () => {
    const built = buildSearch({ ...DEFAULT_OPTIONS, limit: "0" });
    expect(built.error).toBe("limit must be at least 1");
    expect(built.sql).toBeUndefined();
  });

  it("the workshop starts with every option off", () => {
    const html = renderToString(<SearchWorkshop />);
    expect(html).toContain("LIMIT 50");
    for (const label of ["Under $50", "Name has", "In stock"]) {
      expect(html, `${label} should start switched off`).toMatch(new RegExp(`aria-pressed="false"[^>]*>${label.replace("$", "\\$")}`));
    }
  });
});

describe("builder scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in search-query.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("highlights the code that each key moment is about", () => {
    const highlighted = timeline.map((s) => [s.line ?? []].flat().map(text).join("\n"));
    for (const code of ["constructor", "this.filters.push", "return this", "this.sortBy", "max = 50", "must be at least 1", "filters: [...this.filters]", "readonly"]) {
      expect(highlighted.some((h) => h.includes(code)), `no step highlights ${code}`).toBe(true);
    }
  });

  it("the product only appears once build() has run", () => {
    const firstWithQuery = timeline.findIndex((s) => !s.frame.hidden?.includes("query"));
    const buildStep = timeline.findIndex((s) => s.caption.startsWith("The check passes"));
    expect(firstWithQuery).toBe(buildStep);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});
