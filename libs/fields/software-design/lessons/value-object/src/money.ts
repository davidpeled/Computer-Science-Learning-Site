/** A value object: no id, never changed once made, and equal when its values are equal. */
export class Money {
  private constructor(
    readonly cents: number,
    readonly currency: string,
  ) {}

  static of(amount: number, currency: string): Money {
    return new Money(Math.round(amount * 100), currency);
  }

  /** Returns a new Money. The two originals are left untouched. */
  plus(other: Money): Money {
    if (other.currency !== this.currency) throw new Error("Cannot add different currencies");
    return new Money(this.cents + other.cents, this.currency);
  }

  equals(other: Money): boolean {
    return this.cents === other.cents && this.currency === other.currency;
  }
}
