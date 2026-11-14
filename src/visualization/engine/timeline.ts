/**
 * The visualization model, shared by every field.
 *
 * An idea is explained as a Timeline: an ordered list of Steps. Each step holds
 * a Frame (a plain, serializable snapshot that a renderer knows how to draw),
 * a caption in plain language, and optionally the code line(s) it corresponds to.
 *
 *   pure function (e.g. an algorithm)  ──records──▶  Timeline<Frame>
 *   Timeline  ──props──▶  <VisualizerRoot>  ──current step──▶  renderer
 *
 * Timelines are computed on the server (or at build time) and passed to client
 * renderers as props, so they must stay JSON-serializable: no functions,
 * class instances, Maps or Dates inside frames.
 */

export interface Step<TFrame> {
  frame: TFrame;
  /** What is happening, in one plain sentence. Read aloud to screen readers. */
  caption: string;
  /** 1-based code line(s) this step corresponds to, for <CodeTrace>. */
  line?: number | readonly number[];
}

export type Timeline<TFrame> = readonly Step<TFrame>[];

export interface Recorder<TFrame> {
  /** Append a step. Frames are deep-copied, so you can keep mutating your state. */
  step(frame: TFrame, caption: string, line?: Step<TFrame>["line"]): void;
  readonly length: number;
  done(): Timeline<TFrame>;
}

/**
 * Write an algorithm or scenario naturally, and call `step()` whenever
 * something worth seeing happens.
 *
 *   const rec = createRecorder<ArrayFrame>();
 *   rec.step(snapshot(), "Start with an unsorted list.", 1);
 *   return rec.done();
 */
export function createRecorder<TFrame>(): Recorder<TFrame> {
  const steps: Step<TFrame>[] = [];
  return {
    step(frame, caption, line) {
      steps.push({ frame: structuredClone(frame), caption, ...(line !== undefined && { line }) });
    },
    get length() {
      return steps.length;
    },
    done() {
      if (steps.length === 0) throw new Error("A timeline needs at least one step.");
      return steps;
    },
  };
}

export function linesOf(step: Step<unknown> | undefined): readonly number[] {
  if (!step || step.line === undefined) return [];
  return typeof step.line === "number" ? [step.line] : step.line;
}

/** Every line from `from` to `to`, inclusive. Steps list lines one by one, so a block is a range, not a pair. */
export function lineRange(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}
