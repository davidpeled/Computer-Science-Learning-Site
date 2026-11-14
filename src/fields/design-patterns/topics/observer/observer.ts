export interface Observer<T> {
  update(value: T): void;
}

/** The subject keeps a list of observers and tells every one of them when it changes. */
export class Subject<T> {
  private observers = new Set<Observer<T>>();

  subscribe(observer: Observer<T>) {
    this.observers.add(observer);
    return () => this.observers.delete(observer);
  }

  protected notify(value: T) {
    for (const observer of this.observers) observer.update(value);
  }
}

export class PriceTicker extends Subject<number> {
  private price = 100;

  setPrice(price: number) {
    if (price === this.price) return;
    this.price = price;
    this.notify(price);
  }
}

export class PriceChart implements Observer<number> {
  points: number[] = [];
  update(price: number) {
    this.points.push(price);
  }
}

export class PriceAlert implements Observer<number> {
  message?: string;
  update(price: number) {
    this.message = price > 120 ? "Price is above 120" : undefined;
  }
}
