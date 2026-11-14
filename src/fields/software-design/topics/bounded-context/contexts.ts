// ordering/ : here a "customer" is a buyer with a credit limit
export interface OrderPlaced {
  orderId: string;
  buyerName: string;
  deliveryStreet: string;
}

// shipping/ : here the same person is a "recipient" at an address
export class Shipment {
  constructor(
    readonly orderId: string,
    readonly recipient: string,
    readonly address: string,
  ) {}
}

/** The only place Shipping learns about Ordering: it translates a message into its own words. */
export function shipmentFrom(event: OrderPlaced): Shipment {
  return new Shipment(event.orderId, event.buyerName, event.deliveryStreet);
}
