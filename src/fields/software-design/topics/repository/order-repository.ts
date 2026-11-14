/** A tiny aggregate root, only enough for this lesson. */
export class Order {
  private lines: string[] = [];

  constructor(readonly id: string) {}

  addLine(product: string): void {
    this.lines.push(product);
  }

  get lineCount(): number {
    return this.lines.length;
  }
}

/** What the use case sees: a collection of Orders. No SQL, no tables. */
export interface OrderRepository {
  find(id: string): Promise<Order | undefined>;
  save(order: Order): Promise<void>;
}

/** One adapter. A SQL one would implement the same two methods. */
export class InMemoryOrderRepository implements OrderRepository {
  private rows = new Map<string, Order>();

  async find(id: string): Promise<Order | undefined> {
    return this.rows.get(id);
  }

  async save(order: Order): Promise<void> {
    this.rows.set(order.id, order);
  }
}

/** A use case: it asks for an order, changes it through the root, and saves it back. */
export async function addBook(orders: OrderRepository, id: string): Promise<void> {
  const order = (await orders.find(id)) ?? new Order(id);
  order.addLine("book");
  await orders.save(order);
}
