/** What the service needs. It does not say how orders are stored. */
export interface OrderRepository {
  save(id: string): Promise<void>;
}

/** A database connection. The SQL adapter receives it by injection too. */
export interface Database {
  run(sql: string, id: string): Promise<void>;
}

/** The real adapter. */
export class SqlOrderRepository implements OrderRepository {
  constructor(private readonly db: Database) {}

  async save(id: string): Promise<void> {
    await this.db.run("INSERT INTO orders (id) VALUES (?)", id);
  }
}

/** A stand-in that only remembers what it was asked to save. */
export class InMemoryOrderRepository implements OrderRepository {
  readonly saved: string[] = [];
  async save(id: string): Promise<void> {
    this.saved.push(id);
  }
}

export class OrderService {
  constructor(private readonly orders: OrderRepository) {}

  async place(id: string): Promise<void> {
    await this.orders.save(id);
  }
}

/** Composition root: the one place that chooses the implementations. */
export function buildForProduction(db: Database): OrderService {
  const orders = new SqlOrderRepository(db);
  return new OrderService(orders);
}

export function buildForTest(orders: OrderRepository): OrderService {
  return new OrderService(orders);
}
