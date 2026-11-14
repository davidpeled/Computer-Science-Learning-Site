import type { SearchQuery } from "./search-query";

const literal = (value: string | number) => (typeof value === "string" ? `'${value.replaceAll("'", "''")}'` : String(value));

/**
 * Turns a finished query into SQL text for the playground. Demo only: a real database layer would
 * pass the values as parameters instead of writing them into the text.
 */
export function toSql(query: SearchQuery): string {
  const conditions = query.filters.map((f) => `${f.field} ${f.op} ${literal(f.value)}`);
  return [
    `SELECT * FROM ${query.table}`,
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
    query.sortBy ? `ORDER BY ${query.sortBy} ${query.direction}` : "",
    `LIMIT ${query.limit}`,
  ]
    .filter(Boolean)
    .join("\n");
}
