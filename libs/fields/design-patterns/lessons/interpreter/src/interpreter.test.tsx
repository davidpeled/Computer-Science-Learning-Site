import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { And, AtLeast, Is, Or, parse } from "./rules";
import source from "./rules.ts?raw";
import Lesson from "./lesson";
import { SENTENCE, USER, profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("interpreter lesson code", () => {
  it("parses the sentence into the tree the walkthrough draws", () => {
    expect(parse(SENTENCE)).toEqual(new Or(new And(new Is("country", "FR"), new AtLeast("age", 18)), new Is("plan", "pro")));
  });

  it("evaluates users as the captions say", () => {
    const rule = parse(SENTENCE);
    expect(rule.matches(USER)).toBe(true);
    expect(rule.matches({ country: "FR", age: 30, plan: "free" })).toBe(true);
    expect(rule.matches({ country: "FR", age: 16, plan: "free" })).toBe(false);
    expect(rule.matches({ country: "DE", age: 30, plan: "free" })).toBe(false);
  });

  it("gives the and side's answers the walkthrough shows", () => {
    expect(new Is("country", "FR").matches(USER)).toBe(true);
    expect(new AtLeast("age", 18).matches(USER)).toBe(false);
  });
});

describe("interpreter scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(9);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in rules.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("ends with the answer the real code gives", () => {
    const answers = timeline.filter((s) => s.frame.message?.reverse).map((s) => s.frame.message!.label);
    expect(answers.at(-1)).toBe(String(parse(SENTENCE).matches(USER)));
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("interpreter lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
