import { AgeValidator, EmailValidator, PasswordValidator, type Signup, type Validator } from "./validator";

export const KINDS = ["email", "password", "age"] as const;
export type Kind = (typeof KINDS)[number];

/** The class name shown in the lesson, and a way to build one. */
export const VALIDATORS: Record<Kind, { className: string; create: () => Validator }> = {
  email: { className: "EmailValidator", create: () => new EmailValidator() },
  password: { className: "PasswordValidator", create: () => new PasswordValidator() },
  age: { className: "AgeValidator", create: () => new AgeValidator() },
};

/** Two sample answers per field, one that passes its rule and one that does not. */
export const SAMPLES = {
  email: { good: "ana@mail.com", bad: "ana.mail.com" },
  password: { good: "correct-horse", bad: "abc" },
  age: { good: 25, bad: 15 },
} as const;

export type Answer = "good" | "bad";
export type Answers = { [K in Kind]: Answer };

export function signupFrom(answers: Answers): Signup {
  return { email: SAMPLES.email[answers.email], password: SAMPLES.password[answers.password], age: SAMPLES.age[answers.age] };
}

/** Taps add a link to the end of the chain, in tap order. Tapping a link again takes it out. */
export function toggleKind(order: readonly Kind[], kind: Kind): Kind[] {
  return order.includes(kind) ? order.filter((k) => k !== kind) : [...order, kind];
}

/** Links the validators in the given order with setNext, and returns the first one (the chain's head). */
export function buildChain(order: readonly Kind[]): Validator | undefined {
  const links = order.map((kind) => VALIDATORS[kind].create());
  for (let i = 1; i < links.length; i++) links[i - 1]!.setNext(links[i]!);
  return links[0];
}

export interface LinkResult {
  className: string;
  /** The problem this link found on its own, when it was asked. */
  error?: string;
  /** False when an earlier link already rejected the form, so this one was never called. */
  reached: boolean;
}

export interface Run {
  /** How the chain is wired, as code. */
  expression: string;
  /** What the real chain returned: the first problem, or undefined when every link passed. */
  error?: string;
  links: LinkResult[];
}

/**
 * Runs the real chain, and reports for each link whether it was reached. A link is reached when
 * every link before it passed, so its own verdict is read by asking it alone (without a next).
 */
export function runChain(order: readonly Kind[], form: Signup): Run {
  const head = buildChain(order);
  let rejected = false;
  const links = order.map((kind): LinkResult => {
    const { className, create } = VALIDATORS[kind];
    const reached = !rejected;
    const error = reached ? create().validate(form) : undefined;
    if (error) rejected = true;
    return { className, error, reached };
  });
  return { expression: describeWiring(order), error: head?.validate(form), links };
}

function describeWiring(order: readonly Kind[]): string {
  const names = order.map((kind) => VALIDATORS[kind].className);
  if (names.length === 0) return "// no validators: every form passes";
  const [first, ...rest] = names;
  const links = rest.map((name, i) => `  .setNext(new ${name}())${i === rest.length - 1 ? ";" : ""}`);
  return [`const chain = new ${first}();`, ...(links.length > 0 ? ["chain", ...links] : []), "chain.validate(form);"].join("\n");
}
