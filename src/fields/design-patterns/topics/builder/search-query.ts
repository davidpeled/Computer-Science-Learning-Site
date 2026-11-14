export type Operator = "=" | "<" | ">" | "LIKE";
export type Direction = "ASC" | "DESC";

export interface Filter {
  field: string;
  op: Operator;
  value: string | number;
}

/** The finished product: complete, valid and never changed afterwards. */
export interface SearchQuery {
  readonly table: string;
  readonly filters: readonly Filter[];
  readonly sortBy?: string;
  readonly direction: Direction;
  readonly limit: number;
}

export class SearchQueryBuilder {
  private filters: Filter[] = [];
  private sortBy?: string;
  private direction: Direction = "ASC";
  private max = 50;

  constructor(private table: string) {}

  where(field: string, op: Operator, value: string | number) {
    this.filters.push({ field, op, value });
    return this;
  }

  orderBy(field: string, direction: Direction = "ASC") {
    this.sortBy = field;
    this.direction = direction;
    return this;
  }

  limit(count: number) {
    this.max = count;
    return this;
  }

  build(): SearchQuery {
    if (this.max < 1) throw new Error("limit must be at least 1");
    return {
      table: this.table,
      filters: [...this.filters],
      sortBy: this.sortBy,
      direction: this.direction,
      limit: this.max,
    };
  }
}
