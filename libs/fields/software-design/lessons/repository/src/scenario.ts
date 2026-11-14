import { lineRange, createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";

/** Line numbers refer to order-repository.ts, the file the lesson displays and runs. */
const LINES = { iface: lineRange(17, 20), memory: lineRange(23, 33), find: 37, change: 38, save: 39, findImpl: lineRange(26, 28), saveImpl: lineRange(30, 32) };

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "usecase", label: "addBook", kind: "client", x: 12, y: 50, members: ["use case"] },
      { id: "iface", label: "OrderRepository", kind: "interface", x: 44, y: 50, members: ["find(id)", "save(order)"] },
      { id: "mem", label: "InMemoryOrderRepository", kind: "class", x: 84, y: 20, members: ["Map of orders"] },
      { id: "sql", label: "SqlOrderRepository", kind: "class", x: 84, y: 80, members: ["tables + mapping"] },
      { id: "order", label: "Order", kind: "class", x: 44, y: 88, members: ["addLine()"] },
    ],
    [
      { id: "use-iface", from: "usecase", to: "iface", kind: "uses" },
      { id: "mem-iface", from: "mem", to: "iface", kind: "implements" },
      { id: "sql-iface", from: "sql", to: "iface", kind: "implements" },
      { id: "use-order", from: "usecase", to: "order", kind: "uses" },
    ],
  );
  frame.marks = { sql: "dim", "sql-iface": "dim" };

  rec.step(frame, "The use case needs order 42. It wants to treat orders like a collection: ask for one, change it, put it back.", LINES.iface);

  frame.marks = { usecase: "focus", iface: "focus", "use-iface": "focus", sql: "dim", "sql-iface": "dim" };
  frame.message = { edge: "use-iface", label: "find(42)" };
  rec.step(frame, "It asks the OrderRepository interface. The use case does not know, or care, how orders are stored.", LINES.find);

  frame.marks = { mem: "focus", "mem-iface": "focus", iface: "focus", sql: "dim", "sql-iface": "dim" };
  frame.message = undefined;
  rec.step(frame, "In this run the adapter behind it is an in-memory map. It looks the order up by id.", LINES.findImpl);

  frame.marks = { mem: "settled", "mem-iface": "settled", "use-iface": "settled", sql: "dim", "sql-iface": "dim" };
  frame.message = { edge: "use-iface", label: "Order", reverse: true };
  rec.step(frame, "It hands back the whole Order, the aggregate root, never a loose line or a database row.", LINES.findImpl);

  frame.marks = { usecase: "focus", order: "change", "use-order": "focus", sql: "dim", "sql-iface": "dim", mem: "dim", "mem-iface": "dim" };
  frame.message = { edge: "use-order", label: "addLine(book, $20, 1)" };
  rec.step(frame, "The use case changes the order through its root. The repository takes no part in the business rule.", LINES.change);

  frame.marks = { usecase: "focus", iface: "focus", "use-iface": "focus", sql: "dim", "sql-iface": "dim" };
  frame.message = { edge: "use-iface", label: "save(order)" };
  rec.step(frame, "Then it puts the order back. The repository stores the aggregate as one unit.", LINES.save);

  frame.marks = { usecase: "settled", mem: "change", "mem-iface": "focus", iface: "focus", sql: "dim", "sql-iface": "dim" };
  frame.message = undefined;
  rec.step(frame, "The map now holds the changed order.", LINES.saveImpl);

  frame.marks = { usecase: "settled", iface: "accent", sql: "accent", "sql-iface": "accent", mem: "settled", "mem-iface": "settled" };
  rec.step(frame, "Production swaps in a SQL adapter that implements the same two methods. The use case, and the tests that use the in-memory one, do not change.", LINES.iface);

  return rec.done();
}
