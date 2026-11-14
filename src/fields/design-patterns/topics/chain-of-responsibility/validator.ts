export interface Signup {
  email: string;
  password: string;
  age: number;
}

/** One link in the chain. It returns the first problem it finds, or undefined when the form is fine. */
export abstract class Validator {
  private next?: Validator;

  setNext(next: Validator) {
    this.next = next;
    return next;
  }

  validate(form: Signup): string | undefined {
    return this.check(form) ?? this.next?.validate(form);
  }

  protected abstract check(form: Signup): string | undefined;
}

export class EmailValidator extends Validator {
  protected check(form: Signup) {
    return form.email.includes("@") ? undefined : "Email must contain @";
  }
}

export class PasswordValidator extends Validator {
  protected check(form: Signup) {
    return form.password.length >= 8 ? undefined : "Password needs 8 or more characters";
  }
}

export class AgeValidator extends Validator {
  protected check(form: Signup) {
    return form.age >= 18 ? undefined : "You must be 18 or older";
  }
}
