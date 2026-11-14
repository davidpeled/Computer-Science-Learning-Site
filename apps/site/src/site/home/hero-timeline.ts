import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";

/**
 * The home page's decorative loop. Self-contained on purpose: the home page must
 * not depend on any field. It is not a lesson; its captions teach the site's color
 * language, which every lesson then reuses.
 */
export interface HeroFrame {
  items: { id: string; value: number }[];
  marks: Record<string, VizMark>;
}

const VALUES = [5, 2, 7, 3, 8, 1, 6, 4];

export function heroTimeline(): Timeline<HeroFrame> {
  const rec = createRecorder<HeroFrame>();
  const frame: HeroFrame = { items: VALUES.map((value, i) => ({ id: `i${i}`, value })), marks: {} };
  const n = frame.items.length;
  const explained = { focus: false, change: false, settled: false };

  const mark = (indices: number[], kind: VizMark) => {
    for (const index of indices) frame.marks[frame.items[index]!.id] = kind;
  };
  const clearTransient = () => {
    for (const [id, kind] of Object.entries(frame.marks)) if (kind !== "settled") delete frame.marks[id];
  };

  rec.step(frame, "Every lesson plays its idea one step at a time.");

  for (let i = 0; i < n - 1; i++) {
    let smallest = i;
    for (let j = i + 1; j < n; j++) {
      if (frame.items[j]!.value < frame.items[smallest]!.value) smallest = j;
    }
    clearTransient();
    mark([i, smallest], "focus");
    rec.step(frame, explained.focus ? "Looking for the next smallest bar." : "Amber is what the idea is looking at right now.");
    explained.focus = true;

    if (smallest !== i) {
      mark([i, smallest], "change");
      const tmp = frame.items[i]!;
      frame.items[i] = frame.items[smallest]!;
      frame.items[smallest] = tmp;
      rec.step(frame, explained.change ? "Swap them into place." : "Coral is what is changing.");
      explained.change = true;
    }

    clearTransient();
    mark([i], "settled");
    rec.step(frame, explained.settled ? "One more is in its final spot." : "Teal is finished. It will not move again.");
    explained.settled = true;
  }

  mark([n - 1], "settled");
  rec.step(frame, "Same colors, every lesson, every field.");
  // Hold the finished state for an extra beat before the loop restarts.
  rec.step(frame, "Same colors, every lesson, every field.");
  return rec.done();
}
