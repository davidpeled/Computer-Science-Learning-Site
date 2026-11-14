import { describe, expect, it } from "vitest";
import { createPlaybackStore } from "./playback";
import { createRecorder, linesOf } from "./timeline";

describe("playback store", () => {
  it("clamps navigation to the timeline", () => {
    const store = createPlaybackStore({ length: 3 });
    store.getState().prev();
    expect(store.getState().index).toBe(0);
    store.getState().seek(10);
    expect(store.getState().index).toBe(2);
  });

  it("stops playing on the last step and replays from the start", () => {
    const store = createPlaybackStore({ length: 2 });
    store.getState().play();
    store.getState().next();
    expect(store.getState()).toMatchObject({ index: 1, playing: false });
    store.getState().play();
    expect(store.getState()).toMatchObject({ index: 0, playing: true });
  });
});

describe("recorder", () => {
  it("snapshots frames so later mutation does not leak", () => {
    const rec = createRecorder<{ values: number[] }>();
    const state = { values: [1, 2] };
    rec.step(state, "first", 1);
    state.values.push(3);
    rec.step(state, "second", [2, 3]);
    const timeline = rec.done();
    expect(timeline[0]?.frame.values).toEqual([1, 2]);
    expect(linesOf(timeline[1])).toEqual([2, 3]);
  });

  it("refuses empty timelines", () => {
    expect(() => createRecorder().done()).toThrow();
  });
});
