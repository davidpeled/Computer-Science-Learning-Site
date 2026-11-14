import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HttpWorkshop } from "./arena";
import { CoffeeCounter } from "./coffee-arena";
import { toggleAddOn } from "./coffee-order";
import { toggleLayer } from "./stack";

describe("playground state", () => {
  it("taps add on top in tap order and tapping again takes one off", () => {
    expect(toggleAddOn([], "whip")).toEqual(["whip"]);
    expect(toggleAddOn(["whip"], "milk")).toEqual(["whip", "milk"]);
    expect(toggleAddOn(["whip", "milk"], "whip")).toEqual(["milk"]);
  });

  it("layers switch on and off without touching the input", () => {
    const layers = ["auth"] as const;
    expect(toggleLayer(layers, "retry")).toEqual(["auth", "retry"]);
    expect(toggleLayer(layers, "auth")).toEqual([]);
    expect(layers).toEqual(["auth"]);
  });
});

describe("playground views", () => {
  it("the coffee counter starts with a plain espresso at $2.00", () => {
    const html = renderToString(<CoffeeCounter />);
    expect(html).toContain("new Espresso()");
    expect(html).toContain("$2.00");
    expect(html).toContain('aria-pressed="false"');
  });

  it("the HTTP workshop starts with all three layers on and no call made", () => {
    const html = renderToString(<HttpWorkshop />);
    expect(html).toContain("Pick layers, then make a call.");
    // React puts a comment marker between "Auth" and "Client" in server output.
    for (const name of ["Auth", "Logging", "Retry"]) {
      expect(html, `${name}Client should start switched on`).toMatch(new RegExp(`aria-pressed="true"[^>]*>${name}(<!-- -->)?Client<`));
    }
  });
});
