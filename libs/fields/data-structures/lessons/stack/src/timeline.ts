import { createRecorder, type Timeline } from "@cs/visualization";
import { clearLinearMarks, linearFrame, nextOut, type LinearFrame } from "@cs/data-structures-shared";
import { recordAction } from "@cs/data-structures-shared";

/** Pancakes, in the order they get pushed. */
export const SAMPLE = ["A", "B", "C", "D"] as const;

/** Line numbers in the lesson's SOURCE excerpt. */
export const LINES = {
  create: 17,
  push: { A: [18, 5], B: [19, 5], C: [20, 5], D: [24, 5] },
  peek: [21, 13],
  pop: { first: [22, 9], second: [23, 9] },
} as const;

/**
 * A stack, recorded as a timeline: push three pancakes, peek, pop twice, push once more.
 * Every step uses the same pure operations the lesson's playground uses.
 */
export function record(labels: readonly string[] = SAMPLE): Timeline<LinearFrame> {
  const rec = createRecorder<LinearFrame>();
  const frame = linearFrame(labels);
  const push = (caption: (label: string) => string, lines: readonly number[]) => recordAction(rec, frame, "stack", "add", caption, lines);
  const pop = (caption: (label: string) => string, lines: readonly number[]) => recordAction(rec, frame, "stack", "remove", caption, lines);

  rec.step(frame, "An empty plate and four pancakes waiting: A, B, C and D. A stack is a pile where you can only touch the top.", LINES.create);

  push((label) => `push("${label}") puts ${label} on the plate. It is the first one, so it is also the top.`, LINES.push.A);
  push((label) => `push("${label}") puts ${label} on top of A. New pancakes only ever go on the top.`, LINES.push.B);
  push((label) => `push("${label}") puts ${label} on top. From bottom to top the stack is A, B, C.`, LINES.push.C);

  recordAction(rec, frame, "stack", "peek", (label) => `peek() looks at the top pancake, ${label}, and leaves it there. Nothing moves.`, LINES.peek);

  pop((label) => `pop() takes the top pancake: ${label}. It was the last one in and it is the first one out.`, LINES.pop.first);
  pop((label) => `pop() again gives ${label}. A went on first, so A has to wait until everything above it has been taken.`, LINES.pop.second);

  push((label) => `push("${label}") lands on top of A, exactly where B used to be.`, LINES.push.D);

  clearLinearMarks(frame);
  const last = nextOut(frame, "stack")!;
  frame.marks[last.id] = "accent";
  rec.step(
    frame,
    `The stack is A, D. To reach A you would have to pop ${last.label} first. Last in, first out: the newest item is always the next to leave.`,
    LINES.create,
  );

  return rec.done();
}
