/** A queue with room for `size` items. put waits while it is full, take waits while it is empty. */
export class BoundedQueue<T> {
  private items: T[] = [];
  private takers: ((item: T) => void)[] = [];
  private putters: { item: T; done: () => void }[] = [];
  private readonly size: number;

  constructor(size: number) {
    this.size = size; // at least 1
  }

  async put(item: T): Promise<void> {
    const taker = this.takers.shift();
    if (taker) return taker(item); // somebody is waiting for it
    if (this.items.length < this.size) {
      this.items.push(item);
      return;
    }
    await new Promise<void>((done) => this.putters.push({ item, done })); // full: wait
  }

  async take(): Promise<T> {
    if (this.items.length === 0) {
      return new Promise<T>((give) => this.takers.push(give)); // empty: wait
    }
    const item = this.items.shift()!;
    const putter = this.putters.shift();
    if (putter) {
      this.items.push(putter.item); // there is room again
      putter.done();
    }
    return item;
  }
}
