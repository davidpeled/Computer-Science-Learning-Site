export interface Drink {
  cost(): number;
  description(): string;
}

export class Espresso implements Drink {
  cost() {
    return 200;
  }

  description() {
    return "Espresso";
  }
}

/** Every add-on is a Drink that wraps another Drink. Prices are in cents. */
export class Milk implements Drink {
  constructor(private inner: Drink) {}

  cost() {
    return this.inner.cost() + 50;
  }

  description() {
    return `${this.inner.description()}, milk`;
  }
}

export class Sugar implements Drink {
  constructor(private inner: Drink) {}

  cost() {
    return this.inner.cost() + 10;
  }

  description() {
    return `${this.inner.description()}, sugar`;
  }
}

export class Whip implements Drink {
  constructor(private inner: Drink) {}

  cost() {
    return this.inner.cost() + 70;
  }

  description() {
    return `${this.inner.description()}, whip`;
  }
}
