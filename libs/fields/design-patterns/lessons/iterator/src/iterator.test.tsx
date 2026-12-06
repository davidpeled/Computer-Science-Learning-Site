import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Orders, type FetchPage } from "./orders";
import source from "./orders.ts?raw";
import Lesson from "./lesson";
import { PAGES, profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

function api() {
  const requests: string[] = [];
  const fetchPage: FetchPage<string> = async (cursor) => {
    requests.push(cursor ?? "first");
    return PAGES[cursor ?? "first"]!;
  };
  return { requests, fetchPage };
}

describe("iterator lesson code", () => {
  it("walks every order across pages with two requests", async () => {
    const { requests, fetchPage } = api();
    const seen: string[] = [];
    for await (const order of new Orders(fetchPage)) seen.push(order);
    expect(seen).toEqual(["#101", "#102", "#103"]);
    expect(requests).toEqual(["first", "p2"]);
  });

  it("never fetches pages a walk does not reach", async () => {
    const { requests, fetchPage } = api();
    for await (const order of new Orders(fetchPage)) if (order === "#101") break;
    expect(requests).toEqual(["first"]);
  });

  it("skips empty pages", async () => {
    const pages: Record<string, { items: string[]; next?: string }> = { first: { items: [], next: "a" }, a: { items: ["x"] } };
    const seen: string[] = [];
    for await (const item of new Orders(async (cursor) => pages[cursor ?? "first"]!)) seen.push(item);
    expect(seen).toEqual(["x"]);
  });
});

describe("iterator scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(11);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in orders.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("hands the report the orders the real code yields, then done", () => {
    const given = timeline.filter((s) => s.frame.message?.edge === "report-iterator").map((s) => s.frame.message!.label);
    expect(given).toEqual(["#101", "#102", "#103", "done"]);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("iterator lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
