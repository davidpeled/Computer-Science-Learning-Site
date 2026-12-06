import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CheckoutForm } from "./checkout-form";
import source from "./checkout-form.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("mediator lesson code", () => {
  it("runs the walkthrough's rules through the dialog", () => {
    const form = new CheckoutForm();
    expect([form.shipping.visible, form.submit.enabled]).toEqual([true, false]);
    form.sameAsBilling.toggle();
    expect([form.shipping.visible, form.submit.enabled]).toEqual([false, true]);
    form.sameAsBilling.toggle();
    expect([form.shipping.visible, form.submit.enabled]).toEqual([true, false]);
    form.shipping.type("9 Elm Rd");
    expect([form.shipping.visible, form.submit.enabled]).toEqual([true, true]);
    form.shipping.type("   ");
    expect(form.submit.enabled).toBe(false);
  });
});

describe("mediator scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(10);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in checkout-form.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("only sends widget reports to the mediator, never to another widget", () => {
    for (const step of timeline) {
      const edge = step.frame.message?.edge;
      if (edge && !edge.startsWith("user-")) expect(edge.endsWith("-dialog")).toBe(true);
    }
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("mediator lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
