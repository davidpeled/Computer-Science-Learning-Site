export interface Callback {
  name: string;
  run: () => void;
}

/**
 * A model of the event loop: one call stack, a line of microtasks (promise callbacks), a line of tasks (timers,
 * clicks, answers from the network), and what is still outside, waiting to happen. Programs run on it for real, so
 * the order on the page is what the rules give.
 */
export class EventLoop {
  readonly stack: string[] = [];
  readonly microtasks: Callback[] = [];
  readonly tasks: Callback[] = [];
  readonly outside: Callback[] = [];
  readonly console: string[] = [];

  /** Runs a function on the stack, to its end. */
  call(name: string, run: () => void) {
    this.stack.push(name);
    run();
    this.stack.pop();
  }

  log(text: string) {
    this.console.push(text);
  }

  /** Something outside the thread has finished: its callback joins the line of tasks. */
  arrive(name: string) {
    const at = this.outside.findIndex((callback) => callback.name === name);
    if (at < 0) throw new Error(`Nothing called "${name}" is being waited for.`);
    this.tasks.push(...this.outside.splice(at, 1));
  }

  /** The loop itself: when the stack is empty, every microtask first, then one task. Returns false when nothing is in line. */
  turn(onPick: (kind: "microtask" | "task", callback: Callback) => void = () => {}): boolean {
    if (this.stack.length > 0) throw new Error("The loop only gets a turn when the stack is empty.");
    const kind = this.microtasks.length > 0 ? "microtask" : "task";
    const next = (kind === "microtask" ? this.microtasks : this.tasks).shift();
    if (!next) return false;
    this.call(next.name, () => {
      onPick(kind, next);
      next.run();
    });
    return true;
  }
}
