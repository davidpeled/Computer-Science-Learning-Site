import { describe, expect, it } from "vitest";
import { lineOf } from "./source-lines";

describe("lineOf", () => {
  it("finds the nth line containing the text, 1-based, and throws when it is missing", () => {
    const source = "a\nfoo()\nb\nfoo()";
    expect(lineOf(source, "foo")).toBe(2);
    expect(lineOf(source, "foo", 2)).toBe(4);
    expect(() => lineOf(source, "bar")).toThrow();
  });
});
