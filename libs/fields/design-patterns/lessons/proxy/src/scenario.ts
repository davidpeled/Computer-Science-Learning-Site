import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./catalog.ts?raw";

export const profile: PatternProfile = {
  intent: "Put a stand-in with the same interface in front of an object, so you can control access to it without its callers noticing.",
  problem:
    "Prices come from a remote catalog service that takes about 300 ms and is billed per request. The product page, the cart and the checkout all ask for the same prices again and again. Adding caching inside each caller repeats the same code three times; adding it inside the service client mixes networking with a policy that some callers do not want.",
  solution:
    "Write CachingCatalog, which implements the same Catalog interface and holds the real one. It answers from its cache when it can and calls the real catalog only on a miss. Callers are handed the proxy instead of the real object and never know the difference.",
  participants: [
    { name: "Subject (Catalog)", role: "The interface both the real object and the proxy implement, so callers accept either." },
    { name: "Real subject (RemoteCatalog)", role: "Does the actual work: here, a slow network call." },
    { name: "Proxy (CachingCatalog)", role: "Holds the real subject and decides when, and whether, to call it: caching, lazy creation, access checks, logging." },
    { name: "Clients (product page, cart)", role: "Use the Catalog interface and are given the proxy." },
  ],
  useWhen: [
    "Calls to an object are expensive and their answers can be reused (a caching proxy).",
    "An object is heavy to create and often not needed at all (a virtual proxy that creates it on first use).",
    "Some callers must be checked before they reach the object (a protection proxy), or every call should be logged or measured.",
  ],
  avoidWhen: [
    "Callers need to know when they get stale data or a slow path. A proxy hides it, by design.",
    "The extra behavior is something callers stack and combine (logging plus retry plus timing). That is Decorator's job.",
  ],
  related: ["decorator", "adapter", "facade"],
};

const LINES = {
  subject: [lineOf(source, "export interface Catalog"), lineOf(source, "price(sku: string): Promise<number>;")],
  real: [lineOf(source, "export class RemoteCatalog"), lineOf(source, "this.calls++")],
  realCall: lineOf(source, "this.calls++"),
  realReturn: lineOf(source, "return cents;", 1),
  proxy: [lineOf(source, "export class CachingCatalog"), lineOf(source, "constructor(private readonly real: Catalog)")],
  lookup: lineOf(source, "const hit = this.cache.get(sku)"),
  hit: lineOf(source, "if (hit !== undefined) return hit"),
  forward: lineOf(source, "const cents = await this.real.price(sku)"),
  store: lineOf(source, "this.cache.set(sku, cents)"),
  proxyReturn: lineOf(source, "return cents;", 2),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "page", label: "Product page", kind: "client", x: 10, y: 30, members: ["catalog.price(sku)"] },
      { id: "cart", label: "Cart", kind: "client", x: 10, y: 80, members: ["catalog.price(sku)"] },
      { id: "subject", label: "Catalog", kind: "interface", x: 64, y: 12, members: ["price(sku)"] },
      { id: "proxy", label: "CachingCatalog", kind: "class", x: 44, y: 58, members: ["cache: (empty)"] },
      { id: "real", label: "RemoteCatalog", kind: "class", x: 84, y: 58, members: ["~300 ms a call"] },
    ],
    [
      { id: "page-proxy", from: "page", to: "proxy", kind: "uses" },
      { id: "cart-proxy", from: "cart", to: "proxy", kind: "uses" },
      { id: "proxy-real", from: "proxy", to: "real", kind: "uses" },
      { id: "proxy-subject", from: "proxy", to: "subject", kind: "implements" },
      { id: "real-subject", from: "real", to: "subject", kind: "implements" },
    ],
  );
  const proxy = frame.nodes.find((n) => n.id === "proxy")!;

  frame.marks = { real: "focus", "real-subject": "focus", subject: "focus", proxy: "dim", page: "dim", cart: "dim" };
  rec.step(frame, "RemoteCatalog implements Catalog by calling a remote service: about 300 ms and a billed request for every price.", [...LINES.subject, ...LINES.real]);

  frame.marks = { proxy: "accent", "proxy-subject": "accent", subject: "focus", "proxy-real": "accent" };
  rec.step(frame, "CachingCatalog implements the same interface and holds the real catalog. Callers are handed the proxy; their type is still just Catalog.", LINES.proxy);

  frame.marks = { page: "focus", "page-proxy": "focus", proxy: "focus" };
  frame.message = { edge: "page-proxy", label: 'price("mug-01")' };
  rec.step(frame, "The product page asks for the mug's price, exactly as it would ask the real catalog.", LINES.subject);

  frame.marks = { page: "focus", "page-proxy": "focus", proxy: "focus", "proxy-real": "focus", real: "change" };
  frame.message = { edge: "proxy-real", label: 'price("mug-01")' };
  rec.step(frame, "The cache has nothing for mug-01: a miss. Only now does the proxy forward the call to the real catalog.", [LINES.lookup, LINES.forward, LINES.realCall]);

  proxy.members = ["cache: mug-01 → 1200"];
  frame.marks = { page: "focus", "page-proxy": "focus", proxy: "change", "proxy-real": "settled", real: "settled" };
  frame.message = { edge: "proxy-real", label: "1200", reverse: true };
  rec.step(frame, "The answer comes back, 1200 cents, and the proxy keeps a copy before passing it on.", [LINES.realReturn, LINES.store]);

  frame.marks = { page: "settled", "page-proxy": "settled", proxy: "settled", real: "settled" };
  frame.message = { edge: "page-proxy", label: "1200", reverse: true };
  rec.step(frame, "The page gets its price. One remote request so far.", LINES.proxyReturn);

  frame.marks = { cart: "focus", "cart-proxy": "focus", proxy: "focus", page: "dim", real: "dim" };
  frame.message = { edge: "cart-proxy", label: 'price("mug-01")' };
  rec.step(frame, "A moment later the cart asks for the same price.", LINES.subject);

  frame.marks = { cart: "settled", "cart-proxy": "settled", proxy: "change", page: "dim", real: "dim", "proxy-real": "dim" };
  frame.message = { edge: "cart-proxy", label: "1200", reverse: true };
  rec.step(frame, "This time the cache has it, so the proxy answers at once. RemoteCatalog is never called: no wait, no bill.", [LINES.lookup, LINES.hit]);

  frame.marks = { proxy: "accent", subject: "settled", page: "settled", cart: "settled", real: "settled" };
  frame.message = undefined;
  rec.step(
    frame,
    "Neither client changed, and neither did RemoteCatalog. The same spot could hold other proxies: one that creates the real object on first use, checks permissions, or logs every call.",
    LINES.proxy,
  );

  return rec.done();
}
