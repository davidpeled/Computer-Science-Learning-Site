import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame([
    { id: "http", label: "OrderController", kind: "client", x: 15, y: 25, members: ["presentation", "request → command"] },
    { id: "usecase", label: "AddOrderLine", kind: "class", x: 50, y: 25, members: ["application", "load → change → save"] },
    { id: "order", label: "Order", kind: "class", x: 85, y: 25, members: ["domain", "total ≤ $500"] },
    { id: "port", label: "OrderRepository", kind: "interface", x: 50, y: 78, members: ["domain port", "find() / save()"] },
    { id: "sql", label: "SqlOrderRepository", kind: "class", x: 15, y: 78, members: ["infrastructure", "SQL + mapping"] },
  ], [
    { id: "request", from: "http", to: "usecase", kind: "uses" },
    { id: "rule", from: "usecase", to: "order", kind: "uses" },
    { id: "repository", from: "usecase", to: "port", kind: "uses" },
    { id: "adapter", from: "sql", to: "port", kind: "implements" },
  ]);
  rec.step(frame, "Arrows show source dependencies, not a sequence of runtime calls. The SQL adapter implements an inward-owned interface.");
  frame.marks = { http: "focus", usecase: "focus", request: "focus" };
  frame.message = { edge: "request", label: "execute(order 42, book)" };
  rec.step(frame, "The controller translates HTTP input and calls the application use case. It does not enforce the order limit.");
  frame.marks = { usecase: "focus", port: "focus", repository: "focus" };
  frame.message = { edge: "repository", label: "find(42)" };
  rec.step(frame, "The use case asks its injected OrderRepository for order 42. It imports the contract, without knowing the concrete adapter.");
  frame.marks = { sql: "change", port: "focus", adapter: "accent" };
  frame.message = undefined;
  rec.step(frame, "At runtime the injected SQL adapter loads rows and rebuilds the Order. The dashed implementation arrow is a type relationship, not a call from the domain to SQL.");
  frame.marks = { usecase: "focus", order: "change", rule: "focus" };
  frame.message = { edge: "rule", label: "addLine(book, $20, 2)" };
  rec.step(frame, "The use case calls Order.addLine. The domain checks the $500 limit before changing the order. A rejected change stops the use case before saving.");
  frame.marks = { usecase: "focus", port: "focus", sql: "change", repository: "focus" };
  frame.message = { edge: "repository", label: "save(order)" };
  rec.step(frame, "For an accepted change, the use case saves through the same port. The SQL adapter maps and persists the aggregate within the configured transaction.");
  frame.marks = { http: "settled", usecase: "settled", order: "accent", port: "accent", sql: "settled" };
  frame.message = undefined;
  rec.step(frame, "The request completes. Replace SQL with an in-memory adapter by changing the wiring: the use case and the business rule keep the same dependencies.");
  return rec.done();
}
