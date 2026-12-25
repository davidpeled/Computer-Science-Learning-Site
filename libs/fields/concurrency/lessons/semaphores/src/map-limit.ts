/** Like Promise.all over items.map(work), with at most `limit` running at a time. Results keep the order of the items. */
export async function mapLimit<T, R>(items: readonly T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let next = 0;

  async function worker() {
    while (next < items.length) {
      const mine = next++;
      results[mine] = await work(items[mine]!);
    }
  }

  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}
