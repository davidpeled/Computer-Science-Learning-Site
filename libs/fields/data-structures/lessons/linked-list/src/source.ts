/** The code shown beside the visualization. `record()` in timeline.ts points into it (see timeline.test.ts). */
export const SOURCE = `class ListNode {
  constructor(
    public value: string,
    public next: ListNode | null = null,
  ) {}
}

class LinkedList {
  head: ListNode | null = null;

  find(value: string): ListNode | null {
    let node = this.head;
    while (node && node.value !== value) {
      node = node.next; // follow the link
    }
    return node;
  }

  insertAfter(node: ListNode, value: string): void {
    node.next = new ListNode(value, node.next);
  }

  removeAfter(node: ListNode): void {
    node.next = node.next?.next ?? null;
  }
}`;
