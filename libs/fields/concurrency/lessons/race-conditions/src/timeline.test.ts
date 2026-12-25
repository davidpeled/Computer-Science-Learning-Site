import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, type Timeline, type TraceFrame, type TraceShape } from "@cs/visualization";
import { ATOMIC_SOURCE, CACHE_FIXED_SOURCE, CACHE_SOURCE, GUARDED_SOURCE, SEARCH_SOURCE, UNSAFE_SOURCE } from "./source";
import { ATOMIC_SHAPE, recordAtomic, recordLastSeat, recordSearch, screens, SEARCH_SHAPE, sellAtomic, sellUnsafe, UNSAFE_SHAPE } from "./timeline";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Defines a function from the code on the page, with stand-ins for what it calls. */
function load<F>(source: string, name: string, globals: Record<string, unknown>): F {
  const js = ts.transpile(source, { target: ts.ScriptTarget.ES2022 });
  return new Function(...Object.keys(globals), `${js}\nreturn ${name};`)(...Object.values(globals)) as F;
}

const fits = (shape: TraceShape, steps: Timeline<TraceFrame>, source: string) => {
  for (const step of steps) {
    checkTraceFrame(shape, step.frame);
    expect(step.caption).not.toMatch(/undefined|NaN|null/);
    for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(source.split("\n").length);
  }
};

/** Every order in which two buyers of `steps` turns each can go, those that end early included. */
function everyOrder(sell: (order: string) => { shared: { tickets: string[] } }[], steps: number): string[] {
  const found: string[] = [];
  const grow = (order: string) => {
    if (order.length > steps * 2) return;
    try {
      sell(order);
      if (order.includes("A") && order.includes("B")) found.push(order);
    } catch {
      // Not a whole run yet, or a turn too many.
    }
    grow(`${order}A`);
    grow(`${order}B`);
  };
  grow("");
  return found;
}

describe("the last seat", () => {
  it("is sold twice in some orders without the atomic step, and in none with it", () => {
    const sold = (sell: typeof sellUnsafe, steps: number) => everyOrder(sell, steps).map((order) => sell(order).at(-1)!.shared.tickets.length);
    expect(new Set(sold(sellUnsafe, 3))).toEqual(new Set([1, 2]));
    expect(new Set(sold(sellAtomic, 2))).toEqual(new Set([1]));
  });

  it("really is sold twice by the code on the page, and once by the fixed code", async () => {
    const sell = async (source: string) => {
      const show = { free: 1, tickets: [] as string[] };
      const db = {
        get: async () => show.free,
        set: async (_: string, free: number) => void (show.free = free),
        add: async (_: string, buyer: string) => void show.tickets.push(buyer),
        run: async () => (show.free > 0 ? ((show.free -= 1), { rows: 1 }) : { rows: 0 }),
      };
      const buySeat = load<(buyer: string) => Promise<string>>(source, "buySeat", { db });
      return Promise.all([buySeat("Ana"), buySeat("Ben")]);
    };
    expect(await sell(UNSAFE_SOURCE)).toEqual(["ticket", "ticket"]);
    expect(await sell(ATOMIC_SOURCE)).toEqual(["ticket", "sold out"]);
  });
});

describe("the late answer", () => {
  it("ends on the screen the real code ends on", async () => {
    const type = async (source: string) => {
      let screen = "";
      const search = load<(text: string) => Promise<void>>(source, "search", {
        fetchResults: (text: string) => wait(text === "ca" ? 30 : 5).then(() => text),
        show: (results: string) => (screen = results),
      });
      await Promise.all([search("ca"), search("cat")]);
      return screen;
    };
    expect(await type(SEARCH_SOURCE)).toBe(screens(false).at(-1));
    expect(await type(GUARDED_SOURCE)).toBe(screens(true).at(-1));
    expect([screens(false).at(-1), screens(true).at(-1)]).toEqual(["ca", "cat"]);
  });
});

describe("the cache", () => {
  it("loads twice before the fix and once after it", async () => {
    const loads = async (source: string) => {
      let count = 0;
      const getUser = load<(id: string) => Promise<string>>(source, "getUser", { fetchUser: async (id: string) => (count++, id) });
      expect(await Promise.all([getUser("7"), getUser("7")])).toEqual(["7", "7"]);
      return count;
    };
    expect(await loads(CACHE_SOURCE)).toBe(2);
    expect(await loads(CACHE_FIXED_SOURCE)).toBe(1);
  });

  it("tries again after a failure", async () => {
    let count = 0;
    const getUser = load<(id: string) => Promise<string>>(CACHE_FIXED_SOURCE, "getUser", {
      fetchUser: async (id: string) => {
        if (count++ === 0) throw new Error("offline");
        return id;
      },
    });
    await expect(getUser("7")).rejects.toThrow("offline");
    expect(await getUser("7")).toBe("7");
  });
});

it("fits its renderers and points at real lines", () => {
  fits(UNSAFE_SHAPE, recordLastSeat(), UNSAFE_SOURCE);
  fits(ATOMIC_SHAPE, recordAtomic(), ATOMIC_SOURCE);
  fits(SEARCH_SHAPE, recordSearch(false), SEARCH_SOURCE);
  fits(SEARCH_SHAPE, recordSearch(true), GUARDED_SOURCE);
});
