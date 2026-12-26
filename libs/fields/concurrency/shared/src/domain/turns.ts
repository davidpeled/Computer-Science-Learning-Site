/**
 * Two or more workers that share data and take turns, one step at a time, in an order the lesson chooses.
 * A step is a piece of code that nobody can interrupt: in TypeScript, everything between two `await`s.
 */
export interface TurnStep<S, L> {
  /** What the step does, such as "read" or "write". */
  name: string;
  /** Changes the shared state and the worker's own notes. Return "stop" when the worker is finished early. */
  run: (shared: S, mine: L, worker: string) => "stop" | void;
  /** A step that has to wait returns false here; the turn is then spent waiting. */
  ready?: (shared: S, worker: string) => boolean;
}

export interface Turn<S, L> {
  /** Counted from 0. */
  turn: number;
  worker: string;
  step: string;
  /** The worker wanted this step and could not take it. */
  waited: boolean;
  /** Copies, as they were right after the turn. */
  shared: S;
  mine: L;
}

/**
 * Runs `steps` once per worker, giving turns in `order` (one worker name per turn). Throws when the order gives a
 * turn to a worker that has finished, or ends while somebody still has steps left: an order on the page is a whole run.
 */
export function runTurns<S, L>(steps: readonly TurnStep<S, L>[], order: readonly string[], shared: S, own: () => L): Turn<S, L>[] {
  const state = structuredClone(shared);
  const workers = new Map([...new Set(order)].map((name) => [name, { at: 0, mine: own() }]));
  const turns = order.map((worker, turn): Turn<S, L> => {
    const me = workers.get(worker)!;
    const step = steps[me.at];
    if (!step) throw new Error(`Turn ${turn + 1}: ${worker} has already finished.`);
    const waited = step.ready?.(state, worker) === false;
    if (!waited) me.at = step.run(state, me.mine, worker) === "stop" ? steps.length : me.at + 1;
    return { turn, worker, step: step.name, waited, shared: structuredClone(state), mine: structuredClone(me.mine) };
  });
  for (const [name, { at }] of workers) if (at < steps.length) throw new Error(`The order ends before ${name} has finished.`);
  return turns;
}
