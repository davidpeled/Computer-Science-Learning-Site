import { createRecorder, lineRange, type DiagramFrame, type Timeline, diagramFrame } from "@cs/visualization";
import type { PatternProfile } from "@cs/design-patterns-shared";

export const profile: PatternProfile = {
  intent: "Assemble an object with many optional parts one readable step at a time, and only get it back once it is complete.",
  problem:
    'A product search has a table, any number of filters, a sort order and a limit, and most of them are optional. As one constructor it becomes new SearchQuery("products", filters, undefined, "ASC", 20): nobody remembers the order, and every call is full of placeholders. Setters on a half-built object are no better, because it can be used before it is ready.',
  solution:
    "Move the assembling into a separate builder. Each method sets one detail and returns the builder, so calls chain. Only build() hands out the finished object, after checking it.",
  participants: [
    { name: "SearchQueryBuilder", role: "The builder. It collects the details one call at a time, keeps sensible defaults for what you skip, and checks everything in build()." },
    { name: "SearchQuery", role: "The product. A complete, valid and read-only query. It has no setters, so it cannot be half-built." },
    { name: "The caller", role: "The client. It chains only the calls it cares about and never touches the product's constructor." },
    { name: "Director (optional)", role: "A function that knows a recipe, such as 'cheap shoes in stock', and drives a builder through it so callers can reuse it." },
  ],
  useWhen: [
    "An object has many parts and most are optional, so a constructor call is a row of unlabeled arguments.",
    "The object must be valid and unchangeable once it exists, but it takes several steps to put together.",
    "The same construction steps should be able to produce different results, or a recipe should be reused.",
  ],
  avoidWhen: [
    "The object has two or three required fields. A constructor, or an object literal with named fields, is clearer.",
    "Your language already has named and default arguments for this. Reach for them first.",
  ],
  related: ["factory-method"],
};

/**
 * Line numbers below refer to search-query.ts, the file the lesson displays and runs. An array lists
 * every line to highlight (it is not a from-to range), hence `lineRange`.
 */
const LINES = {
  product: lineRange(11, 17),
  start: 25,
  record: 28,
  chain: 29,
  sort: lineRange(33, 34),
  defaults: 23,
  validate: 44,
  create: lineRange(45, 51),
  addOption: lineRange(38, 41),
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "client", label: "Search page", kind: "client", x: 14, y: 72, members: ["search()"] },
      { id: "builder", label: "SearchQueryBuilder", kind: "class", x: 46, y: 28, members: ["where() orderBy() limit()", "build()"] },
      { id: "query", label: "SearchQuery", kind: "object", x: 84, y: 72, members: ["read-only"] },
    ],
    [
      { id: "client-builder", from: "client", to: "builder", kind: "uses" },
      { id: "builder-query", from: "builder", to: "query", kind: "creates" },
      { id: "client-query", from: "client", to: "query", kind: "uses" },
    ],
  );
  frame.hidden = ["builder", "query"];

  frame.marks = { client: "focus" };
  rec.step(
    frame,
    "A search page needs products under $50 with 'shoe' in the name, cheapest first. Filters, sort and limit are all optional, so there are dozens of combinations.",
    LINES.product,
  );

  frame.hidden = ["query"];
  frame.marks = { client: "focus", builder: "focus", "client-builder": "focus" };
  frame.message = { edge: "client-builder", label: 'new …("products")' };
  rec.step(frame, "Instead of one giant constructor call, the page starts a builder for the products table.", LINES.start);

  frame.marks = { builder: "change", "client-builder": "focus" };
  frame.message = { edge: "client-builder", label: 'where(price < 50)' };
  rec.step(frame, "It adds the first filter. The builder only writes it down. No query exists yet.", LINES.record);

  frame.marks = { builder: "focus", "client-builder": "focus" };
  frame.message = { edge: "client-builder", label: "this", reverse: true };
  rec.step(frame, "Every method returns the builder itself, so the next call can chain straight on.", LINES.chain);

  frame.marks = { builder: "change", "client-builder": "focus" };
  frame.message = { edge: "client-builder", label: "where(name LIKE shoe)" };
  rec.step(frame, "A second filter is written down the same way. Filters pile up in the order they come.", LINES.record);

  frame.marks = { builder: "change", "client-builder": "focus" };
  frame.message = { edge: "client-builder", label: "orderBy(price)" };
  rec.step(frame, "Sorting is one more detail, set by name. Skipped details are not an error.", LINES.sort);

  frame.marks = { builder: "focus" };
  frame.message = undefined;
  rec.step(frame, "The page never calls limit(), so the builder keeps its default of 50. Defaults live in one place.", LINES.defaults);

  frame.marks = { builder: "focus", "client-builder": "focus" };
  frame.message = { edge: "client-builder", label: "build()" };
  rec.step(frame, "Now the page says it is done. Before handing anything out, the builder checks that what it collected makes sense.", LINES.validate);

  frame.hidden = undefined;
  frame.marks = { builder: "focus", "builder-query": "focus", query: "change" };
  frame.message = { edge: "builder-query", label: "new" };
  rec.step(frame, "The check passes, so the builder creates the finished SearchQuery from its notes, copying the filters.", LINES.create);

  frame.marks = { client: "focus", query: "settled", "client-query": "focus", builder: "dim", "builder-query": "dim", "client-builder": "dim" };
  frame.message = { edge: "client-query", label: "run(query)" };
  rec.step(frame, "The page gets a complete, read-only query and can run it. There is no half-built version to misuse.", LINES.product);

  frame.marks = { client: "settled", query: "settled", builder: "accent", "client-builder": "settled" };
  frame.message = undefined;
  rec.step(frame, "A new search option is one new method on the builder. Pages that do not need it do not change.", LINES.addOption);

  return rec.done();
}
