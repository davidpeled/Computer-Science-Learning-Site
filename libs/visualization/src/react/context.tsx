import { createContext, useContext, useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { useStore } from "zustand";
import { cn, useReducedMotion } from "@cs/design-system";
import { createPlaybackStore, stepDurationMs, type PlaybackActions, type PlaybackState, type PlaybackStore } from "../engine/playback";
import type { Step, Timeline } from "../engine/timeline";

interface VisualizerContextValue {
  store: PlaybackStore;
  timeline: Timeline<unknown>;
}

const VisualizerContext = createContext<VisualizerContextValue | null>(null);

/** Read-only fallback for renderers used without a <VisualizerRoot>. */
const standaloneStore = createPlaybackStore({ length: 1 });

function useVisualizerContext() {
  const value = useContext(VisualizerContext);
  if (!value) throw new Error("Visualizer parts must be rendered inside <VisualizerRoot>.");
  return value;
}

export interface VisualizerRootProps<TFrame> {
  timeline: Timeline<TFrame>;
  /** Start playing when mounted. Off by default: the reader chooses when to watch. */
  autoPlay?: boolean;
  /** Restart automatically at the end (decorative / hero use only). */
  loop?: boolean;
  /** Accessible name for the whole visualization. */
  label: string;
  className?: string;
  children: ReactNode;
}

/**
 * Owns playback for one visualization. Compose the parts you need inside it:
 * <Stage>, <PlaybackControls>, <StepCaption>, <CodeTrace>, or your own.
 *
 * Keyboard (when focus is inside): Space plays/pauses, ←/→ step.
 */
export function VisualizerRoot<TFrame>({
  timeline,
  autoPlay = false,
  loop = false,
  label,
  className,
  children,
}: VisualizerRootProps<TFrame>) {
  // Moving content must not start by itself for readers who asked for less motion.
  const [store] = useState(() => createPlaybackStore({ length: timeline.length, playing: autoPlay && !prefersReducedMotion() }));
  const playing = useStore(store, (s) => s.playing);
  const index = useStore(store, (s) => s.index);
  const speed = useStore(store, (s) => s.speed);

  useEffect(() => store.getState().setLength(timeline.length), [store, timeline.length]);

  // The ticker: one timeout per step, so speed changes apply on the next step.
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      const { index: current, length } = store.getState();
      const atEnd = current >= length - 1;
      if (atEnd) {
        // Only reachable when looping: a non-looping run stops on arrival.
        store.setState({ index: 0 });
        return;
      }
      const nextIndex = current + 1;
      store.setState({ index: nextIndex, playing: loop || nextIndex < length - 1 });
    }, stepDurationMs(speed));
    return () => clearTimeout(id);
  }, [playing, index, speed, loop, store]);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const target = event.target instanceof HTMLElement ? event.target : null;
    // Typing and slider keys belong to those controls. A focused button keeps its own Space behavior.
    if (target?.closest("input, textarea, select, [role='slider']")) return;
    const onControl = Boolean(target?.closest("button, a, [role='button']"));
    const actions = store.getState();
    if (event.key === " " && !onControl) {
      event.preventDefault();
      actions.toggle();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      actions.next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      actions.prev();
    }
  }

  return (
    <VisualizerContext.Provider value={{ store, timeline }}>
      <section aria-label={label} onKeyDown={onKeyDown} className={cn("flex flex-col gap-3", className)}>
        {children}
      </section>
    </VisualizerContext.Provider>
  );
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Subscribe to playback state (index, playing, speed, length). */
export function usePlayback<T>(selector: (state: PlaybackState & PlaybackActions) => T): T {
  return useStore(useVisualizerContext().store, selector);
}

/** The step currently on screen. Renderers type the frame they expect. */
export function useCurrentStep<TFrame>(): Step<TFrame> {
  const { timeline } = useVisualizerContext();
  const index = usePlayback((s) => s.index);
  return timeline[index] as Step<TFrame>;
}

/**
 * How long a renderer's transitions should take for the current speed.
 * Returns 0 under prefers-reduced-motion: states jump instead of moving.
 */
export function useStepTransitionMs(): number {
  // Works outside a <VisualizerRoot> too (static figures), at 1× speed.
  const store = useContext(VisualizerContext)?.store ?? standaloneStore;
  const speed = useStore(store, (s) => s.speed);
  const reduce = useReducedMotion();
  if (reduce) return 0;
  return Math.round(Math.min(stepDurationMs(speed) * 0.6, 520));
}
