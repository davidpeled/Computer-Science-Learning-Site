import { describe, expect, it } from "vitest";
import { buildOrder, formatPrice } from "./coffee-order";
import coffeeSource from "./coffee.ts?raw";
import { recordCoffee } from "./coffee-scenario";
import { AuthClient, LoggingClient, RealClient, RetryClient } from "./http-client";
import source from "./http-client.ts?raw";
import { profile, recordHttp } from "./scenario";
import { callThroughStack } from "./stack";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("decorator lesson code", () => {
  it("a decorator is usable anywhere a plain client is", () => {
    expect(new RealClient().get("/a")).toBe("200 OK /a");
    expect(new AuthClient(new RealClient()).get("/a")).toBe("200 OK /a?token=abc");
  });

  it("RetryClient retries 503s up to its limit and then gives up", () => {
    expect(new RetryClient(new RealClient(2)).get("/a")).toBe("200 OK /a");
    expect(new RetryClient(new RealClient(5), 3).get("/a")).toBe("503 Unavailable");
  });

  it("LoggingClient logs the call and the answer, and returns it unchanged", () => {
    const log: string[] = [];
    expect(new LoggingClient(new RealClient(), (l) => log.push(l)).get("/a")).toBe("200 OK /a");
    expect(log).toEqual(["GET /a", "-> 200 OK /a"]);
  });

  it("order matters: Logging inside Retry logs every attempt, outside it logs once", () => {
    const base = { layers: ["logging", "retry"] as const, failures: 1 };
    expect(callThroughStack("/a", { ...base, loggingOutside: false }).log).toHaveLength(4);
    expect(callThroughStack("/a", { ...base, loggingOutside: true }).log).toHaveLength(2);
  });

  it("describes the stack as code, innermost first", () => {
    const call = callThroughStack("/a", { layers: ["auth", "logging", "retry"], loggingOutside: false, failures: 0 });
    expect(call.expression).toBe("new RetryClient(new LoggingClient(new AuthClient(new RealClient()), log))");
  });
});

describe("decorator scenario", () => {
  const timeline = recordHttp();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in http-client.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("highlights the code that each key moment is about", () => {
    // Looked up by the code a step highlights, not by its wording, so captions can be reworded freely.
    const highlighted = timeline.map((s) => [s.line ?? []].flat().map(text).join("\n"));
    for (const code of ["this.log", "token=abc", "503", "startsWith", "200 OK"]) {
      expect(highlighted.some((h) => h.includes(code)), `no step highlights ${code}`).toBe(true);
    }
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(4);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("coffee lesson code", () => {
  it("each add-on adds its price and its name to what it wraps", () => {
    expect(buildOrder([])).toMatchObject({ description: "Espresso", cents: 200 });
    expect(buildOrder(["milk", "sugar", "whip"])).toMatchObject({ description: "Espresso, milk, sugar, whip", cents: 330 });
  });

  it("the first add-on is innermost, so the order shows in the description", () => {
    expect(buildOrder(["whip", "milk"]).description).toBe("Espresso, whip, milk");
    expect(buildOrder(["whip", "milk"]).expression).toBe("new Milk(new Whip(new Espresso()))");
  });

  it("formats cents as dollars", () => {
    expect(formatPrice(330)).toBe("$3.30");
    expect(formatPrice(200)).toBe("$2.00");
  });
});

describe("coffee scenario", () => {
  const timeline = recordCoffee();
  const coffeeLines = coffeeSource.split("\n");
  const at = (n: number) => coffeeLines[n - 1] ?? "";

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in coffee.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(coffeeLines.length);
        expect(at(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("the prices in the captions match what the real classes compute", () => {
    const { cents } = buildOrder(["milk", "sugar", "whip"]);
    const all = timeline.map((s) => s.caption).join(" ");
    expect(all).toContain(formatPrice(cents));
    expect(all).toContain(formatPrice(buildOrder([]).cents));
    expect(all).toContain(formatPrice(buildOrder(["milk"]).cents));
    expect(all).toContain(formatPrice(buildOrder(["milk", "sugar"]).cents));
  });

  it("highlights the code that each key moment is about", () => {
    const highlighted = timeline.map((s) => [s.line ?? []].flat().map(at).join("\n"));
    for (const code of ["return 200", "+ 50", "+ 10", "+ 70"]) {
      expect(highlighted.some((h) => h.includes(code)), `no step highlights ${code}`).toBe(true);
    }
  });
});
