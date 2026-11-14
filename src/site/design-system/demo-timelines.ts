import { arrayFrame, clearMarks, markAt, swapItems, type ArrayFrame } from "@/fields/algorithms";
import { diagramFrame, type DiagramFrame } from "@/fields/design-patterns";
import { createRecorder } from "@/visualization";

/** Renderer demos: they exercise every mark and feature, they do not teach an algorithm. */
export function arrayDemo() {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame([4, 7, 2, 9, 5, 3]);
  rec.step(frame, "Idle: nothing is highlighted yet.", 1);
  markAt(frame, [1, 2], "focus");
  frame.pointers = [
    { label: "a", index: 1 },
    { label: "b", index: 2 },
  ];
  rec.step(frame, "Focus (amber): two items under consideration, with pointers.", 2);
  markAt(frame, [1, 2], "change");
  swapItems(frame, 1, 2);
  rec.step(frame, "Change (coral): items swap. Positions animate; identity is kept.", 3);
  clearMarks(frame);
  markAt(frame, [0], "settled");
  markAt(frame, [3], "accent");
  frame.pointers = [{ label: "p", index: 3 }];
  rec.step(frame, "Settled (teal) and accent (field color, e.g. a pivot).", 4);
  frame.range = [2, 4];
  rec.step(frame, "A range: items outside it are dimmed.", 5);
  return rec.done();
}

export function diagramDemo() {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "client", label: "Client", kind: "client", x: 16, y: 50 },
      { id: "api", label: "Service", kind: "interface", x: 50, y: 22, members: ["run()"] },
      { id: "impl", label: "FastService", kind: "class", x: 50, y: 78, members: ["run()"] },
      { id: "obj", label: "result", kind: "object", x: 84, y: 50 },
    ],
    [
      { id: "c-api", from: "client", to: "api", kind: "uses" },
      { id: "impl-api", from: "impl", to: "api", kind: "implements" },
      { id: "impl-obj", from: "impl", to: "obj", kind: "creates" },
    ],
  );
  frame.hidden = ["obj"];
  rec.step(frame, "Participants and relationships: uses, implements (hollow arrow), creates (dotted).");
  frame.marks = { client: "focus", "c-api": "focus", api: "focus" };
  frame.message = { edge: "c-api", label: "run()" };
  rec.step(frame, "A message travels along an edge.");
  frame.marks = { impl: "change", "impl-obj": "change" };
  frame.hidden = [];
  frame.message = { edge: "impl-obj", label: "new" };
  rec.step(frame, "Nodes can appear mid-scenario.");
  frame.marks = { obj: "settled" };
  frame.message = undefined;
  rec.step(frame, "Settled: the outcome.");
  return rec.done();
}
