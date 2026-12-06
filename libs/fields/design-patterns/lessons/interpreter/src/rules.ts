export interface User {
  country: string;
  age: number;
  plan: string;
}

/** Every grammar rule is a class with the same method: does this user match? */
export interface Rule {
  matches(user: User): boolean;
}

/** Terminal: field = word */
export class Is implements Rule {
  constructor(
    private readonly field: keyof User,
    private readonly value: string,
  ) {}

  matches(user: User): boolean {
    return String(user[this.field]) === this.value;
  }
}

/** Terminal: field >= number */
export class AtLeast implements Rule {
  constructor(
    private readonly field: keyof User,
    private readonly min: number,
  ) {}

  matches(user: User): boolean {
    return Number(user[this.field]) >= this.min;
  }
}

/** Non-terminal: rule and rule */
export class And implements Rule {
  constructor(
    private readonly left: Rule,
    private readonly right: Rule,
  ) {}

  matches(user: User): boolean {
    return this.left.matches(user) && this.right.matches(user);
  }
}

/** Non-terminal: rule or rule */
export class Or implements Rule {
  constructor(
    private readonly left: Rule,
    private readonly right: Rule,
  ) {}

  matches(user: User): boolean {
    return this.left.matches(user) || this.right.matches(user);
  }
}

/** Turns a sentence into a tree of rules: "or" binds loosest, then "and". */
export function parse(text: string): Rule {
  const condition = (part: string): Rule => {
    const [field, op, value] = part.trim().split(/\s+/) as [keyof User, string, string];
    return op === ">=" ? new AtLeast(field, Number(value)) : new Is(field, value);
  };
  const conjunction = (part: string): Rule => part.split(" and ").map(condition).reduce((left, right) => new And(left, right));
  return text.split(" or ").map(conjunction).reduce((left, right) => new Or(left, right));
}
