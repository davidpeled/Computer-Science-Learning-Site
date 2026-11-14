import { toSql } from "./sql";
import { SearchQueryBuilder } from "./search-query";

/** What the playground lets you switch on. Each option is one call on the builder. */
export interface SearchOptions {
  cheap: boolean;
  shoes: boolean;
  inStock: boolean;
  sort: "none" | "price-asc" | "price-desc";
  limit: "default" | "10" | "0";
}

export const DEFAULT_OPTIONS: SearchOptions = { cheap: false, shoes: false, inStock: false, sort: "none", limit: "default" };

export interface BuiltSearch {
  /** The chained calls, as code. Written from the same list that runs them, so it cannot drift. */
  expression: string;
  sql?: string;
  /** What build() complained about, when it refuses. */
  error?: string;
}

type Call = { code: string; apply: (builder: SearchQueryBuilder) => unknown };

/** Runs the real SearchQueryBuilder with one call per switched-on option. */
export function buildSearch(options: SearchOptions): BuiltSearch {
  const calls: Call[] = [];
  if (options.cheap) calls.push({ code: '.where("price", "<", 50)', apply: (b) => b.where("price", "<", 50) });
  if (options.shoes) calls.push({ code: '.where("name", "LIKE", "%shoe%")', apply: (b) => b.where("name", "LIKE", "%shoe%") });
  if (options.inStock) calls.push({ code: '.where("stock", ">", 0)', apply: (b) => b.where("stock", ">", 0) });
  if (options.sort !== "none") {
    const direction = options.sort === "price-asc" ? "ASC" : "DESC";
    calls.push({ code: `.orderBy("price", "${direction}")`, apply: (b) => b.orderBy("price", direction) });
  }
  if (options.limit !== "default") {
    const count = Number(options.limit);
    calls.push({ code: `.limit(${count})`, apply: (b) => b.limit(count) });
  }

  const builder = new SearchQueryBuilder("products");
  for (const call of calls) call.apply(builder);
  const expression = ['new SearchQueryBuilder("products")', ...calls.map((c) => c.code), ".build()"].join("\n  ");
  try {
    return { expression, sql: toSql(builder.build()) };
  } catch (error) {
    return { expression, error: error instanceof Error ? error.message : String(error) };
  }
}
