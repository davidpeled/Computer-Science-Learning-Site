/** One page of a paged API: some items, and a cursor to the next page if there is one. */
export interface Page<T> {
  items: T[];
  next?: string;
}

export type FetchPage<T> = (cursor: string | undefined) => Promise<Page<T>>;

/** The iterator: hands out one item at a time, and fetches a page only when the last one runs out. */
export class PagedIterator<T> implements AsyncIterator<T> {
  private buffer: T[] = [];
  private cursor: string | undefined;
  private fetched = false;

  constructor(private readonly fetchPage: FetchPage<T>) {}

  async next(): Promise<IteratorResult<T>> {
    while (this.buffer.length === 0) {
      if (this.fetched && this.cursor === undefined) return { done: true, value: undefined };
      const page = await this.fetchPage(this.cursor);
      this.fetched = true;
      this.buffer = [...page.items];
      this.cursor = page.next;
    }
    return { done: false, value: this.buffer.shift()! };
  }
}

/** The collection: callers only ask it for an iterator, never for pages. */
export class Orders implements AsyncIterable<string> {
  constructor(private readonly fetchPage: FetchPage<string>) {}

  [Symbol.asyncIterator](): AsyncIterator<string> {
    return new PagedIterator(this.fetchPage);
  }
}
