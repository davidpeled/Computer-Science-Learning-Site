export interface Order {
  sku: string;
  qty: number;
  cents: number;
  card: string;
  address: string;
  email: string;
}

export type Receipt = { ok: true; charge: string; tracking: string } | { ok: false; reason: string };

/** Four parts of the shop, each with its own job and its own interface. */
export class Inventory {
  private stock: Record<string, number> = { "mug-01": 3 };

  reserve(sku: string, qty: number): boolean {
    if ((this.stock[sku] ?? 0) < qty) return false;
    this.stock[sku]! -= qty;
    return true;
  }
}

export class Payments {
  charges: string[] = [];

  charge(card: string, cents: number): string {
    const id = `ch_${this.charges.length + 1}`;
    this.charges.push(`${id} ${card} ${cents}`);
    return id;
  }
}

export class Shipping {
  schedule(address: string, sku: string): string {
    return `TRK-${sku.toUpperCase()}-${address.length}`;
  }
}

export class Mailer {
  sent: string[] = [];

  sendReceipt(email: string, tracking: string) {
    this.sent.push(`${email}: shipped, tracking ${tracking}`);
  }
}

/** The facade: one call for "place this order", in the right order, with the steps hidden. */
export class CheckoutFacade {
  constructor(
    readonly inventory = new Inventory(),
    readonly payments = new Payments(),
    readonly shipping = new Shipping(),
    readonly mailer = new Mailer(),
  ) {}

  placeOrder(order: Order): Receipt {
    if (!this.inventory.reserve(order.sku, order.qty)) return { ok: false, reason: "Out of stock" };
    const charge = this.payments.charge(order.card, order.cents);
    const tracking = this.shipping.schedule(order.address, order.sku);
    this.mailer.sendReceipt(order.email, tracking);
    return { ok: true, charge, tracking };
  }
}
