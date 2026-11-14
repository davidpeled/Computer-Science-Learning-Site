import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ValidatorWorkshop } from "./arena";
import { profile, record } from "./scenario";
import { KINDS, buildChain, runChain, signupFrom, toggleKind, type Answers, type Kind } from "./validation";
import { AgeValidator, EmailValidator, PasswordValidator, Validator, type Signup } from "./validator";
import source from "./validator.ts?raw";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const valid: Signup = { email: "ana@mail.com", password: "correct-horse", age: 25 };

describe("chain of responsibility lesson code", () => {
  it("each link finds its own problem", () => {
    expect(new EmailValidator().validate({ ...valid, email: "nope" })).toBe("Email must contain @");
    expect(new PasswordValidator().validate({ ...valid, password: "abc" })).toBe("Password needs 8 or more characters");
    expect(new AgeValidator().validate({ ...valid, age: 17 })).toBe("You must be 18 or older");
  });

  it("a chain passes a good form and returns undefined", () => {
    expect(buildChain(["email", "password", "age"])?.validate(valid)).toBeUndefined();
  });

  it("the first problem wins, so the order decides what you see", () => {
    const form: Signup = { email: "ana@mail.com", password: "abc", age: 15 };
    expect(buildChain(["password", "age"])?.validate(form)).toBe("Password needs 8 or more characters");
    expect(buildChain(["age", "password"])?.validate(form)).toBe("You must be 18 or older");
  });

  it("setNext returns the link it was given, so calls chain", () => {
    const first = new EmailValidator();
    const second = new PasswordValidator();
    expect(first.setNext(second)).toBe(second);
  });

  it("a rejection stops the chain: later links are never asked", () => {
    const asked: string[] = [];
    class Spy extends Validator {
      protected check() {
        asked.push("spy");
        return undefined;
      }
    }
    const head = new PasswordValidator();
    head.setNext(new Spy());
    head.validate({ ...valid, password: "abc" });
    expect(asked).toEqual([]);
    head.validate(valid);
    expect(asked).toEqual(["spy"]);
  });
});

describe("chain playground", () => {
  it("taps add links in tap order and tapping again takes one out", () => {
    expect(toggleKind([], "age")).toEqual(["age"]);
    expect(toggleKind(["age"], "email")).toEqual(["age", "email"]);
    expect(toggleKind(["age", "email"], "age")).toEqual(["email"]);
  });

  it("reports links after the first rejection as never called", () => {
    const run = runChain(["email", "password", "age"], { email: "ana@mail.com", password: "abc", age: 15 });
    expect(run.links.map((l) => l.reached)).toEqual([true, true, false]);
    expect(run.error).toBe("Password needs 8 or more characters");
    expect(run.links[1]?.error).toBe(run.error);
  });

  it("for every order and every set of answers, the real chain answers with the first rejecting link", () => {
    const orders: Kind[][] = [[]];
    const extend = (order: Kind[]) => KINDS.filter((k) => !order.includes(k)).forEach((k) => { orders.push([...order, k]); extend([...order, k]); });
    extend([]);
    const choices = ["good", "bad"] as const;
    for (const email of choices) for (const password of choices) for (const age of choices) {
      const answers: Answers = { email, password, age };
      for (const order of orders) {
        const run = runChain(order, signupFrom(answers));
        const firstRejecting = run.links.find((l) => l.error);
        expect(run.error, `${order.join(">")} with ${JSON.stringify(answers)}`).toBe(firstRejecting?.error);
        const rejectedAt = run.links.findIndex((l) => l.error);
        run.links.forEach((l, i) => expect(l.reached).toBe(rejectedAt === -1 || i <= rejectedAt));
      }
    }
  });

  it("an empty chain passes everything", () => {
    const run = runChain([], signupFrom({ email: "bad", password: "bad", age: "bad" }));
    expect(run.error).toBeUndefined();
    expect(run.links).toEqual([]);
  });

  it("describes the wiring as code", () => {
    expect(runChain(["email", "age"], valid).expression).toBe("const chain = new EmailValidator();\nchain\n  .setNext(new AgeValidator());\nchain.validate(form);");
    expect(runChain(["age"], valid).expression).toBe("const chain = new AgeValidator();\nchain.validate(form);");
  });

  it("the workshop starts with all three links on and shows which one answered", () => {
    const html = renderToString(<ValidatorWorkshop />).replaceAll("<!-- -->", "");
    for (const name of ["EmailValidator", "PasswordValidator", "AgeValidator"]) {
      expect(html).toMatch(new RegExp(`aria-pressed="true"[^>]*>(<span[^>]*>\\d</span>)?${name}<`));
    }
    expect(html).toContain("AgeValidator: never called");
    expect(html).toContain("Password needs 8 or more characters");
  });
});

describe("chain of responsibility scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in validator.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("highlights the code that each key moment is about", () => {
    const highlighted = timeline.map((s) => [s.line ?? []].flat().map(text).join("\n"));
    for (const code of ["this.next = next", "this.check(form) ?? this.next", "includes", "length >= 8", "age >= 18"]) {
      expect(highlighted.some((h) => h.includes(code)), `no step highlights ${code}`).toBe(true);
    }
  });

  it("the story matches what the real chain does with the example form", () => {
    const story = { email: "ana@mail.com", password: "abc", age: 30 };
    const run = runChain(["email", "password", "age"], story);
    expect(run.links.map((l) => l.reached)).toEqual([true, true, false]);
    expect(run.error).toBe("Password needs 8 or more characters");
    const all = timeline.map((s) => s.caption + (s.frame.message?.label ?? "")).join(" ");
    expect(all).toContain(run.error);
    expect(all).toContain(`'${story.password}'`);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});
