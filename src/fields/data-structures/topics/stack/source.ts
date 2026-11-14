/** The code shown beside the visualization. `LINES` in timeline.ts point into it (see timeline.test.ts). */
export const SOURCE = `class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item); // goes on top
  }

  pop(): T | undefined {
    return this.items.pop(); // comes off the top
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1]; // look, don't take
  }
}

const plate = new Stack<string>();
plate.push("A");
plate.push("B");
plate.push("C");
plate.peek();
plate.pop();
plate.pop();
plate.push("D");`;
