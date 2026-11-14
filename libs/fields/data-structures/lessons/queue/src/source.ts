/** The code shown beside the visualization. `LINES` in timeline.ts point into it (see timeline.test.ts). */
export const SOURCE = `class Queue<T> {
  private items: T[] = [];

  enqueue(item: T): void {
    this.items.push(item); // joins the back of the line
  }

  dequeue(): T | undefined {
    return this.items.shift(); // the front is served first
  }

  peek(): T | undefined {
    return this.items[0]; // who is next? don't serve them
  }
}

const line = new Queue<string>();
line.enqueue("A");
line.enqueue("B");
line.enqueue("C");
line.peek();
line.dequeue();
line.enqueue("D");
line.dequeue();`;
