/** A value object: no identity, compared by what it holds, never changed once made. */
export class Money {
  private constructor(readonly cents: number) {
    if (!Number.isSafeInteger(cents) || cents < 0) {
      throw new Error("Money must be a non-negative safe integer number of cents");
    }
  }
  static of(dollars: number): Money {
    if (!Number.isFinite(dollars) || dollars < 0) {
      throw new Error("Money must be a finite, non-negative amount");
    }
    return new Money(Math.round(dollars * 100));
  }
  plus(other: Money): Money {
    return new Money(this.cents + other.cents);
  }
  times(count: number): Money {
    if (!Number.isSafeInteger(count) || count < 0) {
      throw new Error("Money multiplier must be a non-negative safe integer");
    }
    return new Money(this.cents * count);
  }
}

/** Lives inside an Order. Nothing outside the Order ever holds one. */
class OrderLine {
  constructor(
    readonly product: string,
    readonly price: Money,
    readonly quantity: number,
  ) {}
  get subtotal(): Money {
    return this.price.times(this.quantity);
  }
}

/** The aggregate root: the only door into everything inside the Order. */
export class Order {
  static readonly LIMIT = Money.of(500);
  private lines: OrderLine[] = [];
  private placed = false;

  constructor(readonly id: string) {}

  addLine(product: string, price: Money, quantity: number): void {
    if (this.placed) throw new Error("A placed order cannot change");
    if (!Number.isSafeInteger(quantity) || quantity <= 0) {
      throw new Error("Quantity must be a positive safe integer");
    }
    const line = new OrderLine(product, price, quantity);
    if (this.total.plus(line.subtotal).cents > Order.LIMIT.cents) {
      throw new Error("An order cannot be worth more than $500");
    }
    this.lines.push(line);
  }

  place(): void {
    if (this.lines.length === 0) throw new Error("An empty order cannot be placed");
    this.placed = true;
  }

  get total(): Money {
    return this.lines.reduce((sum, line) => sum.plus(line.subtotal), Money.of(0));
  }
  get lineCount(): number {
    return this.lines.length;
  }
}

/** Demo repository: holds live Order references in memory, without persistence or transactions. */
export class InMemoryOrderRepository {
  private rows = new Map<string, Order>();
  find(id: string): Order {
    return this.rows.get(id) ?? new Order(id);
  }
  save(order: Order): void {
    this.rows.set(order.id, order);
  }
}
