/** An entity: it is defined by its id. Its other details can change and it stays the same customer. */
export class Customer {
  constructor(
    readonly id: string,
    private email: string,
  ) {}

  changeEmail(email: string): void {
    if (!email.includes("@")) throw new Error("That is not an email address");
    this.email = email;
  }

  get currentEmail(): string {
    return this.email;
  }

  /** Same identity means same customer, whatever else differs. */
  equals(other: Customer): boolean {
    return this.id === other.id;
  }
}
