import { createRecorder, diagramFrame, lineRange, type DiagramFrame, type Timeline } from "@cs/visualization";

/**
 * Line numbers refer to the code file the lesson displays and runs. An array lists every
 * line to highlight (it is not a from-to range), hence `lineRange`.
 * Node positions are % of the stage; lay participants out left to right in call order.
 */
const LINES = { subject: lineRange(2, 4) };

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "client", label: "Client", kind: "client", x: 18, y: 50 },
      { id: "subject", label: "TODO", kind: "class", x: 70, y: 50, members: ["doWork()"] },
    ],
    [{ id: "client-subject", from: "client", to: "subject", kind: "uses" }],
  );

  rec.step(frame, "TODO: set the scene in one plain sentence.", LINES.subject);

  frame.marks = { client: "focus", "client-subject": "focus" };
  frame.message = { edge: "client-subject", label: "doWork()" };
  rec.step(frame, "TODO: describe what happens in this step.", LINES.subject);

  return rec.done();
}
