import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./orders.ts?raw";

export const profile: PatternProfile = {
  intent: "Walk through the items of a collection one at a time, without knowing how the collection stores or fetches them.",
  problem:
    "The orders API returns 100 orders per page, with a cursor to the next page. Every report that reads orders writes the same loop: fetch a page, loop over it, check for a cursor, fetch again. Each copy can forget the last page, and when the API switches from cursors to page numbers, every report breaks.",
  solution:
    "Put the paging in one place: a PagedIterator with a single method, next(), that returns the next order and fetches a new page only when it runs out. The Orders collection hands out such an iterator, so a report just writes for await (const order of orders).",
  participants: [
    { name: "Iterator (PagedIterator)", role: "Keeps the position of one walk (here, a buffer and a cursor) and returns the next item each time it is asked." },
    { name: "Aggregate (Orders)", role: "The collection. It creates a fresh iterator for each walk and hides how its items are stored or fetched." },
    { name: "Client (a report)", role: "Asks for items one at a time and never sees pages, cursors or indexes." },
  ],
  useWhen: [
    "Callers should not depend on how a collection is stored: an array, a tree, a database cursor, pages of an API.",
    "You need several independent walks at once, or a walk that can stop early without loading everything.",
  ],
  avoidWhen: [
    "It is a plain array that callers already loop over. The language's own iteration is enough.",
    "Callers need random access (item 5,000) or the total count up front. An iterator only knows the next item.",
  ],
  related: ["composite", "visitor"],
};

const LINES = {
  aggregate: [lineOf(source, "export class Orders implements AsyncIterable<string>"), lineOf(source, "[Symbol.asyncIterator]()")],
  create: lineOf(source, "return new PagedIterator(this.fetchPage)"),
  state: [lineOf(source, "private buffer: T[] = []"), lineOf(source, "private cursor: string | undefined")],
  next: lineOf(source, "async next(): Promise<IteratorResult<T>>"),
  empty: lineOf(source, "while (this.buffer.length === 0)"),
  fetch: lineOf(source, "const page = await this.fetchPage(this.cursor)"),
  fill: [lineOf(source, "this.buffer = [...page.items]"), lineOf(source, "this.cursor = page.next")],
  give: lineOf(source, "return { done: false, value: this.buffer.shift()! }"),
  done: lineOf(source, "if (this.fetched && this.cursor === undefined) return { done: true"),
};

/** The two pages the API serves in the walkthrough. The test feeds these to the real code. */
export const PAGES: Record<string, { items: string[]; next?: string }> = {
  first: { items: ["#101", "#102"], next: "p2" },
  p2: { items: ["#103"] },
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "report", label: "Monthly report", kind: "client", x: 11, y: 50, members: ["for await (order of orders)"] },
      { id: "orders", label: "Orders", kind: "class", x: 44, y: 16, members: ["[Symbol.asyncIterator]()"] },
      { id: "iterator", label: "PagedIterator", kind: "object", x: 46, y: 74, members: ["buffer: (empty)", "cursor: (none)"] },
      { id: "api", label: "Orders API", kind: "class", x: 85, y: 74, members: ["pages of orders"] },
    ],
    [
      { id: "report-orders", from: "report", to: "orders", kind: "uses" },
      { id: "orders-iterator", from: "orders", to: "iterator", kind: "creates" },
      { id: "report-iterator", from: "report", to: "iterator", kind: "uses" },
      { id: "iterator-api", from: "iterator", to: "api", kind: "uses" },
    ],
  );
  const iterator = frame.nodes.find((n) => n.id === "iterator")!;
  const show = (buffer: string, cursor: string) => (iterator.members = [`buffer: ${buffer}`, `cursor: ${cursor}`]);

  frame.hidden = ["iterator"];
  frame.marks = { report: "focus", api: "dim", orders: "accent" };
  rec.step(frame, "The API serves orders a page at a time, with a cursor to the next page. The report just wants every order. Orders is the collection it holds.", LINES.aggregate);

  frame.hidden = [];
  frame.marks = { report: "focus", "report-orders": "focus", orders: "focus", "orders-iterator": "change", iterator: "change" };
  frame.message = { edge: "report-orders", label: "[Symbol.asyncIterator]()" };
  rec.step(frame, "for await asks the collection for an iterator. Orders makes a fresh PagedIterator: it remembers where this one walk is, and nothing has been fetched yet.", [...LINES.aggregate, LINES.create, ...LINES.state]);

  frame.marks = { report: "focus", "report-iterator": "focus", iterator: "focus", "iterator-api": "focus", api: "change", orders: "settled" };
  frame.message = { edge: "iterator-api", label: "fetch(first page)" };
  rec.step(frame, "The loop calls next(). The buffer is empty, so the iterator fetches the first page.", [LINES.next, LINES.empty, LINES.fetch]);

  show("#101, #102", "p2");
  frame.marks = { report: "focus", "report-iterator": "focus", iterator: "change", "iterator-api": "settled", api: "settled", orders: "settled" };
  frame.message = { edge: "iterator-api", label: "2 orders, next: p2", reverse: true };
  rec.step(frame, "The page holds two orders and a cursor, p2. The iterator keeps both.", LINES.fill);

  show("#102", "p2");
  frame.marks = { report: "change", "report-iterator": "settled", iterator: "settled", orders: "settled", api: "settled" };
  frame.message = { edge: "report-iterator", label: "#101", reverse: true };
  rec.step(frame, "next() returns the first order, #101. The report handles it, knowing nothing about pages.", LINES.give);

  show("(empty)", "p2");
  frame.marks = { report: "change", "report-iterator": "focus", iterator: "focus", orders: "settled", api: "dim" };
  frame.message = { edge: "report-iterator", label: "#102", reverse: true };
  rec.step(frame, "The next call is answered from the buffer: #102. No request this time.", [LINES.next, LINES.give]);

  frame.marks = { report: "focus", "report-iterator": "focus", iterator: "focus", "iterator-api": "focus", api: "change", orders: "settled" };
  frame.message = { edge: "iterator-api", label: "fetch(p2)" };
  rec.step(frame, "The buffer is empty again, but there is a cursor, so the iterator fetches page p2 on its own.", [LINES.empty, LINES.fetch]);

  show("#103", "(none)");
  frame.marks = { report: "focus", iterator: "change", "iterator-api": "settled", api: "settled", orders: "settled" };
  frame.message = { edge: "iterator-api", label: "1 order, no next", reverse: true };
  rec.step(frame, "Page p2 has one order and no cursor: it is the last page.", LINES.fill);

  show("(empty)", "(none)");
  frame.marks = { report: "change", "report-iterator": "settled", iterator: "settled", api: "settled", orders: "settled" };
  frame.message = { edge: "report-iterator", label: "#103", reverse: true };
  rec.step(frame, "next() returns #103.", LINES.give);

  frame.marks = { report: "settled", "report-iterator": "settled", iterator: "focus", api: "dim", orders: "settled" };
  frame.message = { edge: "report-iterator", label: "done", reverse: true };
  rec.step(frame, "One more next(): the buffer is empty and there is no cursor, so the iterator says done and the for loop ends. Three orders, two requests.", [LINES.empty, LINES.done]);

  frame.marks = { report: "settled", orders: "accent", iterator: "accent", api: "settled" };
  frame.message = undefined;
  rec.step(
    frame,
    "The report never saw a page or a cursor. If the API moves to page numbers, only PagedIterator changes; and a report that stops after ten orders never fetches the rest.",
    [LINES.next, LINES.create],
  );

  return rec.done();
}
