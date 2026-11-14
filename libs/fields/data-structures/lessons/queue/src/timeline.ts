import { createRecorder, type Timeline } from "@cs/visualization";
import { clearLinearMarks, linearFrame, nextOut, type LinearFrame } from "@cs/data-structures-shared";
import { recordAction } from "@cs/data-structures-shared";

/** People, in the order they arrive. */
export const SAMPLE = ["A", "B", "C", "D"] as const;

/** Line numbers in the lesson's SOURCE excerpt. */
export const LINES = {
  create: 17,
  enqueue: { A: [18, 5], B: [19, 5], C: [20, 5], D: [23, 5] },
  peek: [21, 13],
  dequeue: { first: [22, 9], second: [24, 9] },
} as const;

/**
 * A queue, recorded as a timeline: three people join, someone peeks at the front,
 * the front is served, one more joins, the front is served again.
 * Every step uses the same pure operations the lesson's playground uses.
 */
export function record(labels: readonly string[] = SAMPLE): Timeline<LinearFrame> {
  const rec = createRecorder<LinearFrame>();
  const frame = linearFrame(labels);
  const enqueue = (caption: (label: string) => string, lines: readonly number[]) => recordAction(rec, frame, "queue", "add", caption, lines);
  const dequeue = (caption: (label: string) => string, lines: readonly number[]) => recordAction(rec, frame, "queue", "remove", caption, lines);

  rec.step(frame, "An empty line at the counter, and four people on their way: A, B, C and D. In a queue people join at the back and are served from the front.", LINES.create);

  enqueue((label) => `enqueue("${label}"): ${label} walks in and joins the back of the line. Nobody else is here, so ${label} is also at the front.`, LINES.enqueue.A);
  enqueue((label) => `enqueue("${label}"): ${label} joins behind A. Nobody can cut in line.`, LINES.enqueue.B);
  enqueue((label) => `enqueue("${label}"): ${label} joins at the back. From front to back the line is A, B, C.`, LINES.enqueue.C);

  recordAction(rec, frame, "queue", "peek", (label) => `peek() asks who is next: ${label}. Nobody is served and nobody moves.`, LINES.peek);

  dequeue(
    (label) => `dequeue() serves the front of the line: ${label}. ${label} was the first to arrive and is the first to leave. Everyone else steps forward.`,
    LINES.dequeue.first,
  );
  enqueue((label) => `enqueue("${label}"): ${label} joins at the back, behind C.`, LINES.enqueue.D);
  dequeue((label) => `dequeue() serves ${label}, who is now at the front. Whoever waited longest goes first.`, LINES.dequeue.second);

  clearLinearMarks(frame);
  const next = nextOut(frame, "queue")!;
  frame.marks[next.id] = "accent";
  rec.step(
    frame,
    `The line is C, D. ${next.label} is next, because ${next.label} has waited longest. First in, first out: the oldest item is always the next to leave.`,
    LINES.create,
  );

  return rec.done();
}
