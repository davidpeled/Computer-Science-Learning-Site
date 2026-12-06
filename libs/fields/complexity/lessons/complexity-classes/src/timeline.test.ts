import { describe, expect, it } from "vitest";
import { checkClassMapFrame } from "@cs/complexity-shared";
import { MAP, record } from "./timeline";

describe("complexity classes: the map", () => {
  const steps = record();

  it("starts empty and ends with every class and problem shown", () => {
    expect(steps[0]!.frame.hidden.length).toBe(10 + MAP.problems.length);
    expect(steps.at(-1)!.frame.hidden).toEqual([]);
  });

  it("only names classes and problems the map has", () => {
    for (const step of steps) expect(() => checkClassMapFrame(MAP, step.frame)).not.toThrow();
  });

  it("never hides a class once it is shown", () => {
    for (let i = 1; i < steps.length; i++) {
      for (const id of steps[i]!.frame.hidden) expect(steps[i - 1]!.frame.hidden).toContain(id);
    }
  });
});
