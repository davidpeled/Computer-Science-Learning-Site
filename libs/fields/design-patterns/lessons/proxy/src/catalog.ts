export interface Catalog {
  price(sku: string): Promise<number>;
}

/** The real subject: every call goes over the network, which is slow and is billed per request. */
export class RemoteCatalog implements Catalog {
  calls = 0;

  constructor(private readonly prices: Record<string, number> = { "mug-01": 1200, "tee-02": 2500 }) {}

  async price(sku: string): Promise<number> {
    this.calls++;
    const cents = this.prices[sku];
    if (cents === undefined) throw new Error(`Unknown product ${sku}`);
    return cents;
  }
}

/** The proxy: the same interface, and it decides when the real catalog is needed. */
export class CachingCatalog implements Catalog {
  private readonly cache = new Map<string, number>();

  constructor(private readonly real: Catalog) {}

  async price(sku: string): Promise<number> {
    const hit = this.cache.get(sku);
    if (hit !== undefined) return hit;
    const cents = await this.real.price(sku);
    this.cache.set(sku, cents);
    return cents;
  }
}
