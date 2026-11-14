import { createRecorder, type Timeline } from "@/visualization";
import { diagramFrame, type DiagramFrame } from "../../domain/diagram-frame";
import type { PatternProfile } from "../../domain/pattern";

export const profile: PatternProfile = {
  intent: "TODO: one sentence.",
  problem: "TODO: the pain you feel without the pattern.",
  solution: "TODO: the move the pattern makes.",
  participants: [{ name: "TODO", role: "TODO: what it is responsible for." }],
  useWhen: ["TODO"],
  avoidWhen: ["TODO"],
};

/**
 * Record a short scenario that shows the pattern at work. Each step can mark
 * nodes/edges ("focus", "change", "settled") and send one message along an edge.
 * Node positions are % of the stage; lay participants out left → right in call order.
 */
export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "client", label: "Client", kind: "client", x: 18, y: 50 },
      { id: "subject", label: "TODO", kind: "class", x: 70, y: 50, members: ["doWork()"] },
    ],
    [{ id: "client-subject", from: "client", to: "subject", kind: "uses" }],
  );

  rec.step(frame, "TODO: set the scene in one plain sentence.");

  frame.marks = { client: "focus", "client-subject": "focus" };
  frame.message = { edge: "client-subject", label: "doWork()" };
  rec.step(frame, "TODO: describe what happens in this step.", 2);

  return rec.done();
}
