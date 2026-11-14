import { describe, expect, it } from "vitest";
import { BuyButton, PriceTag, ProductList } from "./product-card";
import source from "./product-card.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const at = (step: { line?: number | readonly number[] } | undefined) => [step?.line ?? []].flat().map(text).join("\n");

describe("componentization code", () => {
  it("renders small pieces that compose", () => {
    expect(PriceTag({ amount: 20 })).toContain("$20.00");
    expect(BuyButton({ disabled: true, label: "Buy" })).toContain("disabled");
    const html = ProductList({ products: [{ name: "Book", price: 20, inStock: true }, { name: "Lamp", price: 35, inStock: false }] });
    expect(html.match(/<li>/g)).toHaveLength(2);
    expect(html).toContain("$35.00");
    expect(html.match(/disabled/g)).toHaveLength(1);
  });
});

describe("componentization scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in product-card.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("highlights the code each step is talking about", () => {
    const step = (start: string) => timeline.find((s) => s.caption.startsWith(start));
    expect(at(step("Pull out"))).toContain("function PriceTag");
    expect(at(step("Do the same"))).toContain("function BuyButton");
    expect(at(step("ProductCard puts"))).toContain("PriceTag({ amount: price })");
    expect(at(step("ProductList repeats"))).toContain("ProductCard({ product })");
  });
});
