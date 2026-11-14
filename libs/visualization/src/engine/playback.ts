import { createStore } from "zustand/vanilla";

export const SPEEDS = ["0.5", "1", "2"] as const;
export type Speed = (typeof SPEEDS)[number];

/** Time a step stays on screen at 1× speed. */
export const BASE_STEP_MS = 900;

export interface PlaybackState {
  index: number;
  length: number;
  playing: boolean;
  speed: Speed;
}

export interface PlaybackActions {
  play(): void;
  pause(): void;
  toggle(): void;
  next(): void;
  prev(): void;
  seek(index: number): void;
  restart(): void;
  setSpeed(speed: Speed): void;
  setLength(length: number): void;
}

export type PlaybackStore = ReturnType<typeof createPlaybackStore>;

const clamp = (value: number, length: number) => Math.min(Math.max(value, 0), Math.max(length - 1, 0));

/**
 * One store per visualizer instance, so several visualizers on a page are
 * independent. Pure state; the ticking lives in <VisualizerRoot>.
 */
export function createPlaybackStore(initial: Pick<PlaybackState, "length"> & Partial<PlaybackState>) {
  return createStore<PlaybackState & PlaybackActions>()((set, get) => ({
    index: 0,
    playing: false,
    speed: "1",
    ...initial,

    play() {
      const { index, length } = get();
      // Pressing play at the end replays from the start.
      set({ playing: length > 1, index: index >= length - 1 ? 0 : index });
    },
    pause: () => set({ playing: false }),
    toggle: () => (get().playing ? get().pause() : get().play()),
    next() {
      const { index, length } = get();
      const nextIndex = clamp(index + 1, length);
      set({ index: nextIndex, playing: get().playing && nextIndex < length - 1 });
    },
    prev: () => set(({ index, length }) => ({ index: clamp(index - 1, length), playing: false })),
    seek: (index) => set(({ length }) => ({ index: clamp(index, length), playing: false })),
    restart: () => set({ index: 0, playing: false }),
    setSpeed: (speed) => set({ speed }),
    setLength: (length) => set(({ index }) => ({ length, index: clamp(index, length) })),
  }));
}

export function stepDurationMs(speed: Speed) {
  return BASE_STEP_MS / Number(speed);
}
