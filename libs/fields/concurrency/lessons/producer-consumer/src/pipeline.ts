/** What the two sides do in one tick, and what is in the queue when it ends. */
export interface Tick {
  /** Item made and put in the queue in this tick, if any. */
  put: number | null;
  /** Item the producer holds because the queue is full. */
  held: number | null;
  /** Item the consumer took in this tick, if any. */
  took: number | null;
  /** Item the consumer works on, whether it just took it or not. */
  works: number | null;
  queue: number[];
}

/** The producer makes an item in 1 tick, the consumer needs `useTicks` for each. */
export function runPipeline(size: number, ticks: number, useTicks = 2): Tick[] {
  const queue: number[] = [];
  let made = 0;
  let held: number | null = null;
  let works: number | null = null;
  let left = 0;
  return Array.from({ length: ticks }, () => {
    let put: number | null = null;
    if (held === null) {
      made++;
      if (queue.length < size) queue.push((put = made));
      else held = made;
    }
    const stillHeld = held;
    let took: number | null = null;
    if (left === 0) {
      works = took = queue.shift() ?? null;
      if (took !== null) left = useTicks;
      // The place is free again, so an item that was waiting goes in at once.
      if (held !== null && queue.length < size) {
        queue.push(held);
        held = null;
      }
    }
    if (left > 0) left--;
    return { put, held: stillHeld, took, works, queue: [...queue] };
  });
}
