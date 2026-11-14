import { createRecorder, diagramFrame, lineRange, type DiagramFrame, type Timeline } from "@cs/visualization";

/** Line numbers refer to order-service.ts, the file the lesson displays and runs. */
const LINES = { iface: lineRange(2, 4), ctor: 29, call: 32, sqlSave: 16, fakeSave: 24, createSql: 38, handInSql: 39, pickFake: 42, handInFake: 43 };

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "root", label: "Composition root", kind: "client", x: 10, y: 50 },
      { id: "service", label: "OrderService", kind: "class", x: 36, y: 50, members: ["place(id)"] },
      { id: "iface", label: "OrderRepository", kind: "interface", x: 62, y: 50, members: ["save(id)"] },
      { id: "sql", label: "SqlOrderRepository", kind: "class", x: 86, y: 20, members: ["database"] },
      { id: "mem", label: "InMemoryOrderRepository", kind: "class", x: 86, y: 80, members: ["saved list"] },
    ],
    [
      { id: "root-service", from: "root", to: "service", kind: "uses" },
      { id: "service-iface", from: "service", to: "iface", kind: "uses" },
      { id: "sql-iface", from: "sql", to: "iface", kind: "implements" },
      { id: "mem-iface", from: "mem", to: "iface", kind: "implements" },
    ],
  );
  frame.marks = { root: "dim", "root-service": "dim", sql: "dim", "sql-iface": "dim", mem: "dim", "mem-iface": "dim" };

  rec.step(frame, "OrderService has to save orders. It depends on the OrderRepository interface, not on any one storage class.", LINES.iface);

  frame.marks = { service: "focus", "service-iface": "focus", root: "dim", "root-service": "dim", sql: "dim", "sql-iface": "dim", mem: "dim", "mem-iface": "dim" };
  rec.step(frame, "It never writes new SqlOrderRepository() itself. It only declares in its constructor that it needs something that can save.", LINES.ctor);

  frame.marks = { root: "focus", sql: "focus", "sql-iface": "focus", service: "dim", "service-iface": "dim", mem: "dim", "mem-iface": "dim" };
  rec.step(frame, "In production the composition root, the one place that chooses implementations, creates the SQL adapter and gives it the database connection.", LINES.createSql);

  frame.marks = { root: "focus", service: "change", "root-service": "focus", sql: "focus", "sql-iface": "focus", iface: "focus", "service-iface": "focus", mem: "dim", "mem-iface": "dim" };
  frame.message = { edge: "root-service", label: "SqlOrderRepository" };
  rec.step(frame, "It builds the service and hands the adapter in through the constructor. That hand-off is the injection.", LINES.handInSql);

  frame.marks = { service: "focus", "service-iface": "focus", iface: "focus", sql: "settled", "sql-iface": "settled", root: "dim", "root-service": "dim", mem: "dim", "mem-iface": "dim" };
  frame.message = { edge: "service-iface", label: "save(42)" };
  rec.step(frame, "place(42) calls save on the interface. The SQL adapter behind it receives the call.", LINES.call);

  frame.marks = { sql: "focus", "sql-iface": "focus", iface: "focus", service: "dim", "service-iface": "dim", root: "dim", "root-service": "dim", mem: "dim", "mem-iface": "dim" };
  frame.message = undefined;
  rec.step(frame, "The SQL adapter runs the INSERT and the row is written.", LINES.sqlSave);

  frame.marks = { root: "focus", mem: "focus", "mem-iface": "focus", service: "dim", "service-iface": "dim", sql: "dim", "sql-iface": "dim" };
  frame.message = undefined;
  rec.step(frame, "In a test the root is different: it picks the in-memory stand-in. No database is needed.", LINES.pickFake);

  frame.marks = { root: "focus", service: "change", "root-service": "focus", mem: "focus", "mem-iface": "focus", iface: "focus", "service-iface": "focus", sql: "dim", "sql-iface": "dim" };
  frame.message = { edge: "root-service", label: "InMemoryOrderRepository" };
  rec.step(frame, "The same OrderService is built with the fake handed in instead.", LINES.handInFake);

  frame.marks = { service: "focus", "service-iface": "focus", iface: "focus", mem: "change", "mem-iface": "settled", root: "dim", "root-service": "dim", sql: "dim", "sql-iface": "dim" };
  frame.message = { edge: "service-iface", label: "save(42)" };
  rec.step(frame, "place(42) runs the exact same line. The fake behind the interface receives the call.", LINES.call);

  frame.marks = { mem: "change", "mem-iface": "focus", iface: "focus", service: "dim", "service-iface": "dim", root: "dim", "root-service": "dim", sql: "dim", "sql-iface": "dim" };
  frame.message = undefined;
  rec.step(frame, "The fake records the id, and the test can check it. No database was touched.", LINES.fakeSave);

  frame.marks = { service: "settled", iface: "settled", "service-iface": "settled", root: "accent", "root-service": "accent", sql: "accent", "sql-iface": "accent", mem: "accent", "mem-iface": "accent" };
  frame.message = undefined;
  rec.step(frame, "OrderService never changed. Only the root decides which implementation it gets.", LINES.ctor);

  return rec.done();
}
